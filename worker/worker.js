// Vira Link — Cloudflare Worker + R2 (bucket PRIVADO, sem acesso público direto).
// Sem login do usuário final. Segurança por capacidade:
// - collectionCode (256 bits): quem tem o link lista/baixa só aquela coleção.
// - adminToken da coleção e deleteToken do arquivo: mostrados UMA vez;
//   no R2 fica só o hash SHA-256.
// - Upload FECHADO por padrão: sem TURNSTILE_SECRET_KEY (secret) => 503.
// - Qualquer arquivo é aceito só como anexo: octet-stream + attachment +
//   nosniff + CSP sandbox. Nunca executa nem pré-visualiza no domínio.
// Limites do plano: 25 MB por arquivo, expira em 7 dias, limpeza por cron.
// Isto NÃO é antivírus nem moderação: não divulgar sem varredura/denúncia.

const MAX_FILE_BYTES = 25 * 1024 * 1024;
const TTL_MS = 7 * 24 * 60 * 60 * 1000;
const SLUG_RE = /^[a-z0-9_-]{1,32}$/;
const CODE_RE = /^[a-f0-9]{64}$/;
const ID_RE = /^[a-f0-9]{32}$/;
const uploadsByIp = new Map(); // quebra-galho; não segura abuso distribuído

