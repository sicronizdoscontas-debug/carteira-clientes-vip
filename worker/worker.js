// Vira Link — Worker + KV. Upload FECHADO sem TURNSTILE_SECRET_KEY (503).
// Fundamentos 2026-12-27: manifest é fonte de verdade de validade;
// tombstone no delete; idempotência sequencial; corpo com teto em stream;
// nunca confiar no cliente. KV é eventually consistent (sem CAS): race
// concorrente residual só fecha com Durable Object — ver docs/relatorio-*.
const MAX_FILE_BYTES = 25 * 1024 * 1024;
const MAX_BODY_BYTES = MAX_FILE_BYTES + 1024 * 1024;
const TTL_MS = 7 * 24 * 60 * 60 * 1000;
const SLUG_RE = /^[a-z0-9_-]{1,32}$/;
const CODE_RE = /^[a-f0-9]{64}$/;
const ID_RE = /^[a-f0-9]{32}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const uploadsByIp = new Map();

function ttlSeconds(expiresAt) {
  return Math.max(60, Math.ceil((expiresAt - Date.now()) / 1000));
}
function kvStore(kv) {
  return {
    async put(key, value, expiresAt) {
      const data = typeof value === "string" ? value : await new Response(value).arrayBuffer();
      await kv.put(key, data, { expirationTtl: ttlSeconds(expiresAt) });
    },
    async get(key) {
      const buf = await kv.get(key, "arrayBuffer");
      if (!buf) return null;
      return { body: buf, json: async () => JSON.parse(new TextDecoder().decode(buf)) };
    },
    async listAll(prefix, cap = 500) {
      const keys = []; let cursor;
      do {
        const r = await kv.list({ prefix, limit: 100, cursor });
        for (const k of r.keys) { keys.push(k.name); if (keys.length >= cap) return keys; }
        cursor = r.list_complete ? undefined : r.cursor;
      } while (cursor);
      return keys;
    },
    async delete(key) { await kv.delete(key); },
  };
}
function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...extra } });
}
function err(code, status) { return json({ ok: false, error: code }, status); }
function hex(bytes) { return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join(""); }
function randomHex(n) { const b = new Uint8Array(n); crypto.getRandomValues(b); return hex(b); }
async function sha256Hex(text) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return hex(new Uint8Array(d));
}
function timingSafeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
async function tokenMatches(token, hash) {
  if (!token || !hash) return false;
  return timingSafeEqual(await sha256Hex(token), hash);
}
function slug(v) {
  const s = String(v || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 32);
  return SLUG_RE.test(s) ? s : "arquivos";
}
function safeName(name) {
  const base = String(name || "arquivo").split(/[\\/]/).pop().replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, 180);
  return base || "arquivo";
}
function encodeFilename(name) {
  return encodeURIComponent(name).replace(/['()*]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase());
}
const ALLOWED_EXT = new Set(["pdf","png","jpg","jpeg","gif","webp","txt","md","csv","json","zip","mp3","mp4","wav","ogg","doc","docx","xls","xlsx","ppt","pptx","odt","ods","odp"]);
function extOf(name) { const p = name.toLowerCase().split("."); return p.length > 1 ? p.pop() : ""; }
function rateLimited(ip) {
  const now = Date.now();
  if (uploadsByIp.size > 1000) for (const [k, v] of uploadsByIp) if (now - v.start > 3600000) uploadsByIp.delete(k);
  const cur = uploadsByIp.get(ip);
  if (!cur || now - cur.start > 3600000) { uploadsByIp.set(ip, { start: now, count: 1 }); return false; }
  cur.count += 1;
  return cur.count > 20;
}
async function verifyTurnstile(env, token, ip) {
  if (!env.TURNSTILE_SECRET_KEY) return "closed";
  if (!token) return false;
  const body = new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: token });
  if (ip && ip !== "unknown") body.set("remoteip", ip);
  try {
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
    const data = await r.json();
    if (!data.success) return false;
    if (env.TURNSTILE_HOSTNAME && data.hostname !== env.TURNSTILE_HOSTNAME) return false;
    if (env.TURNSTILE_ACTION && data.action !== env.TURNSTILE_ACTION) return false;
    return true;
  } catch { return false; }
}
async function readBodyCapped(request) {
  const declared = Number(request.headers.get("content-length") || 0);
  if (declared > MAX_BODY_BYTES) return null;
  if (!request.body) return new ArrayBuffer(0);
  const reader = request.body.getReader();
  const chunks = []; let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_BODY_BYTES) { try { await reader.cancel(); } catch {} return null; }
    chunks.push(value);
  }
  const out = new Uint8Array(total); let off = 0;
  for (const c of chunks) { out.set(c, off); off += c.byteLength; }
  return out.buffer;
}
async function getManifest(store, code) {
  const obj = await store.get(`manifest:${code}`);
  if (!obj) return null;
  try { return await obj.json(); } catch { return null; }
}
function manifestLive(m) { return !!m && !m.deleted && Number(m.expiresAt) > Date.now(); }

