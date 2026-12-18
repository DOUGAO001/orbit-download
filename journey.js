// A posição da página determina a forma do campo, inclusive ao rolar de volta.
;(()=>{
 const sky=document.createElement('canvas'),ctx=sky.getContext('2d')
 sky.id='trail';sky.setAttribute('aria-hidden','true');hero.after(sky)
 const root=document.documentElement,logo=$('#baixar img'),screen=$('.screen'),voiceTitle=$('#vozes h2')
 const ease=v=>{v=clamp(v);return v*v*(3-2*v)}
 const mix=(a,b,k)=>a+(b-a)*k
 const groups=[
  ['.featureText',-1],['.screen',1],['.appear h2',0],['.stage',-1],['.playlist button',1],
  ['.cast button',-1],['.studio',1],['.faq details',0],['#baixar img',0],['#baixar .get',0]
 ].flatMap(([sel,dir])=>all(sel).map((el,i)=>({el,dir,delay:el.matches('button')?i*.036:0})))
 const dots=Array.from({length:1450},(_,i)=>[rand(),rand(),rand(),rand(),i%6])
 let w,h,raf=0,last=0,exit=0,focus=0,end=0,vy=0,ly=0,L=0
 function measure(){
  w=root.clientWidth;h=innerHeight
  const d=min(devicePixelRatio,1.5)
  sky.width=w*d;sky.height=h*d;ctx.setTransform(d,0,0,d,0,0)
  update()
 }
 function update(){
  raf=0
  if(paused){
   groups.forEach(({el})=>{el.style.translate=el.style.scale=el.style.opacity=el.style.rotate=''})
   screen.style.removeProperty('--yaw')
   return
  }
  const p=scrollY/hero.offsetHeight
  exit=ease((p-.14)/.77)
  const vr=$('#vozes').getBoundingClientRect(),lr=$('#baixar').getBoundingClientRect()
  vy=vr.top+voiceTitle.offsetTop-46;ly=lr.top+logo.offsetTop+logo.offsetHeight/2
  focus=ease((h-vy)/(.55*h))*ease((vy+.45*h)/(.46*h))
  end=ease((h-ly)/(.55*h))
  L=clamp(scrollY/max(1,root.scrollHeight-h))
  // Read offsets independent of the transforms applied below.
  const tops=groups.map(({el})=>{
   let y=-scrollY
   for(let n=el;n;n=n.offsetParent)y+=n.offsetTop
   return y
  })
  root.style.setProperty('--travel',L)
  const bounds=section.getBoundingClientRect(),u=clamp(-bounds.top/max(1,section.offsetHeight-h))
  tabs.forEach((tab,i)=>tab.style.setProperty('--chapter',clamp(u*3-i)))
  groups.forEach(({el,dir,delay},i)=>{
   const k=1-ease(((h-tops[i])/h-delay)/.36)
   const leave=el===screen&&!compact?ease((bounds.bottom/h-.25)/.7):1
   el.style.opacity=1-k*.92
   el.style.translate=k?dir*k*(compact?20:95)+'px '+k*(compact?34:78)+'px':''
   el.style.scale=k||leave<1?1-k*(el===screen?.26:.1)-(1-leave)*.12:''
   el.style.rotate=k?dir*k*(compact?2:5)+'deg':''
  })
  if(exit||last){draw(performance.now());if(!exit)last=0}
 }
 function draw(now){
  last=now
  ctx.clearRect(0,0,w,h)
  if(!exit||paused)return
  const t=now*.00068,a=ease(exit/.49),b=ease((exit-.43)/.57),flash=sin(PI*exit)**8
  const X=w*(compact?.5:.68),Y=h*(.52-.075*exit)
  ctx.globalCompositeOperation='lighter'
  if(flash>.001){
   ctx.globalAlpha=flash
   bloom(ctx,X,Y,min(w,h)*.48,'#7c43ffd9')
   bloom(ctx,X,Y,105,'#60eeffba')
   ctx.save();ctx.translate(X,Y);ctx.scale(1,.03);bloom(ctx,0,0,w*.48,'#ffffffee');ctx.restore()
  }
  const amplitude=sample.paused?0:(parseFloat(barList[Math.floor(sample.currentTime/durationSample*barList.length)]?.style.height)||0)/100
  const n=compact?670:dots.length
  for(let i=0;i<n;i++){
   const [u,v,r,d,j]=dots[i],z=u*T,theta=z+exit*3+t*.32
   const rad=(1-a)*(.1+.46*v)*min(w,h)+8+24*d
   let px=X+cos(theta)*rad,py=Y+sin(theta)*rad*.72
   const f=z*1.28+L*21+t*.42
   const wave=h*(.51+.34*sin(f)+.09*cos(f*2.4)+(r-.5)*(.08+.27*v))
   const spread=sin(PI*b)*v
   px=mix(px,u*w,b)+spread*cos(theta)*w*.54
   py=mix(py,wave,b)+spread*sin(theta)*h*.63
   const line=vy+sin(z*3+t*2)*18+sin(z*15+t*4)*(8+amplitude*47)+(r-.5)*v*64
   py=mix(py,line,focus)
   const orbit=theta+t*.35,R=min(w*.42,320)*(.52+.48*v)
   px=mix(px,w*.5+R*cos(orbit),end)
   py=mix(py,ly+R*(.24*sin(orbit)-.16*cos(orbit))+(d-.5)*29,end)
   const bright=1-abs(2*u-1)
   ctx.globalAlpha=clamp(exit*6)*(.28+r*.7)*(.68*(1-b)+b*(.42-.31*bright+.36*focus+.35*end))
   ctx.fillStyle=colors[j]
   const size=.62+d*1.65+flash
   if(i%77===0)star(ctx,px,py,size*2,colors[j])
   else ctx.fillRect(px,py,size,size)
  }
  ctx.globalAlpha=1
 }
 function tick(now){
  if(!paused&&exit&&!install.open&&!player.open&&!document.hidden&&now-last>40)draw(now)
  requestAnimationFrame(tick)
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(update)}
 addEventListener('scroll',schedule,{passive:true})
 addEventListener('resize',measure)
 motion.addEventListener('click',schedule)
 new ResizeObserver(schedule).observe($('main'))
 measure();requestAnimationFrame(tick)
})()


