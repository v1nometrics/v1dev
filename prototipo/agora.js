// Agora: as duas cidades no mesmo instante e o que ocupa este mês, com o que cada coisa tem por trás.
const places=[
 {key:'alicante',name:'alicante',zone:'Europe/Madrid',lat:38.345,lon:-.481},
 {key:'joao-pessoa',name:'joão pessoa',zone:'America/Fortaleza',lat:-7.115,lon:-34.861}
]
const HOUR=36e5,DAY=24*HOUR
// Sunrise and sunset of the UTC day that contains t, accurate to a couple of minutes.
function sun({lat,lon},t){
 const rad=Math.PI/180,d=Math.round(t/DAY-.5-10957.5+lon/360)-lon/360
 const m=(357.5291+.98560028*d)%360,c=1.9148*Math.sin(m*rad)+.02*Math.sin(2*m*rad)
 const l=(m+c+282.9372)%360,noon=d+.0053*Math.sin(m*rad)-.0069*Math.sin(2*l*rad)
 const dec=Math.asin(Math.sin(l*rad)*Math.sin(23.44*rad))
 const w=Math.acos((Math.sin(-.833*rad)-Math.sin(lat*rad)*Math.sin(dec))/(Math.cos(lat*rad)*Math.cos(dec)))/rad
 const at=j=>(j+10957.5)*DAY
 return [at(noon-w/360),at(noon+w/360)]
}
const hourIn=(zone,t)=>new Date(t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',timeZone:zone})
const ahead=12*HOUR
const skies=()=>`<div class="skies">${places.map(c=>`<div class="sky" data-city="${c.key}"><div class="sky-text"><p>${c.name}</p><p class="clock"></p><p class="light"></p></div><div class="band-day" aria-hidden="true"></div></div>`).join('')}</div>`
// The present never moves: the day slides under it.
function drawSkies(){
 const now=Date.now(),x=t=>((t-now+ahead)/(2*ahead)*100).toFixed(2)
 for(const c of places){
   const el=$(`[data-city=${c.key}]`);if(!el)return
   const days=[-1,0,1].map(i=>sun(c,now+i*DAY)),day=days.find(([a,b])=>now>=a&&now<b),next=days.find(([a])=>a>now)
   const clockText=hourIn(c.zone,now)
   if($('.clock',el).textContent===clockText)continue
   $('.clock',el).textContent=clockText
   const own=new Date(now).toLocaleString('sv')===new Date(now).toLocaleString('sv',{timeZone:c.zone})
   $('.light',el).textContent=(day?`dia até ${hourIn(c.zone,day[1])}`:`noite até ${hourIn(c.zone,next[0])}`)+(own?' · seu horário':'')
   const local=+clockText.slice(0,2)*HOUR+ +clockText.slice(3)*6e4,ticks=[]
   for(let h=-24;h<=48;h+=6){const t=now-local+h*HOUR;if(Math.abs(t-now)<ahead*.96)ticks.push(`<i style="left:${x(t)}%">${two((h+48)%24)}h</i>`)}
   $('.band-day',el).innerHTML=days.filter(([a,b])=>b>now-ahead&&a<now+ahead).map(([a,b])=>`<b style="left:${Math.max(0,x(a))}%;right:${Math.max(0,100-x(b))}%"></b>`).join('')+ticks.join('')+'<u></u>'
 }
}
// Modules as they are in the programme: two of each main area, and what completes it.
const programme={pairs:['econometria','machine learning','microeconomia','macroeconomia'],rest:['programação avançada em python','gestão e análise de dados','matemática','trabalho final de mestrado']}
const fact=(value,label)=>`<li><b>${value}</b><span>${label}</span></li>`
function nowPage(){
 const timbr=find('timbr'),running=projects.filter(p=>p.group==='sip')
 const metric=p=>p.metrics[p.slug==='sip-central-pesquisas'?1:0]
 const parts=[
  {label:'estudo',rail:`${period('ua')}<br>universidad de alicante`,mark:`<img class="org" src="${site.orgs.ua}" alt="">`,
   note:`a grade tem dois módulos de cada uma das quatro áreas. antes de abrir o jupyter, escrevo a equação e a hipótese. se não consigo escrever, ainda não sei o que estou estimando.`,
   more:`<dl class="modules"><div><dt>dois módulos de cada</dt>${programme.pairs.map(m=>`<dd>${m}<span aria-hidden="true"><i></i><i></i></span></dd>`).join('')}</div><div><dt>e também</dt>${programme.rest.map(m=>`<dd>${m}</dd>`).join('')}</div></dl>`,
   links:[['#blog/econometria-modelo','escrever o modelo antes do código'],['#lab/tcc-pim','a pesquisa que fiz antes de vir']]},
  {label:'trabalho',rail:`${period('sip')}<br>santana inteligência política`,mark:`<img class="org" src="${site.orgs.sip}" alt="">`,
   note:`de março a outubro de 2026, entregamos 679 relatórios e rondas a nove equipes de candidatos. os quatro sistemas que sustentam esse trabalho seguem em produção.`,
   more:`<div class="running">${running.map(p=>`<a href="${path(p)}" data-work="${p.slug}"><span class="thumb" data-morph>${mark(p)}</span><strong>${word(p)}</strong><small>${metric(p).value} ${metric(p).label}</small></a>`).join('')}</div>`,
   links:[['#lab/sip','o trabalho na sip']]},
  {label:'projeto próprio',rail:`2026 — hoje<br>código aberto`,mark:mark(timbr),
   note:`um volume para cada aplicativo do mac. dá para baixar a chamada sem mexer na música. o equalizador e o registro do caminho do som ficam no mesmo lugar.`,
   more:`<ul class="facts">${fact('macos 15+','em apple silicon')}${fact('5 estados','no notch, para experimentar aqui')}${fact('mpl-2.0','licença do código')}${fact('pt · es · en','idiomas da interface')}</ul>`,
   links:[['#lab/timbr','experimentar o notch'],...timbr.links.map(l=>[l.href,l.label])]}
 ]
 return `${head('agora','três coisas ocupam este mês: o mestrado, o time da sip e o timbr.',`<p>${copy.readme.now.edition}</p><p>alicante, espanha</p>`)}
 ${sec('aqui e lá',skies(),{cls:'here',rail:'<p>a linha marca este instante. o claro é o dia em cada cidade.</p>'})}
 ${parts.map((s,i)=>sec(s.label,`<div class="doing"><div class="thumb">${s.mark}</div><div class="what"><p class="big">${site.now[i]}</p><p class="detail-now">${s.note}</p></div></div><div class="evidence rise">${s.more}</div><div class="links">${s.links.map(([h,l])=>`<a class="link" ${out(h)}>${l} ${h[0]==='#'?'→':'↗'}</a>`).join('')}</div>`,{cls:'task',rail:`<p>${s.rail}</p>`})).join('')}
 ${sec('últimos textos',posts.map(entry).join('')+'<div class="links"><a class="link" href="#blog">todos os textos →</a><a class="link" href="#readme">como cheguei aqui →</a></div>')}`
}