async function handleUpload(request, env, store) {
  if (!env.TURNSTILE_SECRET_KEY) return err("UPLOAD_CLOSED", 503);
  const buffer = await readBodyCapped(request);
  if (!buffer) return err("FILE_TOO_LARGE", 413);
  let form;
  try {
    form = await new Request(request.url, { method: "POST", headers: request.headers, body: buffer }).formData();
  } catch { return err("BAD_FORM", 400); }
  const file = form.get("file");
  if (!file || typeof file === "string") return err("NO_FILE", 400);
  const name = safeName(file.name);
  if (!ALLOWED_EXT.has(extOf(name))) return err("FILE_TYPE_NOT_ALLOWED", 400);
  if (!file.size || file.size > MAX_FILE_BYTES) return err("FILE_TOO_LARGE", 413);
  const idemKey = request.headers.get("idempotency-key") || "";
  let idemRecordKey = null;
  if (idemKey) {
    if (!UUID_RE.test(idemKey)) return err("BAD_IDEMPOTENCY_KEY", 400);
    idemRecordKey = `idem:${await sha256Hex(idemKey)}`;
    const prior = await store.get(idemRecordKey);
    if (prior) {
      const saved = await prior.json();
      return json({ ok: true, duplicate: true, ...saved });
    }
  }
  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  const turnstile = await verifyTurnstile(env, String(form.get("turnstileToken") || ""), ip);
  if (turnstile === "closed") return err("UPLOAD_CLOSED", 503);
  if (!turnstile) return err("TURNSTILE_FAILED", 403);
  if (rateLimited(ip)) return err("RATE_LIMITED", 429);
  const collectionCodeIn = String(form.get("collectionCode") || "");
  const adminTokenIn = String(form.get("adminToken") || request.headers.get("x-admin-token") || "");
  let collectionCode, manifest, adminToken = null, isNew = false;
  if (collectionCodeIn) {
    if (!CODE_RE.test(collectionCodeIn)) return err("BAD_COLLECTION", 400);
    manifest = await getManifest(store, collectionCodeIn);
    if (!manifestLive(manifest)) return err("COLLECTION_NOT_FOUND", 404);
    if (!(await tokenMatches(adminTokenIn, manifest.adminHash))) return err("FORBIDDEN", 403);
    const quota = Math.max(1, Number(env.MAX_FILES_PER_COLLECTION || 50));
    const existing = await store.listAll(`meta:${collectionCodeIn}:`, quota);
    if (existing.length >= quota) return err("COLLECTION_FULL", 409);
    collectionCode = collectionCodeIn;
  } else {
    isNew = true;
    collectionCode = randomHex(32);
    adminToken = randomHex(32);
    const now = Date.now();
    manifest = { slug: slug(form.get("slug")), createdAt: now, expiresAt: now + TTL_MS, adminHash: await sha256Hex(adminToken) };
  }
  const expiresAt = manifest.expiresAt;
  const fileId = randomHex(16);
  const deleteToken = randomHex(32);
  const meta = { fileId, collectionCode, name, size: file.size, type: "application/octet-stream", createdAt: Date.now(), expiresAt, deleteHash: await sha256Hex(deleteToken) };
  const written = [];
  try {
    if (isNew) { await store.put(`manifest:${collectionCode}`, JSON.stringify(manifest), expiresAt); written.push(`manifest:${collectionCode}`); }
    await store.put(`blob:${collectionCode}:${fileId}`, file, expiresAt); written.push(`blob:${collectionCode}:${fileId}`);
    await store.put(`meta:${collectionCode}:${fileId}`, JSON.stringify(meta), expiresAt); written.push(`meta:${collectionCode}:${fileId}`);
    const after = await getManifest(store, collectionCode);
    if (!manifestLive(after)) throw Object.assign(new Error("gone"), { code: "COLLECTION_GONE" });
  } catch (e) {
    for (const k of written.reverse()) { try { await store.delete(k); } catch {} }
    return err(e.code || "STORAGE_FAILED", e.code ? 410 : 502);
  }
  const result = { collectionCode, slug: manifest.slug, fileId, name, size: file.size, expiresAt, downloadPath: `/d/${collectionCode}/${fileId}`, deleteToken, adminToken };
  if (idemRecordKey) {
    const saved = { collectionCode, slug: manifest.slug, fileId, name, size: file.size, expiresAt, downloadPath: result.downloadPath, deleteToken: null, adminToken: null };
    try { await store.put(idemRecordKey, JSON.stringify(saved), expiresAt); } catch {}
  }
  return json({ ok: true, ...result }, 201);
}
async function handleList(store, code) {
  if (!CODE_RE.test(code)) return err("BAD_COLLECTION", 400);
  const manifest = await getManifest(store, code);
  if (!manifestLive(manifest)) return err("COLLECTION_NOT_FOUND", 404);
  const keys = await store.listAll(`meta:${code}:`);
  const files = [];
  for (const k of keys) {
    const obj = await store.get(k); if (!obj) continue;
    const m = await obj.json();
    if (m.expiresAt <= Date.now()) continue;
    files.push({ fileId: m.fileId, name: m.name, size: m.size, expiresAt: m.expiresAt, downloadPath: `/d/${code}/${m.fileId}` });
  }
  files.sort((a, b) => a.name.localeCompare(b.name));
  return json({ ok: true, collectionCode: code, slug: manifest.slug, expiresAt: manifest.expiresAt, files });
}
async function handleDownload(store, code, fileId) {
  if (!CODE_RE.test(code) || !ID_RE.test(fileId)) return err("NOT_FOUND", 404);
  const manifest = await getManifest(store, code);
  if (!manifestLive(manifest)) return err("NOT_FOUND", 404);
  const metaObj = await store.get(`meta:${code}:${fileId}`);
  if (!metaObj) return err("NOT_FOUND", 404);
  const meta = await metaObj.json();
  if (meta.collectionCode !== code || meta.expiresAt <= Date.now()) return err("NOT_FOUND", 404);
  const blob = await store.get(`blob:${code}:${fileId}`);
  if (!blob) return err("NOT_FOUND", 404);
  return new Response(blob.body, { headers: {
    "Content-Type": "application/octet-stream",
    "Content-Disposition": `attachment; filename="arquivo"; filename*=UTF-8''${encodeFilename(meta.name)}`,
    "Content-Length": String(blob.body.byteLength),
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "sandbox",
  } });
}
async function handleDeleteFile(request, store, code, fileId) {
  if (!CODE_RE.test(code) || !ID_RE.test(fileId)) return err("NOT_FOUND", 404);
  const manifest = await getManifest(store, code);
  if (!manifestLive(manifest)) return err("NOT_FOUND", 404);
  const metaObj = await store.get(`meta:${code}:${fileId}`);
  if (!metaObj) return err("NOT_FOUND", 404);
  const meta = await metaObj.json();
  const token = request.headers.get("x-delete-token") || "";
  const admin = request.headers.get("x-admin-token") || "";
  if (!(await tokenMatches(token, meta.deleteHash)) && !(await tokenMatches(admin, manifest.adminHash))) return err("FORBIDDEN", 403);
  await store.delete(`meta:${code}:${fileId}`);
  await store.delete(`blob:${code}:${fileId}`);
  return json({ ok: true, deleted: fileId });
}
async function handleDeleteCollection(request, store, code) {
  if (!CODE_RE.test(code)) return err("BAD_COLLECTION", 400);
  const manifest = await getManifest(store, code);
  if (!manifest) return err("COLLECTION_NOT_FOUND", 404);
  const admin = request.headers.get("x-admin-token") || "";
  if (!(await tokenMatches(admin, manifest.adminHash))) return err("FORBIDDEN", 403);
  if (!manifest.deleted) {
    const tombstone = { ...manifest, deleted: true, deletedAt: Date.now() };
    await store.put(`manifest:${code}`, JSON.stringify(tombstone), manifest.expiresAt);
  }
  const keys = await store.listAll(`meta:${code}:`);
  for (const k of keys) {
    const fileId = k.split(":").pop();
    await store.delete(k);
    await store.delete(`blob:${code}:${fileId}`);
  }
  return json({ ok: true, deletedCollection: code, files: keys.length });
}

