# 🎓 Treino GitHub + Hospedagem (carteira-clientes-vip)

Roteiro para ficar experiente sem quebrar a `main`. Faça um passo por vez, sempre com cliente fictício.

## Nível 1 — o básico bem feito
- [ ] Ler o README e abrir o site publicado (GitHub Pages).
- [ ] Editar um texto pequeno numa **branch** nova e abrir **Pull Request** (PR), revisar o diff e só então mesclar.
- [ ] Criar **issue** com título claro, descrição e critério de pronto; fechar com comentário do que foi feito.
- [ ] Entender commits: mensagem curta no imperativo (`feat:`, `fix:`, `docs:`), um assunto por commit.

## Nível 2 — profissional
- [ ] **Actions**: workflow `.github/workflows/checagem.yml` roda a cada push/PR e confere o `index.html` (existe, tem título, sem trecho duplicado conhecido). PR só mescla com check verde.
- [ ] **Dependabot**: `.github/dependabot.yml` avisa atualização das Actions.
- [ ] **Releases**: marcar versão estável (ex.: `v1.0.0`) com notas do que mudou.
- [ ] **Segurança**: nunca commitar senha/token/dado de cliente; segredo vai em Settings → Secrets (valor nunca aparece no código nem em print). Ativar 2FA na conta.
- [ ] **Pages + domínio**: Settings → Pages mostra o endereço; domínio próprio exige DNS (CNAME) e HTTPS forçado.

## Hospedagem — onde este projeto pode morar
| Serviço oficial | Site estático | Login Google | Banco de dados | Custo inicial | Observação |
|---|---|---|---|---|---|
| GitHub Pages — https://pages.github.com | Sim | Não (só com OAuth próprio) | Não | Grátis | Onde está hoje; simples e estável |
| Cloudflare Pages — https://pages.cloudflare.com | Sim | Via Access/OAuth | D1/KV (extra) | Grátis generoso | Rápido, domínio fácil |
| Netlify — https://www.netlify.com | Sim | Identity (limitado) | Não nativo | Grátis com limites | Deploy fácil por Git |
| Vercel — https://vercel.com | Sim | Via código/Auth.js | Via integrações | Grátis (hobby) | Ótimo p/ Next.js; atenção a termos comerciais |
| Firebase — https://firebase.google.com | Hosting sim | **Auth com Google nativo** | Firestore | Grátis (Spark) com limites | Melhor caminho p/ login Google + dados na nuvem; exige conta Google do dono e regras de segurança bem feitas |
| Supabase — https://supabase.com | Não é o foco | Auth com Google | Postgres | Grátis com limites/pausa | Banco forte; hospedar o site em outro lugar |

**Recomendação:** continuar no GitHub Pages agora (grátis, já funciona). Quando quiser login Google de verdade + cadastro salvo na nuvem, o dono cria a conta no **Firebase** (link acima), ativa Authentication (Google) e Firestore, e passa só as chaves públicas de configuração — nunca senha. Aí migramos com calma, mantendo o link-chave/PIN como reserva.

## Regras de ouro
1. `main` sempre publicável. 2. Mudança arriscada = branch + PR + teste. 3. Dado real de cliente nunca entra no repositório. 4. Link sem PIN é chave: não compartilhar.
