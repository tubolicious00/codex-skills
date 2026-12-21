const canvas=document.querySelector('#film'),C=canvas.getContext('2d',{alpha:false}),audio=document.querySelector('audio')
const W=1080,H=1920,mid='#080F3D',nav='#111A52',blue='#2B63B8',sky='#8DBAE8',milk='#F7F8FA',red='#D71920',pi=Math.PI,TA=pi*2
let I={},t,u,d,p,lite,ink,acc,fog,n,sc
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
function pic(key,x,y,w,r=0,sh=0){
 let role=key==='topo'?'topo':slot(key)
 let im=I[role]
 if(!im){if(window.BOARD){placeholder(key,x,y,w);return}throw Error('Missing '+role)}
 const a=shot().art[key]||{}
 w*=a.scale??1;x+=a.dx||0;y+=a.dy||0;r+=a.tilt||0
 let h=w*im.height/im.width
 // Optional normalized source anchor -> exact target in the current group.
 if(a.anchor){
   const [sx,sy,tx,ty]=a.anchor, vx=(sx-.5)*w, vy=(sy-.5)*h
   const offset=key==='hand'?[x-389,y+349]:key==='station'&&shot().layout==='accuracy'?[31,50+600*(1-up(-.02,.51))]:null
   let xx=offset?offset[0]:tx, yy=offset?offset[1]:ty
   // Register on the settled feature while retaining the entrance trajectory.
   if(key==='eye')xx+=550*(1-up(0,.54))
   if(key==='hero'){let f=1-up(-.04,.55);xx+=(shot().enter||-1)*470*f;yy+=135*f}
   if(key==='full'&&shot().layout==='aim')xx-=304*(1-up(0,.5))
   if(key==='prism')yy+=420*(1-up(0,.5))
   if(key==='mark'&&shot().layout==='control'){let f=1-up(-.05,.65);xx-=447*f;yy+=110*f}
   if(key==='mark'&&shot().layout==='coordinates')yy+=190*(1-up(-.12,.72))
   if(key==='station'&&shot().layout==='leveling')yy+=211*(1-up(-.05,.47))
   if(key==='house'){let f=1-up(0,.55);xx+=427*f;yy+=70*f}
   x=xx-vx*Math.cos(r)+vy*Math.sin(r);y=yy-vx*Math.sin(r)-vy*Math.cos(r)
 }
 group(x,y,1,r,()=>{if(sh){C.shadowColor='#03092f62';C.shadowOffsetY=sh*.86;C.shadowBlur=sh}C.drawImage(im,-w/2,-h/2,w,h)})
}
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
 C.save();C.translate(69,95);C.drawImage(I[lite?'dark':'logo'],278,0,936,951,0,0,64,65);C.restore()
 label('POINT TO POINT',151,122,ink,'left',21);label('SURVEYING SERVICES',151,149,ink,'left',16)
 label(title,70,212,acc,'left',18)
 if(lite){ticks(944,135,46,ink,40,1,.1*t);type(id,944,147,32,c)}else{line(808,83,995,83,fog);line(995,83,995,309,fog);dot(937,141,31,'#ffffff66');dot(937,164,31,milk);line(76,1547,76,1772,fog);line(76,1772,313,1772,fog)}
}
function barcode(x,y){
 group(x,y,1,0,()=>{for(let i=0;i<340;){let j=1+Math.floor(7*(.5+.5*Math.cos(i*8.513)));rect(i,0,j,49+(i%3?0:11),mid);i+=j+2+(i%7)}label('0 2 0    /    P T P',170,83,mid,'center',18)})
}
function path(points,q,c,w=4,dash=[]){
 let total=points.slice(1).reduce((z,b,i)=>z+Math.hypot(b[0]-points[i][0],b[1]-points[i][1]),0),left=q*total
 for(let j=1;j<points.length&&left>0;j++){let [x,y]=points[j-1],[X,Y]=points[j],l=Math.hypot(X-x,Y-y);line(x,y,X,Y,c,w,dash,Math.min(1,left/l));left-=l}
}
function reading(){
 let b=u>1.3,again=u>2.8
 if(!b||again){
 let f=again?up(2.8):up(-.09,.54)
 disc(401+(1-f)*-135,827-45*p,431+18*p)
 if(shot().ruler!==false)steelMeasure();target(935,1070,48);barcode(362,1660)
 pic(again?'return':'tape',616+255*(1-f)-p*27,1193+195*(1-f)-35*p,878+65*p,-.15+.085*p,32)
 group(0,0,1,0,()=>{label(shot().tags[again?1:0],117,624,milk,'left',23)
 })
 }else{
 let a=up(1.3,.46);ring(530,1108,575,fog,2);rect(333,1329,411,780,mid)
 path([[333,1329],[373,1239],[699,1239],[744,1329],[333,1329]],1,nav,4)
 C.beginPath();C.moveTo(333,1329);C.lineTo(373,1239);C.lineTo(699,1239);C.lineTo(744,1329);C.fillStyle='#7987a8';C.fill()
 pedestal();pic('full',535,1006+580*(1-a),430+19*(u-1.3),0,14)

 }
}
function question(){
 topo(.16);ghost(shot().echo||'',1560,424,sky,.13)
 let a=up(0,.54);dot(526,1020,360*a,blue);ticks(526,1020,410,sky,120,up(.07,.67),-.16*t)
 pic('eye',550+550*(1-a),1047,928+p*88,-.05+p*.06,24)
 target(533,1039,97+(1-up(.67))*218,milk);ring(533,1039,124,sky,2,0,TA*up(.48,.8))

}
function yes(){
 let b=up(-.01,.36)
 disc(540,927,374*b);alpha(b,()=>{rimTextAt();compass(891,462,.87,blue)})
 label(shot().tags[0],540,1181,milk,'center',21)
}
function engineers(){
 let a=up(-.05,.55)
 disc(510,1197+80*(1-a),424+20*p);dot(871,787,44,sky);target(146,816,46,blue)
 pic('profile',475-622*(1-a)+47*p,1424,1114+70*p,0,24)


}
function accuracy(){
 let a=up(-.02,.51)
 topo(.15);ghost(shot().echo||'',1153,407,milk,.09);ghost(shot().echo||'',1460,407,milk,.09)

 group(522,1149,1+.14*p,0,()=>{
 ticks(0,0,382,sky,120,up(.08,.83),-.25*t)
 pic('station',-36,282+600*(1-a),817)
 group(0,600*(1-a),1,0,()=>optic())
 })
}
function control(){
 let a=up(-.05,.65)
 ghost(shot().echo||'',1776,304,mid,.11)
 ring(560,1156,560,fog);ring(540,726,697,fog)
 let r=up(0,.5)
 rect(229,744,609*r,661,axial(0,744,0,1405,blue,nav));clipRect(229,744,609*r,661,()=>{alpha(.52,()=>{C.globalCompositeOperation='screen';pic('aerial',534,1090,929,-.27)});ticks(534,1090,356,sky,132,r,.27*t)});bracket(189,705,688,738,64,mid,7);hatch(130,841,33,358,blue,9);compass(934,1247,.75,blue)
 for(let [x,y,xx,yy] of [[189,705,877,705],[877,705,877,1443],[877,1443,189,1443],[189,1443,189,705]])line(x,y,xx,yy,blue,3,[],r)
 label('A',131,762);label('B',911,1445)
 pic('mark',499-447*(1-a),1144+110*(1-a),790+75*p,-.055+.065*p,32)
 alpha(up(.86),()=>target(507,940-21*p,85,mid))

}
function coordinates(){
 topo(.34);alpha(.7,()=>grid(-27,-19,1143,2000,126))
 let a=up(-.12,.72)
 const y=1120,x=519
 let X=x+180*(1-a),Y=y-241*(1-a)
 pic('mark',506,1454+190*(1-a),1303+70*p,0)
 line(0,Y,1090,Y,milk,2,[16,10]);line(X,646,X,1900,milk,2,[16,10])
 target(X,Y,178,sky);ticks(X,Y,202,milk,100,up(0,.78),.1*t)
 alpha(up(.81),()=>{dot(x,y,15,milk);line(x+119,y-119,753,888,milk);line(753,888,947,888,milk);label(shot().rightLabel||'POINT A',789,842,milk,'left',26)})

}
function leveling(){
 let a=up(-.05,.47),b=up(.94,.51)
 disc(527,1131,393,blue)
 if(u<1.02){
 pic('station',521,1202+211*(1-a),510+44*p,-.11*(1-a),19)
 line(521,703,521,1730,sky,3,[12,9],up(.05,.48));pin(521,1660,blue,up(.36))
 }else{
 pic('level',527,1129,684+72*b,.45*(1-b),24);ring(527,1131,106+127*(1-b),blue,4)
 for(let j=0;j<4;j++)group(527,1131,1,j*TA/4,()=>line(131,0,216,0,mid,4))
 }


}
function check(){
 let a=up(0,.45),b=up(1.02,.47)
 disc(542,1167,432)
 target(136,804,48,blue);dot(888,734,24,blue)
 if(u<1.01){

 pic('woman',560+526*(1-a),1417,1116+100*p,0,23)
 }else{

 pic('profile',481-564*(1-b),1422,1119+140*p,0,22)
 }
}
function catchIt(){
 let a=up(0,.55)
 topo(.21);ghost(shot().echo||'',1595,460,sky,.13)

 disc(514,1113,378)
 pic('house',512+427*(1-a),1111+70*(1-a),827+77*p,0,31);property()
}
function plan(){
 let a=up(-.03,.6),b=up(.05,.47)

 ring(552,1107,622,fog);rect(123,770,706,701,axial(123,770,800,1470,blue,mid));clipRect(123,770,706,701,()=>{alpha(.65,()=>pic('topo',520,1010,1053));compass(222,970,.86,milk)});bracket(101,749,750,744,53,blue,5)
 pic('plan',433-500*(1-a),1219,929+33*p,0,19)
 let x=446+p*83,y=1372-122*p
 path([[339,1420],[236,1251],[373,1191],[x,y]],b,blue,5,[11,5]);path([[339,1420],[x,y]],b,blue,7);alpha(b,()=>{for(let v of [[339,1420],[236,1251],[373,1191]])pin(...v,milk,.49)})
 pic('hand',x+389+544*(1-b),y-349,812,0,15)
 alpha(up(1),()=>target(x,y,55,blue))
}
function end(){
 let q=up(-.04,.63),h=up(.62,.47)
 alpha(.16*(1-h),()=>topo(1));alpha((1-h)*.73,()=>{ticks(540,799,303,sky,120,q,.4*q);ring(540,799,340,sky,2,0,q*TA)})
 group(540,799,1.6-.6*q,-.74*(1-q),()=>{
 C.drawImage(I.logo,278,0,936,951,-242,-247,486,494)
 })
 alpha(h,()=>{C.save();C.beginPath();C.rect(90,1063,900,254*h);C.clip()
 C.drawImage(I.logo,0,985,1490,478,153,1063,774,248);C.restore()})
}
const layouts={reading,question,yes,offset,engineers,accuracy,control,coordinates,leveling,aim,baseline,compare,gap,check,catchIt,plan,end,poster,diagram}
const scenes=REEL.scenes.map(v=>[v.at,layouts[v.layout],v.paper,v.section,v.transition]).concat([[45.1]])
const temp=document.createElement('canvas');temp.width=W;temp.height=H
function seek(time){
 t=time;n=scenes.findLastIndex(a=>t>=a[0]);sc=scenes[n];u=t-sc[0];d=scenes[n+1][0]-sc[0];p=u/d
 lite=sc[2];ink=lite?mid:milk;acc=lite?blue:sky;fog=lite?'#111a524d':'#8dbae855'
 let z=scenes[n+1][4]==='zoom'?clamp(1-(d-u)/.24)**3:0,k=sc[4]==='zoom'?(1-up(0,.26)):0
 let x=0
 if(shot().swipe!=null){let f=shot().swipe;x=(u<f?-1:1)*Math.pow(clamp(1-Math.abs(u-f)/.19),3)}
 C.imageSmoothingQuality='medium'
 C.drawImage(I[lite?'light':'night'],0,0,W,H)
 C.save()
 C.translate(540+403*x,960)
 let Z=1+.59*z+.27*k+(sc[4]==='slam'?(1-up(0,.19))*.13:0)
 C.scale(Z,Z);C.translate(-540,-960)
 underlay(); if(n!==16)frame(sc[3],String(n+1).padStart(2,'0'))
 sc[1](); finishing(); titles(); if(window.p2pTrace)window.p2pTrace({n,Z,x,z,k})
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
 let keys=['light','night','topo','logo','dark',...REEL.images]
 await Promise.all(keys.map(async k=>{let im=new Image();im.src=['logo','dark'].includes(k)?k+'.svg':'img/'+k+(['light','night','navy'].includes(k)?'.jpg':'.png');try{await im.decode();I[k]=im}catch(e){if(!window.BOARD||!k.startsWith("s"))throw Error("Undecodable "+k)}}))
 await Promise.all([document.fonts.load('800 140px Man'),document.fonts.load('430 80px Source')]);await document.fonts.ready
 seek(0);window.ready=true
 function play(){seek(audio.currentTime);if(!audio.paused)requestAnimationFrame(play)}
 audio.onplay=play;audio.onseeked=()=>seek(audio.currentTime)
}
start().catch(e=>{window.failure=String(e);console.error(e)})

