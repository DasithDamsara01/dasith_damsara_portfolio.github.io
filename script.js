const $=s=>document.querySelector(s), all=s=>document.querySelectorAll(s)
const icons={
palette:'M13 22a10 10 0 1 1 9-11q0 5-6 4t-2 4q2 3-1 3M6 12h1M9 7h1M14 6h1M17 10h1',
sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
moon:'M21 14A10 10 0 0 1 10 3a10 10 0 1 0 11 11Z',
menu:'M3 6h18M3 12h18M3 18h18',
Move:'M5 3l15 11-7 1-4 6Z',
Pen:'M3 3l13 4 2 8-3 3-8-2ZM3 3l8 8m1 1a1 1 0 1 1 0-2 1 1 0 0 1 0 2M14 20l6-6 2 2-6 6Z',
Brush:'M8 14Q12 6 21 3q-3 9-11 13M10 16q1 6-8 5c4-2 0-8 6-7Z',
Rectangle:'M3 5h18v14H3Z',Ellipse:'M22 12a10 8 0 1 1-20 0 10 8 0 1 1 20 0',
Line:'M3 21L21 3',Eraser:'M3 15L15 3l7 7-11 11H9Zm5-5 8 6M11 21h11',
Text:'M4 7V4h16v3M12 4v16m-4 0h8'}
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[k]+'"/></svg>'
all('[data-icon]').forEach(b=>b.innerHTML=icon(b.dataset.icon))
function button(parent,title,html,click){
 let b=document.createElement('button');b.title=title;b.setAttribute('aria-label',title);b.innerHTML=html;b.onclick=click;$(parent).append(b);return b
}
const accents=[['Vermilion','#ff5931','#bb240c'],['Mint','#62f6d1','#006956'],['Blue','#72caff','#0058a6'],['Pink','#ff88bc','#ab165c'],['Amber','#ffc264','#904400'],['Violet','#bc9aff','#6333c4']]
let light=false,color=0
try{light=localStorage.ddMode==='light';color=Number(localStorage.ddColor)||0}catch{}
function theme(){
 document.body.classList.toggle('light',light)
 document.body.style.setProperty('--accent',accents[color][light?2:1])
 $('#theme').innerHTML=icon(light?'moon':'sun')
 try{localStorage.ddMode=light?'light':'dark';localStorage.ddColor=color}catch{}
}
theme()
accents.forEach(([name,c],i)=>button('#colors',name,'',()=>{color=i;theme();$('#colors').hidden=true}).style.background=c)
$('#theme').onclick=e=>{
 const swap=()=>{light=!light;theme()}
 if(reduced||!document.startViewTransition)return swap()
 const b=e.currentTarget.getBoundingClientRect()
 const x=e.detail?e.clientX:b.x+b.width/2,y=e.detail?e.clientY:b.y+b.height/2
 const r=Math.ceil(Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y)))
 const root=document.documentElement
 root.style.setProperty('--origin',x+'px '+y+'px')
 root.style.setProperty('--radius',r+'px')
 document.startViewTransition(swap)
}
$('#palette').onclick=()=>$('#colors').hidden=!$('#colors').hidden
document.addEventListener('click',e=>{
 if(!e.target.closest('#palette'))$('#colors').hidden=true
 let open=e.target.closest('#menu')&&!$('#links').classList.contains('open')
 $('#links').classList.toggle('open',!!open);$('#menu').setAttribute('aria-expanded',!!open)
})
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
// Pointer effects are independent of the intro and its navigation lock.
{
 const layer=document.createElement('div')
 layer.className='pen-effects'
 layer.setAttribute('aria-hidden','true')
 const paper=document.createElement('canvas'),ctx=paper.getContext('2d')
 layer.append(paper)
 document.body.append(layer)
 let points=[],frame=0,press=null,split=true
 function resizeInk(){
  const d=Math.min(devicePixelRatio||1,2)
  paper.width=Math.round(innerWidth*d)
  paper.height=Math.round(innerHeight*d)
  ctx.setTransform(d,0,0,d,0,0)
  ctx.lineCap='round'
  points=[]
 }
 resizeInk()
 addEventListener('resize',resizeInk)
 function paintInk(now){
  ctx.clearRect(0,0,innerWidth,innerHeight)
  const life=reduced?175:510
  while(points.length&&now-points[0].time>=life)points.shift()
  const ink=document.body.style.getPropertyValue('--accent')
  for(let pass=0;pass<2;pass++){
   ctx.strokeStyle=pass?ink:(light?'white':'#090a10')
   for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i]
    if(b.start)continue
    const strength=Math.min(1,1-(now-a.time)/life)
    ctx.globalAlpha=Math.sqrt(strength)*(pass?1:.8)
    ctx.lineWidth=(pass?2.4:4)*strength+.3
    ctx.beginPath()
    ctx.moveTo(a.x,a.y)
    ctx.lineTo(b.x,b.y)
    ctx.stroke()
   }
  }
  frame=points.length?requestAnimationFrame(paintInk):0
 }
 function trace(e){
  const x=e.clientX,y=e.clientY,time=performance.now(),last=points[points.length-1]
  const start=split||!last||last.id!==e.pointerId||time-last.time>250
  if(!start&&Math.hypot(x-last.x,y-last.y)<.7)return
  points.push({x,y,time,id:e.pointerId,start})
  split=false
  if(!frame)frame=requestAnimationFrame(paintInk)
 }
 const tools=[['Pen','Pen'],['Brush','Brush'],['Text','Type'],['Eraser','Eraser'],['Move','Select'],['Rectangle','Box'],['palette','Color'],['Ellipse','Ellipse']]
 function scatter(x,y){
  const radius=Math.min(innerWidth<=480?60:68,innerWidth/2-42,innerHeight/2-42)
  const cx=Math.max(radius+26,Math.min(innerWidth-radius-26,x))
  const cy=Math.max(radius+26,Math.min(innerHeight-radius-26,y))
  const burst=document.createElement('div')
  burst.className='tool-burst'
  burst.style.left=x+'px'
  burst.style.top=y+'px'
  layer.append(burst)
  while(layer.childElementCount>3)layer.children[1].remove()
  const duration=reduced?380:450
  for(const [i,[name,label]] of tools.entries()){
   const piece=document.createElement('span')
   piece.innerHTML=icon(name)+label
   burst.append(piece)
   const angle=i*Math.PI/4-Math.PI/2
   const dx=cx-x+Math.cos(angle)*radius,dy=cy-y+Math.sin(angle)*radius
   const pose=(t,size,turn=0)=>'translate('+dx*t+'px,'+dy*t+'px) rotate('+turn+'deg) scale('+size+')'
   const target=pose(1,1)
   piece.style.transform=target
   if(!reduced)piece.animate([
    {transform:pose(0,.25,i%2?24:-24),opacity:0,easing:'cubic-bezier(.15,.67,.29,1)'},
    {transform:pose(.99,1.04),opacity:1,offset:.17},
    {transform:target,opacity:1,offset:.26},
    {transform:target,opacity:1,offset:.74},
    {transform:pose(1,.85),opacity:0}
   ],{duration,fill:'forwards'})
  }
  setTimeout(()=>burst.remove(),duration+20)
 }
 const capture={capture:true,passive:true}
 window.addEventListener('pointermove',e=>{
  if(!e.isPrimary)return
  if(press&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>12)press=null
  trace(e)
 },capture)
 window.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return
  if(e.pointerType!=='mouse')split=true
  trace(e)
  // Fire immediately for moving mice and pens. Only touch needs a scroll check.
  press=null
  if(e.pointerType==='touch')press={x:e.clientX,y:e.clientY,id:e.pointerId}
  else scatter(e.clientX,e.clientY)
 },capture)
 window.addEventListener('pointerup',e=>{
  if(!e.isPrimary)return
  if(press?.id===e.pointerId&&Math.hypot(e.clientX-press.x,e.clientY-press.y)<=12)scatter(e.clientX,e.clientY)
  press=null
  if(e.pointerType!=='mouse')split=true
 },capture)
 function stopStroke(){press=null;split=true}
 window.addEventListener('pointercancel',stopStroke,capture)
 window.addEventListener('blur',stopStroke)
 document.documentElement.addEventListener('pointerleave',stopStroke)
}
function active(){
 let id=[...all('section')].filter(s=>s.getBoundingClientRect().top<innerHeight*.4).pop()?.id
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-2)id='contact'
 all('#links a').forEach(a=>a.classList.toggle('active',a.hash==='#'+id))
}
onscroll=active;active()
let role=0
if(!reduced)setInterval(()=>{
 if(document.body.classList.contains("opening"))return
 let t=$('#role');t.animate([{opacity:1},{opacity:.68},{opacity:1}],420)
 setTimeout(()=>t.textContent=['Graphic Designer','Brand Designer','Illustrator','Visual Artist'][++role%4],200)
},3500)
let x=0,y=0,drag
function rotate(){ $('#card').style.transform='rotateX('+x+'deg) rotateY('+y+'deg)' }
$('#flip').onclick=()=>{y+=180;rotate()}
$('#reset').onclick=()=>{x=y=0;rotate()}
const scene=$('#scene')
scene.onpointerdown=e=>{scene.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,x,y];$('#card').style.transition='none'}
scene.onpointermove=e=>{
 if(!drag)return
 x=Math.max(-55,Math.min(55,drag[2]+(drag[1]-e.clientY)*.5));y=drag[3]+(e.clientX-drag[0])*.7;rotate()
}
scene.onpointerup=scene.onpointercancel=e=>{
 if(!drag)return
 let tap=Math.hypot(drag[0]-e.clientX,drag[1]-e.clientY)<6
 drag=null;$('#card').style.transition=''
 if(tap&&e.type==='pointerup')$('#flip').click()
}
scene.onclick=e=>{if(!e.detail)$('#flip').click()}

