// Miniaturas sob o ponteiro. Uma mola leva --h de 0 a 1 e volta: a reação começa no
// primeiro quadro, segue o mouse na entrada e na saída e pode ser interrompida no meio.
const springs=new Map()
let springing=0,springLast=0
const calm=matchMedia('(prefers-reduced-motion: reduce)')
const spring=m=>{let s=springs.get(m);if(!s)springs.set(m,s={h:0,v:0,on:0,x:0,y:0,tx:0,ty:0});return s}
const pulse=()=>{if(!springing){springLast=performance.now();springing=requestAnimationFrame(step)}}
function step(now){
 const dt=Math.min(.032,Math.max(0,(now-springLast)/1000));springLast=now
 let busy=false
 for(const [m,s] of springs){
  if(!m.isConnected){springs.delete(m);continue}
  // Entra com um leve ricochete; sai mais seco, sem balançar.
  const k=s.on?420:340,c=s.on?27:36
  for(let n=0;n<4;n++){s.v+=((s.on-s.h)*k-s.v*c)*dt/4;s.h+=s.v*dt/4}
  const ease=1-Math.exp(-dt*28);s.x+=(s.tx-s.x)*ease;s.y+=(s.ty-s.y)*ease
  const still=Math.abs(s.on-s.h)<.002&&Math.abs(s.v)<.02&&Math.abs(s.tx-s.x)<.02&&Math.abs(s.ty-s.y)<.02
  if(still){s.h=s.on;s.v=0;s.x=s.tx;s.y=s.ty}else busy=true
  m.style.setProperty('--h',s.h.toFixed(3));m.style.setProperty('--mx',s.x.toFixed(2));m.style.setProperty('--my',s.y.toFixed(2))
  if(still&&!s.on)springs.delete(m)
 }
 springing=busy?requestAnimationFrame(step):0
}
// Os ciclos próprios de cada desenho aceleram sob o ponteiro, sem recomeçar nem pular.
const pace={'mark-pulse':2.4,'mark-breathe':2.4,'mark-drift':2.6,'mark-eq':2.2,'mark-comet':4}
function heat(m,on){
 if(m.hasAttribute('data-on')===on)return
 m.toggleAttribute('data-on',on)
 if(m.dataset.mark==='timbr')m.toggleAttribute('data-hot',on)
 if(calm.matches)return
 m.setAttribute('data-settled','')
 for(const a of m.getAnimations?.({subtree:true})||[]){
  const rate=pace[a.animationName];if(!rate)continue
  a.updatePlaybackRate(on?rate:1)
  if(on&&a.animationName==='mark-comet')a.currentTime=0
 }
 const s=spring(m);s.on=on?1:0;if(!on)s.tx=s.ty=0
 pulse()
}
const host=el=>el.closest?.('a,button,.print')||el.closest?.('.project-mark')
const marksIn=box=>box.matches('.project-mark')?[box]:box.querySelectorAll('.project-mark')
const cooling=new WeakMap()
function warm(box,on,linger=0){
 clearTimeout(cooling.get(box))
 const run=()=>{for(const m of marksIn(box))heat(m,on)}
 if(linger)cooling.set(box,setTimeout(run,linger));else run()
}
let pressed=0
document.addEventListener('pointerover',e=>{const box=host(e.target);if(box&&!box.contains(e.relatedTarget)){if(e.pointerType==='touch')pressed=performance.now();warm(box,true)}})
// Um toque rápido ainda mostra a reação.
document.addEventListener('pointerout',e=>{const box=host(e.target);if(box&&!box.contains(e.relatedTarget))warm(box,false,e.pointerType==='touch'?Math.max(0,450-(performance.now()-pressed)):0)})
document.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch'||calm.matches)return
 const box=host(e.target);if(!box)return
 const marks=marksIn(box);if(!marks.length)return
 const r=box.getBoundingClientRect(),x=8*((e.clientX-r.left)/r.width-.5),y=8*((e.clientY-r.top)/r.height-.5)
 for(const m of marks){const s=spring(m);s.tx=x;s.ty=y}
 pulse()
},{passive:true})
document.addEventListener('focusin',e=>{const box=host(e.target);if(box&&e.target.matches(':focus-visible'))warm(box,true)})
document.addEventListener('focusout',e=>{const box=host(e.target);if(box&&!box.contains(e.relatedTarget)&&!box.matches(':hover'))warm(box,false)})
