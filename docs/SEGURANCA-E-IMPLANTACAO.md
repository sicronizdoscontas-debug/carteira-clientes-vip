# Vira Link — segurança e implantação

Atualizado em 27/12/2026. Sem segredo neste repositório.

## Organização (nada apagado)

- `index.html` — página (GitHub Pages): escolher arquivos/pasta, pasta de organização, categoria, título/descrição, limpeza de foto, abrir coleção pelo código.
- `worker/worker.js` — Cloudflare Worker: única porta para o R2.
- `worker/wrangler.toml` — configuração sem segredos; bucket privado; cron diário.
- `docs/` — esta documentação.
- `.github/workflows/teste.yml` — teste automático de sintaxe e segredo óbvio.
- VS Code web: abrir o repositório em vscode.dev/github/sicronizdoscontas-debug/carteira-clientes-vip

## Como funciona sem login

1. Primeiro envio cria uma **coleção** com código aleatório de 256 bits. O link é `?c=<código>`.
2. Quem tem o link lista e baixa **só aquela coleção**, organizada por pasta/categoria, com título/descrição (metadados), tamanho e expiração.
3. **Não existe listagem pública global** (falha da primeira versão do Gemini, corrigida).
4. Adicionar/apagar coleção exige token de administração; apagar um arquivo exige o token dele ou o de administração. Tokens aparecem uma vez; no R2 fica só o hash SHA-256.
5. Qualquer arquivo (inclusive programa) é entregue só como anexo: `application/octet-stream` + `attachment` + `nosniff` + CSP `sandbox`. Nunca executa nem pré-visualiza no domínio.
6. Limites: 25 MB por arquivo, expira em 7 dias, cron limpa o expirado.

## Fechado por padrão

- Sem `TURNSTILE_SECRET_KEY` no Worker, upload responde `503 UPLOAD_DISABLED`.
- Sem `WORKER_URL` e chave pública do Turnstile no `index.html`, o botão fica desativado e nada sai do aparelho. Nenhum link falso é criado.
- Bucket R2 **privado**: não habilitar `r2.dev` nem domínio público.
- CORS restrito à origem do GitHub Pages (CORS não segura robô; quem segura é o Turnstile verificado no Worker).

## Riscos que continuam (fato, não conselho)

- Upload sem login pode receber malware, spam e conteúdo ilegal. Worker+R2 **não** são antivírus nem moderação.
- Rate limit em memória é quebra-galho; abuso distribuído troca de IP.
- Foto pode ter EXIF/GPS: a página reencoda foto (altera o arquivo). PDF/ZIP/outros podem guardar metadados internos que não são removidos.
- Quem recebe o link pode repassar; não há como saber quem baixou.
- Custo/cota: conferir limites e preços atuais na documentação oficial da Cloudflare antes de publicar; não confiar em número de memória.

## Implantar (só com conta Cloudflare do dono)

1. Criar bucket R2 privado `vira-link-privado` (sem acesso público).
2. Criar widget Turnstile para o domínio do GitHub Pages.
3. `cd worker && npx wrangler secret put TURNSTILE_SECRET_KEY` (colar a secreta só no terminal/painel, nunca no GitHub).
4. `npx wrangler deploy` e anotar a URL do Worker.
5. No `index.html`, preencher `WORKER_URL` e `TURNSTILE_SITE_KEY` (pública) e ajustar a CSP se o domínio do Worker não for `*.workers.dev`.
6. Testar com arquivo fictício pequeno: enviar documento, gerar link, abrir em janela anônima, baixar, conferir nome/tamanho, apagar com token, testar arquivo >25 MB, HTML/SVG como anexo, pasta `../../etc`, token errado e coleção inexistente.
7. Só divulgar depois de: alerta de custo, canal de denúncia/remoção, termos de uso e decisão sobre varredura antivírus.

## Pergunta pendente ao dono

Você já tem conta Cloudflare (e quer usar ela) ou precisa criar? Sem isso, o envio real não liga — por segurança, não por falta de código.
