# Supabase — Carteira de Cadastro (preparado, desligado)

Hoje o site funciona no GitHub Pages com link-chave/PIN. Nada aqui está conectado: sem conta, sem chave inventada. O aluno cria o projeto quando quiser.

## Comparar
- Supabase: Auth + Postgres + RLS (SQL), Storage, realtime. Plano free tem limites e projeto pode pausar por inatividade — conferir em https://supabase.com/pricing antes de decidir.
- Firebase: Auth Google fácil + Firestore/Storage, regras por uid. Ver FIREBASE-GUIA.md.
- Hospedagem do front: GitHub Pages (atual), Cloudflare Pages, Netlify ou Vercel servem o mesmo site estático.

## Passo a passo do aluno
1. Criar conta/projeto em https://supabase.com (região perto do Brasil se houver).
2. Authentication: ativar e-mail e/ou Google; configurar URL do site em Redirect URLs.
3. SQL Editor: colar supabase/schema.sql deste repo e rodar.
4. Conferir RLS ligado em todas as tabelas. Nunca desligar.
5. Settings > API: copiar Project URL e anon public key (pública, protegida por RLS). NUNCA copiar service_role para o site/repo.
6. Passar só URL + anon key para integração em branch/PR. Senha nunca.
7. Testar com usuários fictícios: admin A não vê clientes do admin B; cliente só vê o seu; anon não vê nada.

## Regras de ouro
- role admin nunca é escolhido pelo próprio usuário no cadastro; admin nasce por convite/ajuste manual do dono.
- Invite: UUID aleatório, expires_at curto, uso único.
- Valores em centavos (inteiro), datas timestamptz UTC.
- Comprovante entra pendente; só vira pago após admin conferir o dinheiro.
