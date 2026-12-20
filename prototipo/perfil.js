// The profile and the projects share the same records, but each entry has its own way in.
// When each place started and ended, from the person and the published cv. null is today; a year alone is a month
// nobody wrote down; '?' is the unrecorded point of 2021 where one job gave way to the next.
const dates={ua:['2026-09','2027-09'],sip:['2026-01',null],innovatis:['2025-02','2026-01'],cinep:['2024-02','2025-02'],ufpb:['2021-03','2026-03'],v1:['2023-02',null],nacional:['2021?','2023-02'],infocus:['2021','2021?']}
const when=s=>s===null?'hoje':s[4]==='-'?`${'jan fev mar abr mai jun jul ago set out nov dez'.split(' ')[+s.slice(5)-1]} ${s.slice(0,4)}`:s.slice(0,4)
const period=k=>{const [a,b]=dates[k].map(when);return a===b?a:`${a} — ${b}`}
for(const p of site.path)p.period=period(p.mark)
for(const [group,k] of [['academico','ufpb'],['innovatis','innovatis'],['sip','sip'],['independente','v1']])site.groups[group].period=period(k)
site.path.find(p=>p.mark==='innovatis').role='tech lead · ago 2025 — jan 2026<br>cientista de dados · fev — ago 2025'
const pathNotes={
 ua:'o programa tem dois módulos de cada área, de econometria e machine learning a micro e macroeconomia. a grade inclui ainda programação avançada em python, gestão e análise de dados, matemática e o trabalho final de mestrado.',
 sip:'criamos ferramentas para acompanhar pesquisas eleitorais e analisar comentários nas redes. de março a outubro de 2026, entregamos 679 relatórios e rondas a nove equipes de candidatos.',
 innovatis:'a innovatis capta recursos públicos e executa projetos de governo, e as emendas parlamentares estão entre suas principais fontes. projetei e desenvolvi o saep, o sistema de análises de emendas, de ponta a ponta. a rotina de scraping que criei tolera falhas de coleta, compara mais de 35 mil registros públicos por dia e percebe mudanças sutis em qualquer campo de uma emenda. para achar programas compatíveis, combinei busca vetorial e um modelo de linguagem proprietário, ajustado ao setor.',
 cinep:'vinculada à secretaria de desenvolvimento econômico, a companhia administra o fundo de apoio ao desenvolvimento industrial e os distritos industriais da paraíba. fiz um ano de estágio ali, ainda durante a graduação.',
 ufpb:'no tcc, comparei 23 subsetores do polo industrial de manaus entre 2018 e 2023. com o mesmo volume de incentivos e investimento, quais conseguiam gerar mais empregos e faturamento?',
 v1:'entre os projetos recentes estão o timbr, um mixer de áudio de código aberto para macos, e uma plataforma que acompanha um imóvel por temporada da assinatura do proprietário à publicação do anúncio.'
}
const periodLinks={
 ua:['econometria-modelo'],
 sip:['sip-coleta','sip-stance','sip-central-pesquisas','sip-relatorios'],
 innovatis:['saep','geo-estrategia','rbac-console','infra-aws'],
 ufpb:['tcc-pim'],v1:['timbr','operacao-anuncios']
}
// A tool points to the works that list it, read from each work's own stack.
const tool=t=>plain(t).replace(/k-means/,'k-medias').replace(/[\s-]+/g,' ').replace(/ \d+$/,'')
const uses=items=>projects.filter(p=>p.stack.some(x=>items.some(i=>tool(x)===tool(i)||tool(x).startsWith(tool(i)+' ')||tool(x).replace(/\d+$/,'')===tool(i))))
// The path read left to right: one row per place, so what happened at the same time sits one above the other.
const short={ua:'univ. de alicante',sip:'sip',innovatis:'innovatis',cinep:'cinep',ufpb:'univ. da paraíba',v1:'independente',nacional:'nacional media',infocus:'infocus'}
function span(p){
 const d=new Date(),now=d.getFullYear()+(d-new Date(d.getFullYear(),0,1))/(365.25*864e5),[a,b]=dates[p.mark]
 const point=(s,end)=>+s.slice(0,4)+(s[4]==='-'?(+s.slice(5,7)-1)/12:s[4]==='?'?.5:end?1:0)
 const from=point(a),to=b===null?now:point(b,true)
 return {from,to,now,ongoing:b===null||to>now,soft:a[4]==='?'?'left':b?.[4]==='?'?'right':''}
}
function years(){
 const rows=site.path.map((p,i)=>({p,i,...span(p)})).sort((a,b)=>a.from-b.from||a.to-b.to)
 const lo=rows[0].from,hi=Math.ceil(Math.max(...rows.map(r=>r.to))),now=rows[0].now,at=y=>(y-lo)/(hi-lo)
 const list=[];for(let y=lo;y<hi;y++)list.push(y)
 return `<div class="gantt" style="--y:${hi-lo};--now:${at(now).toFixed(4)}" role="group" aria-label="a trajetória em anos; escolha um lugar para ler sobre ele">
 <div class="axis" aria-hidden="true"><span></span><span class="ticks">${list.map(y=>`<em><i>${String(y).slice(0,2)}</i>${String(y).slice(2)}</em>`).join('')}</span></div>
 ${rows.map(({p,i,from,to,ongoing,soft})=>`<button class="lane" data-event="${i}" ${ongoing?'data-on':''} ${soft?`data-soft="${soft}"`:''} aria-label="${p.org}, ${p.period}"><span class="who">${org(p.mark)}${short[p.mark]}</span><span class="lapse"><b style="left:${(at(from)*100).toFixed(2)}%;right:${((1-at(to))*100).toFixed(2)}%;--cut:${to>now?((now-from)/(to-from)*100).toFixed(1):100}%"></b></span></button>`).join('')}
 <div class="today" aria-hidden="true"><span>hoje</span></div></div>`
}
function pathEntry(p){
 const h=p.href&&local(p.href)
 const links=(periodLinks[p.mark]||[]).map(slug=>{
   const q=find(slug)
   return `<a href="${path(q)}">${isWork(q)?mark(q):''}<span>${isWork(q)?word(q):'nota sobre econometria'} →</span></a>`
 }).join('')
 return `<li class="rise"><div class="when">${p.period}</div><div class="what">
 <h3>${org(p.mark)}${h?`<a ${out(h)}>${p.org}&nbsp;<span aria-hidden="true">${h[0]==='#'?'→':'↗'}</span></a>`:p.org}</h3>
 <p class="role">${p.role}</p>${pathNotes[p.mark]?`<p class="note">${pathNotes[p.mark]}</p>`:''}
 ${links?`<div class="made">${links}</div>`:''}</div></li>`
}
function profile(){
 const c=copy.readme,cert=c.languages.certificate,year=site.github
 const lead=new Date(year.first+'T12:00:00').getDay()
 const toc=[['sobre','quem sou'],['trajetoria','trajetória'],['metodo','como trabalho'],['ferramentas','stack'],['atividade','github'],['idiomas','idiomas']]
 return `<div class="profile">
 <header class="bio-top band g"><div class="byline"><p>joão pessoa → alicante</p>
 <h1>vinícius torres</h1>
 <p class="intro-me">sou economista e engenheiro de ia. em alicante, faço o mestrado em economics with data science. daqui, lidero o time de dados, ia e produto da <a href="#lab/sip">santana inteligência política</a>.</p>
 <div class="links"><a class="link" href="${email}">email</a><a class="link" ${out(linkedin)}>linkedin ↗</a><a class="link" ${out(github)}>github ↗</a><a class="link" ${out('https://wa.me/5581982290877')}>whatsapp ↗</a><a class="link" ${out(home+'/cv.pdf')}>currículo em pdf ↗</a></div>
 </div><figure class="portrait"><img src="${photo}" alt="retrato de vinícius torres" width="640" height="800"><figcaption>vinícius torres<span data-clocks></span></figcaption></figure></header>
 <nav class="profile-nav band" aria-label="nesta página">${toc.map(([id,n])=>`<button data-jump="${id}">${n}</button>`).join('')}</nav>
 <section class="sec g origin" id="sobre"><div class="body prose">
 <h2>quem sou</h2>
 <p>sou de joão pessoa. enquanto estudava ciências econômicas na universidade federal da paraíba, a ufpb, passei um ano estagiando como economista na cinep, a companhia de desenvolvimento do estado. no <a href="#lab/tcc-pim">meu trabalho de conclusão de curso</a>, tentei entender uma coisa que parece simples. faz sentido comparar os setores de brinquedos e de eletrônicos pela mesma régua?</p>
 <p>depois, entrei na innovatis, uma consultoria que capta recursos públicos e executa projetos de governo. ali, a pergunta vinha de quem precisava financiar um projeto. uma emenda e um programa podiam descrever a mesma coisa com palavras diferentes. construí uma <a href="#lab/saep">busca que aproximava os dois textos</a> e mostrava à equipe de onde tinha saído cada resultado.</p>
 <p>eu era o primeiro cientista de dados da empresa. conforme a demanda por análises cresceu, montei a equipe de dados e assumi a liderança técnica. também ajudei a planejar o trabalho de campo, migrei nossos serviços para uma rede própria na aws e automatizei os deploys para podermos <a href="#lab/infra-aws">voltar a uma versão conhecida</a>.</p>
 <p>depois de me formar, em 2026, vim para alicante, na espanha, cursar o mestrado. em paralelo aos estudos, lidero o time da sip. trabalho diretamente com joão santana, estrategista das campanhas que elegeram lula em 2006 e dilma rousseff em 2010 e 2014. nossas ferramentas ajudam nove grandes campanhas no brasil a <a href="#lab/sip-central-pesquisas">acompanhar as pesquisas</a> e <a href="#lab/sip-stance">entender a reação do público nas redes</a>.</p>
 </div><aside class="rail current"><h2>agora</h2><p>${c.now.edition}</p><ul>${site.now.map(t=>`<li>${t}</li>`).join('')}</ul><a href="#agora" class="link">ver a edição →</a></aside></section>
 ${sec('trajetória',`${years()}<ol class="path">${site.path.map(pathEntry).join('')}</ol>`,{id:'trajetoria',rail:`<p>formação e trabalho. no quadro dá para ver o que aconteceu junto.</p>`})}
 ${sec(c.principles.title,`<div class="prose"><p>a economia me ensinou a perguntar o que uma comparação de fato mede. na sip, colocamos cinco modelos novos diante dos mesmos comentários classificados por pessoas. o melhor dos cinco acertava mais nos comentários neutros e menos nos positivos e nos negativos. mantivemos o que já estava em produção.</p>
 <p>quando a classificação ficou lenta sob carga, mantivemos o modelo e passamos as chamadas ao llm para uma fila separada. a etapa principal ficou de quatro a cinco vezes mais rápida. <a href="#lab/sip-stance">${c.bio.case} →</a></p></div><ol class="principles">${c.principles.items.map(t=>`<li class="rise">${t}</li>`).join('')}</ol><a class="link" href="#blog/agentes-e-testes">${c.principles.link} →</a>`,{id:'metodo'})}
 ${sec('stack',`<dl class="skills">${site.stack.map(s=>`<div><dt>${s.label}</dt><dd>${s.items.join(' · ')}${uses(s.items).length?`<p class="uses">aparece em ${uses(s.items).map(p=>`<a href="${path(p)}">${word(p)}</a>`).join(', ')}</p>`:''}</dd></div>`).join('')}</dl>`,{id:'ferramentas',rail:'<p>as ferramentas e os trabalhos em que aparecem</p>'})}
 ${sec(c.github.title,`<a class="link" ${out(github)}>${year.total.toLocaleString('pt-BR')} contribuições em ${year.year} ↗</a><div class="year-scroll" tabindex="0" role="region" aria-label="atividade por dia em ${year.year}"><div class="calendar"><div class="months">${'jan fev mar abr mai jun jul ago set out nov dez'.split(' ').map(m=>`<span>${m}</span>`).join('')}</div><div class="year">${'<i data-l="x"></i>'.repeat(lead)}${[...year.levels].map((l,i)=>`<i data-l="${l}" title="${day(new Date(Date.UTC(year.year,0,i+1)).toISOString().slice(0,10))}"></i>`).join('')}</div></div></div><p class="mute">registro de ${day(year.snapshot)} · quanto mais escuro, mais contribuições</p>`,{id:'atividade'})}
 ${sec(c.languages.title,`<ul class="languages">${c.languages.items.map(t=>`<li>${t}</li>`).join('')}</ul><a class="credential" ${out(home+'/cambridge-fce-b2.webp')}><img src="${site.certificate}" width="80" height="114" alt=""><span><strong>${cert.title}</strong><br>${cert.issuer} · ${cert.issued}<br>${cert.code}<br><span class="link">${cert.open} ↗</span></span></a>`,{id:'idiomas'})}
 </div>${toPage(...onward.readme)}`
}

