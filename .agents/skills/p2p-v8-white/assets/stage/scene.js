// Each sample is a pure seek. No CSS clock, external textures or previous frame.
let art,age,localStart,buffer,land
let shotLength, travelPhase, poses
function plane(w,h){
 const el=document.createElement('canvas')
 el.width=w;el.height=h
 return el
}
function monochrome(img){
 const scale=Math.min(1,2400/Math.max(img.width,img.height))
 const out=plane(Math.round(img.width*scale),Math.round(img.height*scale))
 const ctx=out.getContext('2d')
 ctx.filter='grayscale(100%)'
 ctx.drawImage(img,0,0,out.width,out.height)
 return out
}
function titleInk(){return art.style==='dial'?'#FFFFFF':ink}
function rise(key,duration=.4){
 const q=art.landings[key]-localStart
 const end=Math.max(.16,q)
 return ease((age-end+Math.min(end,duration))/Math.min(end,duration))
}
function cover(ctx,img,x,y,w,h,pan){
 const z=Math.max(w/img.width,h/img.height)*1.09
 ctx.drawImage(img,x+(w-img.width*z)/2+pan*w,y+(h-img.height*z)/2,img.width*z,img.height*z)
}
function maskedPhoto(r){
 if(!art.mask||!I[art.sources.field])return
 alpha(.43*rise('field'),()=>{
  C.globalCompositeOperation='multiply'
  cover(C,I[art.sources.field],-r,-r,r*2,r*2,fieldPan())
 })
}
function fieldPan(){
 if(art.kind==='map')return 0
 if(art.kind!=='photo')return .032-.064*p
 // A distant landscape travels less than the foreground silhouette.
 return -.35*(photoMove(false).x||36)*(travelPhase-.5)/W
}
function landscape(){
 const photo=I[art.sources.field]
 if(!photo)return
 const aerial=(art.fieldMode??(art.kind==='map'?'aerial':'landscape'))==='aerial'
 if(!land)land=plane(W,H)
 const g=land.getContext('2d')
 g.clearRect(0,0,W,H)
 const y=aerial?24:880
 g.save()
 cover(g,photo,0,y,W,H-y,fieldPan())
 g.globalCompositeOperation='destination-in'
 const mask=g.createLinearGradient(0,0,0,H)
 for(const [pos,k] of (aerial?[[0,0],[.08,.2],[.29,.12],[.45,.86],[.72,1],[.93,.68],[.989,0]]:[[0,0],[.50,0],[.66,.72],[.82,1],[.94,.69],[.989,0]]))
   mask.addColorStop(pos,'rgba(0,0,0,'+k+')')
 g.fillStyle=mask;g.fillRect(0,0,W,H);g.restore()
 alpha((art.opacity??(aerial?.22:.37))*(.65+.35*rise('field')),()=>{
    C.globalCompositeOperation=lite?'multiply':'screen'
    C.drawImage(land,0,0)
 })
}
function backing(x,y,z,f){
 group(x,y,z,0,()=>{
  if(art.mask&&art.style!=='dial'){
    C.save();C.beginPath()
    if(art.style==='lens')C.arc(0,0,375,0,TA)
    if(art.style==='window')C.rect(-339,-340,678*f,680)
    if(art.style==='arch'){C.arc(0,-121,309,pi,TA);C.lineTo(309,417);C.lineTo(-309,417)}
    C.clip()
    rect(-450,-450,900,900,axial(0,-420,0,420,'#407BCC','#0D245C'))
    maskedPhoto(445);C.restore()
  }
  mounting(art.style,0,0,1,f)
 })
}
function photoMove(partner){
 const authored=partner?art.partnerTravel:art.travel
 if(authored)return {x:0,y:0,zoom:0,turn:0,...authored}
 const dir=art.partner?-1:(art.enter??1)
 const distance=Math.min(94,32*shotLength)
 if(partner)return {x:dir*distance*.68,y:-21,zoom:4,turn:0}
 return {x:-dir*distance,y:-Math.min(42,15*shotLength),zoom:Math.min(10,4+2*shotLength),turn:0}
}
function movingPhoto(partner,x,y,width,height){
 const move=photoMove(partner)
 const role=partner?'partner':'subject'
 const cue=art.landings[partner?'partner':'main']
 const pulse=1+.018*clamp(1-Math.abs(u-cue)/.18)
 const size=partner?art.partnerScale:art.scale
 const zoom=(size??1)*(1+move.zoom*travelPhase/100)*pulse
 // Keep the authored center at mid-shot. Return the same transform for every attached mark.
 const pose=new DOMMatrix()
   .translate(x+move.x*(travelPhase-.5),y+move.y*(travelPhase-.5))
   .rotate(move.turn*travelPhase)
   .scale(zoom)
 if(window.p2pTrace)poses[role]=[pose.e,pose.f,pose.a,pose.b]
 C.save()
 C.transform(pose.a,pose.b,pose.c,pose.d,pose.e,pose.f)
 const [w,h]=subject(art.sources[role],art[role],0,0,width,height)
 C.restore()
 return ([a,b])=>{
   const point=pose.transformPoint({x:(a-.5)*w,y:(b-.5)*h})
   return [point.x,point.y]
 }
}
function revealPhoto(hook){
 const dir=art.enter??1
 const enter=ease((age+(n===0&&localStart===0?.17:.065))/.48)
 const pair=!!art.partner
 const x=(pair?284:hook?657:535)+(art.dx||0)+(pair?-1:dir)*468*(1-enter)
 const y=(hook?1300:sc.beats.some(b=>b[6]==='third')?1235:1152)+(art.dy||0)+98*(1-enter)
 const pos=movingPhoto(false,x,y,pair?473:hook?797:895,hook?710:960)
 if(pair){
   const X=795+(art.partnerDx||0)+492*(1-enter),Y=1178+(art.partnerDy||0)+55*(1-enter)
   const partnerPos=movingPhoto(true,X,Y,453,812)
   for(const [i,l] of (art.links||[]).entries()){
     connector(pos(l.from),partnerPos(l.to),l,rise('link'+(i+1),.55))
   }
 }
 if(art.trace){
    const q=rise('trace'),pts=art.trace.map(pos)
    path(pts,q,paper,12);path(pts,q,ink,5)
    alpha(q,()=>pin(...pts[0],ink,.65));alpha(ease((q-.84)/.16),()=>pin(...pts.at(-1),ink,.67))
 }
 if(art.focus){
    const q=rise('focus'),[a,b]=pos(art.focus)
    alpha(q,()=>{
      ring(a,b,81,paper,7);ring(a,b,81,ink,2)
      scope(a,b,89+76*(1-q),ink,q)
      ticks(a,b,103,ink,70,q,.06*t)
    })
 }
 if(art.warning){
    const [a,b]=pos(art.focus||art.trace.at(-1))
    alpha(rise(art.focus?'focus':'trace'),()=>bracket(a-114,b-114,228,228,32,ink,6))
 }
}
function connector(a,b,l,q){
 if(q<=0)return
 const len=Math.hypot(b[0]-a[0],b[1]-a[1]),angle=Math.atan2(b[1]-a[1],b[0]-a[0])
 group(...a,1,angle,()=>{
   const w=len*q
   if(l.angle){
     const end=Math.abs(l.angle)*q,r=Math.min(220,len*.52)
     C.save();C.scale(1,Math.sign(l.angle))
     C.beginPath();C.moveTo(0,0);C.arc(0,0,r,0,end);C.closePath()
     C.fillStyle=ink+'27';C.fill();ring(0,0,r,ink,3,0,end)
     for(let i=0;i<=end;i+=.026)line((r-12)*cos(i),(r-12)*sin(i),r*cos(i),r*sin(i),ink,1.8)
     line(0,0,len*cos(end),len*sin(end),ink,2,[10,8],q)
     C.restore()
   }
   if(l.mode==='measure')measureLine(0,0,len,0,ink,q,4)
   else if(l.mode==='dash')line(0,0,w,0,ink,4,[11,9])
   else{
     const glow=lite?'#2B63B8':'#9DCFFF'
     fillPoly([[0,-2],[w,-19],[w,19],[0,2]],axial(0,0,w,0,glow+'8a',glow+'0a'))
     line(0,0,w,0,glow+'44',18);line(0,0,w,0,glow,7);line(0,0,w,0,ink,3)
     const pulse=w*((age*1.27)%1)
     for(const v of [pulse,w]){
       dot(v,0,38,radial(v,0,38,glow,glow+'44',glow+'00'));dot(v,0,7,'#ffffff')
     }
   }
 })
 alpha(q,()=>{target(...b,42+59*(1-q),ink,q);ring(...b,53,ink+'88',2)})
 if(l.name&&art.kind!=='map')alpha(q,()=>label(l.name,(a[0]+b[0])/2,(a[1]+b[1])/2-54,ink,'center',23))
}
function mapDrawing(){
 const at=([x,y])=>[108+864*x,722+862*y]
 const f=rise('main',.65)
 alpha(.68,()=>grid(45,637,990,1050,88))
 if(art.kind==='map'){
   compass(916,691,.66,ink)
   alpha(.65*f,()=>group(530,1180,1,.21,()=>{
     for(const j of [-400,245,343])line(-660,j,670,j,ink,1.6)
     line(-660,294,670,294,ink,2,[32,16])
     for(let k=-600;k<=620;k+=235)line(k,-535,k,245,fog,2)
   }))
 }
 if(art.plot){
    const poly=art.plot.map(at)
    alpha(f,()=>fillPoly(poly,lite?'#2B63B849':'#3976C78A'))
    path([...poly,poly[0]],f,ink,4)
    const center=[0,1].map(i=>poly.reduce((sum,m)=>sum+m[i],0)/poly.length)
    const inset=poly.map(pt=>pt.map((v,i)=>v*.94+center[i]*.06))
    path([...inset,inset[0]],f,ink+'b0',7,[2,5])
    for(const pt of poly)pin(...pt,ink,.51*f)
 }
 for(const [i,l] of (art.links||[]).entries()){
   const a=at(l.from),b=at(l.to),q=rise('link'+(i+1),.6)
   connector(a,b,l,q)
   if(art.kind==='map')alpha(q,()=>{
     const x=a[0],y=a[1]
     dot(x,y,84,paper);ring(x,y,84,ink,3);ticks(x,y,90,ink,60,q,-.1*t)
     if(art.site)subject(art.sources.site,'station',x,y,128,128)
     else scope(x,y,52,ink,q)
     if(l.name)type(l.name,x,y+144,39,ink,'b','center',200)
   })
 }
}
function offsetDrawing(){
 const count=art.rulers.length,base=art.rulers[0].start
 const x0=133+base*805,y0=840
 alpha(.5,()=>grid(83,668,911,947,76))
 bracket(78,659,924,963,44,ink,3)
 line(x0,718,x0,1567,ink,2,[10,10],rise('main'))
 art.rulers.forEach((bar,i)=>{
   const q=rise('row'+(i+1),.50),x=133+805*bar.start,y=y0+660*i/(count-1),len=bar.span*805
   alpha(q,()=>{
     const end=x+len*q
     if(i&&x!==x0){
       const prev=art.rulers[i-1]
       const z=y-660/(count-1)
       line(x,z+27,x,y-25,ink,2,[6,9])
       if(prev.start!==bar.start){
         hatch(Math.min(x0,x),z+35,Math.abs(x-x0),Math.max(30,y-z-146),ink+'40',11)
         measureLine(x0,z+77,x,z+77,ink,q,4)
       }
     }
     rect(x,y-16,len*q,32,ink)
     for(let k=1;k<80*q;k++){
       const v=x+len*k/80
       line(v,y-16,v,y-(k%10?k%5?8:1:-7),paper,k%5?1.5:2.4)
     }
     pin(x,y,ink,.94);pin(end,y,ink,.94)
     type(bar.value,x+len*.5,y-44,57,ink,'b','center',len*.78)
     label(String(i+1).padStart(2,'0'),x-43,y+9,ink,'right',23)
   })
 })
}
function comparison(){
 const [dx,dy]=art.offset
 const dist=Math.hypot(dx,dy),bad=dist>1
 const q=rise('reading',.42),g=rise('limit',.69),face=rise('main')
 const r=bad?258:287
 const x=540-(bad?dx*r*.31:0),y=1134-(bad?dy*r*.3:0)
 const b=[x+dx*r,y+dy*r]
 group(x,y,.86+.14*face,0,()=>{
   const outer=bad?r+22:408
   dot(0,0,outer,radial(-45,-72,outer*1.3,'#377bce','#193c80','#060f38'))
   clipCircle(0,0,outer,()=>{
     for(let i=-10;i<=10;i++){
       line(43*i,-440,43*i,440,'#ffffff1c',1.5);line(-440,43*i,440,43*i,'#ffffff1c',1.5)
     }
     for(const z of [.28,.5,.74,1,1.25])ring(0,0,z*r,'#ffffff44',1.6)
     if(g>0){
       C.beginPath();C.moveTo(0,0);C.arc(0,0,r,-pi/2,TA*g-pi/2);C.closePath()
       C.fillStyle='#7abaff70';C.fill()
       ring(0,0,r,'#aed6ff',15,-pi/2,TA*g-pi/2)
       ticks(0,0,r-14,'#ffffff',128,g,-pi/2)
     }
   })
   ring(0,0,outer,ink,4);ring(0,0,outer+10,ink,2)
   ticks(0,0,outer+14,ink,168,face,.045*t)
   pin(0,0,'#ffffff',.92);type('1',-35,69,40,'#ffffff')
 })
 alpha(q,()=>{
   line(x,y,...b,'#fff',3,[9,8],q)
   if(bad&&lite)line(x+dx*r/dist,y+dy*r/dist,...b,ink,3,[9,8],q)
   const col=bad?ink:'#ffffff'
   pin(...b,col,.91);type('2',b[0],b[1]-54,40,col)
   if(bad)alpha(g,()=>{
      bracket(b[0]-53,b[1]-53,106,106,22,ink,5)
      group(x,y,1,Math.atan2(dy,dx),()=>{
        const extent=(dist-1)*r*g
        hatch(r,78,extent,36,ink,9)
        measureLine(r,63,r+extent,63,ink,1,4)
      })
   })
 })
}
function siteView(draw){
 if(art.kind!=='map')return draw()
 // The lot, road, markers and aerial must share one camera.
 group(540,1144,1+.045*travelPhase,0,()=>{
   C.translate(-540,-1144)
   draw()
 })
}
function visual(){
 const mode=sc.beats.findLast(b=>b[0]<=localStart+1e-5)?.[6]
 const hook=mode==='hook'
 const answer=mode==='answer'
 if(art.ghost)alpha(rise('ghost'),()=>ghost(art.ghost,1518,360,ink,lite?.105:.08))
 const q=rise('main')
 const size=(hook?1.07:answer?.95:1)*(art.kind==='type'?.38+.62*q:.94+.06*q)
 backing(hook?402:540,hook?808:answer?929:1144,size,q)
 if(art.kind==='photo')revealPhoto(hook)
 if(art.kind==='rulers')offsetDrawing()
 if(art.kind==='map'||art.kind==='diagram')siteView(mapDrawing)
 if(art.kind==='gap')comparison()
 if(art.label)alpha(rise('label'),()=>{
    const inside=(hook||answer)&&art.style==='dial'
    label(art.label,hook?161:540,hook?624:answer?1142:1742,inside?'#FFFFFF':ink,hook?'left':'center',23)
 })
}
function paint(time,index,headlineOpacity=1){
 poses={}
 const cut=REEL.cuts[index]
 t=time;n=cut.scene;sc=shot();u=Math.max(0,time-sc.at)
 d=(REEL.scenes[n+1]?.at??REEL.duration)-sc.at;p=clamp(u/d)
 localStart=+(cut.time-sc.at).toFixed(4);age=Math.max(0,u-localStart)
 shotLength=(REEL.cuts[index+1]?.time??REEL.duration)-cut.time
 const phase=clamp(age/shotLength)
 // A little easing, with sustained speed into the next transition.
 travelPhase=.65*phase+.35*phase*phase*(3-2*phase)
 art=sc.shots[cut.index]
 palette(sc.paper)
 rect(0,0,W,H,paper)
 C.save()
 C.imageSmoothingQuality='high'
 if(sc.layout==='end'){alpha(.11,()=>topo(1));end()}
 else if(art.directed)directShot(index,headlineOpacity)
 else{
   siteView(landscape);topo(lite?.11:.105);linework()
   frame(sc.section,String(n+1).padStart(2,'0'))
   const kick=art.kind==='map'||['WallZoom','Glide','PullBack'].includes(cut.name)?0:(sc.transition==='slam'?.115:.055)*(1-ease(age/.27))
   group(540,960,1+kick,0,()=>{C.translate(-540,-960);visual();titles()})
 }
 C.restore()
}
function seek(time){
 const cuts=REEL.cuts,f=time*30,index=cuts.findLastIndex(c=>time+1e-7>=c.time)
 const k=cuts.findIndex(c=>c.half&&Math.abs(f-c.frame)<c.half-1e-7)
 let name=null,q=0
 if(k<0)paint(time,index)
 else{
    const cut=cuts[k]
    name=cut.name;q=(f-cut.frame+cut.half)/(2*cut.half)
    sharedPass=name==='Match'?'out':''
    // Stage titles in separate halves of the transition so two sentences never overprint.
    paint(Math.min(time,cut.time-.0001),k-1,1-smooth((q-.12)/.34))
    if(!buffer)buffer=plane(W,H)
    buffer.getContext('2d').drawImage(canvas,0,0)
    sharedPass=name==='Match'?'in':''
    paint(Math.max(time,cut.time),k,smooth((q-.54)/.34))
    sharedPass=''
    const dir=art?.enter??1
    const eased=['CrossZoom','WallZoom','PullBack','Glide'].includes(name)?q:q*q*(3-2*q)
    C.drawImage(blend(name==='Match'?'Fade':name,eased,buffer,canvas,dir,art?.pivot),0,0)
    if(name==='Match')sharedImage(eased)
 }
 // Keep the two edge guards on the same clock when the paper changes.
 const current=REEL.scenes[cuts[index].scene]
 const changing=k>0 && REEL.scenes[cuts[k-1].scene].paper!==REEL.scenes[cuts[k].scene].paper
 if(changing){
    const t=clamp((q-.25)*2),w=t*t*(3-2*t)
    const amount=lite?w:1-w
    paper='#'+[8,15,61].map(x=>Math.round(x+(255-x)*amount).toString(16).padStart(2,'0')).join('')
 }
 for(const y of [0,H]){
   const g=C.createLinearGradient(0,y,0,y+(y? -1:1)*99)
   g.addColorStop(0,paper);g.addColorStop(.34,paper);g.addColorStop(1,paper+'00')
   rect(0,y?H-99:0,W,99,g)
 }
 if(window.p2pTrace)window.p2pTrace({shot:index,poses,paper:current.paper,gl:name,progress:q})
}

