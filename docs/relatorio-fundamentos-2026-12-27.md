# Relatório de fundamentos — Vira Link (antes da correção)

Data: 2026-12-27. Branch: `fundamentos-seguranca-testes` (nunca `main` direto). Upload segue FECHADO: chave cancelada, sem segredo novo, sem cartão, sem teste em produção. Este relatório foi commitado ANTES de qualquer correção de código.

## Método (ordem pedida)
1. Testes/integração: inventário. 2. Segurança / não confiar no cliente. 3. Race + idempotência. 4. Separação. Pesquisa: Meu Amigo (Gemini, chat existente). Debate: Meu Primo (Dola, chat existente). Decisão conferida no código.

## Já estava bom
- Tokens aleatórios 32 bytes, só hash SHA-256 no KV, comparação tempo constante.
- Fail-closed sem `TURNSTILE_SECRET`; allowlist extensões; attachment+nosniff+CSP sandbox; TTL 7d; CORS restrito com `ALLOWED_ORIGIN` (configurado no wrangler.toml).
- Front sem `innerHTML` com dado do usuário.

## Achados


## Adendo (achado durante a correção)
- D1 Integração front x worker quebrada na main: front chamava `/api/upload`, `/api/collections/:code/files`, `data.items/item.id/folder/category/message`; worker expõe `/upload`, `/c/:code`, `data.files/downloadPath/error` e campo `slug`. Corrigido alinhando o front ao contrato do worker + `Idempotency-Key` por tentativa; worker aceita `X-Admin-Token` além do campo do form.
### P0
- A1 Download não lê manifest: baixa mesmo com coleção apagada/expirada se meta+blob existirem.
- A2 Adicionar arquivo renova meta/blob +7d além do manifest.
- A3 Race delete x upload ressuscita arquivo baixável (A1). KV eventually consistent (60s+), sem CAS/transação.
- A4 Falha parcial sem rollback/tombstone deixa órfão.
### P1
- B1 Sem Idempotency-Key: retry duplica e queima Turnstile/quota.
- B2 `formData()` carrega corpo antes de validar tamanho/Turnstile; sem Content-Length pula pré-checagem.
- B3 Rate-limit em memória por isolate, Map sem poda, sem quota por coleção.
- B4 Sem `ALLOWED_ORIGIN`, origem não é barrada; Turnstile não confere hostname/action.
- B5 Listagem limit 100 com filtro depois: delete pode deixar resto.
- B6 Content-Length do download vem de meta.size, não do blob.
### P2
- C1 CI só sintaxe+grep segredo, zero integração.
- C2 Worker monolítico; front repete limites que servidor deve revalidar.

## Pesquisa (Gemini)
- KV eventual, sem lock; coordenação forte=Durable Objects, streaming=R2, transação=D1. Fontes: developers.cloudflare.com/kv/concepts/how-kv-works/ , /kv/platform/limits/ , /workers/platform/limits/
- Turnstile conferir hostname/action: developers.cloudflare.com/turnstile/get-started/server-side-validation/
- OWASP File Upload: cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html

## Debate (Dola)
- Upload fechado = risco imediato baixo; PR sem merge, sem reabrir.
- Não migrar p/ DO/R2/D1 agora; tombstone+rechecagem+idempotência sequencial, resíduo concorrente documentado.

## Plano nesta branch (após este relatório)
1. Testes integração mock (node:test, KV memória, Turnstile mock) no CI, sem produção/segredo.
2. Download/list/upload conferem manifest+expiração+tombstone; arquivo herda expiresAt da coleção.
3. Delete grava tombstone antes; upload recheca e rollback; rollback falha parcial.
4. Idempotency-Key UUID, registro idem:<hash>, sem token em claro; race concorrente mesma chave = resíduo KV documentado.
5. Content-Length obrigatório/teto antes formData; quota/coleção; poda rate-limit; origem fail-closed; Turnstile hostname/action se configurados; paginação completa com teto; Content-Length do blob.
6. Separação: tests/, docs/, Worker um arquivo implantável, helpers exportados p/ teste.

## Fora de escopo
Não reabrir upload, sem chave/segredo/cartão, sem merge, sem produção, sem migrar storage.
