const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)]
const {projects,posts,notes,texts,copy}=site
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])
const plain=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const view=$('#view'),top_=$('#top'),colophon=$('#colophon'),finder=$('#finder')
const home='https://v1torres.dev'

// ——— conteúdo ———
// One spoken word per project, used wherever the full title would be too long.
const words={'sip-stance':'comentários','sip-central-pesquisas':'pesquisas','sip-coleta':'coleta','sip-relatorios':'relatórios',saep:'saep','geo-estrategia':'rotas','rbac-console':'acesso','infra-aws':'nuvem','tcc-pim':'manaus',timbr:'timbr','operacao-anuncios':'anúncios','trecho-coletor':'trecho',rasc:'rasc'}
const tones={sip:'titanio',innovatis:'salvia',academico:'nevoa',independente:'grafite',colaboracao:'areia'}
const groupNames={sip:'sip',innovatis:'innovatis',academico:'pesquisa',independente:'independente',colaboracao:'colaborações'}
const states=copy.lab.status
// Which reading completes which.
const follows={'sip-stance':'llms-nao-tornam-pipelines-obsoletos','sip-central-pesquisas':'tcc-pim','sip-coleta':'trecho-coletor','sip-relatorios':'sip-stance',saep:'pgvector-default','geo-estrategia':'saep','rbac-console':'infra-aws','infra-aws':'rbac-console','tcc-pim':'sip-central-pesquisas',timbr:'rasc','operacao-anuncios':'agentes-e-testes','trecho-coletor':'sip-coleta',rasc:'timbr','agentes-e-testes':'operacao-anuncios','llms-nao-tornam-pipelines-obsoletos':'sip-stance','econometria-modelo':'tcc-pim','pgvector-default':'saep','slo-busca':'llms-nao-tornam-pipelines-obsoletos'}
const art={'sip-stance':'comments',timbr:'timbr','tcc-pim':'manaus'}
const alt={
 atlantic:'globo pontilhado com a rota de joão pessoa a alicante',
 comments:'mil pontos; 23 deles em destaque, os 2,3% de comentários que passam pelo modelo de linguagem',
 timbr:'três feixes de ondas; só o do meio aumenta de volume',
 manaus:'trajetória de 23 subsetores do polo industrial de manaus entre 2018 e 2023'
}
const chapters=[
 {slug:'sip-stance',lines:['1.210.360 comentários de redes sociais, de janeiro a outubro de 2026.','um modelo especializado lê todos, em 35 ms cada.','só 2,3% sobem para o modelo de linguagem na análise de sentimento.']},
 {slug:'timbr',lines:['um mixer e um equalizador no notch do mac.','cada aplicativo ganha o seu próprio volume.','dá para aumentar um sem mexer nos outros.']},
 {slug:'tcc-pim',lines:['o que os incentivos fiscais devolvem em faturamento e emprego?','cada linha é um dos 23 subsetores do polo industrial de manaus.','cada ponto é um ano, de 2018 a 2023.']}
]
const all=[...projects,...posts,...notes]
const find=slug=>all.find(p=>p.slug===slug)
const isWork=p=>!!p.group
const path=p=>(isWork(p)?'#lab/':'#blog/')+p.slug
const tone=p=>isWork(p)?tones[p.group]:'papel'
const mark=p=>site.marks[p.slug]
const day=s=>new Date(s+'T12:00:00').toLocaleDateString('pt-BR',{day:'numeric',month:'short',year:'numeric'}).replaceAll('.','')
const minutes=p=>Math.max(1,Math.ceil(texts[p.slug].replace(/<[^>]+>/g,' ').trim().split(/\s+/).length/220))
const two=n=>String(n).padStart(2,'0')
const local=href=>{
 const u=new URL(href,home)
 if(u.origin!==home)return href
 const [,kind,slug]=u.pathname.replace(/^\/(pt-BR|es|en)(?=\/|$)/,'').split('/')
 const p=slug&&find(slug)
 if(p)return path(p)
 if(kind==='lab'&&u.hash)return '#lab'
 if(['lab','blog','refs','readme'].includes(kind)&&!slug)return '#'+kind
 return u.href
}
const out=href=>href.startsWith('#')?`href="${href}"`:`href="${esc(href)}" target="_blank" rel="noopener"`
const org=name=>name?`<img class="org" src="${site.orgs[name]}" alt="" width="36" height="36">`:''
const [github,linkedin,email]=['github','linkedin','email'].map(k=>site.profiles.find(p=>p.label===k).url)
const address=email.replace('mailto:','')