// Concrete examples for readers who want to pick a project before the long scroll.
function highlights(){
 const cards=copy.home.projects
 return `<div class="highlights"><h3>projetos selecionados</h3>${projects.filter(p=>cards[p.slug]).map(p=>{
   const index=['sip-central-pesquisas','tcc-pim'].includes(p.slug)?1:0
   const c=cards[p.slug]
   return `<a href="${path(p)}" data-work="${p.slug}"><span data-morph>${mark(p)}</span><span><strong>${c.title}</strong><small>${c.caption.replace('{value}',p.metrics[index].value)}</small></span><span class="whose"><span aria-hidden="true">${glyph[p.status]}</span> ${areaOf(p).name==='pesquisa'?'ufpb':areaOf(p).name}</span><span class="arrow">→</span></a>`
 }).join('')}</div>`
}
const captions={
 'tcc-pim':'cada linha acompanha um subsetor entre 2018 e 2023. são 137 observações. comprimi a escala vertical na capa para separar as trajetórias. o estudo traz os gráficos na escala original.',
 saep:'os pontos representam textos. ao mover o cursor, veja como uma mesma busca aproxima trechos com vocabulários diferentes. a distribuição é ilustrativa.',
 'geo-estrategia':'a linha liga pontos de um território fictício. as áreas iluminadas mostram por onde a equipe já passou.',
 'rbac-console':'cada linha representa uma pessoa e cada coluna, um sistema. os círculos preenchidos indicam acessos concedidos neste exemplo.',
 'infra-aws':'a ilustração mostra o caminho de uma requisição pelas camadas da rede. cada abertura representa uma passagem permitida.',
 'sip-coleta':'os círculos vazios representam publicações que ficaram de fora da coleta. é um exemplo de como ler uma lacuna de cobertura.',
 'sip-stance':'23 dos mil pontos representam os 2,3% dos comentários encaminhados ao modelo de linguagem na análise de sentimento. a posição dos pontos é ilustrativa.',
 'sip-central-pesquisas':'a linha marca o presente. os caminhos à direita mostram como uma projeção pode se abrir em vários cenários. todos os valores são fictícios.',
 'sip-relatorios':'uma folha por entrega. são os 679 relatórios e rondas que chegaram a nove equipes de candidatos entre março e outubro de 2026.',
 timbr:'cada onda representa um aplicativo. o volume muda apenas no do meio. a demonstração abaixo é silenciosa.',
 'operacao-anuncios':'cada janela acesa representa uma etapa concluída. o contorno pontilhado indica que alguém ainda precisa conferir o imóvel.',
 'trecho-coletor':'a extensão lê uma página por vez. no desenho, cada coluna recebe os dados de uma das cinco redes.',
 rasc:'a onda de voz vira texto na tela. a ilustração representa o ditado local do rasc, criado por Rafael Torres. minha contribuição foi o guia de primeiro uso.'
}
const bridges={
 'agentes-e-testes':'no próximo texto, abro o classificador e mostro como decidimos quando vale a pena chamar um modelo de linguagem.',
 'llms-nao-tornam-pipelines-obsoletos':'antes de escolher um algoritmo, escrevo o que quero estimar. na próxima nota, faço isso com uma equação.',
 'econometria-modelo':'outra decisão que prefiro tomar cedo é onde guardar os vetores de uma busca.',
 'pgvector-default':'depois de escolher onde buscar, como saber se a resposta chega a tempo?'
}
const routesByBook={
 'kleppmann-ddia':'infra-aws','google-sre':'slo-busca','murphy-pml':'sip-central-pesquisas','goodfellow-dlbook':'sip-stance',
 'bishop-prml':'tcc-pim','lakshmanan-mldp':'sip-coleta','huyen-mlsystems':'llms-nao-tornam-pipelines-obsoletos',
 'munn-reliable-ml':'agentes-e-testes','jurafsky-slp':'sip-stance','huyen-ai-engineering':'saep',
 'kohavi-experiments':'agentes-e-testes','morettin-estatistica':'sip-central-pesquisas','gujarati-econometrics':'econometria-modelo',
 'chen-pandas':'tcc-pim','attention-is-all-you-need':'sip-stance','rag-paper':'pgvector-default'
}
function shelfItem(r){
 const p=find(routesByBook[r.id])
 return `<div class="shelf-item"><a class="entry" ${out(r.url)}><span class="when">${r.year}<br>${esc(r.author)}</span><div class="what"><h3>${esc(r.title)}</h3><p>${esc(r.description)}</p></div><span class="arrow" aria-hidden="true">↗</span></a>
 ${p?`<a class="sibling" href="${path(p)}">mesmo tema · ${isWork(p)?word(p):p.title} →</a>`:''}</div>`
}
