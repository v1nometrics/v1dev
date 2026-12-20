// Living prints. Each painter draws one frame from `s` (progress p, pointer mx/my, seconds t)
// and returns true while it wants another frame. One loop drives every visible print.
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))
const ease=t=>t*t*(3-2*t)
const mix=(a,b,t)=>a+(b-a)*t
const prints=new Set()
let looping=0,tick=0
function loop(now){
 looping=0;tick++
 let alive=false
 for(const a of prints){
   if(!a.canvas.isConnected){a.off();continue}
   if(!a.on||(!a.dirty&&!a.more))continue
   // Ambient motion runs at a third of the rate; direct manipulation gets every frame.
   if(!a.dirty&&tick%3){alive=true;continue}
   a.dirty=false
   a.s.t=reduced.matches?0:(now-a.born)/1000
   a.s.mx+=(a.tx-a.s.mx)*.12;a.s.my+=(a.ty-a.s.my)*.12
   const moving=Math.abs(a.tx-a.s.mx)+Math.abs(a.ty-a.s.my)>.002
   a.more=(a.paint(a.ctx,a.s)&&!reduced.matches)||moving
   if(moving)a.dirty=true
   alive=alive||a.more
 }
 if(alive)wake()
}
function wake(){if(!looping&&!document.hidden)looping=requestAnimationFrame(loop)}
document.addEventListener('visibilitychange',wake)

function mountPrint(canvas,kind){
 const box=canvas.closest('.print')
 const a={canvas,ctx:canvas.getContext('2d'),paint:painters[kind],s:{p:reduced.matches?1:0,mx:0,my:0,t:0,px:-1,py:-1},tx:0,ty:0,born:performance.now(),dirty:true,more:false,on:false}
 // The drawing space is always 960 × 1200; the backing store only as large as the screen needs.
 const fit=()=>{
   const want=Math.min(1,Math.max(.4,Math.ceil(canvas.clientWidth*Math.min(devicePixelRatio,2)/48)*48/960))
   if(want!==a.s.scale){a.s.scale=want;canvas.width=960*want;canvas.height=1200*want;a.ctx.setTransform(want,0,0,want,0,0);a.dirty=true}
 }
 const size=new ResizeObserver(()=>{fit();wake()})
 fit();size.observe(canvas)
 const eye=new IntersectionObserver(([e])=>{a.on=e.isIntersecting;a.dirty=true;wake()})
 eye.observe(canvas)
 a.off=()=>{eye.disconnect();size.disconnect();prints.delete(a)}
 a.set=p=>{if(Math.abs(p-a.s.p)>.0005||p===1&&a.s.p<1){a.s.p=p;a.dirty=true;wake()}}
 a.touch=()=>{a.dirty=true;wake()}
 // Project covers have no scroll of their own: the picture develops once on arrival.
 a.play=(ms=1900)=>{
   if(reduced.matches){a.set(1);return}
   const from=performance.now()
   const step=now=>{if(!canvas.isConnected)return;const t=clamp((now-from)/ms);a.set(ease(t));if(t<1)requestAnimationFrame(step)}
   requestAnimationFrame(step)
 }
 box.addEventListener('pointermove',e=>{
   if(e.pointerType==='touch')return
   const r=canvas.getBoundingClientRect()
   a.s.px=(e.clientX-r.left)/r.width*960;a.s.py=(e.clientY-r.top)/r.height*1200
   if(!reduced.matches){a.tx=a.s.px/960-.5;a.ty=a.s.py/1200-.5}
   a.touch()
 })
 box.addEventListener('pointerleave',()=>{a.tx=a.ty=0;a.s.px=a.s.py=-1;a.touch()})
 box.addEventListener('pointerdown',e=>{
   if(e.pointerType!=='touch')return
   const r=canvas.getBoundingClientRect()
   a.s.px=(e.clientX-r.left)/r.width*960;a.s.py=(e.clientY-r.top)/r.height*1200;a.touch()
 })
 // First frame right away, so a page transition never captures an empty frame.
 a.paint(a.ctx,a.s)
 prints.add(a)
 return a
}
function paintVisible(){for(const a of prints){const r=a.canvas.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)a.paint(a.ctx,a.s)}}

