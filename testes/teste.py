# Teste simples em Python (roda no GitHub Actions, nao no navegador)
from pathlib import Path

html = Path('index.html').read_text(encoding='utf-8')
assert 'Carteira de Cadastro' in html, 'titulo novo nao encontrado'
assert 'btnProteger' in html, 'botao PIN nao encontrado'
assert 'btnRelatorio' in html, 'relatorio nao encontrado'
assert 'btnCsv' in html, 'CSV nao encontrado'
assert html.count('const recebido') == 1, 'trecho duplicado do grafico'
print('OK: Carteira de Cadastro presente e sem duplicacao conhecida')
