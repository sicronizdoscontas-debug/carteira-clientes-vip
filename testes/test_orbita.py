from pathlib import Path
R = Path(__file__).resolve().parents[1]
def ler(p): return (R / p).read_text(encoding='utf-8')
def test_orbita():
    js, css, html = ler('js/orbita.js'), ler('css/orbita.css'), ler('index.html')
    assert 'js/orbita.js' in html and 'css/orbita.css' in html and 'js/entrada-unica.js' in html
    for pasta in ['css', 'js', 'assets', 'docs', 'supabase', 'testes']:
        assert (R / pasta).is_dir(), pasta
    for plano in ['horario','diario','semanal','quinzenal','mensal','trimestral','semestral','anual','personalizado']:
        assert plano in js, plano
    for cor in ['verde','amarelo','laranja','vermelho','preto','azul']:
        assert cor in js and ('orb-' + cor) in css, cor
    for pessoa in ['Amigo','Lindo','Vizinho','Louco','Primo']:
        assert pessoa in js, pessoa
    for termo in ['preserva','WhatsApp','orbita-financeiro.csv','Notification','Supabase','desconectado']:
        assert termo.lower() in js.lower(), termo
    sql = ler('supabase/orbita-schema.sql')
    assert 'enable row level security' in sql and 'auth.uid()' in sql and 'from anon' in sql
    assert 'nunca a service_role' in js  # nunca chave secreta no navegador
    assert (R / 'assets/login-galactico.svg').exists() and (R / 'assets/clientes-orbita.svg').exists()
    assert 'assets/login-galactico.svg' in js and 'assets/clientes-orbita.svg' in js
    assert 'Órbita' in ler('manifest.json') and 'orbita-v18' in ler('sw.js')
    assert 'data-aba' in js and 'data-aba' in css  # menu em abas / duas colunas
if __name__ == '__main__':
    test_orbita(); print('Órbita OK')