export { safeName, slug, timingSafeEqual, encodeFilename, manifestLive };
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("origin");
    const allowed = env.ALLOWED_ORIGIN || "";
    if (origin && origin !== allowed) return err("ORIGIN_NOT_ALLOWED", 403);
    const cors = allowed ? { "Access-Control-Allow-Origin": allowed, "Access-Control-Allow-Methods": "GET,POST,DELETE,OPTIONS", "Access-Control-Allow-Headers": "Content-Type,X-Delete-Token,X-Admin-Token,Idempotency-Key", "Vary": "Origin" } : {};
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    const store = kvStore(env.VIRA_LINK_KV);
    let res;
    try {
      if (url.pathname === "/health") res = json({ ok: true, service: "vira-link", uploadEnabled: !!env.TURNSTILE_SECRET_KEY });
      else if (url.pathname === "/upload" && request.method === "POST") res = await handleUpload(request, env, store);
      else if (url.pathname.startsWith("/c/") && request.method === "GET") res = await handleList(store, url.pathname.slice(3));
      else if (url.pathname.startsWith("/d/") && request.method === "GET") { const [, , code, fileId] = url.pathname.split("/"); res = await handleDownload(store, code || "", fileId || ""); }
      else if (url.pathname.startsWith("/f/") && request.method === "DELETE") { const [, , code, fileId] = url.pathname.split("/"); res = await handleDeleteFile(request, store, code || "", fileId || ""); }
      else if (url.pathname.startsWith("/c/") && request.method === "DELETE") res = await handleDeleteCollection(request, store, url.pathname.slice(3));
      else res = err("NOT_FOUND", 404);
    } catch { res = err("INTERNAL", 500); }
    const headers = new Headers(res.headers);
    for (const [k, v] of Object.entries(cors)) headers.set(k, v);
    return new Response(res.body, { status: res.status, headers });
  },
};