// Sweep alternating polished bands along a folded curve.
function ribbon(canvas,poster=false){
 const c=canvas.getContext('2d')
 c.save();c.scale(canvas.width/1100,canvas.height/700)
 if(poster){c.fillStyle='#120c28';c.fillRect(0,0,1100,700);c.translate(-180,0)}
 
 for(let i=0;i<=900;i++){
 let t=i/900,a=t*7.8-2.7,X=830+244*Math.cos(a)+125*Math.sin(2*a)+155*(t-.5),Y=340+246*Math.sin(a)-124*Math.sin(2*a)+260*(t-.5)
 let r=86+27*Math.cos(3*a),h=(poster?295:155)+145*t+28*Math.sin(2*a)
 let grad=c.createLinearGradient(X-r*.7,Y-r*.72,X+r*.7,Y+r*.72)
 ;[13,41,84,53,26,10,60].forEach((l,j)=>grad.addColorStop(j/6,'hsl('+(h+15*j)+' 96% '+(l+(i%5===0?6:0))+'%)'))
 c.fillStyle=grad;c.beginPath();c.arc(X,Y,r,0,Math.PI*2);c.fill()
 }
 c.restore()
}
ribbon($('.face canvas'))
const apps=[
 ['Ps','Photoshop','#56bcff','#001e36','Chromatic Flow.psd'],
 ['Ai','Illustrator','#ffab39','#321500','Apex Motors.ai'],
 ['Cd','CorelDRAW','#84e34b','#12301e','Orbit.cdr'],
 ['Id','InDesign','#ff69a4','#380621','Form.indd'],
 ['‹›','Web','#ab9aff','#221947','Portfolio.html']]
