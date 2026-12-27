# 🗣️ Linguagens — aula prática (Carteira de Cadastro)

## A ideia em 1 frase
Site é igual a casa: **HTML** é a estrutura (paredes), **CSS** é a pintura/móveis, **JavaScript** é a eletricidade que faz funcionar. O resto ajuda a construir, testar ou guardar dados.

| Linguagem | Onde roda | Para que serve | Neste projeto |
|---|---|---|---|
| HTML | Navegador | Estrutura da página (títulos, botões, campos) | `index.html` |
| CSS | Navegador | Cores, tamanho, layout, tema escuro | dentro do `index.html` |
| JavaScript | Navegador | Lógica: saldo, datas, PIN, link-chave | dentro do `index.html` |
| TypeScript | Build → vira JavaScript | JavaScript com tipos, pega erro antes | futuro, se o projeto crescer |
| Python | Servidor/computador/Actions | Automação, testes, dados, IA | teste em `testes/teste.py` no Actions |
| Node.js | Servidor/computador/Actions | JavaScript fora do navegador | futuro: testes/build |
| Ruby + Jekyll | Build (GitHub Pages) | Gera site estático a partir de textos | opcional; hoje não usamos |
| SQL | Banco de dados | Consultar/guardar dados em tabelas | futuro com Supabase/Firebase (Firestore não é SQL) |
| Markdown | Documentação | Textos formatados simples | README e guias `.md` |
| YAML | Configuração | Receitas do Actions/Dependabot | `.github/workflows/checagem.yml` |

## O que o GitHub Pages suporta de verdade
- ✅ Arquivos estáticos: HTML, CSS, JavaScript, imagens — é o que temos.
- ✅ Jekyll no momento de publicar (build), se configurado.
- ❌ Não roda Python, PHP, Node nem banco de dados no servidor do Pages. Quem precisa disso usa Firebase/Supabase/servidor próprio (ver `FIREBASE-GUIA.md`).
- Docs oficiais: https://docs.github.com/pt/pages e https://pages.github.com

## Ordem de estudo recomendada
1. HTML (estrutura e acessibilidade: label, botão, título).
2. CSS (cores, grid, celular, tema escuro).
3. JavaScript (variável, função, lista, data, localStorage, criptografia do navegador).
4. Git/GitHub (branch, PR, Actions) — ver `TREINO-GITHUB.md`.
5. Python para testes/automação (este repo já tem um teste rodando no Actions).
6. Depois: TypeScript ou banco/login (Firebase).

## Prática segura
Mudança pequena → branch → Pull Request → checagem verde → mesclar → testar o link publicado com cliente fictício. Nunca dado real no repositório.
