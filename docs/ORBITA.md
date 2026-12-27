# 🪐 Órbita — evolução da Carteira (mesmo link, mesmo login)

Site: https://sicronizdoscontas-debug.github.io/carteira-clientes-vip/ (link-chave + PIN opcional, como antes).

## O que entrou
- Visual galáctico roxo / azul-marinho / preto / branco / neon (`orbita.css`), imagens `login-galactico.svg` e `clientes-orbita.svg`.
- Dashboard com indicadores e gráfico por estado; menu (Dashboard, Clientes, Financeiro, Equipe, Avisos, Perfil, Acessibilidade, Supabase) e botão instalar PWA.
- Planos: horário, diário, semanal, quinzenal, mensal, trimestral, semestral, anual e personalizado.
- Countdown com cores + ícone + texto: 🟢 verde >72h, 🟡 amarelo 24–72h, 🟠 laranja <24h, 🔴 vermelho vencido, ⛔ preto suspenso, 🔵 azul agendado; barra de progresso do período.
- Lista com busca e filtros; ações: renovar preservando dias restantes, dias extras, histórico, suspender/reativar, WhatsApp com mensagem editável ({nome} {plano} {data} {restante} {saldo}).
- Financeiro: recebido, pendente, previsão 30 dias, despesas (neste aparelho), lucro; exportar Excel/CSV e PDF via imprimir/salvar.
- Perfil do cliente, sino de notificações (3d/1d/6h/1h/vencimento, com a página/PWA aberta), acessibilidade p/ catarata (letra gigante, contraste, sem animação, ouvir vencimentos, botões grandes, foco visível).

## Equipe
Amigo = atendimento/acolhimento · Lindo = visual/experiência e leitura fácil · Vizinho = comunidade/avisos · Louco = ideias/testes com fictícios · Primo = suporte/organização, backup manual e financeiro. Sem backend conectado, todos aparecem **desconectados** e o aviso de offline aparece — presença real só com Supabase Realtime, sem fingir.

## Backend real (aluno conecta) — sem fingir
`supabase/orbita-schema.sql`: tabelas clientes/despesas/equipe com **RLS** (cada dono só acessa o seu; anon sem acesso). Passos do aluno: 1) criar projeto no Supabase; 2) rodar o SQL; 3) ativar Auth; 4) colar URL + chave **anon** (nunca service_role) na seção Supabase da página e testar; 5) migrar os clientes. Até lá **não** há login em nuvem, sync, 2FA nem backup automático.

## Prompt completo p/ Meu Lindo Claude + Meu Primo Dola (colar no + / anexo)
> Revisem a Órbita (este repo, mesmo link/login link-chave+PIN): visual galáctico roxo/azul-marinho/preto/branco/neon; dashboard indicadores/gráficos; planos horário-diário-semanal-quinzenal-mensal-trimestral-semestral-anual-personalizado; countdown verde>72h amarelo24-72 laranja<24 vermelho vencido preto suspenso azul agendado + barra de progresso; lista busca/filtros, renovar preservando dias, histórico, suspender/reativar, dias extras, WhatsApp mensagem editável; financeiro recebido/pendente/previsão/despesas/lucro PDF/Excel-CSV; perfil, menu, sino 3d/1d/6h/1h/vencimento, PWA, acessibilidade catarata; equipe Amigo/Lindo/Vizinho/Louco/Primo com aviso de desconectado; Supabase preparado com RLS p/ aluno conectar, sem fingir login/banco/sync/2FA/backup. Lindo: foco visual/imagens. Primo: foco organização/financeiro/backup. Devolvam código revisado e seguro; testar com fictícios e limpar; publicar no mesmo link.

## Descrição detalhada das imagens (se o anexo falhar)
- **login-galactico.svg** (960×420): fundo espacial em degradê roxo-escuro no centro → azul-marinho → preto nas bordas; estrelas brancas espalhadas; planeta central grande em degradê roxo→azul-ciano neon com brilho branco no canto superior esquerdo; dois anéis de órbita elípticos inclinados (ciano e roxo) cruzando o planeta; planetinha azul à direita e rosa à esquerda; texto branco grande embaixo: “🪐 ÓRBITA”.
- **clientes-orbita.svg** (960×300): fundo preto espacial; três órbitas elípticas concêntricas (roxo, azul, ciano); planeta roxo central com 🪐; clientes como círculos coloridos sobre as órbitas: 🟢 verde, 🟡 amarelo, 🟠 laranja, 🔴 vermelho, 🔵 azul e ⛔ suspenso; estrelas brancas.

## Testar
Cadastre clientes **fictícios** (um vencido, um <24h, um 24–72h, um >72h, um suspenso, um agendado), confira cores/countdown/dashboard/financeiro/CSV, depois **apague os fictícios** (Apagar tudo / excluir) e copie o novo link-chave.
