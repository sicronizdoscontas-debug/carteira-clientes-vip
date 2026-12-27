# Sites legítimos para aprender e aplicar no Vira Link

Lista pedida ao Gemini (Meu Amigo) em 27/12/2026 e conferida: só documentação oficial/consagrada.

| Site | Link oficial | O que aprender | Onde entra no Vira Link |
|---|---|---|---|
| MDN Web Docs | https://developer.mozilla.org/pt-BR/ | HTML, FormData, fetch, URLSearchParams, crypto.subtle, textContent, Canvas | Página, validação local, limpeza de foto, chamadas à API |
| GitHub Docs | https://docs.github.com/pt | Repositórios, commits, GitHub Pages, Actions | Versionamento e hospedagem da página |
| VS Code web | https://vscode.dev/ | Editar no navegador, busca, formatação, GitHub | Abrir/organizar este projeto sem instalar |
| VS Code Docs | https://code.visualstudio.com/docs | Atalhos e recursos do editor | Revisar worker.js, wrangler.toml, index.html |
| Cloudflare Workers | https://developers.cloudflare.com/workers/ | fetch, scheduled/cron, headers, CORS | Rotas por coleção e limpeza de expirados |
| Cloudflare R2 | https://developers.cloudflare.com/r2/ | Bucket privado, binding put/get/list/delete, lifecycle, limites | Guardar blobs/, meta/, manifest.json |
| Cloudflare Turnstile | https://developers.cloudflare.com/turnstile/ | Widget anti-robô e siteverify no servidor | Proteger o upload sem login |
| Wrangler | https://developers.cloudflare.com/workers/wrangler/ | wrangler.toml, deploy, secret put, tail | Publicar Worker e segredo fora do GitHub |
| OWASP Cheat Sheets | https://cheatsheetseries.owasp.org/ | XSS, upload seguro, cabeçalhos HTTP | attachment, nosniff, CSP, sanitização |
| web.dev | https://web.dev/ | Acessibilidade, celular estreito, desempenho | Tela legível e rápida |
| Node.js Docs | https://nodejs.org/docs/latest/api/ | JS/npm e APIs web padrão | Rodar wrangler localmente |

## O que NÃO usar

- Site/extensão que pede token do GitHub, chave da Cloudflare ou senha fora das telas oficiais.
- Código copiado de fórum/vídeo/gist sem ler linha por linha (innerHTML, eval, CORS *, upload sem limite).
- Gerador de link/upload de terceiros ou encurtador duvidoso para testar.
- Dado real ou segredo em código, chat ou repositório: teste só com arquivo fictício; segredo só via `wrangler secret put`.
