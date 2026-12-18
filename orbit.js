const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],hero=$('.hero'),art=$('.art'),sky=$('#sky'),agent=$('#agent')
const {PI,sin,cos,pow,max,min,abs,exp}=Math,T=PI*2,clamp=(v,a=0,b=1)=>max(a,min(b,v))
let seed=1423
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const sparks=Array.from({length:1800},()=>[rand(),rand(),rand(),rand()])
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches,compact=false,clock=0,x=0,y=0,mx=0,my=0,kick=0,over=0,active=false,scatter=0,frame=0
const c=agent.getContext('2d'),s=sky.getContext('2d')
function resize(){
 compact=innerWidth<=860
 const ratio=min(1.65,devicePixelRatio)
 sky.width=hero.clientWidth*ratio;sky.height=hero.clientHeight*ratio
 s.setTransform(ratio,0,0,ratio,0,0)
 const w=Math.round(min(1450,art.offsetWidth*1.6*max(1.3,ratio)))
 agent.width=w;agent.height=w*.875
 c.setTransform(w/1000,0,0,w/1000,w/2,w*.4375)
 scrollFX();paint()
}
function bloom(ctx,x,y,r,clr){
 const g=ctx.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,clr);g.addColorStop(1,clr.slice(0,7)+'00')
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
}
function star(ctx,X,Y,r,color){
 ctx.fillStyle=color
 ctx.beginPath();ctx.moveTo(X-r,Y)
 ctx.quadraticCurveTo(X,Y,X,Y-r*1.4);ctx.quadraticCurveTo(X,Y,X+r,Y)
 ctx.quadraticCurveTo(X,Y,X,Y+r*1.4);ctx.quadraticCurveTo(X,Y,X-r,Y);ctx.fill()
}
function paint(){
 const w=hero.clientWidth,h=hero.clientHeight,t=clock
 s.clearRect(0,0,w,h)
 for(let i=0;i<(compact?240:550);i++){
 const [a,b,d,k]=sparks[i],X=a*w+mx*d*17+sin(t*.21+i)*5,Y=(b*h+my*d*13+cos(t*.24+i)*6+h)%h
 s.globalAlpha=(.18+.34*d+.22*sin(k*17+t*.9))*(compact||a>.45?1:.55)
 s.fillStyle=i%3?'#e6e6ff':'#9b99ff'
 if(i%45===0)star(s,X,Y,3+d*3,'#d7e7ff');else s.fillRect(X,Y,.6+k*1.55,.6+k*1.55)
 }
 s.globalAlpha=1
 c.clearRect(-501,-439,1002,878);c.save()
 c.translate(mx*12,my*10+sin(t*1.1)*7)
 const burst=kick+scatter,R=168+sin(t*1.7)*4+over*9+kick*12-scatter*96
 c.globalCompositeOperation='lighter'
 bloom(c,-24,-36,355,'#4d31ff59');bloom(c,104,42,245,'#0a85ff38')
 bloom(c,-104,62,225,'#b724fe43')
 const grad=c.createLinearGradient(-160,94,140,-105)
 ;['#ea76ff','#9451ff','#6274ff','#43b7ff','#7cfff5'].forEach((col,i)=>grad.addColorStop(i/4,col))
 for(let i=0;i<3;i++){
 c.save();c.rotate([-.43,.28,-.19][i]+my*.09+.055*sin(t*.55+i))
 const a=310+i*38,b=85+i*15
 c.strokeStyle=grad;c.lineWidth=.85;c.globalAlpha=.25;c.beginPath();c.ellipse(0,0,a,b,0,0,T);c.stroke()
 const z=t*(.34+i*.07)+i*2.15,X=a*cos(z),Y=b*sin(z)
 c.globalAlpha=.85;bloom(c,X,Y,17,i?'#82aaffab':'#df79ffca')
 c.fillStyle='white';c.beginPath();c.arc(X,Y,3.1,0,T);c.fill();c.restore()
 }
 c.globalCompositeOperation='source-over'
 const body=c.createRadialGradient(-12,-27,7,0,0,R)
 ;['#060a2a','#0e1341','#222461','#4845a9','#4954dc00'].forEach((col,i)=>body.addColorStop([0,.57,.78,.91,1][i],col))
 c.fillStyle=body;c.beginPath();c.arc(0,0,R,0,T);c.fill()
 c.globalCompositeOperation='lighter'
 c.lineJoin='round'
 const rings=compact?67:90
 for(let i=0;i<rings;i++){
 const u=i/rings
 c.beginPath()
 for(let j=0;j<=170;j++){
 const a=j*T/170
 const rad=R*(.78+u*.27)+sin(a*3+t*.92+u*4.2+mx*.63)*(23+kick*14)+cos(a*5-t*.72+u*5+my*.58)*12+sin(2*a-t+u*4)*10
 c.lineTo(cos(a)*rad,sin(a)*rad)
 }
 c.strokeStyle=grad;c.globalAlpha=(i%11===0?.52:.2)*(1-scatter);c.lineWidth=i%11===0?1.55:.85;c.stroke()
 }
 for(let i=0;i< (compact?1080:1750);i++){
 const [a,b,d,k]=sparks[i],z=T*a+t*(.045+.055*d),r=R*(.28+1.39*b)+burst*(80+285*d)
 const X=cos(z)*r,Y=sin(z)*r
 c.globalAlpha=(.2+.65*k)*(.75+.24*sin(t*1.9+i))*(r<112?.36:1)
 c.fillStyle=i%3?grad:'#fff'
 const l=.55+d*1.65+burst*1.8
 c.fillRect(X,Y,l,l)
 if(i%81===0)star(c,X,Y,l*3,'#dbedff')
 }
 c.globalAlpha=1-scatter
 const blink=1-.94*exp(-pow((t%5.3-4.8)/.085,2)),eyeH=43*blink*(1+over*.12)
 for(const sign of [-1,1]){
 const X=mx*28+sign*31,Y=my*22-2
 bloom(c,X,Y,48,'#6771ffb0');c.shadowColor='#86e2ff';c.shadowBlur=18;c.fillStyle='#f4ffff'
 c.beginPath();c.roundRect(X-7,Y-eyeH/2,14,eyeH,7);c.fill();c.shadowBlur=0
 }
 c.restore()
}
function loop(now){
 if(!paused&&now-frame>=1000/34){
 clock+=min(.055,(now-frame)/1000);frame=now
 if(scrollY<hero.offsetHeight&&!document.hidden){
 mx+=(x-mx)*.11;my+=(y-my)*.11;over+=((active?1:0)-over)*.14;kick*=.914
 paint()
 floats.forEach((el,i)=>{el.style.setProperty('--dx',(i===1?22:-17)*mx+'px');el.style.setProperty('--dy',(i===1?14:-20)*my+'px')})
 }
 }
 requestAnimationFrame(loop)
}
const floats=all('.float'),pulse=$('#pulse'),motion=$('#motion')
hero.addEventListener('pointermove',e=>{const r=art.getBoundingClientRect();x=clamp((e.clientX-r.x-r.width/2)/(r.width*.65),-1,1);y=clamp((e.clientY-r.y-r.height/2)/(r.height*.65),-1,1)})
hero.onpointerleave=()=>{x=y=0}
pulse.onpointerenter=()=>active=true
pulse.onpointerleave=()=>active=false
pulse.onclick=()=>{kick=1.2;if(paused){kick=0;paint()}}
function motionState(){
 document.documentElement.classList.toggle('paused',paused)
 const label=paused?'Ativar animações':'Pausar animações'
 motion.title=label;motion.setAttribute('aria-label',label)
 if(paused){all('.float video').forEach(v=>v.pause());scatter=kick=0;paint()}
 scrollFX()
}
motion.onclick=()=>{paused=!paused;motionState()}
const audio=new Audio('lia.mp3'),sound=$('.sound')
for(let i=0;i<23;i++)$('.bars').insertAdjacentHTML('beforeend','<b style="--h:'+(16+rand()*84)+'%;--d:-'+rand()+'s"></b>')
sound.onclick=()=>{if(audio.paused)audio.play().catch(()=>sound.setAttribute('aria-label','Áudio indisponível'));else audio.pause()}
audio.onplay=audio.onpause=()=>{sound.setAttribute('aria-pressed',String(!audio.paused));sound.setAttribute('aria-label',audio.paused?'Ouvir amostra de narração da Lia':'Pausar narração');kick=.5}
const player=$('#player'),film=$('#player video'),install=$('#install')
all('.watch').forEach(btn=>{
 const v=btn.querySelector('video')
 if(v){
 btn.onpointerenter=()=>{if(!paused)v.play().catch(()=>{})}
 btn.onpointerleave=()=>v.pause()
 }
 btn.onclick=()=>{audio.pause();player.showModal();film.play().catch(()=>{})}
})
player.onclose=()=>film.pause()
all('dialog').forEach(d=>d.onclick=e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}})
all('.get').forEach(a=>a.onclick=e=>{e.preventDefault();install.showModal()})
const hash='0169a4cc8f69b4637b5f6c45a0d3cc2bc22ce8887123c2d9319aa0ca9c63dee2'
$('#hash').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(hash);b.textContent='SHA-256 copiado ✓'}catch{b.textContent=hash}}
const nav=$('nav'),menu=$('#menu')
function showMenu(open){nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open))}
menu.onclick=()=>showMenu(!nav.classList.contains('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))showMenu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')showMenu(false)})
$('a[href="#spotify"]').onclick=()=>{$('#spotify').open=true}
const tabs=all('.tabs button'),imgs=all('.screen img'),section=$('#recursos'),header=$('header'),links=all('nav a')
function select(i){
 tabs.forEach((btn,j)=>{btn.setAttribute('aria-pressed',String(i===j));imgs[j].hidden=i!==j})
}
let sectionIndex=-1
tabs.forEach((btn,i)=>btn.onclick=()=>{select(i)})
function scrollFX(){
 const pos=scrollY,h=innerHeight,progress=clamp(pos/hero.offsetHeight)
 header.classList.toggle('stuck',pos>36)
 const current=links.filter(a=>$(a.hash).getBoundingClientRect().top<=h*.42).at(-1)||links[0]
 links.forEach(link=>link.classList.toggle('active',link===current))
 if(!compact&&!paused&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 scatter=clamp((progress-.09)*2.1)
 $('.orbit').style.opacity=1-clamp((progress-.44)*2.5);$('.orbit').style.transform='translateY('+progress*h*.32+'px)'
 $('.copy').style.transform='translateY('+progress*h*.21+'px)'
 $('.copy').style.opacity=1-clamp(progress*2.3)
 floats.forEach((f,i)=>{f.style.opacity=1-clamp(progress*2.4);f.style.scale=progress?1-progress*.32:''})
 const u=clamp(-section.getBoundingClientRect().top/(section.offsetHeight-h))
 const index=min(2,Math.floor(u*3))
 if(index!==sectionIndex){sectionIndex=index;select(index)}
 $('.screen').style.setProperty('--yaw',(u-.5)*13+'deg')
 }else{
 for(const el of [$('.orbit'),$('.copy'),...floats]){el.style.removeProperty('transform');el.style.removeProperty('opacity');el.style.removeProperty('scale')}
 }
}
const observer=new IntersectionObserver(items=>items.forEach(i=>{if(i.isIntersecting)i.target.classList.add('seen')}),{threshold:.08})
all('.appear').forEach(e=>observer.observe(e));document.body.classList.add('enhanced')
addEventListener('scroll',scrollFX,{passive:true});addEventListener('resize',resize);resize();motionState();requestAnimationFrame(loop)

