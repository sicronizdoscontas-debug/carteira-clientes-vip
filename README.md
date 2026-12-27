# Vira Link

**Transformar tudo em link:** qualquer arquivo — MP3, PDF, vídeo, programa, arquivos e pastas do computador — vira um link, **sem login para enviar nem para baixar**. Várias coisas juntas, **um link só**: quem recebe vê tudo organizado em pastas/categorias e baixa o que quiser, ou baixa tudo de uma vez.

> Aviso do histórico: o projeto antigo Carteira/Cobrança foi apagado da branch main, das branches, tags e releases. O histórico de commits antigos da main não foi reescrito, então ele ainda existe no histórico do Git deste repositório.

## Anônimo e mascarado: o que dá e o que não dá (correção honesta)

- **Sem login e sem cadastro:** dá. Ninguém precisa de conta, nome ou e-mail para enviar/baixar. O link é um código longo e aleatório, sem o nome de quem enviou.
- **Anônimo total: não existe neste desenho.** A hospedagem (Cloudflare) enxerga o endereço IP de quem envia/baixa e pode guardar registros técnicos por um tempo, conforme as regras dela. O dono da conta do Vira Link também consegue ver metadados técnicos e apagar arquivos.
- **O que o Vira Link promete fazer:** não pedir identidade, não mostrar quem enviou, não guardar IP no nosso banco, guardar o mínimo (arquivo, tamanho, pastas/categorias, datas de envio/expiração) e apagar tudo na expiração.
- **O conteúdo pode identificar a pessoa:** rosto/voz no vídeo, nome dentro do PDF, assinatura em programa, marca d'água. Limpar metadados não apaga o que está dentro do arquivo.
- **Quem tem o link baixa tudo da coleção.** Link vazado = arquivo vazado. Por isso: código longo, expiração curta e senha opcional numa fase futura.

## Limpeza de metadados (quando possível)

- Antes de guardar, tentar remover metadados conhecidos: EXIF/GPS de fotos, autor/título de PDF, tags de MP3/vídeo, autor de documentos do Office, comentários e datas internas de ZIP.
- Trocar o nome interno do arquivo por código aleatório; o nome bonito aparece só na página da coleção, se o dono quiser.
- Avisar na tela, com honestidade: “limpeza de metadados é tentativa, não garantia”. Alguns formatos guardam dados escondidos que nenhuma limpeza simples alcança; programa assinado continua assinado.
- Nunca alterar o arquivo de um jeito que quebre o conteúdo: se a limpeza falhar, guardar o original ou recusar o envio, avisando o motivo.

## Qualquer arquivo, inclusive programa — com segurança

- Aceitar qualquer tipo (vídeo, PDF, MP3, programa, ZIP e outros) **só para baixar**: o site nunca executa, instala nem pré-visualiza programa/código de quem enviou.
- Download sempre como anexo (forçar baixar, não abrir no navegador), com aviso forte em executáveis: “programa pode ter vírus; baixe só de quem você confia”.
- Sem antivírus próprio no começo. Mitigações: limite de tamanho/envios, Turnstile anti-robô, lista de bloqueio por impressão digital (hash) de arquivos denunciados, denúncia e remoção rápida.
- Se o abuso crescer, a regra muda: executáveis podem passar a exigir verificação extra ou ser bloqueados. Segurança vem antes do “qualquer arquivo”.

## Sem facilitar crime nem pirataria

- Só arquivos próprios ou com permissão/licença. Nada de filmes, jogos, músicas ou programas piratas, nada de conteúdo ilegal.
- Sem login não significa sem regra: termos claros na tela, denúncia fácil, remoção rápida e bloqueio de reenvio do mesmo arquivo denunciado.
- O dono do Vira Link pode apagar qualquer coleção denunciada, mesmo sem saber quem enviou.

## A visão e o limite honesto de espaço

- Sonho: pastas/categorias (Vídeos, Filmes, Jogos, Músicas, Documentos), link único, sem limite até 500 TB. **Sonho não é promessa: 500 TB grátis não existe.**
- Cloudflare R2 (página oficial consultada em 27/12/2026): 10 GB/mês grátis e download grátis; acima, US$ 0,0185/GB-mês a partir de 01/01/2027. 500 TB ≈ US$ 9.250/mês só de armazenamento.
- Começo grátis e realista: caber nos 10 GB, até 25 MB por arquivo, expiração em 7 dias para o espaço se renovar.

## Fases do projeto

1. **Fase 1 — um arquivo, um link, sem login:** upload pequeno, link aleatório, limpeza básica de metadados, expiração em 7 dias, link de apagar separado.
2. **Fase 2 — várias coisas, um link só:** vários arquivos, lista da coleção, “baixar tudo” (ZIP), avisos de executável.
3. **Fase 3 — pastas e categorias:** arrastar pastas mantendo estrutura; categorias com ícones; busca na coleção.
4. **Fase 4 — extras opcionais:** senha do link, expiração escolhida (1/7/30 dias), conta opcional para biblioteca — nunca obrigatória para enviar/baixar.
5. **Fase 5 — crescer com honestidade:** medir uso, alertas antes de sair do grátis, plano pago só com dinheiro para isso.

## Passo a passo técnico

1. Página no GitHub Pages (só a tela); arquivos no Cloudflare R2 privado; Worker como ponte segura — a chave nunca fica no site/GitHub.
2. Worker valida tamanho/tipo, aplica limites por IP sem guardar IP no banco, gera código aleatório, tenta limpar metadados e grava o mínimo.
3. Download pelo Worker como anexo, conferindo expiração; apagamento automático após 7 dias.
4. Denúncia por link da coleção; remoção manual e bloqueio por hash do arquivo denunciado.

## Pergunta atual (responder uma por vez)

Você já tem conta na Cloudflare, ou quer criar uma conta nova só para o Vira Link?

Status: visão e plano registrados; upload ainda não funciona.