function badge(i){
 let [code,name,tone,base]=apps[i]
 return '<b class="badge" style="--tone:'+tone+';--base:'+base+'">'+code+'</b><span>'+name+'</span>'
}
function artwork(i){
 if(i===1)return '<img class="artwork" src="images/apex-motors-vcard.jpg" alt="Apex Motors visiting card">'
 if(i===0)return '<canvas class="artwork" width="1200" height="678" aria-label="Chromatic Flow poster"></canvas>'
 return '<svg class="artwork" viewBox="0 0 1200 678" role="img" aria-label="'+apps[i][4]+'">'+[
 '','',
 '<rect width="1200" height="678" fill="#d6fc41"/><g transform="translate(600 265)" fill="none" stroke="#101913" stroke-width="10">'+Array.from({length:32},(_,j)=>'<ellipse rx="235" ry="80" transform="rotate('+j*5.625+')"/>').join('')+'</g><text x="600" y="623" text-anchor="middle" font-size="141" letter-spacing="-10" font-weight="900">Orbit®</text>',
 '<rect width="1200" height="678" fill="#f3eada"/><circle cx="930" cy="400" r="357" fill="#ff491c"/><path d="M580 0h220v678H580z" fill="#15151a"/><text x="25" y="268" font-size="285" font-family="Georgia" letter-spacing="-20">Form</text><text x="44" y="605" font-size="41">A journal of design　 /　 01</text>',
 '<rect width="1200" height="678" fill="#2a214f"/><rect x="86" y="78" width="1028" height="560" fill="#0a0c18" rx="24"/><g fill="#fff"><text x="145" y="175" font-size="42">DD　 /　 Studio</text><text x="145" y="365" font-weight="bold" font-size="122" letter-spacing="-7">Dasith</text><text x="145" y="473" font-weight="bold" font-size="122" fill="#62f6d1" letter-spacing="-7">Damsara.</text></g><path d="M750 403L969 184M793 184h176v176" stroke="#b798ff" stroke-width="46" fill="none"/>'
 ][i]+'</svg>'
}
apps.forEach((a,i)=>{
 $('#apps').insertAdjacentHTML('beforeend','<div class="app" title="'+a[1]+'">'+badge(i)+'</div>')
 const card=document.createElement(i===4?'a':'article')
 card.className='project'
 if(i===4){
  card.href='https://dasithdamsara01.github.io/dasithdamsara.github.io/'
  card.target='_blank'
  card.rel='noopener'
 }
 card.innerHTML=artwork(i)+'<div class="app">'+badge(i)+'<label>'+(i===1?'Visiting card':i===4?'Website ↗':'Concept')+'</label></div>'
 $('#gallery').append(card)
})
let poster=$('#gallery canvas');ribbon(poster,true)
let ctx=poster.getContext('2d');ctx.fillStyle='white';ctx.font='bold 98px Arial';ctx.fillText('Chromatic',48,548);ctx.fillText('Flow',48,638);ctx.font='28px monospace';ctx.fillText('STUDY   /   01',48,64)
for(const name of ['Move','Pen','Brush','Text']){
 $('#tools').insertAdjacentHTML('beforeend','<span aria-hidden="true">'+icon(name)+'</span>')
}

