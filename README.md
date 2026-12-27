# Vira Link

**Transformar tudo em link:** MP3, PDF, vídeo, arquivos do computador e pastas inteiras viram um link. Várias coisas juntas, **um link só**: quem recebe o link vê tudo organizado e baixa o que quiser — ou baixa tudo de uma vez.

> Aviso do histórico: o projeto antigo Carteira/Cobrança foi apagado da branch main, das branches, tags e releases. O histórico de commits antigos da main não foi reescrito, então ele ainda existe no histórico do Git deste repositório.

## A visão (o sonho)

- Arrastar arquivos e pastas do computador (MP3, PDF, vídeo e outros) para o site.
- Organizar em pastas e categorias: por exemplo Vídeos, Filmes, Jogos, Músicas, Documentos.
- Gerar **um link único da coleção**: quem tem o link abre a página, navega nas pastas/categorias, baixa um arquivo ou baixa tudo (ZIP).
- Sem limite, até 500 TB — **isso é o sonho, não uma promessa. Veja a correção honesta abaixo.**

## Correção honesta: 500 TB grátis não existe

- Nenhuma hospedagem séria dá 500 TB grátis. Quem promete isso costuma apagar, limitar a velocidade ou fechar.
- Cloudflare R2 (página oficial consultada em 27/12/2026): grátis são **10 GB/mês** de armazenamento e download grátis. Acima disso, o preço anunciado é US$ 0,0185 por GB-mês a partir de 01/01/2027.
- Conta simples: 500 TB ≈ 500.000 GB × US$ 0,0185 ≈ **US$ 9.250 por mês só de armazenamento**, fora operações. Ou seja: 500 TB é coisa de empresa grande pagando caro.
- Começo realista e grátis: caber nos 10 GB, com expiração de 7 dias para o espaço se renovar. Crescer depois só com plano pago ou patrocínio, sem prometer infinito.

## Regra de conteúdo (sem pirataria)

- Só arquivos próprios ou com permissão/licença para compartilhar. Nada de hospedar filmes, jogos ou músicas piratas.
- Categorias como Filmes/Jogos/Músicas servem para organizar conteúdo legal do dono (vídeos próprios, jogos próprios, arquivos pessoais).
- Denúncia e remoção rápida de conteúdo indevido; quem envia é responsável pelo que envia.

## Fases do projeto

1. **Fase 1 — um arquivo, um link:** upload pequeno (até 25 MB), link aleatório, expiração em 7 dias, link de apagar. Provar que funciona dentro dos 10 GB grátis.
2. **Fase 2 — várias coisas, um link só:** enviar vários arquivos de uma vez e gerar um link único da coleção, com lista e botão “baixar tudo” (ZIP gerado na hora ou downloads em sequência).
3. **Fase 3 — pastas e categorias:** arrastar pastas mantendo a estrutura; categorias (Vídeos, Filmes, Jogos, Músicas, Documentos, Outros) com ícones; busca dentro da coleção.
4. **Fase 4 — conta e biblioteca:** login do dono, coleções salvas, renomear/mover/apagar, escolher expiração (1, 7 ou 30 dias) e senha opcional do link.
5. **Fase 5 — crescer com honestidade:** medir uso, alertas antes de passar do grátis, plano pago só se houver dinheiro para isso. Nunca anunciar “ilimitado” sem pagar a conta.

## Passo a passo técnico

1. **Hospedagem grátis:** página no GitHub Pages (só a tela); arquivos no Cloudflare R2 privado (10 GB/mês grátis). Supabase grátis é alternativa fraca: 1 GB, até 50 MB por arquivo e pausa após 1 semana sem uso.
2. **Ponte segura:** Cloudflare Worker recebe upload e entrega download; a chave do R2 nunca fica no site/GitHub. Cada coleção tem um código longo e aleatório no link.
3. **Segurança:** quem tem o link baixa tudo daquela coleção — avisar isso na tela. Link de apagar separado, senha opcional numa fase futura.
4. **Limites:** começar com 25 MB por arquivo e limite de envios por pessoa/IP; bloquear executáveis e páginas (exe, bat, sh, html, js). Vídeo grande só quando houver espaço pago.
5. **Abuso:** Turnstile anti-robô, denúncia/remoção, regras claras, sem antivírus no começo (avisar para baixar só de quem confia).
6. **Privacidade:** guardar o mínimo (arquivos, nomes, pastas, tamanhos, datas). Sem cadastro no começo; não prometer sigilo total.
7. **Expiração:** apagar automaticamente após 7 dias no plano grátis; é isso que mantém o custo zero.

## Pergunta atual (responder uma por vez)

Você já tem conta na Cloudflare, ou quer criar uma conta nova só para o Vira Link?

Status: visão e plano registrados; upload ainda não funciona.