// ——— Atlantic ———
// Same orthographic camera and Natural Earth sample as the published globe (orbit.ts),
// so both cities sit where they really are.
const rad=Math.PI/180
function sphere(lon,lat){
 const x=Math.cos(lat)*Math.cos(lon+20*rad),y=Math.cos(lat)*Math.sin(lon+20*rad),z=Math.sin(lat)
 const tilt=-14*rad,roll=-12*rad,north=z*Math.cos(tilt)+x*Math.sin(tilt)
 return [y*Math.cos(roll)-north*Math.sin(roll),-north*Math.cos(roll)-y*Math.sin(roll),x*Math.cos(tilt)-z*Math.sin(tilt)]
}
const R=640,CX=470,CY=604
function camera(yaw,pitch){
 const a=Math.sin(yaw),b=Math.cos(yaw),c=Math.sin(pitch),d=Math.cos(pitch)
 return ([x,y,z])=>{const q=z*b-x*a;return [CX+R*(x*b+z*a),CY+R*(y*d+q*c),q*d-y*c]}
}
const land=(()=>{
 const raw=atob(landData),pts=[]
 for(let k=0;k<raw.length;k+=2){
   const i=raw.charCodeAt(k)|raw.charCodeAt(k+1)<<8
   pts.push(sphere(2*Math.PI*((i*.61803398875)%1)-Math.PI,Math.asin((i+.5)*2/51000-1)))
 }
 return pts
})()
const grid=[]
for(let lon=-180;lon<180;lon+=15)grid.push(Array.from({length:91},(_,i)=>sphere(lon*rad,(i*2-90)*rad)))
for(let lat=-75;lat<=75;lat+=15)grid.push(Array.from({length:181},(_,i)=>sphere(i*2*rad,lat*rad)))
const cities=[['joão pessoa',-34.863,-7.115],['alicante',-.481,38.345]].map(([name,lon,lat])=>({name,at:sphere(lon*rad,lat*rad)}))
const rest=document.createElement('canvas')
const shore=new Float32Array(land.flat())
let restKey='',restView=''
function globe(yaw,pitch,scale){
 const view=yaw.toFixed(3)+'/'+pitch.toFixed(3),moving=view!==restView,key=view+(moving?'~':'=')+scale
 restView=view
 if(key===restKey)return
 restKey=key
 if(rest.width!==960*scale){rest.width=960*scale;rest.height=1200*scale}
 const c=rest.getContext('2d'),see=camera(yaw,pitch)
 c.setTransform(scale,0,0,scale,0,0)
 c.globalAlpha=1;c.fillStyle='#132f5b';c.fillRect(0,0,960,1200)
 c.strokeStyle='#dfe8ea';c.lineWidth=1.5;c.globalAlpha=.2;c.beginPath()
 for(const line of grid){
   let down=false
   // Every other vertex is enough while the globe turns.
   for(let i=0;i<line.length;i+=moving?3:1){const [x,y,z]=see(line[i]);if(z<=0){down=false;continue}if(down)c.lineTo(x,y);else c.moveTo(x,y);down=true}
 }
 c.stroke()
 const n=moving?4:7,bins=Array.from({length:n},()=>new Path2D())
 const sa=Math.sin(yaw),ca=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch)
 for(let i=0;i<shore.length;i+=3){
   const X=shore[i],Y=shore[i+1],Z=shore[i+2],q=Z*ca-X*sa,z=q*cp-Y*sp
   if(z<=0)continue
   const x=CX+R*(X*ca+Z*sa),y=CY+R*(Y*cp+q*sp)
   if(x<-6||x>966||y<-6||y>1206)continue
   const light=Math.max(0,.66*z-.32*(x-CX)/R-.52*(y-CY)/R),r=.4+3*Math.pow(z,.42)+light*.5
   const path=bins[Math.min(n-1,Math.round(light*(n-1)))]
   // Squares in motion, round points at rest: the eye cannot tell, the frame budget can.
   if(moving)path.rect(x-r*.88,y-r*.88,r*1.76,r*1.76)
   else{path.moveTo(x+r,y);path.arc(x,y,r,0,7)}
 }
 c.fillStyle='#e6ecec'
 bins.forEach((path,i)=>{c.globalAlpha=Math.min(1,.42+.62*i/(n-1));c.fill(path)})
}
// The still part of the globe is cached; while the camera rests only the route is redrawn.
function atlantic(c,s){
 const yaw=s.mx*.16+(s.turn||0),pitch=s.my*.1,see=camera(yaw,pitch)
 globe(yaw,pitch,s.scale)
 c.globalAlpha=1;c.drawImage(rest,0,0,960,1200)
 const [[ax,ay],[bx,by]]=cities.map(k=>see(k.at))
 const qx=ax+(bx-ax)*.07,qy=ay-(ay-by)*.985
 const at=t=>{const u=1-t;return [u*u*ax+2*t*u*qx+t*t*bx,u*u*ay+2*t*u*qy+t*t*by]}
 const drawn=reduced.matches?1:ease(clamp((s.t-.35)/1.3))
 c.strokeStyle='#fffdf2';c.lineWidth=4.4;c.lineCap='round';c.beginPath()
 for(let i=0;i<=60*drawn;i++)c.lineTo(...at(i/60))
 c.stroke()
 // One traveller every twelve seconds, as on the published globe.
 const phase=s.t%12-3.2
 if(!reduced.matches&&phase>0&&phase<2.4){
   const t=phase/2.4
   for(let k=0;k<14;k++){const [x,y]=at(clamp(t-k*.011));c.globalAlpha=Math.sin(Math.PI*t)*(1-k/14);c.fillStyle='#fff';c.beginPath();c.arc(x,y,10-k*.55,0,7);c.fill()}
   c.globalAlpha=1
 }
 c.font='27px M';c.textBaseline='middle';c.lineJoin='round'
 cities.forEach((k,i)=>{
   const [x,y]=i?[bx,by]:[ax,ay],show=i?clamp((drawn-.9)*10):1
   c.globalAlpha=show
   const beat=reduced.matches?0:(s.t*.42+i*.5)%1
   c.strokeStyle='#fffdf2';c.lineWidth=2.4;c.beginPath();c.arc(x,y,20,0,7);c.stroke()
   c.globalAlpha=show*(1-beat)*.75;c.beginPath();c.arc(x,y,20+beat*30,0,7);c.stroke()
   c.globalAlpha=show;c.fillStyle='#fffdf2';c.beginPath();c.arc(x,y,9,0,7);c.fill()
   c.textAlign=i?'right':'left'
   const lx=i?x-34:x+42,ly=i?y-46:y+40
   c.strokeStyle='#132f5b';c.lineWidth=13;c.strokeText(k.name,lx,ly);c.fillText(k.name,lx,ly)
 })
 c.globalAlpha=1
 return true
}