// ——— peças ———
function card(p){
 const plate=`<div class="plate">${mark(p)}</div>`
 const kind=art[p.slug]
 return kind
  ?`<div class="card" data-morph><div class="face"><canvas width="960" height="1200" data-art="${kind}" role="img" aria-label="${alt[kind]}"></canvas></div><div class="face back">${plate}</div></div>`
  :`<div class="card" data-morph><div class="face">${plate}</div></div>`
}
const strip=current=>`<nav class="strip" aria-label="os 13 projetos">${projects.map(p=>`<a href="${path(p)}" aria-label="${words[p.slug]}" ${p===current?'aria-current="page"':''}>${mark(p)}<span aria-hidden="true">${words[p.slug]}</span></a>`).join('')}</nav>`
const entry=p=>`<a class="entry rise" href="${path(p)}"><time datetime="${p.date}">${day(p.date)}</time><div class="what"><h3>${p.title}</h3><p>${p.summary}</p></div><span class="arrow" aria-hidden="true">→</span></a>`
const sec=(label,body,{id='',cls='',rail=''}={})=>`<section class="sec g ${cls}" ${id?`id="${id}"`:''}><div class="rail"><h2>${label}</h2>${rail}</div><div class="body">${body}</div></section>`
const head=(title,lead,rail='')=>`<header class="head band g"><h1>${title}</h1><div class="rail">${rail}</div><p class="lead">${lead}</p></header>`

function homePage(){
 const c=copy.home
 const rest=projects.filter(p=>!art[p.slug])
 return `<section class="hero" data-tone="papel">
 <div class="g band"><div class="hero-text"><p>${c.greeting}</p><h1 aria-label="${c.name}">${c.name.split(' ').map(w=>`<span aria-hidden="true">${w}</span>`).join('')}</h1>
 <p class="lead">${c.bio}<a href="#readme">${c.degree}</a>${c.abroad}<a href="#lab">santana inteligência política</a>${c.team}</p>
 <div class="links"><a class="link" href="#lab">projetos</a><a class="link" href="#readme">trajetória</a><a class="link" href="${email}">email</a><a class="link" ${out(linkedin)}>linkedin</a><a class="link" ${out(github)}>github</a></div></div>
 <figure class="print" id="atlas"><div class="card"><div class="face"><canvas width="960" height="1200" data-art="atlantic" role="img" aria-label="${alt.atlantic}"></canvas></div><div class="face back"><img src="${photo}" alt="retrato de vinícius torres"></div></div>
 <figcaption><span data-clocks></span><button class="turn">virar ↻</button></figcaption></figure></div>
 ${strip()}</section>
 ${chapters.map((ch,i)=>{const p=find(ch.slug);return `<section class="chapter" data-tone="${tone(p)}" data-work="${p.slug}"><div class="pin g band">
 <div class="chapter-text"><p class="kicker"><span>${i+1} de ${chapters.length}</span><span>${p.org}</span></p>
 <div class="word-wrap"><h2 class="word" style="--n:${words[p.slug].length}">${words[p.slug]}</h2></div>
 <ol class="beats">${ch.lines.map(l=>`<li>${l}</li>`).join('')}</ol><a class="link" href="${path(p)}">${p.group==='academico'?'ler a pesquisa':'abrir o projeto'} →</a></div>
 <figure class="print"><a href="${path(p)}" tabindex="-1" aria-hidden="true">${card(p)}</a><figcaption aria-hidden="true"><span data-note></span></figcaption></figure></div></section>`}).join('')}
 <div class="after" data-tone="papel"><section class="open band"><h2 class="big">outros trabalhos</h2><div class="wall">${rest.map(p=>`<a class="tile rise" data-tone="${tone(p)}" data-work="${p.slug}" href="${path(p)}"><div class="thumb" data-morph>${mark(p)}</div><div><h3>${words[p.slug]}</h3><small>${short[p.slug]}</small></div></a>`).join('')}</div></section>
 <section class="open band"><h2 class="big">últimos textos</h2>${[...posts,...notes].slice(0,3).map(entry).join('')}<div class="links"><a class="link" href="#blog">todos os textos</a></div></section></div>`
}
const short={'sip-central-pesquisas':'agregação e projeção eleitoral','sip-coleta':'instagram, facebook e mídia paga','sip-relatorios':'ronda diária, semanal e tracking',saep:'busca em emendas parlamentares','geo-estrategia':'rotas e cobertura territorial','rbac-console':'quem acessa o quê, com auditoria','infra-aws':'rede isolada e deploy automático','operacao-anuncios':'aluguel por temporada, ponta a ponta','trecho-coletor':'um coletor no navegador',rasc:'primeiro uso de um app para mac'}

