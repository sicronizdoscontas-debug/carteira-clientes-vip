// Integração com mock local: KV em memória + Turnstile mockado.
// Nunca produção, nunca segredo real. Rodar: node --test tests/
import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker/worker.js";

class MockKV {
  constructor() { this.map = new Map(); }
  async put(key, value) {
    const buf = typeof value === "string" ? new TextEncoder().encode(value).buffer : value;
    this.map.set(key, buf);
  }
  async get(key) { return this.map.get(key) ?? null; }
  async delete(key) { this.map.delete(key); }
  async list({ prefix }) {
    return { keys: [...this.map.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })), list_complete: true };
  }
}
let turnstileOk = true;
globalThis.fetch = async () => new Response(JSON.stringify({ success: turnstileOk, hostname: "example.com", action: "upload" }), { headers: { "Content-Type": "application/json" } });
let ipSeq = 0;
function makeEnv(extra = {}) {
  return { VIRA_LINK_KV: new MockKV(), ALLOWED_ORIGIN: "https://example.com", TURNSTILE_SECRET_KEY: "mock-not-a-real-secret", TURNSTILE_HOSTNAME: "example.com", ...extra };
}
function uploadReq({ name = "nota.txt", content = "ola", idem, collectionCode, adminToken, origin = "https://example.com" } = {}) {
  const form = new FormData();
  form.set("file", new File([content], name, { type: "text/plain" }));
  form.set("slug", "teste");
  form.set("turnstileToken", "mock-token");
  if (collectionCode) form.set("collectionCode", collectionCode);
  if (adminToken) form.set("adminToken", adminToken);
  const headers = { Origin: origin, "CF-Connecting-IP": `10.0.0.${++ipSeq}` };
  if (idem) headers["Idempotency-Key"] = idem;
  return new Request("https://worker.test/upload", { method: "POST", body: form, headers });
}
const get = (path) => new Request(`https://worker.test${path}`, { headers: { Origin: "https://example.com" } });

test("upload -> lista -> download; token não fica em claro no KV", async () => {
  turnstileOk = true;
  const env = makeEnv();
  const up = await worker.fetch(uploadReq(), env);
  assert.equal(up.status, 201);
  const data = await up.json();
  for (const v of env.VIRA_LINK_KV.map.values()) {
    const text = new TextDecoder().decode(v);
    assert.ok(!text.includes(data.adminToken) && !text.includes(data.deleteToken));
  }
  const list = await (await worker.fetch(get(`/c/${data.collectionCode}`), env)).json();
  assert.equal(list.files.length, 1);
  const dl = await worker.fetch(get(data.downloadPath), env);
  assert.equal(dl.status, 200);
  assert.equal(await dl.text(), "ola");
  assert.equal(dl.headers.get("content-length"), "3");
});

test("idempotência: retry com mesma chave não duplica", async () => {
  turnstileOk = true;
  const env = makeEnv();
  const idem = crypto.randomUUID();
  const first = await (await worker.fetch(uploadReq({ idem }), env)).json();
  turnstileOk = false; // retry nem precisa de token novo
  const secondRes = await worker.fetch(uploadReq({ idem }), env);
  const second = await secondRes.json();
  assert.equal(second.duplicate, true);
  assert.equal(second.fileId, first.fileId);
  assert.equal(second.adminToken, null);
  const metas = [...env.VIRA_LINK_KV.map.keys()].filter((k) => k.startsWith("meta:"));
  assert.equal(metas.length, 1);
});

test("órfão após delete da coleção não baixa (race/tombstone)", async () => {
  turnstileOk = true;
  const env = makeEnv();
  const data = await (await worker.fetch(uploadReq(), env)).json();
  const metaKey = `meta:${data.collectionCode}:${data.fileId}`;
  const blobKey = `blob:${data.collectionCode}:${data.fileId}`;
  const meta = env.VIRA_LINK_KV.map.get(metaKey);
  const blob = env.VIRA_LINK_KV.map.get(blobKey);
  const del = await worker.fetch(new Request(`https://worker.test/c/${data.collectionCode}`, { method: "DELETE", headers: { Origin: "https://example.com", "X-Admin-Token": data.adminToken } }), env);
  assert.equal(del.status, 200);
  // simula upload atrasado que regrava meta+blob depois do delete
  env.VIRA_LINK_KV.map.set(metaKey, meta);
  env.VIRA_LINK_KV.map.set(blobKey, blob);
  const dl = await worker.fetch(get(data.downloadPath), env);
  assert.equal(dl.status, 404);
});

test("arquivo adicionado herda expiração da coleção", async () => {
  turnstileOk = true;
  const env = makeEnv();
  const data = await (await worker.fetch(uploadReq(), env)).json();
  const mKey = `manifest:${data.collectionCode}`;
  const manifest = JSON.parse(new TextDecoder().decode(env.VIRA_LINK_KV.map.get(mKey)));
  manifest.expiresAt = Date.now() + 3600000;
  await env.VIRA_LINK_KV.put(mKey, JSON.stringify(manifest));
  const second = await (await worker.fetch(uploadReq({ name: "b.txt", collectionCode: data.collectionCode, adminToken: data.adminToken }), env)).json();
  assert.equal(second.expiresAt, manifest.expiresAt);
});

test("não confiar no cliente: origem, extensão, Turnstile, fechado sem segredo", async () => {
  turnstileOk = true;
  const env = makeEnv();
  assert.equal((await worker.fetch(uploadReq({ origin: "https://evil.example" }), env)).status, 403);
  assert.equal((await worker.fetch(uploadReq({ name: "x.exe" }), env)).status, 400);
  turnstileOk = false;
  assert.equal((await worker.fetch(uploadReq(), env)).status, 403);
  turnstileOk = true;
  const closed = makeEnv({ TURNSTILE_SECRET_KEY: "" });
  assert.equal((await worker.fetch(uploadReq(), closed)).status, 503);
  const noOriginCfg = makeEnv({ ALLOWED_ORIGIN: "" });
  assert.equal((await worker.fetch(uploadReq(), noOriginCfg)).status, 403);
});

test("corpo acima do teto declarado -> 413 antes de gravar", async () => {
  turnstileOk = true;
  const env = makeEnv();
  const req = new Request("https://worker.test/upload", { method: "POST", body: "x", headers: { Origin: "https://example.com", "Content-Length": String(100 * 1024 * 1024) } });
  assert.equal((await worker.fetch(req, env)).status, 413);
  assert.equal(env.VIRA_LINK_KV.map.size, 0);
});

test("quota por coleção e delete com token errado", async () => {
  turnstileOk = true;
  const env = makeEnv({ MAX_FILES_PER_COLLECTION: "1" });
  const data = await (await worker.fetch(uploadReq(), env)).json();
  const second = await worker.fetch(uploadReq({ name: "b.txt", collectionCode: data.collectionCode, adminToken: data.adminToken }), env);
  assert.equal(second.status, 409);
  const bad = await worker.fetch(new Request(`https://worker.test/f/${data.collectionCode}/${data.fileId}`, { method: "DELETE", headers: { Origin: "https://example.com", "X-Delete-Token": "errado" } }), env);
  assert.equal(bad.status, 403);
});