// ——— Manaus ———
// The thesis panel itself: 23 subsectors, one trajectory each, walked year by year.
const sectors=[...new Set(obs.map(o=>o[0]))].map(name=>({name,rows:obs.filter(o=>o[0]===name).sort((a,b)=>a[1]-b[1])}))
{
 const span=k=>{const v=obs.map(o=>o[k]);return [Math.min(...v),Math.max(...v)]}
 const [x0,x1]=span(2),[y0,y1]=span(3)
 for(const q of sectors)q.pts=q.rows.map(o=>[86+(o[2]-x0)/(x1-x0)*788,1096-Math.pow((o[3]-y0)/(y1-y0),.46)*1010,o[1]])
}
function manaus(c,s){
 c.fillStyle='#101820';c.fillRect(0,0,960,1200)
 const year=2018+5*clamp(s.p*1.04)
 let near=null,best=52
 if(s.px>=0)for(const q of sectors)for(const [x,y,n] of q.pts){if(n>year)continue;const d=Math.hypot(x-s.px,y-s.py);if(d<best){best=d;near=q}}
 s.near=near
 c.textAlign='right';c.textBaseline='alphabetic';c.font='500 150px G';c.letterSpacing='-9px';c.fillStyle='#26323d';c.fillText(Math.floor(year+.02),890,236);c.letterSpacing='0px'
 for(const q of sectors){
   const hot=q===near
   c.strokeStyle=hot?'#ffffff':'#aec5d6';c.globalAlpha=near&&!hot?.16:hot?1:.5;c.lineWidth=hot?4:2;c.lineJoin='round';c.beginPath()
   let last=null
   for(const [x,y,n] of q.pts){
     if(n<=year){c.lineTo(x,y);last=[x,y,n]}
     else{if(last){const t=clamp((year-last[2])/(n-last[2]));c.lineTo(mix(last[0],x,t),mix(last[1],y,t))}break}
   }
   c.stroke()
   c.fillStyle='#fbfaf2'
   for(const [x,y,n] of q.pts){
     const born=clamp((year-n)*3+(n===2018?1:0))
     if(!born)continue
     c.globalAlpha=(near&&!hot?.22:1)*born
     c.beginPath();c.arc(x,y,(4.4+(n-2018)*1.75)*(hot?1.35:1)*born,0,7);c.fill()
   }
 }
 c.globalAlpha=1
 return false
}

// ——— timbr ———
// Three apps playing. Only the middle one is turned up; the other two stay where they were.
function timbr(c,s){
 c.fillStyle='#0a0a0a';c.fillRect(0,0,960,1200)
 c.lineWidth=2.1
 const open=ease(s.p)
 const bands=[[250,.34,0],[606,mix(.34,2.35,open),1],[962,.34,2]]
 for(const [cy,gain,b] of bands){
   const n=b===1?76:34
   for(let i=0;i<n;i++){
     const a=i/(n-1)
     c.strokeStyle=`rgba(246,245,238,${(.16+.66*Math.sin(a*Math.PI))*(b===1?1:mix(1,.5,open))})`
     c.beginPath()
     for(let x=0;x<=960;x+=20){
       const t=x/960,hush=Math.sin(t*Math.PI)
       c.lineTo(x,cy+(Math.sin(t*(6.2+b*1.7)+a*3.6+s.t*(.32+b*.05)+b*2+s.mx*1.6)*112*gain*hush)+(a-.5)*(b===1?mix(84,210,open):84))
     }
     c.stroke()
   }
 }
 return true
}

// ——— SIP ———
// One point per thousand comments' share: the specialised model reads them all, 23 go to the LLM.
function comments(c,s){
 c.fillStyle='#171b24';c.fillRect(0,0,960,1200)
 const read=clamp(s.p/.5)*46,lift=ease(clamp((s.p-.52)/.4))
 for(let i=0;i<1000;i++){
   const col=i%25,row=Math.floor(i/25),chosen=i*313%1000<23
   const x=108+col*31,y=93+row*26
   const seen=clamp(read-row-(col*7%5)*.5)
   let r=mix(2.2,5,seen),tone=mix(.2,.62,seen)
   if(chosen){r=mix(r,12.5+Math.sin(s.t*1.6+i)*.9*lift,lift);tone=mix(tone,1,lift)}
   else tone=mix(tone,.3,lift)
   if(s.px>=0){const d=Math.hypot(x-s.px,y-s.py);if(d<110){const k=(1-d/110)**2;r+=k*4;tone=Math.min(1,tone+k*.4)}}
   c.globalAlpha=tone;c.fillStyle=chosen&&lift?'#fff':'#c3cfe2';c.beginPath();c.arc(x,y,r,0,7);c.fill()
 }
 c.globalAlpha=1
 return lift>0
}

// ——— peças comuns ———
// Same seed, same drawing: nothing here changes between visits.
const seeded=k=>()=>{k=k+0x6D2B79F5|0;let t=Math.imul(k^k>>>15,1|k);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}
const ground=(c,ink)=>{c.globalAlpha=1;c.fillStyle=ink;c.fillRect(0,0,960,1200)}
const dot=(c,x,y,r)=>{c.beginPath();c.arc(x,y,r,0,7);c.fill()}
const ring=(c,x,y,r)=>{c.beginPath();c.arc(x,y,r,0,7);c.stroke()}
const bone='#f4f3ea'