function workPage(p){
 const i=projects.indexOf(p),n=projects.length,word=words[p.slug]
 const before=projects[(i+n-1)%n],next=projects[(i+1)%n]
 const note=isWork(p)&&art[p.slug]
 return `<article><section class="cover" data-tone="${tone(p)}" data-work="${p.slug}"><div class="g band"><div class="cover-text">
 <p class="kicker"><span>${two(i+1)} / ${n}</span><span>${p.org}</span></p>
 <h1><span class="word" style="--n:${word.length}">${word}</span> <span class="full">${p.title}</span></h1><p class="lead">${p.summary}</p>
 <nav class="pager" aria-label="projeto anterior e próximo"><a href="${path(before)}" aria-label="anterior: ${words[before.slug]}" data-step="-1">←</a><a href="${path(next)}" aria-label="próximo: ${words[next.slug]}" data-step="1">→</a></nav></div>
 <figure class="print">${card(p)}<figcaption><span data-note>${note?'':p.period}</span>${note?'<button class="turn">virar ↻</button>':`<span>${states[p.status]}</span>`}</figcaption></figure></div>${strip(p)}</section>
 ${sec('ficha',`${p.metrics?`<dl class="metrics">${p.metrics.map(m=>`<div class="rise"><dt>${m.label}</dt><dd>${m.value}</dd></div>`).join('')}</dl>`:''}<dl class="sheet">
 <div><dt>papel</dt><dd>${p.role}</dd></div><div><dt>período</dt><dd>${p.period}</dd></div><div><dt>situação</dt><dd>${states[p.status]}</dd></div><div><dt>stack</dt><dd>${p.stack.join(', ')}</dd></div>
 ${p.links?`<div><dt>links</dt><dd class="links">${p.links.map(l=>{const h=local(l.href);return `<a class="link" ${out(h)}>${l.label} ${h[0]==='#'?'→':'↗'}</a>`}).join('')}</dd></div>`:''}</dl>`)}
 ${reading(p)}</article>${nextUp(p)}`
}
const postPage=p=>`<article><header class="head band g"><h1 class="long">${p.title}</h1><div class="rail"><p>${p.date<'2026-02'||notes.includes(p)?'nota':'artigo'} · ${day(p.date)}</p><p>${minutes(p)} min de leitura</p></div><p class="lead">${p.summary}</p></header>${reading(p)}</article>${nextUp(p)}`
function reading(p){
 const heads=(texts[p.slug].match(/<h2/g)||[]).length
 return `<section class="sec g reading"><div class="rail">${heads>2?`<nav id="toc" aria-label="capítulos"></nav><select id="chapters" aria-label="ir para o capítulo"></select>`:`<h2>${isWork(p)?'sobre o trabalho':'texto'}</h2>`}</div>
 <div class="story">${texts[p.slug]}<p class="after-read"><a class="link" ${out(`${home}/pt-BR/${isWork(p)?'lab':'blog'}/${p.slug}`)}>esta página no site publicado ↗</a><button class="link" data-up>voltar ao topo ↑</button></p></div></section>`
}
function nextUp(p){
 const q=find(follows[p.slug])
 return isWork(q)
  ?`<a class="next" data-tone="${tone(q)}" data-work="${q.slug}" href="${path(q)}"><div class="g band"><p class="label">continue por aqui</p><h2 class="word" style="--n:${words[q.slug].length}">${words[q.slug]}</h2><div class="thumb" data-morph>${mark(q)}</div><p class="sub"><span>${q.title}</span><span class="arrow" aria-hidden="true">→</span></p></div></a>`
  :`<a class="next" data-tone="nevoa" href="${path(q)}"><div class="g band"><p class="label">continue por aqui</p><h2 class="title">${q.title}</h2><p class="sub"><span>${minutes(q)} min de leitura</span><span class="arrow" aria-hidden="true">→</span></p></div></a>`
}

const row=p=>{
 const m=p.metrics?.[p.slug==='sip-central-pesquisas'?1:0],own=!site.groups[p.group].name.includes('santana')&&p.group!=='innovatis'
 return `<a class="row rise" data-work="${p.slug}" href="${path(p)}"><div class="thumb" data-morph>${mark(p)}</div><div class="what"><h3>${p.title}</h3>${own?`<p>${p.org}</p>`:''}</div><div class="fact"><div>${m?`<b>${m.value}</b>${m.label}`:states[p.status]}</div><span class="arrow" aria-hidden="true">→</span></div></a>`
}
let labGroup=''
function labPage(){
 const keys=Object.keys(site.groups)
 return `${head('lab',copy.lab.description,`<p>${projects.length} projetos</p>`)}
 <div class="band g"><div class="filters pick" role="group" aria-label="filtrar por área">${[['','todos',projects.length],...keys.map(k=>[k,groupNames[k],projects.filter(p=>p.group===k).length])].map(([k,l,n])=>`<button data-group="${k}" aria-pressed="${k===labGroup}">${l}<sup>${n}</sup></button>`).join('')}</div></div>
 ${keys.map(k=>{const g=site.groups[k];return sec(g.name,projects.filter(p=>p.group===k).map(row).join(''),{id:'g-'+k,cls:'brief',rail:`<p>${g.role}<br>${g.period}</p><p>${g.note}</p>`})}).join('')}`
}
function filterLab(){
 for(const b of $$('[data-group]')){b.setAttribute('aria-pressed',b.dataset.group===labGroup)}
 for(const s of $$('.brief'))s.hidden=!!labGroup&&s.id!=='g-'+labGroup
}

