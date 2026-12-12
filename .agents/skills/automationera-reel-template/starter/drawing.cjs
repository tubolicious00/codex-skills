// Canvas drawing primitives adapted from Automation ERA’s Spot the Buyer reel.
const {createCanvas,GlobalFonts,loadImage,Path2D}=require('@napi-rs/canvas')
const fs=require('node:fs'),path=require('node:path')
const episode=JSON.parse(fs.readFileSync(process.argv[2],'utf8'))
const profile=JSON.parse(fs.readFileSync(path.join(__dirname,'profile.json'),'utf8'))
const {colors:col,fps:F,seconds:D}=profile
const {ink:K,brand:R,glint:G,paper:P,text:T,edge:V}=col
const W='#FFFFFF',B='#0A0D12',M='#606876',p=Math.PI,TAU=p*2
for(const [family,alias] of [['SpaceGrotesk-700','Bold'],['SpaceGrotesk-500','Body'],['JetBrainsMono-400','Mono']]){
 if(!GlobalFonts.registerFromPath(path.join(__dirname,'assets',family+'.ttf'),alias))throw Error(family)
}
const width=Number(process.env.SIZE||1080),height=width*16/9,ratio=width/1080
const canvas=createCanvas(width,height),c=canvas.getContext('2d')
const lim=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),u=(t,a,b)=>lim((t-a)/(b-a))
const mix=(a,b,q)=>a+(b-a)*q,smo=q=>q*q*(3-2*q),out=q=>1-(1-q)**3
const sig=q=>q<.5?8*q**4:1-8*(1-q)**4
const e=(t,a,b)=>smo(u(t,a,b)),o=(t,a,b)=>out(u(t,a,b)),h=(t,a,b)=>sig(u(t,a,b))
const pop=(t,a,d=.37,m=.064)=>{let b=u(t,a,a+d);return b<.62?(1+m)*out(b/.62):1+m*(1-smo((b-.62)/.38))}
const pi2=Math.PI*2
function layer(x,y,s,r,alpha,draw,sy=s){
 if(alpha<=0||s<.0001||sy<.0001)return
 c.save();c.translate(x,y);c.rotate(r);c.scale(s,sy);c.globalAlpha*=lim(alpha);draw();c.restore()
}
const at=(x,y,s,f)=>layer(x,y,s,0,1,f),fade=(a,f)=>layer(0,0,1,0,a,f)
function grad(x,y,a,b,...stops){
 const g=c.createLinearGradient(x,y,a,b);stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));return g
}
function glow(x,y,r,col,alpha=1,sy=1){
 layer(x,y,1,0,alpha,()=>{let g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,col);g.addColorStop(.45,col+'6B');g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r)},sy)
}
function finish(fill,stroke,w=1){
 if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
}
function box(x,y,w,ht,r,fill,stroke,sw){
 if(w<=0||ht<=0)return
 c.beginPath();c.roundRect(x-w/2,y-ht/2,w,ht,Math.min(w/2,ht/2,r));finish(fill,stroke,sw)
}
function circle(x,y,r,fill,stroke,sw){if(r<=0)return;c.beginPath();c.arc(x,y,r,0,TAU);finish(fill,stroke,sw)}
function svg(d,fill,stroke,sw=1){const obj=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(obj)}if(stroke){c.lineWidth=sw;c.strokeStyle=stroke;c.stroke(obj)}}
function line(x,y,a,b,color,w){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);finish(null,color,w)}
function paper(x,y,w,ht,r=38,color=W,strength=1){
 fade(strength,()=>{for(let i=5;i>0;i--)box(x,y+i*4,w+i*5,ht+i*6,r+i*3,'#0C14220A')})
 box(x,y,w,ht,r,color,'#17223812',2)
}
function bg(color){c.fillStyle=color;c.fillRect(-1000,-1600,2000,3200)}
function font(sz,f='Bold',space=0){c.font=sz+'px '+f;c.letterSpacing=space+'px'}
function measure(s,sz,f='Bold',ls=0){font(sz,f,ls);return c.measureText(s).width}
function text(s,x,y,sz,color=K,f='Bold',align='center',max=2000,ls=0,stroke=0){
 if(!s)return 0
 let w=measure(s,sz,f,ls)
 if(w>max){sz*=max/w;ls*=max/w;w=measure(s,sz,f,ls)}
 c.textAlign=align;c.textBaseline='alphabetic'
 if(stroke){c.lineWidth=stroke;c.strokeStyle=color;c.strokeText(s,x,y+sz*.335)}
 else {c.fillStyle=color;c.fillText(s,x,y+sz*.335)}
 return w
}
function title(s,x,y,size,col,t,start,max=885,delay=.036){
 const ls=-size*.047;let w=measure(s,size,'Bold',ls),k=Math.min(max/w,1)
 layer(x,y,k,0,1,()=>{
  let done=''
  for(let q=0;q<s.length;q++){
   const a=start+delay*q,b=o(t,a,a+.275)
   if(s[q]!==' '&&b>0){
    const pos=measure(done+s[q],size,'Bold',ls)-measure(s[q],size,'Bold',ls)
    layer(pos-w/2,(1-b)*size*.32,1,0,b,()=>text(s[q],0,0,size,col,'Bold','left',3000,ls))
   }
   done+=s[q]
  }
 })
}
function spark(x,y,r,col){
 at(x,y,r,()=>svg('M 0 -1 C .12 -.32 .29 -.12 1 0 Q .15 .13 0 1 Q -.14 .14 -1 0 Q -.12 -.13 0 -1Z',col))
}
function stars(x,y,k,col,t){
 layer(x,y,k,0,1,()=>{spark(-8,6,39+3*Math.sin(t*8),col);spark(29,-33,15,col);spark(34,26,9,col)})
}
function check(x,y,k,col){at(x,y,k,()=>svg('M-26 0 L-7 18 L28 -20',null,col,10))}
function plane(x,y,k,col,second){at(x,y,k,()=>{
 svg('M-58 -12 L54 -49 Q63 -52 59 -42 L20 54 Q16 63 10 54 L-8 10 Z',col)
 svg('M-8 10 L59 -48 L-19 2 L-55 -9 Q-66 -13 -55 -17 L53 -51 Q62 -53 59 -48 Z',second)
 svg('M-8 10 L59 -48 L2 24 L-15 41Z','#00000032')
})}
function icon(kind,x,y,k,col){
 at(x,y,k,()=>{
 if(kind==='mail'){box(0,0,72,51,10,null,col,6);svg('M-33 -18 L-5 3 Q0 6 5 3 L33 -18',null,col,6)}
 if(kind==='receipt'){svg('M-23 32 V-34 L-11 -27 L0 -34 L11 -27 L23 -34 V32 L11 25 L0 32 L-11 25 Z M-10 -9 H10 M-10 4 H5',null,col,5)}
 if(kind==='news'){svg('M-31 -26 H19 V19 Q19 28 28 28 H-23 Q-31 28 -31 20Z M19 -13 H34 V20 Q34 28 28 28 M-19 -12 H6 M-19 1 H7 M-19 14 H-2',null,col,5)}
 if(kind==='calendar'){box(0,2,60,55,9,null,col,5);svg('M-29 -9 H29 M-15 -32 V-19 M15 -32 V-19 M-14 6 H-10 M2 6 H7 M-14 17 H-10',null,col,6)}
 if(kind==='box'){svg('M-31 -16 L0 -33 L31 -16 V17 L0 34 L-31 17 Z M-31 -16 L0 1 L31 -16 M0 1 V33 M-16 -24 L16 -7 V6',null,col,5)}
 if(kind==='support'){svg('M-29 12 V-3 A29 29 0 0 1 29 -3 V13 Q29 32 7 32 M-29 -2 H-18 V18 H-26 Q-29 18 -29 12 M29 -2 H18 V18 H26 Q29 18 29 12',null,col,6)}
 if(kind==='arrow'){svg('M-29 0 H28 M4 -24 L28 0 L4 24',null,col,6)}
 })
}
function cursor(x,y,k,q=0){
 layer(x,y,k*(1-q*.16),-.1,1,()=>{
  svg('M0 0 L24 92 L42 66 L64 103 L84 92 L62 55 L93 50Z','#00000037')
  svg('M0 0 L19 84 L39 61 L59 96 L77 85 L56 50 L87 44 Z',K,W,6)
 })
}
function rules(t,light=false,cy=0){
 for(let i=0;i<5;i++){
  let r=350+i*87+12*Math.sin(t*2+i)
  layer(0,cy,1,-.42,1,()=>{
   c.beginPath();c.ellipse(0,0,r,r*.75,0,0,pi2);finish(null,light?'#141D2917':'#ABB8CB27',1.6)
   let a=(i%2?1:-1)*t*.32+1.32*i
   circle(Math.cos(a)*r,Math.sin(a)*r*.75,6+i*.8,i%2?G:light?R:W)
  })
 }
}
function envelope(k=1){
 at(0,0,k,()=>{
  glow(0,70,376,R,.41,.7)
  box(0,0,460,307,33,grad(-120,-160,90,148,'#FD5361',R,'#830815'),'#FF7180',3)
  svg('M-229 -114 Q-228 -150 -195 -151 H196 Q228 -150 229 -114 L31 44 Q0 69 -31 44Z',grad(0,-153,0,67,'#790412','#E22134'))
  svg('M-226 139 L-30 -4 Q0 -28 30 -4 L226 139 Q220 154 192 154 H-192 Q-220 154 -226 139Z',grad(0,0,0,154,'#870F21','#CC1C32'))
  svg('M-229 -117 Q-228 -154 -195 -154 H196 Q228 -154 229 -117 L31 30 Q0 54 -31 30Z',grad(-30,-174,20,50,'#FF7F81','#FF3C4D','#D11C2C'),'#FF8890',2)
  line(-196,-150,187,-150,'#FFFFFF80',3)
 })
}

module.exports={episode,profile,F,D,K,R,G,P,T,V,W,B,M,p,TAU,canvas,c,ratio,loadImage,path,fs,lim,u,mix,e,o,h,pop,layer,at,fade,grad,glow,finish,box,circle,svg,line,paper,bg,measure,text,title,stars,check,plane,icon,cursor,rules,envelope}
