const {
  episode,profile,F,D,K,R,G,P,T,V,W,B,M,p,canvas,c,ratio,loadImage,path,fs,
  lim,u,mix,e,o,h,pop,layer,at,fade,grad,glow,finish,box,circle,svg,line,paper,
  bg,measure,text,title,stars,check,plane,icon,rules,envelope
}=require('./drawing.cjs')
const styles={
  dark:{background:K,foreground:W,accent:G},
  light:{background:P,foreground:K,accent:R},
  crimson:{background:null,foreground:W,accent:W}
}
let logo
const artwork=new Map()
const scenes=[]
let time=0
for(const shot of episode.scenes){
  scenes.push({...shot,start:time,end:time+shot.duration,tone:shot.tone||'dark'})
  time+=shot.duration
}
function surface(shot,t){
  const s=styles[shot.tone]
  bg(s.background||grad(-490,-880,510,840,G,R,'#770C1D'))
  if(shot.tone==='dark')glow(82+35*Math.sin(t),94,820,V,.57,.8)
  if(shot.tone==='light')glow(0,-190,730,W,1,.97)
  return s
}
function labels(shot,s,y,t,instant=false){
  const start=instant?-3:.16
  if(shot.label)text(shot.label,0,y-116,28,s.accent,'Mono','center',870,5)
  shot.lines.forEach((label,i)=>title(label,0,y+i*132,shot.lines.length>2?105:143,
    i===0?s.foreground:s.accent,t,start+i*.13,862,.024))
}
function hero(shot,x,y,scale,t){
  layer(x,y,scale,Math.sin(t*2)*.043,1,()=>{
    if(shot.art){
      const art=artwork.get(shot.art),size=420/Math.max(art.width,art.height)
      c.drawImage(art,-art.width*size/2,-art.height*size/2,art.width*size,art.height*size)
    }else if(shot.icon==='mail')envelope(.9)
    else{
      for(let i=4;i>=0;i--)layer(0,0,1,.785+i*.045,1,()=>box(0,0,270+i*56,270+i*56,54,null,'#FF677564',2))
      box(0,14,310,310,70,'#430611')
      box(0,0,310,310,70,grad(-135,-149,145,153,G,R,V),'#FFA0A9',3)
      if(shot.icon==='spark')stars(0,0,2,W,t)
      else icon(shot.icon||'box',0,0,2.85,W)
      sparkAccent(207,-142,t)
    }
  })
}
function sparkAccent(x,y,t){stars(x,y,.85+Math.sin(t*3)*.14,G,t)}
function headline(shot,t,instant,s){
  const intro=instant?1:pop(t,0,.55,.05)
  rules(t,shot.tone==='light',175)
  labels(shot,s,-432,t,instant)
  hero(shot,0,184+19*Math.sin(t*2.3),intro*1.17,t)
}
function stack(shot,t,s){
  labels(shot,s,-520,t)
  shot.cards.forEach((card,i)=>{
    const start=.43+i*.34,arrival=o(t,start,start+.41)
    const x=(i%2?1:-1)*620*(1-arrival)+(i%2?9:-9)
    const cy=(-58+i*188)-42*(1-arrival)
    layer(x,cy,pop(t,start,.46),.07*(1-arrival)*(i%2?1:-1),arrival,()=>{
      const active=i===shot.cards.length-1
      paper(0,0,796,164,34,W)
      if(active)box(0,0,796,164,34,null,R,5)
      circle(-306,0,46,active?R:K)
      icon(card.icon||'box',-306,0,.69,W)
      text(card.label,-227,-32,27,active?R:M,'Mono','left',548,2)
      text(card.value,-227,29,55,K,'Bold','left',548,-1.1)
    })
  })
}
function route(shot,t,s){
  labels(shot,s,-512,t)
  const n=shot.nodes.length,spacing=830/n
  shot.nodes.forEach((node,i)=>{
    const x=(i-(n-1)/2)*spacing, q=(t-.8-i*.14)*.76
    const curve='M '+x+' -41 V48 Q '+x+' 114 '+x/2+' 114 Q0 114 0 183 V268'
    svg(curve,null,'#FFFFFF52',4)
    const pulses=s.background===P?R:W
    for(let j=0;j<3;j++){
      if(q<0)continue
      const v=(q+j/3)%1
      const px=x*(1-e(v,.26,.78))
      const py=mix(-41,114,e(v,0,.52))+154*e(v,.57,1)
      circle(px,py,7,pulses)
    }
    const a=pop(t,.32+i*.18)
    layer(x,-133,a,0,1,()=>{
      paper(0,0,spacing-24,193,30,W)
      icon(shot.icons?.[i]||'box',0,-29,.88,R)
      text(node,0,51,40,K,'Bold','center',spacing-42,-1.3)
    })
  })
  layer(0,330,pop(t,1.08,.45),0,1,()=>{
    paper(0,0,752,220,49,W)
    box(-262,0,126,126,33,R)
    stars(-262,0,.95,W,t)
    text(shot.target,63,-5,64,K,'Bold','center',522,-1.6)
  })
}
function metric(shot,t,s){
  labels(shot,s,-505,t)
  const arrive=pop(t,.44,.50),amount=e(t,.89,Math.min(2.25,shot.duration*.60))
  const value=Math.round(mix(shot.from,shot.to,amount))
  fade(arrive,()=>rules(t,shot.tone==='light',117))
  layer(0,188,arrive*(.91+.09*amount),0,1,()=>{
    paper(0,0,785,471,55,W)
    text(shot.label,-317,-159,28,R,'Mono','left',620,3.5)
    const w=text(String(value),-310,-15,208,K,'Bold','left',510,-8)
    text(shot.unit,-290+w,28,64,M,'Body','left',240,-1.4)
    for(let i=0;i<9;i++){
      const level=lim(Math.abs(value)/Math.max(1,Math.abs(shot.from)))
      box(-285+i*71,95,62,19,10,(i+.5)/9<level?R:'#DBE0E7')
    }
    layer(-196,161,pop(t,Math.min(2.01,shot.duration*.63),.43),0,1,()=>{
      box(0,0,235,66,35,R)
      text(shot.status,0,-1,28,W,'Mono','center',214)
    })
  })
}
function typing(shot,t,s){
  labels(shot,s,-510,t)
  const start=.72,end=shot.duration-.58, progress=u(t,start,end)
  const remaining=shot.typed.join('').length
  let count=Math.floor(progress*remaining)
  for(let i=4;i>0;i--){
    const a=o(t,.14+i*.059,.63+i*.059)
    layer(0,166,a,0,.56,()=>box(0,0,825+i*148,558+i*169,85,null,'#FFFFFF4C',3))
  }
  layer(0,166,pop(t,.25,.54)*(.88+.17*e(t,start,end)),0,1,()=>{
    paper(0,0,824,513,52,W)
    stars(-318,-166,.69,R,t)
    text(shot.label,-264,-168,28,R,'Mono','left',550,3)
    line(-322,-103,322,-103,'#DDE4EB',2)
    let size=70
    for(const value of shot.typed)size=Math.min(size,70*651/Math.max(1,measure(value,70,'Bold',-2.4)))
    shot.typed.forEach((value,i)=>{
      const shown=value.slice(0,Math.max(0,count)),y=-38+94*i
      const w=text(shown,-322,y,size,K,'Bold','left',651,-size*.035)
      if(t>=start-.1&&count>=0&&(count<value.length||i===shot.typed.length-1)&&Math.floor((t-start)*5)%3!==2)
        box(-311+w,y,4,size+5,3,R)
      count-=value.length
    })
  })
}
function cta(shot,t,s){
  layer(0,-441,pop(t,.03,.48),0,1,()=>{
    c.drawImage(logo,-105,-103,210,188)
    text(profile.name,0,124,54,s.foreground,'Bold','center',840,-2)
  })
  labels({...shot,label:''},s,-68,t)
  fade(o(t,.42,.76),()=>text('MESSAGE ME',0,174,28,s.accent,'Mono','center',700,5))
  layer(0,307,pop(t,.63,.46),0,1,()=>{
    paper(0,0,799,185,93,W)
    const start=.91,end=Math.min(2.29,shot.duration-.58)
    const portion=shot.keyword.slice(0,Math.floor(u(t,start,end)*shot.keyword.length))
    const w=text(portion,-310,-5,104,R,'Bold','left',510,-4)
    if(t<end+.32)box(-299+w,0,5,107,3,K)
    circle(293,0,64,R)
    plane(293,0,.69,W,T)
  })
}
const modules={headline,stack,route,metric,typing,cta}
function draw(shot,t,instant=false){
  const s=surface(shot,t)
  if(shot.kind==='headline')headline(shot,t,instant,s)
  else modules[shot.kind](shot,t,s)
}
function clipped(x,y,drawScene){
  layer(x,y,1,0,1,()=>{
    c.beginPath();c.rect(-541,-961,1082,1922);c.clip()
    drawScene()
  })
}
function frame(number){
  const t=((number/F)%D+D)%D
  const idx=scenes.findIndex(shot=>t>=shot.start&&t<shot.end)
  const shot=scenes[idx],local=t-shot.start
  c.save();c.scale(ratio,ratio);c.translate(540,960);c.lineCap='round';c.lineJoin='round'
  draw(shot,local,idx===0)
  if(idx>0&&local<.47){
    const prev=scenes[idx-1],q=h(local,0,.47)
    if(idx%2===0)clipped(0,-1922*q,()=>draw(prev,prev.duration,idx===1))
    else clipped(-1082*q,0,()=>draw(prev,prev.duration,idx===1))
  }
  const replay=.60
  if(t>=D-replay){
    const q=h(t,D-replay,D),slide=1922*(1-q)
    clipped(0,slide,()=>draw(scenes[0],t-D,true))
  }
  c.restore()
}
async function main(){
  logo=await loadImage(path.join(__dirname,'assets/A.svg'))
  for(const shot of scenes){
    if(shot.art)artwork.set(shot.art,await loadImage(path.resolve(path.dirname(process.argv[2]),shot.art)))
  }
  if(process.argv[3]==='stills'){
    for(const time of process.argv.slice(4)){
      frame(Math.round(Number(time)*F))
      fs.writeFileSync('frame-'+time+'.png',canvas.toBuffer('image/png'))
    }
    return
  }
  const first=Number(process.env.FIRST||0),last=Number(process.env.LAST||F*D)
  for(let i=first;i<last;i++){
    frame(i)
    if(!process.stdout.write(canvas.data()))await new Promise(done=>process.stdout.once('drain',done))
  }
}
main().catch(error=>{console.error(error);process.exit(1)})