function shot(){return REEL.scenes[n]}
function slot(role){return 's'+String(n+1).padStart(2,'0')+'-'+role}
function placeholder(key,x,y,w){
 if(['ridge','aerial'].includes(key))return
 group(x,y,1,0,()=>{dot(0,0,w*.32,nav);bracket(-w*.31,-w*.31,w*.62,w*.62,26,sky);type(key,0,10,37,milk,'m','center',w*.55)})
}
function titles(){
 let v=shot().beats.findLast(q=>q[0]<=u)
 if(!v)return
 let [start,top,main,delay,size,y,mode,tail,after]=v
 let local=u-start
 if(mode==='hook'){
  let f=start?up(start):up(-.09,.54)
  type(main,99,y+65*(1-f),size,milk,'b','left',673);return
 }
 if(mode==='answer'){type(main,535,y+140*(1-up(-.01,.36)),size,milk,'b','center',625);return}
 if(mode==='band'){
  rect(-20,300,1140,320,axial(0,0,1040,0,nav,blue,blue,nav))
  for(let x of [0,960])hatch(x,300,120,320,'#ffffff44',16)
  type(main,520,y+60*(1-up(start-.06,.3)),size,milk,'b','center',820);return
 }
 let saved=u;u=local;heading(top,main,y,size,delay)
 if(mode==='third'||mode==='tail'){
  let big=mode==='third'
  alpha(up(after),()=>type(tail,515,(big?661:577)+56*(1-up(after)),big?142:88,ink,big?'b':'r','center',880))
 }
 u=saved
}
// A new editorial cutout with optional survey annotations.
function poster(){
 let s=shot(),k=up(-.04,.55),q=up(.48,.75)
 disc(530,1140,399+25*p)
 pic('hero',518+(s.enter||-1)*470*(1-k),1180+135*(1-k),860+80*p,-.04+.04*p,24)
 if(s.focus){let [x,y,r,tx,ty,labelText]=s.focus
 alpha(q,()=>{scope(x,y,r,ink,q);path([[x,y],[tx,ty],[tx+124,ty]],q,ink,2);label(labelText,tx,ty-18,ink,'left',22)})}
}
function diagram(){
 let s=shot(),q=up(.16,.84);mapBase()
 fillPoly(s.plot,'#2b63b887');path([...s.plot,s.plot[0]],q,ink,4)
 for(let [x,y,w,h,delay,warning] of s.bands||[]){
  let f=up(delay,.6)
  alpha(f,()=>{
   rect(x,y,w*f,h,'#8dbae866');hatch(x,y,w*f,h,lite?'#111a528a':'#f7f8fa9c',18)
   if(warning){line(x,y+h*.5,x+w*f,y+h*.5,red,6);cross(x+w*f,y+h*.5,20,red,5)}
  })
 }
 for(let v of s.plot)pin(...v,acc,q*.73)
 for(let [from,to,delay,kind] of s.links){
  let b=up(delay,.76)
  if(kind==='beam')beam(...from,...to,b)
  else if(kind==='measure')measureLine(...from,...to,ink,b,3)
  else line(...from,...to,acc,4,[10,9],b)
 }
 for(let [x,y,txt,delay] of s.notes)alpha(up(delay),()=>label(txt,x,y,ink,'center',30))
}