function readmePage(){
 const c=copy.readme,b=c.bio
 const year=site.github,lead=new Date(year.first+'T12:00:00').getDay()
 return `${head('readme',c.description,'<p>joão pessoa → alicante</p>')}
 <section class="sec g"><div class="rail"><figure class="portrait"><img src="${photo}" alt="retrato de vinícius torres" width="640" height="800"></figure></div><div class="body prose"><p>${b.content}</p><p>${b.contentMore}</p><p>${b.engineering}</p><p>${b.method} <a href="#lab/sip-stance">${b.case} →</a></p></div></section>
 ${sec(c.path.title,`<ol class="path">${site.path.map(p=>{const h=p.href&&local(p.href);return `<li class="rise"><div class="when">${org(p.mark)}<span>${p.period}</span></div><div class="what"><h3>${h?`<a ${out(h)}>${p.org} ${h[0]==='#'?'→':'↗'}</a>`:p.org}</h3><p>${p.role}</p>${p.note?`<p class="note">${p.note}</p>`:''}</div></li>`}).join('')}</ol>`,{id:'trajetoria'})}
 ${sec(c.stack.title,`<dl class="sheet">${site.stack.map(s=>`<div><dt>${s.label}</dt><dd>${s.items.join(', ')}</dd></div>`).join('')}</dl>`,{rail:`<p>${c.stack.description}</p>`})}
 ${sec(c.github.title,`<a class="link" ${out(github)}>${year.total.toLocaleString('pt-BR')} contribuições em ${year.year} ↗</a><div class="year-scroll" tabindex="0" role="img" aria-label="contribuições por dia em ${year.year}"><div class="year">${'<i data-l="x"></i>'.repeat(lead)}${[...year.levels].map(l=>`<i data-l="${l}"></i>`).join('')}</div></div>`)}
 ${sec(c.principles.title,`<ol class="principles">${c.principles.items.map(t=>`<li class="rise">${t}</li>`).join('')}</ol><a class="link" href="#blog/agentes-e-testes">${c.principles.link} →</a>`)}
 ${sec(c.languages.title,`<ul>${c.languages.items.map(t=>`<li>${t}</li>`).join('')}</ul><p class="cert">${c.languages.certificate.title}<br><span class="mute">${c.languages.certificate.issued} · ${c.languages.certificate.code}</span></p><a class="link" ${out(home+'/cambridge-fce-b2.webp')}>${c.languages.certificate.open} ↗</a>`)}`
}

function blogPage(){
 const c=copy.blog
 return `${head('blog',c.description)}${sec(c.articles.title,posts.map(entry).join(''),{rail:`<p>${c.articles.description}</p>`})}${sec(c.notes.title,notes.map(entry).join(''),{rail:`<p>${c.notes.description}</p>`})}`
}

const ref={q:'',cat:'',sort:'year'}
function refsPage(){
 const c=copy.refs,cats=[...new Set(site.refs.map(r=>r.category))]
 return `${head('refs',c.description,`<p>${site.refs.length} referências</p>`)}<section class="sec g"><div class="rail"><h2>biblioteca</h2><p id="found" role="status"></p></div><div class="body"><div class="controls"><label><span class="sr">buscar nas referências</span><input type="search" id="refq" autocomplete="off" placeholder="${c.search}" value="${esc(ref.q)}"></label><label class="sort"><span class="sr">${c.sort}</span><select id="refsort">${[['year','mais recentes'],['title','título'],['author','autor']].map(([v,l])=>`<option value="${v}" ${v===ref.sort?'selected':''}>${l}</option>`).join('')}</select></label>
 <div class="filters" role="group" aria-label="filtrar por tipo">${[['','tudo'],...cats.map(k=>[k,c.categories[k]])].map(([k,l])=>`<button data-cat="${k}">${l}<sup>${k?site.refs.filter(r=>r.category===k).length:site.refs.length}</sup></button>`).join('')}</div></div><div id="shelf"></div></div></section>`
}
function shelve(){
 const q=plain(ref.q.trim())
 const hits=site.refs.filter(r=>(!ref.cat||r.category===ref.cat)&&plain([r.title,r.author,r.year,r.description,...r.tags].join(' ')).includes(q))
   .sort((a,b)=>ref.sort==='year'?b.year-a.year||a.title.localeCompare(b.title):a[ref.sort].localeCompare(b[ref.sort]))
 for(const b of $$('[data-cat]'))b.setAttribute('aria-pressed',b.dataset.cat===ref.cat)
 $('#found').textContent=hits.length===site.refs.length?'':hits.length+(hits.length===1?' resultado':' resultados')
 $('#shelf').innerHTML=hits.map(r=>`<a class="entry" ${out(r.url)}><span class="when">${r.year}<br>${esc(r.author)}</span><div class="what"><h3>${r.title}</h3><p>${r.description}</p></div><span class="arrow" aria-hidden="true">↗</span></a>`).join('')||`<p class="empty">${copy.refs.empty} <button class="link" data-clear>${copy.refs.clear}</button></p>`
}

