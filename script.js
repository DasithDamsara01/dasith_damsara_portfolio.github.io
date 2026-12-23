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
$('#theme').onclick=()=>{light=!light;theme()}
$('#palette').onclick=()=>$('#colors').hidden=!$('#colors').hidden
document.addEventListener('click',e=>{
 if(!e.target.closest('#palette'))$('#colors').hidden=true
 let open=e.target.closest('#menu')&&!$('#links').classList.contains('open')
 $('#links').classList.toggle('open',!!open);$('#menu').setAttribute('aria-expanded',!!open)
})
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
document.addEventListener('pointerdown',e=>{
 if(reduced)return
 for(let i=0;i<3;i++){
 let r=document.createElement('i');r.className='ripple'
 r.style.cssText='left:'+(e.clientX-9)+'px;top:'+(e.clientY-9)+'px;animation-delay:'+i*.11+'s'
 ;document.body.append(r);setTimeout(()=>r.remove(),1100)
 }
})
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
  projects.forEach((p,j)=>p.hidden=!!i&&j!==i-1)
 })
 filter.setAttribute('aria-pressed',i===0)
})


// Each cursor has a start point, a selection gesture, a reveal and an exit.
const overlay=document.createElement('canvas')
overlay.id='assembly'
overlay.setAttribute('aria-hidden','true')
document.body.append(overlay)
const pen=overlay.getContext('2d')
const skip=button('body','Skip animation','Skip intro <span>≫</span>',()=>finish())
skip.id='skipBuild'
skip.hidden=true
const clamp=v=>Math.max(0,Math.min(1,v))
const ease=v=>{v=clamp(v);return v*v*(3-2*v)}
const mix=(a,b,p)=>a+(b-a)*p
const arrow=new Path2D('M0 0 L3 16 L6.4 12.5 L9.3 18 L12.2 16.5 L9 11 L14 10 Z')
function cursor(x,y,alpha=1,scale=1){
 pen.save()
 pen.translate(x,y);pen.scale(scale,scale)
 pen.globalAlpha=clamp(alpha)
 pen.lineWidth=1.15;pen.lineJoin='round'
 pen.strokeStyle='#111820';pen.fillStyle='#fcfdff'
 pen.fill(arrow);pen.stroke(arrow)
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
let batch=null,raf=0,lastY=0,peak=0
function finish(){
 cancelAnimationFrame(raf)
 if(batch)for(const {el} of batch.items){
  el.classList.remove('painting','waiting')
  for(const prop of ['opacity','clip-path','translate','filter'])el.style.removeProperty(prop)
 }
 batch=null;skip.hidden=true
 document.body.classList.remove('loading','opening')
 overlay.hidden=true
}
function fitOverlay(){
 const ratio=Math.min(2,devicePixelRatio||1)
 overlay.width=innerWidth*ratio;overlay.height=innerHeight*ratio
 pen.setTransform(ratio,0,0,ratio,0,0)
}
function play(section,hero=false,append=false,soft=false){
 if(!append)finish()
 if(reduced)return
 const items=[]
 function add(sel,start,reveal,end,kind='normal',step=.08){
  const root=hero?document:section
  let order=0
  root.querySelectorAll(sel).forEach(el=>{
   if(!hero&&shown.has(el))return
   const rect=el.getBoundingClientRect()
   if(!rect.width||!rect.height)return
   if(el.matches('h1,.intro h2,.intro p,.script,section h2')){
    const range=document.createRange()
    range.selectNodeContents(el)
    rect.width=Math.min(rect.width,range.getBoundingClientRect().width+6)
   }
   if(!hero){
    if(rect.bottom<80||rect.top>innerHeight-20)return
    shown.add(el)
   }
   const delay=order++*step
   if(soft){
    const lag=Math.min(.23,delay*.35)
    items.push({el,start:.075+lag,reveal:.52+lag,end:.89+lag,kind,rect,soft:true})
    return
   }
   items.push({el,start:start+delay,reveal:reveal+delay,end:end+delay,kind,rect})
  })
 }
 if(hero){
  document.body.classList.add('opening')
  skip.hidden=false
  add('.logo,#links a,.settings',1.49,2.37,3.05,'nav',.045)
  add('.mast small',1.55,2.52,3.28)
  add('.script,.intro h1,.intro h2,.intro p,.actions a',1.63,2.81,3.85,'type',.095)
  add('.portrait',1.52,3.28,5.91,'portrait')
  add('.bigtype',2.08,3.05,3.98,'title')
  add('.stats div,#replay',1.82,3.05,4.35,'normal',.2)
  add('.strip a,#apps',2.1,2.92,3.94)
 }else if(section.id==='home'){
  add('.intro h1,.intro h2,.portrait,.actions,.stats div',0,0,0,'normal',.12)
 }else{
  add(':scope > small,.section-title small,:scope > h2,.section-title h2',.11,.81,1.61)
  add('#filters button',.24,1.02,1.74,'normal',.044)
  add('.project',.42,1.29,2.14,'project',.46)
  add('.about-info h3,.about-info p,.detail-item,.languages-container h3,.lang-bar',.28,1,1.75,'normal',.09)
  add('.visual',.3,1.26,2.42,'card')
  add('.timeline-date,.timeline-content,.info-card',.28,1.04,1.8,'normal',.14)
 }
 if(!items.length)return
 if(!soft)for(const {el} of items)el.classList.add('painting','waiting')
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
 overlay.hidden=false;fitOverlay()
 batch={section,hero,items,start:now,scroll:scrollY,duration:hero?6.4:Math.max(...items.map(i=>i.end))+.5}
 raf=requestAnimationFrame(drawBuild)
}
function drawBuild(now){
 if(!batch)return
 const {items,start,hero,duration,scroll}=batch
 const t=(now-start)/1000,W=innerWidth,H=innerHeight,small=W<650
 if(t>=duration||(hero&&Math.abs(scrollY-scroll)>65)){finish();return}
 pen.clearRect(0,0,W,H)
 if(hero&&t<1.54){
  pen.save()
  pen.globalAlpha=1-ease((t-1.22)/.32)
  pen.fillStyle='#ee210f';pen.textAlign='center';pen.textBaseline='middle'
  pen.font='italic 29px Anton';pen.fillText('DD',W/2,H/2)
  pen.restore()
 }
 const pointers=[]
 const clock=t
 items.forEach(({el,kind,rect,start:s,reveal:r,end:e,offset=0,soft=false},i)=>{
  const t=clock-offset
  if(!hero&&t>e+.5&&!el.classList.contains('waiting'))return
  const image=kind==='portrait',copy=!soft&&kind==='project'&&items.findIndex(item=>item.kind==='project')!==i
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
  if(!soft&&t>=r){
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
   box(x,y,w*p,h*p,a,(soft?.07:image?.035:.31)*(1-f),t<r+.18)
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
const sections=[...all('main section')]
const shown=new Set()
let current=0
function replay(){
 current=0
 lastY=peak=0
 shown.clear()
 window.scrollTo({top:0,behavior:'instant'})
 play(sections[0],true)
}
$('#replay').onclick=replay
if(!reduced){
 // Both directions use the same animation, including the text and artwork reveal.
 // A gap between thresholds avoids restarting on small scroll reversals.
 function followScroll(){
  const height=innerHeight
  const pos=Math.max(0,scrollY)
  if(pos===lastY)return
  const rising=pos<lastY
  lastY=pos
  peak=Math.max(peak,pos)
  if(rising&&pos<=Math.min(72,height*.09)&&peak>Math.min(200,height*.25)){
   current=0
   peak=0
   shown.clear()
   play(sections[0],false,false,true)
   return
  }
  let next=current
  if(pos+height>=document.documentElement.scrollHeight-3)next=sections.length-1
  else{
   while(next<sections.length-1&&sections[next+1].getBoundingClientRect().top<height*.45)next++
   while(next>0&&sections[next].getBoundingClientRect().top>height*.58)next--
  }
  if(next!==current){
   current=next
   shown.clear()
   if(next===0){finish();return}
   play(sections[next],false,false,rising)
  }else if(current>0){
   // On long mobile sections, start each row only when it reaches the screen.
   for(const el of shown){
    const r=el.getBoundingClientRect()
    if(r.bottom<0||r.top>height+75)shown.delete(el)
   }
   play(sections[current],false,true,rising)
  }
 }
 addEventListener('scroll',followScroll,{passive:true})
 document.fonts.ready.then(()=>{
  if(scrollY<45&&(!location.hash||location.hash==='#home'))play(sections[0],true)
  else{document.body.classList.remove('loading');followScroll()}
 })
 document.addEventListener('keydown',e=>{if(e.key==='Escape'||e.key==='Tab')finish()})
 document.addEventListener('pointerdown',e=>{
  if((batch)&&e.target.closest('button,a')&&!e.target.closest('#skipBuild,#replay'))finish()
 },true)
 let width=innerWidth
 addEventListener('resize',()=>{
  if(width!==innerWidth){finish();width=innerWidth}
  else if(batch)fitOverlay()
 })
}else finish()