function hex(bytes) {
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function randomHex(n) {
  const a = new Uint8Array(n);
  crypto.getRandomValues(a);
  return hex(a);
}
async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return hex(new Uint8Array(buf));
}
function sameHash(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
function cleanText(value, max) {
  return String(value ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
}
function safeName(name) {
  const base = String(name ?? "arquivo").split(/[\\/]/).pop() || "arquivo";
  const clean = base.replace(/[\u0000-\u001f\u007f"<>]/g, "_").trim().slice(0, 120);
  return clean && clean !== "." && clean !== ".." ? clean : "arquivo";
}
function slug(value, fallback) {
  const s = cleanText(value, 32).toLowerCase();
  return SLUG_RE.test(s) ? s : fallback;
}
function baseHeaders(env, request) {
  const h = new Headers({
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "default-src 'none'; sandbox",
    "Cache-Control": "no-store",
    "Referrer-Policy": "no-referrer",
  });
  const origin = request.headers.get("Origin");
  if (origin && env.ALLOWED_ORIGIN && origin === env.ALLOWED_ORIGIN) {
    h.set("Access-Control-Allow-Origin", origin);
    h.set("Vary", "Origin");
    h.set("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
    h.set("Access-Control-Allow-Headers", "Content-Type, X-Admin-Token, X-Delete-Token");
    h.set("Access-Control-Max-Age", "600");
  }
  return h;
}
function json(env, request, status, data) {
  const h = baseHeaders(env, request);
  h.set("Content-Type", "application/json; charset=utf-8");
  return new Response(JSON.stringify(data), { status, headers: h });
}
function fail(env, request, status, code, message) {
  return json(env, request, status, { ok: false, error: code, message });
}
async function readJson(bucket, key) {
  const obj = await bucket.get(key);
  if (!obj) return null;
  try { return await obj.json(); } catch { return null; }
}
function publicItem(meta) {
  return {
    id: meta.id, folder: meta.folder, category: meta.category,
    title: meta.title, description: meta.description, name: meta.name,
    size: meta.size, createdAt: meta.createdAt, expiresAt: meta.expiresAt,
  };
}
async function verifyTurnstile(env, token, ip) {
  if (!env.TURNSTILE_SECRET_KEY) return "disabled";
  if (!token) return "missing";
  const body = new FormData();
  body.set("secret", env.TURNSTILE_SECRET_KEY);
  body.set("response", token);
  if (ip) body.set("remoteip", ip);
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
  const data = await res.json().catch(() => ({}));
  return data.success ? "ok" : "invalid";
}
function rateLimited(ip) {
  const now = Date.now();
  const list = (uploadsByIp.get(ip) || []).filter((t) => now - t < 60 * 60 * 1000);
  if (list.length >= 20) { uploadsByIp.set(ip, list); return true; }
  list.push(now);
  uploadsByIp.set(ip, list);
  return false;
}

async function upload(request, env) {
  const ip = request.headers.get("CF-Connecting-IP") || "";
  const declared = Number(request.headers.get("Content-Length") || 0);
  if (declared > MAX_FILE_BYTES + 1024 * 1024) return fail(env, request, 413, "TOO_LARGE", "Arquivo acima de 25 MB.");
  let form;
  try { form = await request.formData(); } catch { return fail(env, request, 400, "BAD_FORM", "Envio inválido."); }
  const check = await verifyTurnstile(env, String(form.get("turnstileToken") || ""), ip);
  if (check === "disabled") return fail(env, request, 503, "UPLOAD_DISABLED", "Envio desativado: Turnstile não configurado.");
  if (check !== "ok") return fail(env, request, 403, "TURNSTILE", "Verificação anti-robô falhou.");
  if (rateLimited(ip || "sem-ip")) return fail(env, request, 429, "RATE_LIMIT", "Muitos envios. Tente mais tarde.");
  const file = form.get("file");
  if (!file || typeof file === "string" || !file.size) return fail(env, request, 400, "NO_FILE", "Nenhum arquivo.");
  if (file.size > MAX_FILE_BYTES) return fail(env, request, 413, "TOO_LARGE", "Arquivo acima de 25 MB.");

  let code = String(form.get("collectionCode") || "").trim().toLowerCase();
  let adminToken = null;
  const now = Date.now();
  if (!code) {
    code = randomHex(32);
    adminToken = randomHex(32);
    const hash = await sha256(code);
    await env.BUCKET.put(`collections/${hash}/manifest.json`, JSON.stringify({
      adminTokenHash: await sha256(adminToken), createdAt: now, expiresAt: now + TTL_MS,
    }), { httpMetadata: { contentType: "application/json" } });
  } else {
    if (!CODE_RE.test(code)) return fail(env, request, 400, "BAD_CODE", "Código da coleção inválido.");
    const hash = await sha256(code);
    const manifest = await readJson(env.BUCKET, `collections/${hash}/manifest.json`);
    if (!manifest || manifest.expiresAt <= now) return fail(env, request, 404, "NOT_FOUND", "Coleção não encontrada ou expirada.");
    const given = request.headers.get("X-Admin-Token") || "";
    if (!sameHash(await sha256(given), manifest.adminTokenHash))
      return fail(env, request, 403, "ADMIN_TOKEN", "Para adicionar nesta coleção, informe o token de administração.");
  }
  const hash = await sha256(code);
  const id = randomHex(16);
  const deleteToken = randomHex(32);
  const meta = {
    id, folder: slug(form.get("folder"), "geral"), category: slug(form.get("category"), "geral"),
    title: cleanText(form.get("title"), 120), description: cleanText(form.get("description"), 500),
    name: safeName(file.name), size: file.size, createdAt: now, expiresAt: now + TTL_MS,
    deleteTokenHash: await sha256(deleteToken),
  };
  await env.BUCKET.put(`collections/${hash}/blobs/${id}`, file.stream(), {
    httpMetadata: { contentType: "application/octet-stream" },
  });
  await env.BUCKET.put(`collections/${hash}/meta/${id}.json`, JSON.stringify(meta), {
    httpMetadata: { contentType: "application/json" },
  });
  return json(env, request, 201, {
    ok: true, collectionCode: code, adminToken, deleteToken, item: publicItem(meta),
    aviso: "Guarde adminToken/deleteToken: eles não aparecem de novo. Quem tem o link da coleção baixa os arquivos.",
  });
}

async function listFiles(request, env, code) {
  if (!CODE_RE.test(code)) return fail(env, request, 404, "NOT_FOUND", "Coleção não encontrada.");
  const hash = await sha256(code);
  const manifest = await readJson(env.BUCKET, `collections/${hash}/manifest.json`);
  if (!manifest || manifest.expiresAt <= Date.now()) return fail(env, request, 404, "NOT_FOUND", "Coleção não encontrada ou expirada.");
  const url = new URL(request.url);
  const folder = url.searchParams.get("folder") || "";
  const category = url.searchParams.get("category") || "";
  const listed = await env.BUCKET.list({
    prefix: `collections/${hash}/meta/`, limit: 100,
    cursor: url.searchParams.get("cursor") || undefined,
  });
  const items = [];
  for (const obj of listed.objects) {
    const meta = await readJson(env.BUCKET, obj.key);
    if (!meta || meta.expiresAt <= Date.now()) continue;
    if (folder && meta.folder !== folder) continue;
    if (category && meta.category !== category) continue;
    items.push(publicItem(meta));
  }
  items.sort((a, b) => a.folder.localeCompare(b.folder) || a.category.localeCompare(b.category) || a.name.localeCompare(b.name));
  return json(env, request, 200, { ok: true, count: items.length, items, cursor: listed.truncated ? listed.cursor : null });
}

async function download(request, env, code, id) {
  if (!CODE_RE.test(code) || !ID_RE.test(id)) return fail(env, request, 404, "NOT_FOUND", "Arquivo não encontrado.");
  const hash = await sha256(code);
  const meta = await readJson(env.BUCKET, `collections/${hash}/meta/${id}.json`);
  if (!meta) return fail(env, request, 404, "NOT_FOUND", "Arquivo não encontrado.");
  if (meta.expiresAt <= Date.now()) return fail(env, request, 410, "EXPIRED", "Arquivo expirado.");
  const obj = await env.BUCKET.get(`collections/${hash}/blobs/${id}`);
  if (!obj) return fail(env, request, 404, "NOT_FOUND", "Arquivo não encontrado.");
  const h = baseHeaders(env, request);
  h.set("Content-Type", "application/octet-stream");
  h.set("Content-Disposition", `attachment; filename*=UTF-8''${encodeURIComponent(meta.name)}`);
  h.set("Content-Length", String(meta.size));
  return new Response(obj.body, { headers: h });
}

async function deleteFile(request, env, code, id) {
  if (!CODE_RE.test(code) || !ID_RE.test(id)) return fail(env, request, 404, "NOT_FOUND", "Arquivo não encontrado.");
  const hash = await sha256(code);
  const meta = await readJson(env.BUCKET, `collections/${hash}/meta/${id}.json`);
  if (!meta) return fail(env, request, 404, "NOT_FOUND", "Arquivo não encontrado.");
  const manifest = await readJson(env.BUCKET, `collections/${hash}/manifest.json`);
  const del = request.headers.get("X-Delete-Token") || "";
  const adm = request.headers.get("X-Admin-Token") || "";
  const okDel = del && sameHash(await sha256(del), meta.deleteTokenHash);
  const okAdm = adm && manifest && sameHash(await sha256(adm), manifest.adminTokenHash);
  if (!okDel && !okAdm) return fail(env, request, 403, "TOKEN", "Token de exclusão inválido.");
  await env.BUCKET.delete([`collections/${hash}/blobs/${id}`, `collections/${hash}/meta/${id}.json`]);
  return json(env, request, 200, { ok: true });
}

async function deleteCollection(request, env, code) {
  if (!CODE_RE.test(code)) return fail(env, request, 404, "NOT_FOUND", "Coleção não encontrada.");
  const hash = await sha256(code);
  const manifest = await readJson(env.BUCKET, `collections/${hash}/manifest.json`);
  if (!manifest) return fail(env, request, 404, "NOT_FOUND", "Coleção não encontrada.");
  const adm = request.headers.get("X-Admin-Token") || "";
  if (!sameHash(await sha256(adm), manifest.adminTokenHash))
    return fail(env, request, 403, "ADMIN_TOKEN", "Token de administração inválido.");
  let cursor;
  do {
    const listed = await env.BUCKET.list({ prefix: `collections/${hash}/`, limit: 100, cursor });
    if (listed.objects.length) await env.BUCKET.delete(listed.objects.map((o) => o.key));
    cursor = listed.truncated ? listed.cursor : undefined;
  } while (cursor);
  return json(env, request, 200, { ok: true });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");
    if (origin && env.ALLOWED_ORIGIN && origin !== env.ALLOWED_ORIGIN)
      return fail(env, request, 403, "ORIGIN", "Origem não permitida.");
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: baseHeaders(env, request) });
    if (!env.BUCKET) return fail(env, request, 503, "NO_BUCKET", "Bucket R2 não configurado.");
    try {
      if (request.method === "GET" && url.pathname === "/api/health")
        return json(env, request, 200, { ok: true, uploadEnabled: Boolean(env.TURNSTILE_SECRET_KEY), maxFileBytes: MAX_FILE_BYTES, ttlDays: 7 });
      if (request.method === "POST" && url.pathname === "/api/upload") return upload(request, env);
      let m = url.pathname.match(/^\/api\/collections\/([a-f0-9]{64})\/files$/);
      if (request.method === "GET" && m) return listFiles(request, env, m[1]);
      m = url.pathname.match(/^\/api\/collections\/([a-f0-9]{64})\/files\/([a-f0-9]{32})$/);
      if (request.method === "GET" && m) return download(request, env, m[1], m[2]);
      if (request.method === "DELETE" && m) return deleteFile(request, env, m[1], m[2]);
      m = url.pathname.match(/^\/api\/collections\/([a-f0-9]{64})$/);
      if (request.method === "DELETE" && m) return deleteCollection(request, env, m[1]);
      return fail(env, request, 404, "NOT_FOUND", "Rota não encontrada. Não existe listagem pública global.");
    } catch {
      return fail(env, request, 500, "ERROR", "Erro interno.");
    }
  },
  async scheduled(event, env) {
    // Limpeza do expirado, em lotes com cursor (não apaga nada válido).
    let cursor;
    for (let page = 0; page < 20; page++) {
      const listed = await env.BUCKET.list({ prefix: "collections/", limit: 100, cursor });
      for (const obj of listed.objects) {
        if (obj.key.endsWith("/manifest.json")) {
          const manifest = await readJson(env.BUCKET, obj.key);
          if (manifest && manifest.expiresAt <= Date.now()) {
            const prefix = obj.key.slice(0, -"manifest.json".length);
            let c2;
            do {
              const all = await env.BUCKET.list({ prefix, limit: 100, cursor: c2 });
              if (all.objects.length) await env.BUCKET.delete(all.objects.map((o) => o.key));
              c2 = all.truncated ? all.cursor : undefined;
            } while (c2);
          }
        } else if (obj.key.includes("/meta/") && obj.key.endsWith(".json")) {
          const meta = await readJson(env.BUCKET, obj.key);
          if (meta && meta.expiresAt <= Date.now()) {
            const blob = obj.key.replace("/meta/", "/blobs/").replace(/\.json$/, "");
            await env.BUCKET.delete([blob, obj.key]);
          }
        }
      }
      if (!listed.truncated) break;
      cursor = listed.cursor;
    }
  },
};
