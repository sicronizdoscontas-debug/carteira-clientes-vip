# Vira Link

**Transformar tudo em link:** a pessoa joga um arquivo no site e recebe automaticamente um link para compartilhar.

> Aviso do histórico: o projeto antigo Carteira/Cobrança foi apagado da branch main, das branches, tags e releases. O histórico de commits antigos da main não foi reescrito, então ele ainda existe no histórico do Git deste repositório.

## Passo a passo recomendado

1. **Hospedagem grátis:** página no GitHub Pages (só mostra a tela, não guarda arquivo). Arquivos no **Cloudflare R2**: plano grátis com 10 GB/mês e saída (download) grátis, conforme a página oficial de preços consultada em 27/12/2026. Alternativa Supabase grátis: só 1 GB, arquivo até 50 MB e projeto pausa após 1 semana sem uso — por isso não é a primeira escolha.
2. **Ponte segura:** um Cloudflare Worker recebe o upload e entrega o download. A chave do R2 nunca fica no site/GitHub.
3. **Segurança:** link com código longo e aleatório (difícil de adivinhar), arquivo privado no R2, download só pelo Worker, link de apagar separado para quem enviou, e aviso de que quem tem o link pode baixar.
4. **Limites iniciais:** até 25 MB por arquivo; bloquear executáveis e páginas (exe, bat, sh, html, js); limite de envios por pessoa/IP por hora.
5. **Abuso:** verificação anti-robô (Turnstile), botão/denúncia para remover, remoção manual pelo dono, regras claras de uso proibido. Sem antivírus no começo: avisar para baixar só de quem você confia.
6. **Privacidade:** guardar o mínimo — arquivo, nome, tamanho, data de envio e de expiração. Nada de cadastro no começo. Não prometer sigilo total: o dono da conta consegue apagar e ver metadados.
7. **Expiração:** apagar automaticamente após 7 dias (regra de ciclo de vida no R2 + conferência no Worker). Opção futura: 1 dia, 7 dias ou 30 dias.

## Ordem de construção

1. Criar conta Cloudflare e bucket R2 privado. 2. Worker de upload/download com limites. 3. Página simples no GitHub Pages ligada ao Worker. 4. Testar com arquivo pequeno, link, expiração e apagar. 5. Só depois abrir para outras pessoas.

## Pergunta atual (responder uma por vez)

Você já tem conta na Cloudflare, ou quer criar uma conta nova só para este projeto?

Status: plano pronto, upload ainda não funciona.
