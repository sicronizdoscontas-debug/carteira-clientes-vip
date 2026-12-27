# Terminal seguro — Vira Link

Indicado pelo Gemini (Meu Amigo) em 27/12/2026, só documentação oficial. Sem conta fake, sem rodar código estranho.

Terminal é uma janela de texto para dar pedidos diretos ao computador. Comando de leitura só olha; comando que altera muda arquivo, histórico, nuvem ou segredo — revise antes do Enter.

| Aprender | Link oficial | Exemplo seguro (leitura) |
|---|---|---|
| Wrangler/Cloudflare | https://developers.cloudflare.com/workers/wrangler/ | `npx wrangler --version` |
| Git | https://git-scm.com/docs | `git status` |
| Node.js/npm | https://nodejs.org/learn/getting-started/an-introduction-to-the-npm-package-manager e https://docs.npmjs.com/ | `node --version` |
| VS Code terminal | https://code.visualstudio.com/docs/terminal/basics | `pwd` |
| Microsoft Learn | https://learn.microsoft.com/pt-br/windows/terminal/ e https://learn.microsoft.com/pt-br/powershell/scripting/learn/ps101/01-getting-started | `dir` |
| GNU Bash | https://www.gnu.org/software/bash/manual/bash.html | `ls` |

Leitura: `pwd`, `ls`/`dir`, `git status`, `node --version`.
Altera: `git commit`, `git push`, `npx wrangler deploy`, `wrangler secret put NOME` (valor nunca em arquivo/chat).

Nunca: `curl ... | bash`, executável de site duvidoso, colar token/senha em terminal de site ou repositório público, código copiado sem entender.
Pare e peça ajuda se aparecer `rm -rf`, `del /f`, `format`, `sudo`, `reset --hard`, pedido de token fora da tela oficial, pasta errada (confira com `pwd`) ou erro de permissão/login/conflito (copie só o erro, sem segredo).