// ——— saep ———
// Texts drift from scattered to grouped by meaning; a query is tied to its nearest neighbours.
const phrases=(()=>{
 const r=seeded(7),hubs=[]
 while(hubs.length<15){const h=[110+r()*740,120+r()*960];if(hubs.every(k=>Math.hypot(k[0]-h[0],k[1]-h[1])>185))hubs.push(h)}
 const bell=()=>(r()+r()+r()-1.5)*1.15
 return Array.from({length:760},(_,i)=>{const h=hubs[i%15],w=58+(i%15)*3;return {a:[50+r()*860,50+r()*1100],b:[h[0]+bell()*w,h[1]+bell()*w],d:r()*.3,h:i%15,hubs}})
})()
function saep(c,s){
 ground(c,'#131a15')
 const at=phrases.map(q=>{const k=ease(clamp((s.p-q.d)/.62));return [mix(q.a[0],q.b[0],k),mix(q.a[1],q.b[1],k)]})
 // With nobody asking, the query walks slowly from one group to the next.
 const hubs=phrases[0].hubs,u=s.t*.16,i=Math.floor(u)%15,k=ease(clamp((u%1-.35)/.65))
 const qx=s.px>=0?s.px:mix(hubs[i][0],hubs[(i+1)%15][0],k),qy=s.px>=0?s.py:mix(hubs[i][1],hubs[(i+1)%15][1],k)
 const show=clamp((s.p-.6)/.3)
 const near=at.map((q,n)=>[Math.hypot(q[0]-qx,q[1]-qy),n]).sort((a,b)=>a[0]-b[0]).slice(0,11)
 const hit=new Set(near.map(n=>n[1]))
 c.fillStyle='#c4d1c0'
 at.forEach(([x,y],n)=>{if(show&&hit.has(n))return;c.globalAlpha=.42+.42*((n*7%10)/10);dot(c,x,y,3.2+(n*3%7)*.42)})
 c.strokeStyle=bone;c.lineWidth=1.8
 near.forEach(([d,n],j)=>{const [x,y]=at[n];c.globalAlpha=show*(1-j*.06);c.beginPath();c.moveTo(qx,qy);c.lineTo(x,y);c.stroke();c.fillStyle=bone;dot(c,x,y,9.5-j*.35)})
 c.globalAlpha=show;c.fillStyle='#131a15';dot(c,qx,qy,17);c.lineWidth=3.4;ring(c,qx,qy,17)
 c.globalAlpha=1
 return s.p>.6
}

// ——— rotas ———
// A territory, its stops and one route through all of them. Ground lights up only where somebody has been.
const field=(()=>{
 const r=seeded(21),edge=a=>1+.13*Math.sin(a*2+.6)+.09*Math.sin(a*3+2)+.05*Math.sin(a*5)
 const inside=(x,y,m=0)=>{const a=Math.atan2((y-600)/540,(x-480)/420);return Math.hypot((x-480)/420,(y-600)/540)<edge(a)*.86-m}
 const soil=[];for(let y=52,k=0;y<1160;y+=23,k++)for(let x=44+(k%2)*11.5;x<930;x+=23)if(inside(x,y))soil.push([x,y])
 const stops=[];let guard=0
 while(stops.length<27&&guard++<9000){const p=[60+r()*840,60+r()*1080];if(inside(...p,.1)&&stops.every(q=>Math.hypot(q[0]-p[0],q[1]-p[1])>112))stops.push(p)}
 // Nearest neighbour, then 2-opt until nothing improves: a real, if small, routing problem.
 const d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
 let left=[...stops].sort((a,b)=>a[1]-b[1]),tour=[left.shift()]
 while(left.length){const l=tour.at(-1);left.sort((a,b)=>d(l,a)-d(l,b));tour.push(left.shift())}
 for(let better=true;better;){better=false;for(let i=1;i<tour.length-1;i++)for(let j=i+1;j<tour.length;j++){
   const before=d(tour[i-1],tour[i])+(tour[j+1]?d(tour[j],tour[j+1]):0),after=d(tour[i-1],tour[j])+(tour[j+1]?d(tour[i],tour[j+1]):0)
   if(after<before-.01){tour=[...tour.slice(0,i),...tour.slice(i,j+1).reverse(),...tour.slice(j+1)];better=true}}}
 const run=[0];for(let i=1;i<tour.length;i++)run.push(run[i-1]+d(tour[i-1],tour[i]))
 const reach=soil.map(([x,y])=>{let b=1e9,w=0;tour.forEach((q,i)=>{const e=Math.hypot(q[0]-x,q[1]-y);if(e<b){b=e;w=i}});return [b,run[w]]})
 return {soil,tour,run,reach,total:run.at(-1)}
})()
function rotas(c,s){
 ground(c,'#131a15')
 const {soil,tour,run,reach,total}=field,gone=total*clamp(s.p*1.03)
 c.fillStyle='#c4d1c0'
 soil.forEach(([x,y],i)=>{
   const lit=reach[i][0]<76?clamp((gone-reach[i][1])/90):0
   let r=mix(1.9,4.4,lit),a=mix(.22,.6,lit)
   if(s.px>=0){const d=Math.hypot(x-s.px,y-s.py);if(d<120){const k=(1-d/120)**2;r+=k*3.4;a=Math.min(1,a+k*.4)}}
   c.globalAlpha=a;dot(c,x,y,r)
 })
 const where=m=>{let i=1;while(i<tour.length-1&&run[i]<m)i++;const k=clamp((m-run[i-1])/(run[i]-run[i-1]));return [mix(tour[i-1][0],tour[i][0],k),mix(tour[i-1][1],tour[i][1],k),i]}
 const [hx,hy,hi]=where(gone)
 c.globalAlpha=1;c.strokeStyle=bone;c.lineWidth=3.6;c.lineJoin='round';c.lineCap='round';c.beginPath()
 tour.slice(0,hi).forEach(q=>c.lineTo(...q));c.lineTo(hx,hy);c.stroke()
 tour.forEach((q,i)=>{
   const on=gone>=run[i]-1
   c.globalAlpha=on?1:.5;c.fillStyle='#131a15';dot(c,...q,11);c.strokeStyle=bone;c.lineWidth=2.6;ring(c,...q,11)
   if(on){c.fillStyle=bone;dot(c,...q,6)}
 })
 // Afterwards one team keeps walking the same route.
 if(s.p>=1&&!reduced.matches){const [x,y]=where(s.t*88%total);c.globalAlpha=1;c.fillStyle='#fff';dot(c,x,y,10);c.globalAlpha=.4;c.lineWidth=2;ring(c,x,y,22)}
 c.globalAlpha=1
 return s.p>=1
}

