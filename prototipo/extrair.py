# uv run --with beautifulsoup4 python extrair.py FRONTEND/.next/server/app/pt-BR
from bs4 import BeautifulSoup
from pathlib import Path
import json,sys,re,subprocess,tempfile
front=Path(sys.argv[1]).resolve().parents[3]
out={}
for path in Path(sys.argv[1]).glob('*/*.html'):
    if path.parent.name not in ['lab','blog']:continue
    s=BeautifulSoup(path.read_text(),'html.parser').select_one('.mdx-content')
    if not s:continue
    url='https://v1torres.dev/'+path.parent.name+'/'+path.stem
    for a in s.select('h2 a,h3 a'):a.unwrap()
    charts=iter(['PimSeries','PimClusters','PimExplorer','PimMalmquist'])
    for f in s.select('figure.tn,figure.mdx-chart'):
        key=next(charts) if path.stem=='tcc-pim' else ('TimbrNotch' if path.stem=='timbr' else 'ClusterStudy')
        f.replace_with(s.new_tag('div',attrs={'data-study':key}))
    for a in s.select('a[href]'):
        if a['href'].startswith('/'):a['href']='https://v1torres.dev'+a['href']
        elif a['href'].startswith('#'):a['href']=url+a['href']
    for el in s.select('script,style,button'):el.decompose()
    out[path.stem]=s.decode_contents()
Path('leituras.json').write_text(json.dumps(out,ensure_ascii=False))

app=Path(sys.argv[1])
styles=re.findall(r'href="/_next/([^"]+\.css)"',(app/'lab/tcc-pim.html').read_text())
css="".join((front/'.next'/file).read_text() for file in dict.fromkeys(styles))
css=re.sub(r'@font-face\{[^}]*\}', '',css).replace(':root',':host')
css+=""":host{display:block;--font-geist-mono:M;--font-geist-sans:G;--bg-primary:var(--paper);font:14px/1.5 M;color:#151515}
.reader.mdx-content{width:100%;margin:0;padding:0;display:block;font:14px/1.5 M}
.mdx-content figure{margin:0}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important}}
.tn-states button{min-height:36px}
.mdx-chart button{min-height:32px}
.mdx-chart svg{max-width:100%}"""
Path('estudos.css').write_text(css)
with tempfile.TemporaryDirectory(dir=front) as tmp:
    entry=Path(tmp)/'estudos.tsx'
    notch=(front/'src/components/lab/timbr-notch.tsx').read_text()
    # Inside a shadow root the document listener gets the host as its target.
    (Path(tmp)/'notch.tsx').write_text(notch.replace('e.target as HTMLElement','e.composedPath()[0] as HTMLElement'))
    entry.write_text(Path('estudos.tsx').read_text().replace('./src/components/lab/timbr-notch','./notch').replace('./src/','../src/'))
    subprocess.run(['bun','build',str(entry),'--target=browser','--format=iife','--production','--minify','--outfile',str(Path('estudos.js').resolve())],cwd=front,check=True)
