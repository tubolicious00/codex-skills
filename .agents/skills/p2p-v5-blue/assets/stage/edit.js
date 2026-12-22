const canvas=document.querySelector('#film'),C=canvas.getContext('2d',{alpha:false}),audio=document.querySelector('audio')
const W=1080,H=1920,pi=Math.PI,TA=pi*2
const paper='#080F3D', ink='#FFFFFF', acc=ink, fog=ink+'42'
const lite=false
let I={},t,u,d,p,n,sc
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>1-(1-clamp(x))**4,up=(a=0,b=.38)=>ease((u-a)/b),lin=(a,b)=>clamp((u-a)/b)
function group(x,y,s,r,draw){C.save();C.translate(x,y);C.scale(s,s);C.rotate(r);draw();C.restore()}
function alpha(a,f){if(a<=0)return;C.save();C.globalAlpha*=clamp(a);f();C.restore()}
function rect(x,y,w,h,c){C.fillStyle=c;C.fillRect(x,y,w,h)}
function line(x,y,X,Y,c,w=2,dash=[],q=1){C.beginPath();C.setLineDash(dash);C.moveTo(x,y);C.lineTo(x+(X-x)*q,y+(Y-y)*q);C.lineWidth=w;C.strokeStyle=c;C.stroke();C.setLineDash([])}
function ring(x,y,r,c,w=2,a=0,b=TA){if(r<=0)return;C.beginPath();C.arc(x,y,r,a,b);C.lineWidth=w;C.strokeStyle=c;C.stroke()}
function dot(x,y,r,c){if(r<=0)return;C.beginPath();C.arc(x,y,r,0,TA);C.fillStyle=c;C.fill()}
function type(str,x,y,size,c=ink,style='b',align='center',max=1800,track=null){
 if(window.p2pWords)window.p2pWords.add(String(str))
 let big=style==='b',micro=style==='m'
 C.font=(big?'800 ':micro?'500 ':'430 ')+size+'px '+(big?'Man':micro?'monospace':'Source')
 C.letterSpacing=((track??(big?-.066:micro?.095:-.049))*size)+'px';C.textAlign=align;C.fillStyle=c;C.textBaseline='alphabetic';if(window.p2pOverflow && max<=880 && size>=56 && C.measureText(str).width>max*1.14) window.p2pOverflow.add('Scene '+(n+1)+' shorten '+str);C.fillText(str,x,y,max)
}
function label(s,x,y,c=ink,a='left',z=19){type(s,x,y,z,c,'m',a)}
function cross(x,y,r,c=ink,w=2){line(x-r,y,x+r,y,c,w);line(x,y-r,x,y+r,c,w)}
function target(x,y,r,c=ink,q=1){
 ring(x,y,r,c,2,-pi/2,TA*q-pi/2);dot(x,y,4,c)
 for(let j=0;j<4;j++)group(x,y,1,j*pi/2,()=>line(.58*r,0,r*1.37,0,c,2))
}
function ticks(x,y,r,c,count=80,q=1,rot=0){
 group(x,y,1,rot,()=>{for(let j=0;j<count*q;j++){let a=TA*j/count,h=r+(j%10?j%5?10:17:26);line(Math.cos(a)*r,Math.sin(a)*r,Math.cos(a)*h,Math.sin(a)*h,c,j%5?2:3)}})
}
function topo(k=.22){alpha(k,()=>pic('topo',520+Math.sin(t*.21)*65,950+Math.sin(t*.18)*65,1340))}
function grid(x,y,w,h,a=108){
 for(let i=x;i<=x+w;i+=a)line(i,y,i,y+h,fog,1.4)
 for(let i=y;i<=y+h;i+=a)line(x,i,x+w,i,fog,1.4)
}
function ghost(s,y,size=365,c=ink,a=.1){alpha(a,()=>type(s,525-112*p,y,size,c,'b','center',3500))}
function heading(s1,s2,y=462,sz=134,delay=.24,x=515,c=ink,al='center',mx=880){
 let a=up(-.02,.26),b=up(delay,.32)
 if(s1)alpha(a,()=>type(s1,x,y+(1-a)*42,Math.min(86,sz*.66),c,'r',al,mx))
 if(s2)alpha(b,()=>type(s2,x,y+sz*.91+(1-b)*58,sz,c,'b',al,mx))
}
function frame(title,id){
 let c=ink
 C.save();C.translate(69,95);C.drawImage(I.logo,278,0,936,951,0,0,64,65);C.restore()
 label('POINT TO POINT',151,122,ink,'left',21);label('SURVEYING SERVICES',151,149,ink,'left',16)
 label(title,70,212,acc,'left',18)
 if(lite){ticks(944,135,46,ink,40,1,.1*t);type(id,944,147,32,c)}else{line(808,83,995,83,fog);line(995,83,995,309,fog);dot(937,141,31,ink+'66');dot(937,164,31,ink);line(76,1547,76,1772,fog);line(76,1772,313,1772,fog)}
}
function path(points,q,c,w=4,dash=[]){
 let total=points.slice(1).reduce((z,b,i)=>z+Math.hypot(b[0]-points[i][0],b[1]-points[i][1]),0),left=q*total
 for(let j=1;j<points.length&&left>0;j++){let [x,y]=points[j-1],[X,Y]=points[j],l=Math.hypot(X-x,Y-y);line(x,y,X,Y,c,w,dash,Math.min(1,left/l));left-=l}
}
function end(){
 let q=up(-.04,.63),h=up(.62,.47)
 alpha(.16*(1-h),()=>topo(1));alpha((1-h)*.73,()=>{ticks(540,799,303,ink,120,q,.4*q);ring(540,799,340,ink,2,0,q*TA)})
 group(540,799,1.6-.6*q,-.74*(1-q),()=>{
 C.drawImage(I.logo,278,0,936,951,-242,-247,486,494)
 })
 alpha(h,()=>{C.save();C.beginPath();C.rect(90,1063,900,254*h);C.clip()
 C.drawImage(I.logo,0,985,1490,478,153,1063,774,248);C.restore()})
}
const layouts={visual,end}
const scenes=REEL.scenes.map(v=>[v.at,layouts[v.layout],v.paper,v.section,v.transition]).concat([[45.1]])
const temp=document.createElement('canvas');temp.width=W;temp.height=H
function seek(time){
 t=time;n=scenes.findLastIndex(a=>t>=a[0]);sc=scenes[n];u=t-sc[0];d=scenes[n+1][0]-sc[0];p=u/d
 let z=scenes[n+1][4]==='zoom'?clamp(1-(d-u)/.24)**3:0,k=sc[4]==='zoom'?(1-up(0,.26)):0
 let x=0
 if(shot().swipe!=null){let f=shot().swipe;x=(u<f?-1:1)*Math.pow(clamp(1-Math.abs(u-f)/.19),3)}
 C.imageSmoothingQuality='medium'
 rect(0,0,W,H,paper)
 C.save()
 C.translate(540+403*x,960)
 let Z=1+.59*z+.27*k+(sc[4]==='slam'?(1-up(0,.19))*.13:0)
 C.scale(Z,Z);C.translate(-540,-960)
 underlay(); if(n!==16)frame(sc[3],String(n+1).padStart(2,'0'))
 sc[1](); titles(); if(window.p2pTrace)window.p2pTrace({n,Z,x,z,k})
 C.restore()
 let blur=Math.max(z,k,Math.abs(x))
 if(blur>.03){
 let g=temp.getContext('2d');g.drawImage(canvas,0,0);C.save()
 C.translate(540,960)
 for(let j=1;j<=9;j++){
 let B=1+(z-k)*.021*j;C.globalAlpha=.75/(1+j*.8);C.drawImage(temp,-540*B-x*j*28,-960*B,W*B,H*B)
 }C.restore()
 }
}
window.seek=seek;window.DURATION=45
async function start(){
 const keys=['topo','logo',...REEL.images]
 await Promise.all(keys.map(async key=>{
   const image=new Image()
   image.src=key==='logo'?'logo.svg':'img/'+key+'.png'
   try{await image.decode();I[key]=image}
   catch(error){if(!window.BOARD||!key.startsWith('s'))throw Error('Undecodable '+key)}
 }))
 await Promise.all([document.fonts.load('800 140px Man'),document.fonts.load('430 80px Source')]);await document.fonts.ready
 seek(0);window.ready=true
 function play(){seek(audio.currentTime);if(!audio.paused)requestAnimationFrame(play)}
 audio.onplay=play;audio.onseeked=()=>seek(audio.currentTime)
}
start().catch(e=>{window.failure=String(e);console.error(e)})