// ——— acesso ———
// People by systems. Rows of the same role share the same grants; now and then one is given or taken back.
const roles=(()=>{const r=seeded(5),kinds=Array.from({length:6},(_,k)=>Array.from({length:15},()=>r()<[.16,.3,.46,.24,.7,.36][k]));const order=[0,0,0,1,1,1,1,2,2,2,3,3,3,3,3,4,4,5,5,5];return order.map(k=>kinds[k].map(v=>r()<.035?!v:v))})()
function acesso(c,s){
 ground(c,'#131a15')
 const step=54,x0=102,y0=87,beat=Math.floor(s.t/1.5),turn=s.p>=1&&!reduced.matches?beat:0
 const col=s.px>=0?Math.round((s.px-x0)/step):-1,row=s.px>=0?Math.round((s.py-y0)/step):-1
 const over=col>=0&&col<15&&row>=0&&row<20
 // Which cells have been switched so far: one per beat, always the same sequence.
 const flip=new Map();for(let b=Math.max(1,turn-40);b<=turn;b++)flip.set((b*131)%300,b)
 for(let r=0;r<20;r++)for(let k=0;k<15;k++){
   const born=ease(clamp((s.p*1.5-(r+k*.45)/27)*4)),id=r*15+k,cut=flip.get(id)
   let on=roles[r][k];if(cut)on=!on
   const x=x0+k*step,y=y0+r*step,cross=over&&(r===row||k===col)
   const dim=over&&!cross?.3:1
   if(on){c.fillStyle=cross?'#fff':'#dfe6d9';c.globalAlpha=born*dim*(cross?1:.86);dot(c,x,y,17.5*born)}
   else{c.strokeStyle='#c4d1c0';c.lineWidth=1.6;c.globalAlpha=born*dim*(cross?.95:.34);ring(c,x,y,cross?17:4)}
   if(cut===turn&&turn){const k2=(s.t/1.5)%1;c.strokeStyle=bone;c.lineWidth=2.4;c.globalAlpha=(1-k2)*.9;ring(c,x,y,18+k2*30)}
 }
 c.globalAlpha=1
 return s.p>=1
}

// ——— nuvem ———
// Networks inside networks: each wall has one gate, and the outside never reaches the middle any other way.
const crowd=(()=>{const r=seeded(33);return Array.from({length:820},()=>[r()*960,r()*1200,r(),r()*6.28])})()
const walls=[[110,212,740,776,.5],[206,330,548,540,.18],[302,438,356,324,.82],[398,536,164,128,.5]]
function nuvem(c,s){
 ground(c,'#131a15')
 const slide=i=>[s.mx*(i+1)*-13,s.my*(i+1)*-13]
 const gate=i=>{const [x,y,w,,g]=walls[i],[dx,dy]=slide(i);return [x+w*g+dx,y+dy]}
 c.fillStyle='#c4d1c0'
 for(const [x,y,k,a] of crowd){
   const px=x+Math.cos(a+s.t*.22)*13,py=y+Math.sin(a+s.t*.27)*13
   const [wx,wy,ww,wh]=walls[0]
   if(px>wx-20&&px<wx+ww+20&&py>wy-20&&py<wy+wh+20)continue
   const d=s.px>=0?Math.hypot(px-s.px,py-s.py):999
   c.globalAlpha=.2+k*.5+(d<110?.3:0);dot(c,px,py,2+k*3+(d<110?2:0))
 }
 c.lineCap='butt'
 walls.forEach(([x,y,w,h,g],i)=>{
   const grow=ease(clamp(s.p*2.1-i*.3)),[dx,dy]=slide(i);if(!grow)return
   const a=x+dx,b=y+dy,gx=a+w*g,open=26
   c.strokeStyle=bone;c.globalAlpha=.42+i*.17;c.lineWidth=2.4+i*.5
   // Both halves leave the gate and meet at the opposite side.
   const run=(2*w*Math.max(g,1-g)+h)*grow
   for(const way of [1,-1]){
     let left=run;const corner=way>0?a+w:a,first=Math.abs(corner-gx)-open
     c.beginPath();c.moveTo(gx+way*open,b);c.lineTo(gx+way*(open+Math.min(first,left)),b);left-=first
     if(left>0){c.lineTo(corner,b+Math.min(h,left));left-=h}
     if(left>0)c.lineTo(corner-way*Math.min(left,Math.abs(gx-corner)+1),b+h)
     c.stroke()
   }
 })
 const [cx,cy]=[480+s.mx*-60,600+s.my*-60],seat=clamp((s.p-.7)/.3)
 const way=[[480,0],[480,130],gate(0),[gate(0)[0],270],[gate(1)[0],270],gate(1),[gate(1)[0],385],[gate(2)[0],385],gate(2),[gate(2)[0],488],[gate(3)[0],488],gate(3),[cx,cy]]
 const run=[0];for(let i=1;i<way.length;i++)run.push(run[i-1]+Math.hypot(way[i][0]-way[i-1][0],way[i][1]-way[i-1][1]))
 const total=run.at(-1),where=m=>{let i=1;while(i<way.length-1&&run[i]<m)i++;const k=clamp((m-run[i-1])/(run[i]-run[i-1]||1));return [mix(way[i-1][0],way[i][0],k),mix(way[i-1][1],way[i][1],k)]}
 c.fillStyle=bone
 for(let k=0;k<26;k++){const m=(k/26*total+s.t*70)%total;c.globalAlpha=seat*clamp(m/90)*.95;dot(c,...where(m),5)}
 c.globalAlpha=seat;dot(c,cx,cy,24);c.strokeStyle=bone;c.lineWidth=2;c.globalAlpha=seat*.5;ring(c,cx,cy,36)
 c.globalAlpha=1
 return s.p>.3
}