function nowPage(){
 const marks=[`<img class="org" src="${site.orgs.ua}" alt="">`,mark(find('sip-stance')),mark(find('timbr'))]
 const links=[['#readme','ver a trajetória'],['#lab','ver os projetos'],['#lab/timbr','abrir o timbr']]
 return `${head('agora',copy.home.now.description+'.',`<p>${copy.readme.now.edition}</p><p>alicante, espanha</p>`)}${sec('neste mês',`<ol class="bulletin">${site.now.map((t,i)=>`<li class="rise"><div class="thumb">${marks[i]}</div><div class="what"><p class="big">${t}</p><a class="link" href="${links[i][0]}">${links[i][1]} →</a></div></li>`).join('')}</ol>`)}${sec('último texto',entry(posts[0]))}`
}

colophon.innerHTML=`<div class="g band"><h2 class="sr">contato</h2><div class="mail"><a href="${email}">${address}</a><button class="link" id="copymail">copiar endereço</button></div>
<div class="links"><a class="link" ${out(linkedin)}>linkedin ↗</a><a class="link" ${out(github)}>github ↗</a><a class="link" ${out(home+'/cv.pdf')}>currículo em pdf ↗</a></div>
<p class="credit"><span>publicado por ›v1_</span><span data-clocks></span><button data-up>topo ↑</button></p></div>`