// Project index and software filters
const names=['Chromatic Flow','Apex Motors','Orbit','Form','Personal portfolio']
const projects=[...all('.project')]
projects.forEach((p,i)=>{
 const meta=p.querySelector('.app')
 meta.querySelector('b').textContent='0'+(i+1)
 meta.querySelector('span').innerHTML=names[i]+'<small>'+apps[i][1]+'</small>'
})
;['All',...apps.map(a=>a[1])].forEach((name,i)=>{
 const filter=button('#filters',name,name,()=>{
  all('#filters button').forEach(el=>el.setAttribute('aria-pressed',el===filter))
  if(batch&&!introLocked)finish()
  projects.forEach((p,j)=>p.hidden=!!i&&j!==i-1)
  requestAnimationFrame(followScroll)
 })
 filter.setAttribute('aria-pressed',i===0)
})


// Each cursor has a start point, a selection gesture, a reveal and an exit.
const overlay=document.createElement('canvas')
overlay.id='assembly'
overlay.setAttribute('aria-hidden','true')
document.body.append(overlay)
const pen=overlay.getContext('2d')
const clamp=v=>Math.max(0,Math.min(1,v))
const ease=v=>{v=clamp(v);return v*v*(3-2*v)}
const mix=(a,b,p)=>a+(b-a)*p
const nib=new Path2D('M0 0 L14 4 L19 14 L14 19 L4 14 Z M0 0L9 9 M11 9a2 2 0 1 1 -4 0a2 2 0 1 1 4 0')
const collar=new Path2D('M12 20L20 12L24 16L16 24Z')
function cursor(x,y,alpha=1,scale=1){
 pen.save()
 pen.translate(x,y);pen.scale(scale,scale)
 pen.globalAlpha=clamp(alpha)
 pen.lineWidth=1.15;pen.lineJoin='round'
 pen.strokeStyle='#111820';pen.fillStyle='#fcfdff'
 pen.fill(nib);pen.stroke(nib)
 pen.fillStyle='#ff5931';pen.fill(collar);pen.stroke(collar)
 pen.restore()
}
function box(x,y,w,h,a,fill,tag=true){
 if(w<2||h<2||a<=0)return
 pen.save();pen.globalAlpha=a
 pen.strokeStyle='#459fff';pen.lineWidth=1
 pen.fillStyle='rgba(151,183,214,'+fill+')'
 pen.fillRect(x,y,w,h);pen.strokeRect(x,y,w,h)
 pen.fillStyle='#f6ffff'
 for(const X of [x,x+w])for(const Y of [y,y+h]){
  pen.fillRect(X-2,Y-2,4,4);pen.strokeRect(X-2,Y-2,4,4)
 }
 if(tag&&w>42){
  const size=Math.round(w)+' × '+Math.round(h)
  pen.font='bold '+(innerWidth<600?8:10)+'px monospace'
  const tw=pen.measureText(size).width+9,tx=x+(w-tw)/2,ty=y+h+3
  pen.fillStyle='#04bae1';pen.fillRect(tx,ty,tw,13)
  pen.fillStyle='#031721';pen.fillText(size,tx+4.5,ty+10)
 }
 pen.restore()
}
function guide(x,y,w,h,a){
 pen.save();pen.globalAlpha=a;pen.strokeStyle='#ff41cc';pen.lineWidth=1
 pen.beginPath()
 pen.moveTo(x,0);pen.lineTo(x,innerHeight)
 pen.moveTo(x-55,y);pen.lineTo(x+w+75,y)
 pen.moveTo(x-35,y+h);pen.lineTo(x+w+35,y+h);pen.stroke()
 pen.restore()
}
function orbit(i,t){
 const a=i*2.4+t*(1.3+i%4*.26),r=(.48+.52*Math.sin(i*1.8)**2)*Math.min(104,innerWidth*.19)*(1-.54*ease((t-.65)/.62))
 return [innerWidth/2+Math.cos(a)*r,innerHeight/2+Math.sin(a)*r*.86]
}
let batch=null,raf=0,lastY=0
function finish(){
 cancelAnimationFrame(raf)
 if(batch)for(const {el} of batch.items){
  el.classList.remove('painting')
  el.classList.toggle('waiting',exiting.has(el))
  for(const prop of ['opacity','clip-path','translate','filter'])el.style.removeProperty(prop)
 }
 batch=null
 document.body.classList.remove('opening')
 overlay.hidden=true
}
function fitOverlay(){
 const ratio=Math.min(2,devicePixelRatio||1)
 overlay.width=innerWidth*ratio;overlay.height=innerHeight*ratio
 pen.setTransform(ratio,0,0,ratio,0,0)
}
function play(section,hero=false,append=false){
 if(!append)finish()
 const items=[]
 function add(sel,start,reveal,end,kind='normal',step=.08){
  const root=hero?document:section
  let order=0
  root.querySelectorAll(sel).forEach(el=>{
   if(!hero&&(shown.has(el)||exiting.has(el)))return
   const rect=el.getBoundingClientRect()
   if(!rect.width||!rect.height)return
   if(el.matches('h1,.intro h2,.intro p,.script,section h2')){
    const range=document.createRange()
    range.selectNodeContents(el)
    rect.width=Math.min(rect.width,range.getBoundingClientRect().width+6)
   }
   if(!hero){
    if(rect.bottom<=$('nav').offsetHeight||rect.top>=innerHeight-6)return
    shown.add(el)
   }
   const delay=order++*step
   items.push({el,start:start+delay,reveal:reveal+delay,end:end+delay,kind,rect})
  })
 }
 if(hero){
  document.body.classList.add('opening')
  document.documentElement.classList.remove("preparing")
  add('.logo,#links a,.settings',1.49,2.37,3.05,'nav',.045)
  add('.mast small',1.55,2.52,3.28)
  add('.script,.intro h1,.intro h2,.intro p,.actions a',1.63,2.81,3.85,'type',.095)
  add('.portrait',1.52,3.28,5.91,'portrait')
  add('.bigtype',2.08,3.05,3.98,'title')
  add('.stats div,#replay',1.82,3.05,4.35,'normal',.2)
  add('.strip a,#apps',2.1,2.92,3.94)
 }else{
  for(const group of groups)add(...group)
 }
 if(!hero&&!items.length)return
 if(!hero&&(reduced||scrollingUp)){
  items.forEach(({el})=>el.classList.remove('waiting'))
  return
 }
 for(const {el} of items)el.classList.add('painting','waiting')
 const now=performance.now()
 if(append&&batch&&batch.section===section){
  const offset=(now-batch.start)/1000
  for(const item of items){
   item.offset=offset
   item.rect.y+=scrollY-batch.scroll
   batch.items.push(item)
   batch.duration=Math.max(batch.duration,offset+item.end+.5)
  }
  return
 }
 startBatch(section,hero,items,now)
}
function startBatch(section,hero,items,now){
 overlay.hidden=false;fitOverlay()
 batch={section,hero,items,start:now,scroll:scrollY,duration:hero?6.4:Math.max(...items.map(i=>i.end))+.5}
 raf=requestAnimationFrame(drawBuild)
}
function drawBuild(now){
 if(!batch)return
 if(batch.hero&&document.hidden){raf=requestAnimationFrame(drawBuild);return}
 const {items,start,hero,duration,scroll}=batch
 const t=(now-start)/1000,W=innerWidth,H=innerHeight,small=W<650
 if(t>=duration){
  finish()
  if(hero)unlock()
  return
 }
 pen.clearRect(0,0,W,H)
 if(hero&&reduced){
  pen.fillStyle='#ee210f';pen.textAlign='center';pen.font='italic 32px Anton'
  pen.fillText('DD',W/2,H/2)
  pen.fillRect(W/2-60,H/2+18,120*clamp(t/duration),2)
  raf=requestAnimationFrame(drawBuild)
  return
 }
 if(hero&&t<1.54){
  pen.save()
  pen.globalAlpha=1-ease((t-1.22)/.32)
  pen.fillStyle='#ee210f';pen.textAlign='center';pen.textBaseline='middle'
  pen.font='italic 29px Anton';pen.fillText('DD',W/2,H/2)
  pen.restore()
 }
 const pointers=[]
 const clock=t
 items.forEach(({el,kind,rect,start:s,reveal:r,end:e,offset=0,reverseAt},i)=>{
  const t=reverseAt==null?clock-offset:reverseAt-clock*1.55
  if(reverseAt!=null&&t<r)el.classList.add('waiting')
  if(t<0||el.hidden)return
  if(!hero&&t>e+.5&&!el.classList.contains('waiting'))return
  const image=kind==='portrait',copy=reverseAt==null&&kind==='project'&&items.findIndex(item=>item.kind==='project')!==i
  const snap=image?ease((t-5.02)/.52):1
  let w=rect.width,h=rect.height,x=rect.left,y=rect.top+(kind==='nav'?0:scroll-scrollY)
  if(image&&small){w=Math.min(w,W-x-8-W*.045)}
  const shift=image?(1-snap)*W*.045:0
  x+=shift
  if(image){
   el.style.translate=shift+'px 0'
   el.style.filter='grayscale('+(1-ease((t-3.77)/.61))+')'
  }
  const p=ease((t-s)/(image?.76:.44+(i%4)*.07))
  const f=clamp((t-r)/(image?.49:kind==='type'?.52:.39))
  const a=ease((t-s)/.12)*(1-ease((t-e+.33)/.33))
  if(t>=r){
   el.classList.remove('waiting')
   el.style.opacity=String(ease(f*1.8))
   if(kind!=='portrait'&&kind!=='card')el.style.clipPath=f===1?'none':'inset(0 '+((1-f)*100)+'% 0 0)'
  }
  if(image&&t>4.95)guide(x,y,w,h,ease((t-4.95)/.28)*(1-ease((t-5.6)/.39)))
  if(copy&&t>s&&t<r){
   const src=items.find(j=>j.kind==='project').rect
   const q=ease((t-s)/(r-s))
   const cx=mix(src.left,x,q),cy=mix(src.top+scroll-scrollY,y,q)
   pen.save();pen.globalAlpha=.42*Math.sin(q*Math.PI)
   pen.drawImage(poster,cx,cy,w,w*.565);pen.restore()
   box(cx,cy,w,h,Math.sin(q*Math.PI),.04,false)
  }
  if(a>0){
   box(x,y,w*p,h*p,a,(image?.035:.31)*(1-f),t<r+.18)
   if(kind==='project'&&p>.6){
    box(x,y,w,h*.7,a,.035,false)
    box(x,y+h*.76,w*.68,h*.19,a,0,false)
   }
  }
  if(t<1.25&&hero&&i>=16)return
  const launch=hero?1.18+i%6*.032:0
  const reach=ease((t-launch)/(s-launch))
  const [ox,oy]=hero?orbit(i,Math.min(t,1.35)):[W*((i*.381+.25)%1),H*(.15+(i*.223)% .69)]
  let px=mix(ox,x,reach)+w*p,py=mix(oy,y,reach)+h*p
  if(t<s){
   px+=Math.sin(reach*Math.PI)*Math.sin(i*3.9)*105
   py+=Math.sin(reach*Math.PI)*Math.cos(i*1.4)*92
  }
  const drift=ease((t-s-.7)/.74)
  px+=drift*(Math.cos(i*1.7+t)*41-15)
  py+=drift*Math.sin(i*2.15+t)*32
  if(image&&t>4.1){
   const grab=ease((t-4.1)/.85)
   px=mix(px,x+w*.54,grab);py=mix(py,y+h*.41,grab)
  }
  const away=ease((t-e+.28)/(hero?1.65:.62))
  px=mix(px,W*(.07+.86*((i*.618)%1)),away)
  py=mix(py,H*(.1+.8*((i*.41)%1)),away)
  const opacity=ease((t-(hero?(i>=16?1.25:.12+i*.025):0))/.29)*(1-ease((t-(hero?5.86:e-.05))/.5))
  if(opacity>0)pointers.push([px,py,opacity,small?.63:.82])
 })
 pointers.forEach(args=>cursor(...args))
 raf=requestAnimationFrame(drawBuild)
}