// ——— coleta ———
// Many loose sources fall into an ordered row. The empty circles are what the platform says exists and did not come.
const sources=(()=>{
 const r=seeded(12),n=46,xs=Array.from({length:n},()=>70+r()*820).sort((a,b)=>a-b)
 return xs.map((x,i)=>({x,y:60+r()*250,to:75+i*(810/(n-1)),k:r(),miss:[8,19,20,37].includes(i)}))
})()
function coleta(c,s){
 ground(c,'#171b24')
 const fall=ease(clamp(s.p/.7)),rows=ease(clamp((s.p-.5)/.5))
 const path=(q,t)=>{const y=mix(q.y,790,t),k=ease(clamp((t-.12)/.76));return [mix(q.x,q.to,k),y]}
 let near=null,best=46
 if(s.px>=0)for(const q of sources){const t=clamp((s.py-q.y)/(790-q.y)),[x]=path(q,t),d=s.py>790?Math.abs(q.to-s.px):Math.abs(x-s.px);if(d<best&&s.py>q.y-40){best=d;near=q}}
 for(const q of sources){
   const hot=q===near,end=q.miss?.52:1,to=Math.min(fall,end)
   c.strokeStyle=hot?'#fff':'#b4c1d6';c.globalAlpha=near&&!hot?.2:hot?1:q.miss?.36:.56;c.lineWidth=hot?3.4:1.9;c.beginPath()
   for(let i=0;i<=34;i++)c.lineTo(...path(q,to*i/34));c.stroke()
   c.fillStyle='#e9edf5';c.globalAlpha=near&&!hot?.3:1;dot(c,q.x,q.y,5+q.k*5)
   if(q.miss&&fall>=end){const [x,y]=path(q,end);c.lineWidth=2;c.strokeStyle='#e9edf5';ring(c,x,y,7)}
   if(fall>=1&&!q.miss&&!reduced.matches){const t=(s.t*.13+q.k)%1.25;if(t<1){c.globalAlpha=near&&!hot?.25:Math.sin(Math.PI*t);dot(c,...path(q,t),4.6)}}
   for(let r=0;r<16;r++){
     const born=clamp(rows*17-r),y=812+r*21.5;if(!born)continue
     c.globalAlpha=born*(near&&!hot?.28:1)*(q.miss?.8:mix(.95,.42,r/16))
     if(q.miss){c.strokeStyle='#b4c1d6';c.lineWidth=1.5;ring(c,q.to,y,4.2)}else{c.fillStyle=hot?'#fff':'#d4ddeb';dot(c,q.to,y,5.6)}
   }
 }
 c.globalAlpha=1
 return fall>=1
}

// ——— pesquisas ———
// Invented polls, real idea: the past is points, today is one line, and the future is many paths at once.
const polls=(()=>{
 const r=seeded(44),bell=()=>r()+r()+r()+r()-2,now=520
 const trend=x=>800-150*Math.sin(x/118)-x*.42,seen=Array.from({length:170},(_,i)=>{const x=40+i*2.82;return [x,trend(x)+bell()*118,3+r()*5.5]})
 const paths=Array.from({length:74},()=>{let y=trend(now),v=0;const p=[[now,y]];for(let x=now+16;x<=912;x+=16){v=v*.8+bell()*17;y+=v-1.6;p.push([x,y])}return p})
 const cut=paths[0].map((_,i)=>{const ys=paths.map(p=>p[i][1]).sort((a,b)=>a-b),q=k=>ys[Math.round(k*73)];return [paths[0][i][0],q(.025),q(.1),q(.5),q(.9),q(.975)]})
 return {now,trend,seen,paths,cut}
})()
function pesquisas(c,s){
 ground(c,'#171b24')
 const {now,trend,seen,paths,cut}=polls,past=clamp(s.p/.5),ahead=ease(clamp((s.p-.48)/.52))
 c.strokeStyle='#b4c1d6';c.globalAlpha=.55;c.lineWidth=1.6;c.setLineDash([3,11]);c.beginPath();c.moveTo(now,90);c.lineTo(now,1110);c.stroke();c.setLineDash([])
 c.fillStyle='#b4c1d6'
 seen.forEach(([x,y,r])=>{const k=clamp((past*500-x+40)/40);if(!k)return;let a=.5;if(s.px>=0&&Math.abs(x-s.px)<34)a=1;c.globalAlpha=k*a;dot(c,x,y,r*k)})
 c.strokeStyle=bone;c.lineWidth=4.6;c.globalAlpha=1;c.beginPath();for(let x=40;x<=mix(40,now,past);x+=8)c.lineTo(x,trend(x));c.stroke()
 if(ahead){
   const upto=1+Math.round(ahead*(cut.length-1)),end=cut[upto-1]
   const pick=s.px>now?paths.reduce((b,p)=>{const i=clamp(Math.round((s.px-now)/16),0,p.length-1),d=Math.abs(p[i][1]-s.py);return d<b[0]?[d,p]:b},[1e9])[1]:paths[Math.floor(s.t/1.1)%74]
   paths.forEach(p=>{c.strokeStyle='#aab8cf';c.globalAlpha=.2;c.lineWidth=1.5;c.beginPath();for(const q of p.slice(0,upto))c.lineTo(...q);c.stroke()})
   if(s.p>=1){c.strokeStyle='#fff';c.globalAlpha=.85;c.lineWidth=2.4;c.beginPath();for(const q of pick)c.lineTo(...q);c.stroke()}
   c.strokeStyle=bone;c.globalAlpha=1;c.lineWidth=4.6;c.beginPath();for(const q of cut.slice(0,upto))c.lineTo(q[0],q[3]);c.stroke()
   const x=end[0]+14;c.globalAlpha=ahead;c.lineWidth=2;c.beginPath();c.moveTo(x,end[1]);c.lineTo(x,end[5]);c.stroke();c.lineWidth=9;c.beginPath();c.moveTo(x,end[2]);c.lineTo(x,end[4]);c.stroke()
   c.fillStyle='#171b24';dot(c,x,end[3],13);c.lineWidth=3.4;ring(c,x,end[3],13)
 }
 c.globalAlpha=1
 return s.p>=1
}