function shot(){return REEL.scenes[n]}
function slot(role){return 's'+String(n+1).padStart(2,'0')+'-'+role}
function titles(){
 let v=shot().beats.findLast(q=>q[0]<=u)
 if(!v)return
 let [start,top,main,delay,size,y,mode,tail,after]=v
 let local=u-start
 if(mode==='hook'){
  let f=start?up(start):up(-.09,.54)
  type(main,99,y+65*(1-f),size,ink,'b','left',646);return
 }
 if(mode==='answer'){type(main,535,y+140*(1-up(-.01,.36)),size,ink,'b','center',625);return}
 if(mode==='band'){
  rect(-20,300,1140,320,ink+'17')
  for(let x of [0,960])hatch(x,300,120,320,ink+'44',16)
  type(main,520,y+60*(1-up(start-.06,.3)),size,ink,'b','center',820);return
 }
 let saved=u;u=local;heading(top,main,y,size,delay)
 if(mode==='third'||mode==='tail'){
  let big=mode==='third'
  alpha(up(after),()=>type(tail,515,(big?661:577)+56*(1-up(after)),big?142:88,ink,big?'b':'r','center',880))
 }
 u=saved
}

// All photographs share one camera. A cut changes the art and its local choreography.
function activeShot(){
    let index=0, start=0
    if(n===0 && u>2.8){index=2; start=2.8}
    else if(shot().swipe!=null && (n===0 ? u>shot().swipe : u>=shot().swipe)){
        index=1
        start=shot().swipe
    }
    return {art:shot().shots[index], suffix:index+1, age:u-start}
}
function pic(key,x,y,w,angle=0){
    const image=I[key]
    const h=w*image.height/image.width
    group(x,y,1,angle,()=>C.drawImage(image,-w/2,-h/2,w,h))
}
function underlay(){
    if(n===16){alpha(.22,()=>topo(.5));return}
    linework()
}
function mounting(style,x,y,size,reveal){
    group(x,y,size,0,()=>{
        const gradient=axial(-170,-360,200,420,ink+'0B',ink+'29',ink+'10')
        switch(style){
            case 'dial':
                disc(0,0,393+16*p)
                break
            case 'window':
                rect(-339,-340,678*reveal,680,gradient)
                bracket(-378,-379,756,758,68,acc,6)
                hatch(-415,-180,27,309,acc)
                break
            case 'sweep':
                group(0,0,1,-.18,()=>{
                    const top=n===0||n===2?-297:-205
                    fillPoly([[-560,top],[485,top],[567,205],[-445,205]],gradient)
                    for(let j=-23;j<24;j++)line(j*20,top+1,j*20,top+1+(j%5?13:31),ink)
                    line(-440,234,556,234,acc,4,[],reveal)
                    hatch(-405,244,240,23,acc,10)
                })
                break
            case 'arch':
                dot(0,-121,309,gradient)
                rect(-309,-121,618,538,gradient)
                ticks(0,-121,337,acc,100,0.5,pi)
                for(let i=-3;i<4;i++)line(i*76,-256,i*76,416,ink+'26')
                break
            case 'split':
                rect(-417,-359,378,640*reveal,gradient)
                rect(16,362-632*reveal,376,632*reveal,gradient)
                measureLine(-403,345,-39,345,acc,reveal)
                bracket(2,-288,412,669,36,acc,4)
                break
            case 'lens':
                metal(0,0,401,.5*p)
                for(let r of [129,218,337])ring(0,0,r,ink+'77',2)
                ticks(0,0,354,ink,144,reveal)
                break
            case 'contour':
                ring(0,0,453,fog)
                ring(-60,32,520,fog)
                dot(-138,55,288,gradient)
                grid(-340,-308,680,616,85)
                compass(353,-270,.82,acc)
                break
        }
    })
}
function subject(key,name,x,y,width,height){
    const im=I[slot(key)]
    if(!im){
        if(!window.BOARD)throw Error('Missing '+slot(key))
        group(x,y,1,0,()=>{
            const w=Math.min(width,592)
            rect(-w/2,-56,w,112,paper)
            bracket(-w/2,-56,w,112,20,ink,3)
            type(name,0,12,36,ink,'b','center',w-24)
        })
        return [width,height]
    }
    const fit=Math.min(width/im.width,height/im.height)
    const w=im.width*fit,h=im.height*fit
    C.save()
    C.shadowColor=ink+'26'
    C.shadowBlur=26
    C.shadowOffsetY=18
    C.drawImage(im,x-w/2,y-h/2,w,h)
    C.restore()
    return [w,h]
}
function visual(){
    const {age,art,suffix}=activeShot()
    const hook=n===0 && suffix!==2
    const answer=n===2
    const intro=ease((age+(hook&&suffix===1?.1:.035))/.52)
    const direction=art.enter??((n+suffix)%2?1:-1)
    const zoom=1+.064*p
    const center=hook?401:535
    const baseline=hook?825:answer?927:1146
    const punch=hook||answer
    const size=hook?1.06:answer?.96:1
    if(punch){
        // Preserve the punch type while letting the art choose the backing.
        const spread={arch:1.15,window:1.08}[art.style]||1
        group(center,baseline,size,0,()=>{
            C.scale(spread,1)
            mounting(art.style,0,0,1,1)
            if(['split','contour'].includes(art.style)){
                rect(-369,-205,738,317,ink+'14')
                line(-334,129,321,129,acc,4,[],intro)
            }
        })
    }else mounting(art.style,center,baseline,size,intro)
    const cues=art.landings
    const emphasis=clamp(1-Math.abs(u-cues.main)/.18)
    const scale=(art.scale||1)*zoom*(1+.032*emphasis)
    const x=(art.partner?342:hook?603:530)+(art.dx||0)+direction*485*(1-intro)
    const y=(hook?1285:answer?1426:n===4?1226:1150)+(art.dy||0)+86*(1-intro)
    const w=(art.partner?506:answer?588:872)*scale
    const h=(hook?772:answer?471:953)*scale
    const [sw,sh]=subject('photo'+suffix,art.subject,x,y,w,h)
    if(art.partner){
        const otherX=791-direction*440*(1-intro)
        subject('pair'+suffix,art.partner,otherX,y+40,421*scale*(1+.032*clamp(1-Math.abs(u-cues.partner)/.18)),h*.76)
    }
    // Start each annotation just ahead of its target when the shot has room.
    const reveal=key=>{
        const target=Math.max(.14,cues[key]-(u-age))
        const duration=Math.min(.36,target)
        return ease((age-target+duration)/duration)
    }
    const locate=([a,b])=>[x+(a-.5)*sw,y+(b-.5)*sh]
    const color=ink
    if(art.trace){
        const mark=reveal("trace")
        const points=art.trace.map(locate)
        path(points,mark,paper,11)
        path(points,mark,ink,4)
        alpha(mark,()=>pin(...points[0],ink,.63))
        alpha(ease((mark-.88)/.12),()=>pin(...points.at(-1),color,.68))
    }
    if(art.focus)alpha(reveal("focus"),()=>{
        const mark=reveal("focus")
        const [a,b]=locate(art.focus)
        scope(a,b,88+54*(1-mark),color,mark)
        ring(a,b,82,paper,5)
        ring(a,b,82,ink,2)
    })
    if(art.warning){
        const key=art.focus?'focus':'trace'
        const [a,b]=locate(art.focus||art.trace.at(-1))
        alpha(reveal(key),()=>bracket(a-108,b-108,216,216,29,ink,6))
    }
    if(art.label)alpha(reveal("label"),()=>label(art.label,528,1650,ink,'center',24))
}
