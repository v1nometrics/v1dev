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
 a.set=p=>{if(Math.abs(p-a.s.p)>.0005){a.s.p=p;a.dirty=true;wake()}}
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
     for(let x=0;x<=960;x+=8){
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
const painters={atlantic,manaus,timbr,comments}