// ——— relatórios ———
// Exactly 679 sheets, one for each report delivered. The last row is unfinished because the count is.
function relatorios(c,s){
 ground(c,'#171b24')
 const cols=22,w=37,h=34.6,x0=91,y0=64,done=s.p*760
 const wave=s.t*.5
 for(let i=0;i<679;i++){
   const born=clamp((done-i)/60);if(!born)continue
   const col=i%cols,row=Math.floor(i/cols);let x=x0+col*w,y=y0+row*h,k=0
   if(s.px>=0){const dx=x-s.px,dy=y-s.py,d=Math.hypot(dx,dy);if(d<190){k=(1-d/190)**2;x+=dx*k*.62;y+=dy*k*.62}}
   const breath=reduced.matches?0:Math.max(0,Math.sin(col*.28+row*.2-wave*2)-.82)*3
   const z=(1+k*1.15)*born,sw=19*z,sh=24.5*z
   c.globalAlpha=born*Math.min(1,.5+breath*.8+k*.6);c.fillStyle='#dfe5ef';c.fillRect(x-sw/2,y-sh/2,sw,sh)
   c.fillStyle='#171b24';c.globalAlpha=born*(.5+k*.4);const lines=k>.2?4:2
   for(let l=0;l<lines;l++)c.fillRect(x-sw*.3,y-sh*.28+l*sh*(lines===4?.17:.26),sw*(.6-((i*7+l*5)%4)*.1),Math.max(1.6,z*1.3))
 }
 c.globalAlpha=1
 return true
}

// ——— anúncios ———
// A street at night. Windows light up as each house is ready; the dotted ones wait for a person.
const street=(()=>{
 const r=seeded(9),list=[]
 for(let row=0;row<6;row++){let x=52;while(x<860){const w=[88,112,138][Math.floor(r()*3)],g=x+w>908?908-x:w;if(g<70)break
   const h=62+r()*52;list.push({x,w:g,base:212+row*184,h,roof:30+r()*30,flat:r()<.2,wait:false,k:r(),n:g>110?3:2,m:h>88?2:1});x+=g+20}}
 for(const i of [4,17,27])if(list[i])list[i].wait=true
 return list.map((q,i)=>({...q,at:(i*17%list.length)/list.length}))
})()
function anuncios(c,s){
 ground(c,'#0a0a0a')
 c.lineJoin='round'
 for(const q of street){
   const on=ease(clamp((s.p*1.25-q.at)/.2)),top=q.base-q.h
   const hot=s.px>=0&&s.px>q.x-10&&s.px<q.x+q.w+10&&s.py>top-q.roof-12&&s.py<q.base+12
   c.strokeStyle=bone;c.lineWidth=hot?3.2:2;c.globalAlpha=hot?1:q.wait?.6:.5
   c.setLineDash(q.wait?[3,8]:[]);c.beginPath();c.moveTo(q.x,q.base);c.lineTo(q.x,top)
   if(q.flat){c.lineTo(q.x,top-14);c.lineTo(q.x+q.w,top-14)}else c.lineTo(q.x+q.w/2,top-q.roof)
   c.lineTo(q.x+q.w,top);c.lineTo(q.x+q.w,q.base);c.stroke();c.setLineDash([])
   const gap=q.w/q.n
   for(let i=0;i<q.n;i++)for(let j=0;j<q.m;j++){
     const wx=q.x+gap*(i+.5),wy=top+20+j*38,flick=reduced.matches?1:.86+.14*Math.sin(s.t*(.5+q.k)+i*2.1+j+q.k*20)
     const lit=q.wait?0:on*(((i+j*2+Math.floor(q.k*9))%4)||hot?1:.14)
     c.globalAlpha=.4;c.lineWidth=1.4;c.strokeRect(wx-9,wy-11,18,23)
     if(lit){c.globalAlpha=lit*flick*(hot?1:.92);c.fillStyle='#fbf6df';c.fillRect(wx-9,wy-11,18,23)}
   }
 }
 for(let row=0;row<6;row++){c.globalAlpha=.3;c.lineWidth=1.4;c.beginPath();c.moveTo(0,212+row*184);c.lineTo(960,212+row*184);c.stroke()}
 c.globalAlpha=1
 return s.p>=1
}