// ——— rotas ———
const pages={inicio:homePage,readme:readmePage,lab:labPage,blog:blogPage,refs:refsPage,agora:nowPage}
const alias={sip:'lab/sip-stance',manaus:'lab/tcc-pim',arquivo:'lab'}
function resolve(hash){
 let key=decodeURIComponent(hash.replace(/^#/,''))||'inicio'
 key=alias[key]||key
 if(key==='timbr')key='lab/timbr'
 const [kind,slug]=key.split('/')
 if(slug){const p=find(slug);if(p&&path(p)==='#'+key)return {kind,p}}
 return pages[kind]&&!slug?{kind}:{kind:'inicio',lost:key!=='inicio'}
}
$('#nav').innerHTML=['readme','lab','blog','refs','agora'].map(k=>`<a href="#${k}">${k}</a>`).join('')

let route,chapterPrints=[],cover
function render(played){
 if(finder.open)finder.close()
 estudos.clear()
 for(const a of [...prints])a.off()
 route=resolve(location.hash)
 const {kind,p}=route
 view.innerHTML=p?(isWork(p)?workPage(p):postPage(p)):pages[kind]()
 view.dataset.tone=p||kind!=='inicio'?'papel':''
 document.title=(p?(isWork(p)?words[p.slug]:p.title)+' · ':kind==='inicio'?'':kind+' · ')+'vinícius torres'
 for(const a of $$('#nav a')){if(a.hash==='#'+kind)a.setAttribute('aria-current',p?'true':'page');else a.removeAttribute('aria-current')}
 chapterPrints=[];cover=null
 for(const c of $$('canvas[data-art]',view)){
   const a=mountPrint(c,c.dataset.art),ch=c.closest('.chapter')
   if(ch)chapterPrints.push({a,ch,beats:$$('.beats li',ch),note:$('[data-note]',ch)})
   else{cover=a;if(p){if(played)a.set(1);else a.play()}}
 }
 if(kind==='lab'&&!p)filterLab()
 if(kind==='refs')shelve()
 if($('.story'))furnish(p)
 watch();clock();measure()
 if(route.lost)$('#say').textContent='essa página não existe. você está no início.'
}

// ——— observação e miniaturas ———
const eye=new IntersectionObserver(list=>{for(const {target:t,isIntersecting:on} of list){
 t.toggleAttribute('data-live',on)
 if(on&&!t.hasAttribute('data-seen')){t.setAttribute('data-seen','');if(t.matches('.project-mark'))setTimeout(()=>t.setAttribute('data-settled',''),1300)}
}})
function watch(){
 eye.disconnect()
 for(const t of $$('.project-mark,.reveal,.rise',view))eye.observe(t)
 for(const m of $$('.project-mark',view)){
   const box=m.closest('a,.print')||m;let timer
   const play=()=>{if(reduced.matches)return;clearTimeout(timer);m.setAttribute('data-hot','');timer=setTimeout(()=>m.removeAttribute('data-hot'),2400)}
   for(const e of ['pointerenter','focus','pointerdown'])box.addEventListener(e,play)
   box.addEventListener('pointermove',e=>{
     if(e.pointerType==='touch'||reduced.matches)return
     const r=box.getBoundingClientRect()
     m.style.setProperty('--mx',(8*((e.clientX-r.left)/r.width-.5)).toFixed(2));m.style.setProperty('--my',(8*((e.clientY-r.top)/r.height-.5)).toFixed(2))
   })
   box.addEventListener('pointerleave',()=>{m.style.setProperty('--mx',0);m.style.setProperty('--my',0)})
 }
}

// ——— rolagem ———
const pinned=matchMedia('(min-height:580px) and (prefers-reduced-motion:no-preference)')
let lastY=0,queued=false,heads=[]
function measure(){
 queued=false
 const y=scrollY,vh=innerHeight
 const delta=y-lastY
 if(y<80)top_.removeAttribute('data-away')
 else if(Math.abs(delta)>6)top_.toggleAttribute('data-away',delta>0)
 if(Math.abs(delta)>6||y<80)lastY=y
 // The header borrows the colour of whatever is under it.
 let under='papel'
 for(const el of $$('[data-tone]',view).concat(colophon)){if(!el.dataset.tone||el.matches('.tile'))continue;const r=el.getBoundingClientRect();if(r.top<=30&&r.bottom>30)under=el.dataset.tone}
 if(top_.dataset.tone!==under){top_.dataset.tone=under;$('meta[name=theme-color]').content=getComputedStyle(top_).getPropertyValue('--paper').trim()}
 for(const {a,ch,beats} of chapterPrints){
   const r=ch.getBoundingClientRect()
   if(r.bottom<-vh*.2||r.top>vh*1.2)continue
   const travel=r.height-2*vh
   const p=pinned.matches?clamp((vh*.28-r.top)/(travel+vh*.28)):1
   a.set(p)
   beats.forEach((b,i)=>b.toggleAttribute('data-on',p>=[.02,.36,.68][i]))
 }
 if(cover&&route.kind==='inicio'&&!reduced.matches&&y<vh*1.1){const turn=Math.round(-.34*y/vh*110)/110;if(turn!==cover.s.turn){cover.s.turn=turn;cover.touch()}}
 const read=$('.reading')
 if(read){
   const r=read.getBoundingClientRect()
   $('#progress').style.transform=`scaleX(${(start=>clamp((start-r.top)/(r.height+start-vh*.5)))(Math.min(vh*.5,r.top+y))})`
   if(heads.length){
     const now=Math.max(0,heads.filter(h=>h.getBoundingClientRect().top<vh*.34).length-1)
     $$('#toc a').forEach((a,i)=>{if(i===now){if(!a.hasAttribute('aria-current')){a.setAttribute('aria-current','true');const t=$('#toc');if(t.scrollHeight>t.clientHeight)t.scrollTop=a.offsetTop-t.clientHeight/2}}else a.removeAttribute('aria-current')})
     const pick=$('#chapters');if(document.activeElement!==pick)pick.selectedIndex=now
   }
 }else $('#progress').style.transform='scaleX(0)'
}
const queue=()=>{if(!queued){queued=true;requestAnimationFrame(measure)}}
// The thirteen drawings hold their breath while the page moves, so scrolling stays smooth on slow machines.
let resting
addEventListener('scroll',()=>{queue();const st=$('.strip');if(st)st.dataset.hold='';clearTimeout(resting);resting=setTimeout(()=>{for(const st of $$('[data-hold]'))st.removeAttribute('data-hold')},140)},{passive:true});addEventListener('resize',queue)
pinned.addEventListener('change',queue)
function glide(el){
 el.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'})
 el.tabIndex=-1;el.focus({preventScroll:true})
}
const rise=()=>{scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'});const h=$('h1',view);h.tabIndex=-1;h.focus({preventScroll:true})}

// ——— leitura ———
function furnish(p){
 const story=$('.story')
 estudos.mount(studyCSS);dressStudies()
 for(const a of $$('a[href]',story)){
   if(a.closest('.after-read'))continue
   const u=new URL(a.href),own=u.origin===home&&u.pathname.endsWith('/'+p.slug)
   if(own&&u.hash){a.dataset.jump=decodeURIComponent(u.hash.slice(1));a.removeAttribute('target');continue}
   const to=local(a.href)
   a.setAttribute('href',to)
   if(to[0]!=='#'){a.target='_blank';a.rel='noopener'}
 }
 for(const pre of $$('pre[data-language]',story)){
   const box=pre.closest('figure')||pre.parentElement
   box.classList.add('code')
   let tools=$('.code-tools',box)
   if(!tools){tools=document.createElement('div');tools.className='code-tools';tools.innerHTML=`<span>${esc(pre.dataset.language)}</span>`;pre.before(tools)}
   const b=document.createElement('button');b.textContent='copiar';tools.append(b)
   b.onclick=()=>copyText(pre.textContent,b,pre)
 }
 for(const el of $$('pre,.mdx-table-scroll',story)){if(el.scrollWidth>el.clientWidth+1){el.tabIndex=0;el.setAttribute('role','region');el.setAttribute('aria-label',el.matches('pre')?'bloco de código':'tabela com rolagem horizontal')}}
 heads=$('#toc')?$$('h2',story):[]
 if(heads.length){
   $('#toc').innerHTML=heads.map((h,i)=>`<a href="${path(p)}" data-head="${i}"><span>${h.textContent}</span></a>`).join('')
   const pick=$('#chapters')
   heads.forEach((h,i)=>pick.add(new Option(`${i+1}. ${h.textContent}`)))
   pick.onchange=()=>glide(heads[pick.selectedIndex])
 }
}
function dressStudies(){const dark=document.documentElement.dataset.theme==='dark';for(const n of $$('[data-study]'))n.shadowRoot?.querySelector('.reader')?.classList.toggle('dark',dark)}
async function copyText(text,button,node){
 const label=button.textContent
 try{await navigator.clipboard.writeText(text);button.textContent='copiado ✓';$('#say').textContent='copiado'}
 catch{const r=document.createRange();r.selectNodeContents(node);const s=getSelection();s.removeAllRanges();s.addRange(r);button.textContent='texto selecionado'}
 setTimeout(()=>{button.textContent=label;$('#say').textContent=''},2200)
}

// ——— índice ———
const listing=()=>[
 ...[['inicio','início'],['readme','quem sou e trajetória'],['lab','projetos'],['blog','textos'],['refs','biblioteca'],['agora','o que estou fazendo']].map(([k,l])=>({group:'páginas',url:'#'+k,label:k==='inicio'?'início':k,kind:k==='inicio'?'':l,text:k+' '+l})),
 ...projects.map(p=>({group:'projetos',url:path(p),label:words[p.slug],kind:groupNames[p.group],svg:mark(p),text:[words[p.slug],p.title,p.org,p.summary,...p.stack].join(' ')})),
 ...[...posts,...notes].map(p=>({group:'textos',url:path(p),label:p.title,kind:day(p.date),text:[p.title,p.summary,...p.tags].join(' ')})),
 ...[['linkedin',linkedin],['github',github],['currículo',home+'/cv.pdf'],['email',email]].map(([l,u])=>({group:'contato',url:u,label:l,kind:l==='email'?address:'↗',text:l+' contato cv'}))
]
let hits=[],chosen=0
function openFinder(){
 if(finder.open)return
 finder.innerHTML=`<form class="ask" role="search"><input type="search" id="ask" autocomplete="off" spellcheck="false" placeholder="projeto, texto, tecnologia" aria-label="buscar no portfólio" role="combobox" aria-expanded="true" aria-controls="hits" aria-autocomplete="list"><button type="button" data-close>fechar</button></form><div id="hits" role="listbox" aria-label="resultados"></div>`
 const ask=$('#ask')
 ask.oninput=()=>seek(ask.value)
 $('form',finder).onsubmit=e=>{e.preventDefault();$(`#hit-${chosen}`)?.click()}
 ask.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();finder.close();return}if(!['ArrowDown','ArrowUp'].includes(e.key)||!hits.length)return;e.preventDefault();choose((chosen+(e.key==='ArrowDown'?1:-1)+hits.length)%hits.length,true)}
 seek('');finder.showModal()
 // On a phone the keyboard would cover the pages; let the person ask for it.
 if(matchMedia('(hover:hover)').matches)ask.focus();else{finder.tabIndex=-1;finder.focus()}
}
function seek(q){
 const terms=plain(q.trim()).split(/\s+/)
 hits=listing().filter(h=>{const t=plain(h.text);return terms.every(x=>t.includes(x))})
 if(q.trim())hits.sort((a,b)=>plain(b.label).startsWith(terms[0])-plain(a.label).startsWith(terms[0])||0)
 let group=''
 $('#hits').innerHTML=hits.map((h,i)=>{const title=!q.trim()&&h.group!==group?`<h2 role="presentation">${group=h.group}</h2>`:'';return `${title}<a id="hit-${i}" role="option" tabindex="-1" ${h.url.startsWith('mailto')?`href="${h.url}"`:out(h.url)}>${h.svg?h.svg.replace('<svg ','<svg data-seen data-settled '):'<span></span>'}<span>${h.label}</span><small>${h.kind}</small></a>`}).join('')||'<p class="empty">nada com esse termo. tente uma tecnologia, um projeto ou um assunto.</p>'
 $('#say').textContent=q.trim()?hits.length+' resultados':''
 choose(0)
}
function choose(i,scroll){
 chosen=i
 $$('#hits a').forEach((a,n)=>a.setAttribute('aria-selected',n===i))
 const a=$(`#hit-${i}`);if(a){$('#ask').setAttribute('aria-activedescendant',a.id);if(scroll)a.scrollIntoView({block:'nearest'})}
}
finder.addEventListener('pointermove',e=>{const a=e.target.closest('#hits a');if(a&&a.id!=='hit-'+chosen)choose(+a.id.slice(4))})
finder.addEventListener('click',e=>{if(e.target===finder||e.target.closest('[data-close],#hits a'))finder.close()})

// ——— navegação ———
history.scrollRestoration='manual'
const spots=new Map()
let here=location.hash,followed=false
function morphable(slug){return slug&&$$(`[data-work="${slug}"]`,view).map(w=>$('[data-morph]',w)).find(m=>{if(!m)return false;const r=m.getBoundingClientRect();return r.bottom>60&&r.top<innerHeight-40})}
addEventListener('hashchange',()=>{
 if(location.hash===here)return
 spots.set(here,scrollY)
 const from=route.p&&isWork(route.p)?route.p.slug:null
 const target=resolve(location.hash).p
 const back=!followed
 followed=false;here=location.hash
 const slug=target&&isWork(target)&&morphable(target.slug)?target.slug:from
 const source=morphable(slug)
 if(source)source.style.viewTransitionName='work'
 const change=()=>{
   if(source)source.style.viewTransitionName=''
   render(!!source&&slug===target?.slug)
   scrollTo({top:back?spots.get(here)||0:0,behavior:'instant'});lastY=scrollY;top_.removeAttribute('data-away');measure();paintVisible()
   const sink=source&&morphable(slug)
   if(sink)sink.style.viewTransitionName='work'
   const h=$('h1',view);h.tabIndex=-1;h.focus({preventScroll:true})
   return sink
 }
 if(!document.startViewTransition||reduced.matches){const s=change();if(s)s.style.viewTransitionName='';return}
 let sink
 const t=document.startViewTransition(()=>{sink=change()})
 t.finished.finally(()=>{if(sink)sink.style.viewTransitionName=''})
})
document.addEventListener('click',e=>{
 const el=e.target.closest('a,button');if(!el)return
 if(el.dataset.head){e.preventDefault();glide(heads[el.dataset.head]);return}
 if(el.dataset.jump){e.preventDefault();const t=document.getElementById(el.dataset.jump);if(t)glide(t);return}
 if('up' in el.dataset){rise();return}
 if('group' in el.dataset){labGroup=el.dataset.group;filterLab();queue();return}
 if('cat' in el.dataset){ref.cat=el.dataset.cat;shelve();return}
 if('clear' in el.dataset){ref.q=ref.cat='';$('#refq').value='';shelve();$('#refq').focus();return}
 if(el.matches('.turn')){flip(el.closest('.print'));return}
 if(el.matches('a')&&el.getAttribute('href')?.startsWith('#')&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey){
   if(resolve(el.hash).kind===route.kind&&resolve(el.hash).p===route.p){e.preventDefault();rise()}
   else followed=true
 }
})
view.addEventListener('click',e=>{const c=e.target.closest('.card');if(c&&!c.closest('a')&&$('.back',c)&&e.target.closest('canvas,img,.plate'))flip(c.closest('.print'))})
function flip(print){
 const turned=print.toggleAttribute('data-flipped'),faces=$$('.face',print)
 faces.forEach((f,i)=>f.setAttribute('aria-hidden',String(!!i!==turned)))
 $('#say').textContent=print.id==='atlas'?(turned?'retrato':'globo'):(turned?'miniatura do projeto':'imagem do projeto')
}
view.addEventListener('input',e=>{if(e.target.id==='refq'){ref.q=e.target.value;shelve()}if(e.target.id==='refsort'){ref.sort=e.target.value;shelve()}})
// The Manaus print answers with the name of the trajectory under the pointer.
view.addEventListener('pointermove',e=>{
 const box=e.target.closest('.print'),c=box&&$('canvas[data-art=manaus]',box);if(!c)return
 requestAnimationFrame(()=>{const a=[...prints].find(a=>a.canvas===c),n=$('[data-note]',box);if(n&&a)n.textContent=a.s.near?.name.toLowerCase()||''})
})
view.addEventListener('pointerout',e=>{const box=e.target.closest?.('.print');if(box&&!box.contains(e.relatedTarget)&&$('canvas[data-art=manaus]',box))$('[data-note]',box).textContent=''})
addEventListener('keydown',e=>{
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();finder.open?finder.close():openFinder();return}
 if(finder.open||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return
 const step={ArrowLeft:-1,ArrowRight:1}[e.key]
 if(step&&route.p&&isWork(route.p)&&scrollY<innerHeight*.6&&!e.target.closest('input,select,[role=tab],[tabindex="0"]'))$(`[data-step="${step}"]`).click()
})
$('#index').onclick=openFinder
$('#skip').onclick=()=>{view.tabIndex=-1;view.focus()}
$('#copymail').onclick=e=>copyText(address,e.currentTarget,$('.mail a'))

// ——— tema e relógios ———
function theme(dark){
 if(dark)document.documentElement.dataset.theme='dark';else delete document.documentElement.dataset.theme
 $('#theme').setAttribute('aria-pressed',dark)
 dressStudies()
 $('meta[name=theme-color]').content=getComputedStyle(top_).getPropertyValue('--paper').trim()
}
$('#theme').onclick=()=>{const dark=document.documentElement.dataset.theme!=='dark';theme(dark);try{localStorage.setItem('v3-tema',dark?'escuro':'claro')}catch{}}
function clock(){
 const at=z=>new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',timeZone:z})
 const text=`alicante ${at('Europe/Madrid')} · joão pessoa ${at('America/Fortaleza')}`
 for(const el of $$('[data-clocks]'))if(el.textContent!==text)el.textContent=text
}
setInterval(clock,5000)
addEventListener('pagehide',()=>{try{sessionStorage.setItem('v3-lugar',JSON.stringify([location.hash,scrollY]))}catch{}})

render()
theme(document.documentElement.dataset.theme==='dark')
if(performance.getEntriesByType('navigation')[0]?.type==='reload'){try{const [h,y]=JSON.parse(sessionStorage.getItem('v3-lugar'));if(h===location.hash){scrollTo({top:y,behavior:'instant'});lastY=y;measure()}}catch{}}
document.fonts.load('27px M').then(()=>document.fonts.load('500 150px G')).then(()=>{for(const a of prints)a.touch()})
