# 💳 Carteira de Cadastro

**Site:** https://sicronizdoscontas-debug.github.io/carteira-clientes-vip/

Cadastro de clientes num único arquivo: quanto deve, quanto pagou, saldo a receber, plano VIP, início e expiração (dia + horário), status ativo / vencendo / vencido. Verde, amarelo e azul, letra grande, feito para celular.

## Como usar
1. Abra o site e cadastre o cliente (nome, valores, expiração).
2. Toque em **Salvar cliente e gerar link**.
3. Toque em **Copiar link** e guarde o link num lugar seguro (ex.: bloco de notas privado).
4. Ao abrir esse link, o cadastro volta exatamente como estava — em qualquer aparelho.
5. A cada alteração, copie o **novo** link (ele muda quando os dados mudam) e baixe o backup JSON de vez em quando.

## 🔑 O link é a chave — leia isto
- Sem servidor e sem conta: os dados ficam codificados **dentro do próprio link**, depois do `#` (o fragmento não é enviado ao servidor).
- O link **não expira** enquanto esta página existir.
- **Quem tiver o link vê tudo.** Não compartilhe, não poste, cuidado com print da barra de endereço e com histórico de navegador compartilhado.
- Codificação não é criptografia: é só um formato compacto. Trate o link como senha.
- Se perder o link e o backup JSON, perde o cadastro. Não há "esqueci minha senha".
- Próximo passo planejado: PIN opcional com criptografia no aparelho (ver Issues).

## Recursos
- Vários clientes, busca e filtro (ativos, vencendo em 7 dias, vencidos, com saldo)
- Editar/excluir com confirmação, resumo de total a receber
- Atalhos de prazo +30/+90/+365 dias, imprimir, backup baixar/importar JSON
- Acessível: letra grande, alto contraste, botões grandes, teclado

## Licença
MIT — veja LICENSE. Não coloque dados reais de clientes neste repositório.


## 🔒 PIN opcional (criptografia de verdade)
Em **Meu link-chave**, crie um PIN (6+ caracteres misturando letras e números, ou frase longa) e toque em **Gerar link protegido**. O link passa a ser criptografado com AES-GCM + PBKDF2 (600 mil iterações) no próprio aparelho: quem abrir sem o PIN não vê nada. **Esqueceu o PIN, perdeu o cadastro — sem recuperação.** Guarde o PIN separado do link. O modo sem PIN continua funcionando.

## Entrar com Google — pendência honesta
O botão aparece desativado na página: esta é uma página estática, sem servidor. Login Google real exige que o dono crie um **OAuth Client ID no Google Cloud** e autorize o domínio `sicronizdoscontas-debug.github.io`. Até lá, a entrada real é o link-chave + PIN. Não há login falso.

## Links
- Público/cliente: https://sicronizdoscontas-debug.github.io/carteira-clientes-vip/
- Admin: https://sicronizdoscontas-debug.github.io/carteira-clientes-vip/#admin (use junto do seu link-chave/PIN; confira cadastros/pagamentos, ligue/desligue, renove e configure a chave Pix)
- Link individual do cliente: botão **Link do cliente** no cartão (contagem regressiva, saldo e renovação, sem telefone/observações)

## Recursos novos
Calculadora sem eval, troco BRL, relógio, instalável/offline só arquivos estáticos, ajuda, validação, duplicado, desfazer exclusão, relatório, cobrança educada, CSV, histórico de pagamentos, tema escuro, sou-cliente/comprovante por mensagem e login local salvo neste aparelho. Contas reais/comprovante automático: Firebase (ver FIREBASE-GUIA.md), conta criada pelo aluno.


## 🪐 Órbita — estrutura de pastas (2026-12-27)

Mesmo link, mesmo login link-chave + PIN e mesmos dados. Login: metade esquerda planeta roxo com anel, montanhas e astronauta; metade direita **Crie sua conta** (nome, e-mail, senha, confirmar, termos, mostrar senha, manter conectado, esqueci minha senha) em **modo teste** — Supabase ainda desconectado, senha nunca guardada. Clientes: novo cadastro à esquerda, lista à direita. Menu em abas: Início, Dashboard, Clientes, Financeiro, Equipe, Avisos, Perfil, Acessibilidade, Supabase. Acessível para catarata e mobile sem apertar.

- `index.html`, `manifest.json`, `sw.js` — raiz (GitHub Pages/PWA)
- `css/orbita.css` — visual Órbita
- `js/orbita.js`, `js/entrada-unica.js` — comportamento
- `assets/` — artes (`login-orbita.svg`, `login-galactico.svg`, `clientes-orbita.svg`, `icon.svg`)
- `docs/` — guias: [Órbita](docs/ORBITA.md), [Arquitetura](docs/ARQUITETURA.md), [Uso do aluno](docs/USO-ALUNO.md), [Supabase](docs/SUPABASE-GUIA.md), [Equipe](docs/EQUIPE.md)
- `supabase/` — schema/RLS preparados (backend honesto: não conectado)
- `testes/` — `teste.py` e `test_orbita.py` (CI roda os dois)