// ——— trecho ———
// A browser page read line by line; what was read falls into five columns, one per network.
const posts5=(()=>{const r=seeded(61);return Array.from({length:40},()=>({w:[.42+r()*.4,.3+r()*.5],net:Math.floor(r()*5)}))})()
function trecho(c,s){
 ground(c,'#191815')
 const X=100,Y=86,W=760,H=600,rowH=100,pageY=s.p<1||reduced.matches?0:s.t*26,scan=Y+78+(H-110)*ease(clamp(s.p/.82))
 c.strokeStyle=bone;c.globalAlpha=.75;c.lineWidth=2.4;c.beginPath();c.roundRect(X,Y,W,H,16);c.stroke()
 c.globalAlpha=.4;c.beginPath();c.moveTo(X,Y+52);c.lineTo(X+W,Y+52);c.stroke()
 c.fillStyle=bone;for(let i=0;i<3;i++){c.globalAlpha=.6;dot(c,X+30+i*23,Y+26,5.4)}
 c.globalAlpha=.24;c.beginPath();c.roundRect(X+150,Y+16,W-300,20,10);c.fill()
 c.save();c.beginPath();c.rect(X+2,Y+54,W-4,H-57);c.clip()
 const first=Math.floor(pageY/rowH)
 for(let k=first;k<first+7;k++){
   const q=posts5[k%40],y=Y+112+k*rowH-pageY,seen=y<scan,hot=s.px>X&&s.px<X+W&&Math.abs(s.py-y)<rowH/2
   c.globalAlpha=hot?1:seen?.92:.3;c.fillStyle=bone;dot(c,X+62,y,22)
   c.fillRect(X+110,y-15,(W-170)*q.w[0],9);c.globalAlpha*=.6;c.fillRect(X+110,y+6,(W-170)*q.w[1],9)
 }
 c.restore()
 c.globalAlpha=s.p<1?1:.8;c.fillStyle='#fff';c.fillRect(X-26,(s.p<1?scan:Y+H-32)-1.5,W+52,3)
 // Five boxes; each read line adds one.
 const total=Math.min(105,Math.floor(ease(s.p)*70+(s.p>=1&&!reduced.matches?pageY/rowH*2:0))),stack=[0,0,0,0,0]
 for(let i=0;i<total;i++){
   const col=posts5[i%40].net,n=stack[col]++;if(n>20)continue
   const x=X+44+col*168+(n%3-1)*34,y=1112-Math.floor(n/3)*34,fall=i===total-1&&s.p>=1?ease(clamp((pageY/rowH*2%1)*1.6)):1
   c.globalAlpha=.95-(col%2)*.12;c.fillStyle=bone;dot(c,x,mix(Y+H,y,fall),13)
 }
 c.strokeStyle=bone;c.globalAlpha=.45;c.lineWidth=2
 for(let col=0;col<5;col++){const x=X+44+col*168;c.beginPath();c.moveTo(x-62,866);c.lineTo(x-62,1136);c.lineTo(x+62,1136);c.lineTo(x+62,866);c.stroke()}
 c.globalAlpha=1
 return s.p>=1
}

// ——— rasc ———
// Speech settling into writing: each line starts as a wave and ends as words. The last ones are still being heard.
const pad=(()=>{const r=seeded(70);return Array.from({length:15},(_,i)=>{const end=i%5===4?.45:i===14?.3:.78+r()*.2,words=[];let x=0;while(x<end){const w=.03+r()*.1;words.push([x,Math.min(end,x+w)]);x+=w+.022}return {words,end,k:r()*9}})})()
function rasc(c,s){
 ground(c,'#191815')
 const X=124,W=712,top=150,gap=66
 c.strokeStyle=bone;c.lineCap='round';c.lineJoin='round'
 const head=s.p*15.2;let cx=X,cy=top
 pad.forEach((q,i)=>{
   const heard=clamp(head-i);if(!heard)return
   const set=ease(clamp((head-i-1)/3.6)),y=top+i*gap,hot=s.px>=0&&Math.abs(s.py-y)<gap/2
   const loose=hot?Math.max(1-set,.75):1-set,amp=mix(0,30,loose)
   q.words.forEach(([a,b],j)=>{
     // The silence between words is drawn too, while it is still sound.
     const next=q.words[j+1]?.[0]??b
     for(const [from,to,alpha] of [[a,b,1],[b,next,loose]]){
       const z=Math.min(to,heard*q.end);if(z<=from||alpha<.02)continue
       c.globalAlpha=alpha*mix(.95,.78,set);c.lineWidth=mix(8.5,3,loose);c.beginPath()
       for(let x=from;x<=z+.0001;x+=.0045){const n=x*W;c.lineTo(X+n,y+amp*Math.sin(n*.17+q.k+s.t*5*loose)*Math.sin(n*.023+q.k*2+s.t*.8)*(.55+.45*Math.sin(n*.061+q.k)))}
       c.stroke()
     }
   })
   cx=X+W*q.end*heard+20;cy=y
 })
 c.globalAlpha=reduced.matches||s.p<1||s.t%1.1<.62?1:0;c.fillStyle='#fff';c.fillRect(cx,cy-24,5,48)
 c.globalAlpha=1
 return true
}
const painters={atlantic,manaus,saep,rotas,acesso,nuvem,coleta,comments,pesquisas,relatorios,timbr,anuncios,trecho,rasc}
