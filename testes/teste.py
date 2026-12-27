# Teste simples em Python (roda no GitHub Actions, nao no navegador)
from pathlib import Path
import json

html = Path('index.html').read_text(encoding='utf-8')
assert 'Carteira de Cadastro' in html
assert 'btnProteger' in html
assert 'btnRelatorio' in html
assert 'btnCsv' in html
assert 'calcExpr' in html, 'calculadora nao encontrada'
assert 'btnTroco' in html, 'troco nao encontrado'
assert 'btnDesfazer' in html
assert 'eval(' not in html, 'eval proibido'
assert html.count('const recebido') == 1
man = json.loads(Path('manifest.json').read_text(encoding='utf-8'))
assert 'Órbita' in man['name']
assert Path('assets/icon.svg').exists()
sw = Path('sw.js').read_text(encoding='utf-8')
assert 'manifest.json' in sw
print('OK: Carteira de Cadastro v1.2 presente')
assert html.count('id="desbloqueio"') == 1, 'secao PIN duplicada'
assert html.count('id="visaoCliente"') == 1
assert 'btnSouCliente' in html
assert 'contagem' in html
import sys; sys.path.insert(0, 'testes')
from test_orbita import test_orbita; test_orbita()
