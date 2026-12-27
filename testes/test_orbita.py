from pathlib import Path
R = Path(__file__).resolve().parents[1]
def ler(p): return (R / p).read_text(encoding='utf-8')
def test_orbita():
    js, css, html = ler('orbita.js'), ler('orbita.css'), ler('index.html')
    assert 'orbita.js' in html and 'orbita.css' in html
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
    assert (R / 'login-galactico.svg').exists() and (R / 'clientes-orbita.svg').exists()
    assert 'Órbita' in ler('manifest.json') and 'orbita-v17' in ler('sw.js')
if __name__ == '__main__':
    test_orbita(); print('Órbita OK')