// Reserve each row's space before the first paint. Keep the layout stable through both directions.
const groups=[
 ['#skills>small,.section-title small,#skills>h2,.section-title h2',.04,.32,.96],
 ['#filters button',.08,.39,1.06,'normal',.035],
 ['.project',.12,.51,1.21,'project',.15],
 ['.about-info h3,.about-info p,.detail-item,.languages-container h3,.lang-bar',.08,.36,1.03,'normal',.055],
 ['.visual',.1,.47,1.28,'card'],
 ['.timeline-item,.info-card,footer',.08,.42,1.12,'normal',.085]
]
const targets=[...all(groups.map(g=>g[0]).join(','))]
const shown=new Set()
const exiting=new Set()
const timing=new Map()
for(const [selector,start,reveal,end,kind='normal'] of groups){
 for(const el of all(selector))timing.set(el,{start,reveal,end,kind})
}
const root=document.documentElement
let introLocked=true, destination='', pausedAt=null,visit=0
const nav=$('nav')
let scrollingUp=false

// Rewind a row's existing timeline as it leaves the lower edge.
// A direction change resumes from that exact frame, even during a fast flick.
function updateRows(up,down){
 const now=performance.now()
 const clock=batch?(now-batch.start)/1000:0
 const edge=innerHeight-Math.min(145,innerHeight*.19)
 const rects=[...shown,...exiting].map(el=>[el,el.getBoundingClientRect()])
 for(const [el,r] of rects){
  let item=batch?.items.find(i=>i.el===el)
  if(!r.width||r.top>=innerHeight-6){
   if(item)batch.items.splice(batch.items.indexOf(item),1)
   shown.delete(el)
   exiting.delete(el)
   el.classList.remove('painting')
   el.classList.add('waiting')
   el.style.removeProperty('opacity')
   el.style.removeProperty('clip-path')
   continue
  }
  if(exiting.has(el)){
   if(!down&&r.top>=edge)continue
   exiting.delete(el)
   if(item){
    const frame=Math.max(0,item.reverseAt-clock*1.55)
    delete item.reverseAt
    item.offset=clock-frame
    batch.duration=Math.max(batch.duration,item.offset+item.end+.5)
    shown.add(el)
   }
   continue
  }
  if(!up||reduced||r.top<edge||el.contains(document.activeElement))continue
  shown.delete(el)
  exiting.add(el)
  if(!item){
   item={el,rect:r,...timing.get(el)}
   el.classList.add('painting')
   if(batch){
    r.y+=scrollY-batch.scroll
    batch.items.push(item)
   }else startBatch($('main'),false,[item],now)
   item.offset=clock-item.end
  }
  const frame=Math.min(item.reveal+.39,Math.max(0,clock-(item.offset||0)))
  item.reverseAt=clock*1.55+frame
  batch.duration=Math.max(batch.duration,item.reverseAt/1.55+.02)
 }
 if(batch&&!batch.items.length)finish()
}
function followScroll(){
 if(introLocked)return
 const previous=lastY
 lastY=Math.max(0,Math.min(scrollY,root.scrollHeight-innerHeight))
 if(lastY!==previous)scrollingUp=lastY<previous
 updateRows(lastY<previous,lastY>previous)
 // Scrolling back shows earlier rows immediately. Only outgoing rows animate.
 if(scrollingUp&&batch){
  batch.items=batch.items.filter(({el,reverseAt})=>{
   if(reverseAt!=null)return true
   el.classList.remove('waiting','painting')
   el.style.removeProperty('opacity')
   el.style.removeProperty('clip-path')
   return false
  })
  if(!batch.items.length)finish()
 }
 play($('main'),false,true)
}
function unlock(){
 introLocked=false
 root.classList.remove('intro-lock','preparing')
 nav.inert=$('main').inert=false
 const target=document.getElementById(destination)
 if(target?.matches('main section:not(#home)'))target.scrollIntoView({behavior:'instant'})
 active()
 followScroll()
}
async function startIntro(hash=''){
 const id=++visit
 introLocked=true
 destination=hash.slice(1)
 root.classList.add('intro-lock','preparing')
 nav.inert=$('main').inert=true
 finish()
 lastY=0
 scrollingUp=false
 shown.clear()
 exiting.clear()
 targets.forEach(el=>el.classList.add('waiting'))
 $('#links').classList.remove('open')
 $('#menu').setAttribute('aria-expanded','false')
 $('#colors').hidden=true
 window.scrollTo({top:0,behavior:'instant'})
 document.body.scrollTop=0
 await Promise.allSettled([document.fonts.ready,$('.portrait img').decode()])
 if(id!==visit)return
 play($('#home'),true)
 pausedAt=document.hidden?performance.now():null
}
$('#replay').onclick=()=>startIntro()
addEventListener('pageshow',e=>{if(e.persisted)startIntro(location.hash)})
addEventListener('pagehide',e=>{if(e.persisted)root.classList.add('preparing')})
document.addEventListener('visibilitychange',()=>{
 if(!batch?.hero)return
 if(document.hidden)pausedAt=performance.now()
 else if(pausedAt!==null){
  batch.start+=performance.now()-pausedAt
  pausedAt=null
 }
})
addEventListener('scroll',followScroll,{passive:true})
addEventListener('resize',()=>{
 if(batch)fitOverlay()
 if(batch){
  for(const item of batch.items){
   const r=item.el.getBoundingClientRect()
   if(item.kind==='portrait')r.x-=parseFloat(item.el.style.translate)||0
   item.rect=r
  }
  batch.scroll=scrollY
 }
 followScroll()
})
document.body.addEventListener('scroll',()=>{if(introLocked)document.body.scrollTop=0},{passive:true})
startIntro(location.hash)

