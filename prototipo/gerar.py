"""Monta o index.html offline a partir das fontes desta pasta. Uso: python3 gerar.py"""
from pathlib import Path
import base64, json, re

root = Path(__file__).resolve().parent
front = root.parent / 'frontend'
b64 = lambda path: base64.b64encode(path.read_bytes()).decode()
raw = lambda name: (root / name).read_text()
script = lambda text: re.sub(r'</(script)', r'<\\/\1', text, flags=re.I)
js = lambda value: json.dumps(value, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')

site = json.loads(raw('dados.json'))
marks = {re.search('data-mark="([^"]+)"', svg)[1]: svg for svg in raw('marcas.svg').splitlines()[1:-1]}
trail = re.findall(r"\{slug:'([^']+)'", raw('roteiro.js'))
slugs = [p['slug'] for p in site['projects']]
assert sorted(trail) == sorted(slugs) == sorted(marks), 'roteiro.js, dados.json e marcas.svg precisam ter os mesmos trabalhos'
site['marks'] = marks
site['certificate'] = 'data:image/webp;base64,' + b64(front / 'public/cambridge-fce-b2.webp')
site['texts'] = json.loads(raw('leituras.json'))


def reading_time(slug):
    """Same count as the published site (lib/utils.ts), so both say the same number."""
    mdx = next((front / 'src/content').glob(f'*/{slug}.mdx')).read_text()
    _, meta, body = mdx.split('---\n', 2)
    said = re.search(r'^readingTime: (\d+)', meta, re.M)
    return int(said[1]) if said else -(-len(body.split()) // 200)


site['minutes'] = {slug: reading_time(slug) for slug in site['texts']}
site['orgs'] = {p.stem: 'data:image/png;base64,' + b64(p) for p in sorted((front / 'public/marks').glob('*.png'))}
year = json.loads((front / 'src/data/github-2026.json').read_text())
snapshot = '2026-12-16'  # Date of the checked-in year, not the build date.
site['github'] = {'snapshot': snapshot, 'total': year['total'], 'year': year['year'], 'first': year['days'][0]['date'],
                  'levels': [d['level'] if d['date'] <= snapshot else 'x' for d in year['days']]}
missing = [p['slug'] for p in site['projects'] + site['posts'] + site['notes'] if p['slug'] not in site['texts']]
assert not missing, f'sem leitura: {missing}'

parts = {
    'sans': b64(root / 'geist-latin.woff2'), 'mono': b64(root / 'geist-mono-latin.woff2'),
    'photo': b64(front / 'public/portrait.webp'), 'land': b64(front / 'public/atlantic-land.bin'),
    'site': js(site), 'obs': (front / 'src/data/pim-obs.json').read_text().strip(),
    'studycss': js(raw('estudos.css')), 'studies': script(raw('estudos.js')),
    'markcss': (front / 'src/app/marks.css').read_text(), 'css': raw('v3.css') + '\n' + raw('perfil.css') + '\n' + raw('agora.css') + '\n' + raw('miniaturas.css'),
    'script': raw('roteiro.js'), 'art': raw('artes.js'), 'app': raw('miniaturas.js') + '\n' + raw('perfil.js') + '\n' + raw('agora.js') + '\n' + raw('v3.js'),
}
page = re.sub(r'@@(\w+)@@', lambda m: parts[m[1]], raw('modelo.html'))
(root / 'index.html').write_text(page)
print(f'index.html · {len(page.encode()) / 1024:.0f} KB · {len(trail)} projetos')