// Follow the handwritten strokes in their own SVG coordinate system.
if(!reduced){
 const svg=$('.outro svg'),tip=$('#tip')
 const strokes=[...svg.querySelectorAll('path')].filter(p=>!tip.contains(p))
 let duration=0,frame=0
 const tracks=strokes.map(path=>{
  const length=path.getTotalLength()
  const matrix=svg.getScreenCTM().inverse().multiply(path.getScreenCTM())
  const start=duration,ms=length*1.75+24
  duration+=ms+18
  path.style.strokeDasharray=length+' '+(length+1)
  return {path,length,matrix,start,ms}
 })
 function resetInk(){
  cancelAnimationFrame(frame)
  tip.setAttribute('visibility','hidden')
  for(const t of tracks)t.path.style.strokeDashoffset=t.length
 }
 resetInk()
 let playing=false
 new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting){playing=false;resetInk();return}
  if(playing||entry.intersectionRatio<.3)return
  playing=true
  let index=0
  const begin=performance.now()
  function write(now){
   const elapsed=now-begin
   while(index<tracks.length){
    const t=tracks[index],p=Math.min(1,Math.max(0,(elapsed-t.start)/t.ms))
    t.path.style.strokeDashoffset=t.length*(1-p)
    if(p===1){index++;continue}
    const point=t.path.getPointAtLength(p*t.length).matrixTransform(t.matrix)
    tip.setAttribute('transform','translate('+point.x+' '+point.y+') rotate(-90) scale(.8)')
    tip.setAttribute('visibility','visible')
    frame=requestAnimationFrame(write)
    return
   }
   tip.setAttribute('visibility','hidden')
  }
  frame=requestAnimationFrame(write)
 },{threshold:[0,.3]}).observe(svg)
}
