// V2 — engraving, field textures and instrument drawings.
const sin=Math.sin,cos=Math.cos
function fillPoly(a,c){C.beginPath();for(let v of a)C.lineTo(...v);C.closePath();C.fillStyle=c;C.fill()}
function grad(g,stops){stops.forEach((c,i)=>g.addColorStop(i/(stops.length-1),c));return g}
function axial(x,y,X,Y,...stops){return grad(C.createLinearGradient(x,y,X,Y),stops)}
function radial(x,y,r,...stops){return grad(C.createRadialGradient(x,y,0,x,y,r),stops)}
function clipCircle(x,y,r,draw){C.save();C.beginPath();C.arc(x,y,r,0,TA);C.clip();draw();C.restore()}
function clipRect(x,y,w,h,draw){C.save();C.beginPath();C.rect(x,y,w,h);C.clip();draw();C.restore()}
function hatch(x,y,w,h,c,gap=11){clipRect(x,y,w,h,()=>{for(let j=-h;j<w+2;j+=gap)line(x+j,y+h,x+j+h,y,c,2)})}
function bracket(x,y,w,h,l,c,wt=3){for(let i of [0,1])for(let j of [0,1]){
 let X=x+i*w,Y=y+j*h
 path([[X+(1-2*i)*l,Y],[X,Y],[X,Y+(1-2*j)*l]],1,c,wt)}}
function conic(x,y,v=0){return grad(C.createConicGradient(v,x,y),['#3e5074','#c5cfe1','#5c6e8a','#f7f8fa','#8597ad','#354464','#9bb0cf','#ebf5ff','#62758e','#172845','#c7d9ea','#3e5074'])}
function star(x,y,c,k=1){group(x,y,k,0,()=>{cross(0,0,13,c,1.8);dot(0,0,2.6,c)})}
function arrow(x,y,r,k,c){group(x,y,k,r,()=>fillPoly([[0,0],[-23,-7],[-18,0],[-23,7]],c))}
function measureLine(x,y,X,Y,c,q=1,w=2){let ang=Math.atan2(Y-y,X-x)
 line(x,y,X,Y,c,w,[],q);alpha(q,()=>{arrow(x,y,ang+pi,1,c);arrow(x+(X-x)*q,y+(Y-y)*q,ang,1,c)})}
function compass(x,y,k,c){
 group(x,y,k,0,()=>{
 ring(0,0,41,c,1.4);ticks(0,0,45,c,24,1,0)
 line(-32,0,32,0,c,2);fillPoly([[0,-78],[-16,25],[0,9]],c)
 path([[0,-78],[16,25],[0,9],[0,-78]],1,c,2);label('N',0,-94,c,'center',24)
 })}
function scope(x,y,r,c,f=1){
 group(x,y,r/150,0,()=>{
 for(let j=0;j<4;j++){
 group(0,0,1,j*pi/2,()=>{
 ring(0,0,150,c,3,-.62,.62);ring(0,0,141,c,1.5,-.47,.47)
 for(let i=-8;i<=8;i++){let a=i*.065;line(148*cos(a),148*sin(a),(i%4?154:164)*cos(a),(i%4?154:164)*sin(a),c,1.5)}
 line(187,0,85,0,c,3);line(85,0,17,0,c,1.2)
 for(let i=35;i<90;i+=14)line(i,-5,i,5,c,1.7)
 arrow(126,0,pi,.46,c)})}
 ring(0,0,29,c,2,0,TA*f);dot(0,0,4,c)
 })}
function pin(x,y,c=sky,k=1){
 if(k<.02)return
 group(x,y,k,0,()=>{
 dot(0,0,29,'#030b2b');ring(0,0,26,c,4);ring(0,0,19,c,1.5)
 for(let j=0;j<4;j++)group(0,0,1,j*pi/2,()=>line(14,0,34,0,c,2))
 dot(0,0,8,c);dot(-2,-2,3,milk)
 })}
function linework(){
 // Subtle drafting paper near edges, leaving clear space around the titles
 let cc=lite?'#203F7540':'#99c6fa55',base=lite?'#2B63B821':'#8dbae829'
 for(let x of [46,1034]){
 for(let i=0;i<65;i++){let y=316+i*20;line(x,y,x+(x>540?1:-1)*(i%5?6:14),y,cc,1.5)}
 for(let y of [291,1622])star(x,y,cc,1.1)
 }
 line(72,260,1008,260,base,1.5);line(408,260,408+593*(t/45),260,acc,2.4)
 for(let j=0;j<9;j++)line(410+j*74,256,410+j*74,265,cc,1.2)
 if(lite){
 alpha(.14,()=>{C.globalCompositeOperation='multiply';pic('topo',524+23*p,1000,1240)})
 for(let j of [0,1]){let x=j?844:64
 for(let i=0;i<9;i++)for(let k=0;k<27;k++)dot(x+20*i,747+33*k,1.4,cc)}
 }else{
 for(let x of [94,988])for(let i=0;i<10;i++)star(x,656+i*103,cc,.53)
 }
}
function aerialLayer(k,slide=0){
 alpha(k,()=>{C.globalCompositeOperation='screen';pic('aerial',540+slide,1030+35*p,1440+75*p,.032-.055*p)})
 rect(0,0,W,1920,axial(0,0,0,1900,'#040b2eba','#080f3dbd','#080f3d00','#080f3d12','#080f3d9a'))
}
function scenery(y,h,k,r=0){
 alpha(k,()=>{C.globalCompositeOperation=lite?'multiply':'screen';pic('ridge',515+60*p,y,h,r)})
}
function underlay(){
 if(shot().layout==='end'){alpha(.22,()=>topo(.5));return}
 if(shot().art.aerial&&!lite)aerialLayer(n===10?.55:n===3?.37:.23,47-78*p)
 if(shot().art.ridge&&lite&&![2,8].includes(n))scenery(n===0?1440:1420,1580,.58)
 if(shot().art.aerial&&lite){
 alpha(n===11?.21:.13,()=>{C.globalCompositeOperation='multiply';pic('aerial',548,1175,1580+65*p,-.16)})
 rect(0,0,W,1910,axial(0,220,0,1788,'#f7f8fa00','#f7f8fac9','#f7f8fa17','#f7f8fa00','#f7f8fa82'))
 }
 if(shot().layout==='aim')scenery(1439,1648,.35)
 linework()
}
function disc(x,y,r,c=blue){
 group(x,y,1,0,()=>{
 dot(0,9,r+8,'#07194230')
 dot(0,0,r+4,milk)
 dot(0,0,r,axial(40,-r,-75,r,'#377fcd',blue,'#173f8b',nav))
 clipCircle(0,0,r,()=>{
 alpha(n===0?.21:.37,()=>{C.globalCompositeOperation='screen';pic(shot().layout==='catchIt'?'aerial':'topo',10+76*p,120,1290,.13*p)})
 if(shot().art.ridge)alpha(.52,()=>{C.globalCompositeOperation='multiply';pic('ridge',-50+100*p,167,1294)})
 for(let i=-4;i<5;i++)line(i*102,-r,i*102,r,'#ffffff19',1.4)
 for(let i=-4;i<5;i++)line(-r,i*102,r,i*102,'#ffffff19',1.4)
 ring(0,0,r-19,'#ffffff7a',1.6);ring(0,0,r-12,'#06144155',3)
 for(let j=0;j<4;j++)group(0,0,1,j*pi/2,()=>{arrow(r-46,0,pi,.85,milk);line(r-78,0,r-165,0,'#ffffff99',1.5)})
 })
 ring(0,0,r+30,fog,2);ticks(0,0,r+34,acc,160,1,t*.063)
 ring(0,0,r+20,acc,6,-2.45+p*.3,-1.82+p*.3)
 ring(0,0,r+20,acc,4,-1.27+p*.28,-.68+p*.28)
 dot((r+20)*cos(-.68+p*.28),(r+20)*sin(-.68+p*.28),8,acc)
 })
}
function rimText(str,r,start,c,fs=19){
 let step=fs*.72/r
 for(let j=0;j<str.length;j++)group(0,0,1,start+j*step,()=>label(str[j],0,-r,c,'center',fs))
}
function metal(x,y,r,k=0){
 group(x,y,r/420,0,()=>{
 dot(0,14,432,'#060d302f');dot(0,5,428,'#21355c');dot(0,0,425,conic(0,0,k))
 ring(0,0,424,mid,3);ring(0,0,419,'#ffffffb0',2)
 for(let j=0;j<228;j++){let a=j*TA/228;line(408*cos(a),408*sin(a),417*cos(a),417*sin(a),'#091530a3',2)}
 dot(0,0,407,nav);ring(0,0,406,milk,1.5)
 ring(0,0,399,conic(0,0,-.65+k),6)
 dot(0,0,390,radial(70,-91,476,'#2b63b8','#142962','#050c2f'))
 })
}
function finishing(){
 if(shot().layout==='question')alpha(up(.77),()=>{ring(533,1039,163,sky,1.8);ticks(533,1039,169,milk,84,up(.77,.6),.25*u);bracket(296,812,472,450,42,milk,3)})
 if(shot().layout==='coordinates'){
 alpha(up(.8),()=>{scope(519,1120,136,milk);bracket(260,861,518,518,35,sky,4)
 path([[398,994],[276,824],[119,824]],up(.93),milk,2)
 label(shot().leftLabel||'CONTROL',126,807,milk,'left',22)})
 }
 if(shot().layout==='leveling'&&u>1.02)alpha(up(1.07),()=>{ticks(527,1129,150,mid,72,1,.04);ring(527,1129,58,mid,2);dot(527,1129,6,blue)})
}
function offset(){
 const a=up(0,.6),b=up(.73,.46),z=up(2.98,.3)
 let X=160,Y=864,w=150,L=554
 alpha(.28,()=>grid(62,642,943,927,76))
 bracket(83,663,906,900,35,sky,3)
 for(let i of [X,X+L])line(i,Y-116,i,1512,sky,2,[12,8],a)
 alpha(b,()=>{
 for(let i of [X+w,X+w+L]){
 line(i,Y,i,1512,milk,2,[5,9],up(.71,.7))
 hatch(i-w,1060,w,439,'#8dbae83e',13)
 }
 rect(X,974,w,17,'#D71920a5')
 for(let i of [X,X+w])line(i,951,i,1016,milk,3)
 measureLine(X,983,X+w,983,milk)
 label(shot().distanceLabel||'OFFSET',X+w/2,945,milk,'center',25)
 path([[X+L,Y+48],[X+L,Y+120],[X+L+w,Y+120],[X+L+w,Y+199]],1,sky,2)
 arrow(X+L+w,Y+196,pi/2,.8,sky)
 })
 function rail(x,y,v,l,c){
 alpha(v,()=>{
 let pos=x+L*v
 rect(x,y-17,L*v,34,axial(0,y-17,0,y+17,c,sky,c))
 for(let i=0;i<=100*v;i++){
 let h=i%10?i%5?7:13:21
 line(x+L*i/100,y-17,x+L*i/100,y-17+h,mid,i%5?1.3:2)}
 line(x,y+20,pos,y+20,mid,4)
 pin(x,y,c);pin(pos,y,c)
 measureLine(x+36,y-60,x+L/2-101,y-60,c,1,2)
 measureLine(x+L-36,y-60,x+L/2+101,y-60,c,1,2)
 type(shot().value,x+L/2,y-41,65,milk)
 if(l)type(l,x-124,y+10,39,sky,'b')
 })}
 label(shot().origin||'KNOWN START',X-29,743,milk,'left',27)
 rail(X,Y,a,'',sky)
 rail(X+w,1183,up(.83,.6),'01',milk)
 rail(X+w,1404,z,'02',milk)



}
function beam(x,y,X,Y,q,w=1){
 let r=Math.atan2(Y-y,X-x),len=Math.hypot(X-x,Y-y)
 if(q<=0)return
 group(x,y,w,r,()=>{
 let l=len*q/w
 fillPoly([[0,-2],[l,-23],[l,23],[0,2]],axial(0,0,l,0,'#8dbae8a1','#8dbae824'))
 line(0,0,l,0,'#8dbae84f',14);line(0,0,l,0,'#8dbae8',7);line(0,0,l,0,milk,2.5)
 let j=(u*1.32)%1
 dot(l*j,0,8,milk);dot(l*j,0,36,radial(l*j,0,36,'#eefaffba','#9fcaff45','#8dbae800'))
 dot(l,0,49,radial(l,0,49,'#ffffff','#8dbae864','#8dbae800'))
 })
}
function aim(){
 let a=up(0,.5),b=up(.78,.64),h=up(1.55,.55)


 let X=777,Y=1033,x=320,y=1046
 // instrument sight line and angle sector
 alpha(.7,()=>{for(let j=0;j<7;j++)line(0,1622+j*j*7,1080,1622+j*j*7,sky+'58',1.5)
 for(let i=0;i<=10;i++)line(475+(i-5)*113,1622,466+(i-5)*400,1957,sky+'49',1.8)})
 alpha(h,()=>{
 group(x,y,1,0,()=>{
 let sweep=.49*h
 C.beginPath();C.moveTo(0,0);C.arc(0,0,262,-.034,sweep-.034);C.closePath();C.fillStyle='#336dbe87';C.fill()
 ring(0,0,236,milk,3,-.034,sweep-.034)
 for(let j=0;j<=30*h;j++){let a=-.034+.49*j/30,k=j%5?249:262
 line(236*cos(a),236*sin(a),k*cos(a),k*sin(a),milk,2)}
 arrow(236*cos(sweep-.034),236*sin(sweep-.034),sweep+1.54,.91,milk)
 })
 line(x,y,805,1274,milk,2,[10,10],h)
 })
 group(X,Y,1,0,()=>{
 rect(-16,99,32,599,axial(-16,0,16,0,mid,milk,sky,nav))
 for(let j=0;j<5;j++)rect(-16,173+j*104,32,46,axial(-16,0,16,0,mid,'#45587b',mid))
 fillPoly([[-15,698],[15,698],[0,726]],milk)
 dot(0,0,185,axial(0,-200,0,200,blue,mid))
 pic('prism',0,54+420*(1-a),332,0,24)
 alpha(b,()=>{scope(0,0,192,sky);dot(0,0,86,'#2b63b85c');cross(0,0,95,milk,2)})
 })
 pic('full',238-304*(1-a),1302,488,0,16)
 beam(x,y,X,Y,b)
 alpha(b,()=>{label(shot().prismLabel||'POINT B',X,669,milk,'center',24);line(X,682,X,718,sky)})
 alpha(h,()=>{label(shot().beamLabel||'SIGHT LINE',473,951,milk,'center',20);target(x,y,40,sky)})
}
function mapBase(){
 let a=up(.1,.6)
 alpha(.49,()=>grid(0,612,1080,1150,90))
 // right-of-way, adjacent parcels and witness marks
 alpha(a,()=>{
 group(545,1150,1,.23,()=>{
 let cc='#a9d6ff99'
 for(let y of [-337,-306,185,245,279,442,484])line(-870,y,893,y,cc,1.9)
 line(-801,364,859,364,milk,2,[38,23])
 for(let x of [-536,-368,-224,222,485,653]){
 line(x,-474,x,244,cc,1.7);line(x,484,x,753,cc,2);star(x,245,sky,.76);star(x,-306,sky,.76)}
 hatch(-630,245,1320,32,'#b7d8fc62',11)
 for(let [x,y] of [[-376,-67],[364,-130],[-463,384],[351,567]]){
 bracket(x-67,y-57,135,114,22,cc,2)
 path([[x-47,y-30],[x-47,y+28],[x+36,y+28],[x+36,y-30],[x-47,y-30]],1,cc,1.8)
 }
 })
 compass(901,754,.8,milk)
 })
}
function baseline(){
 mapBase()


 let a=up(.1,.6),b=up(.85,.93),e=up(2.2,.92)
 const P=[531,862],A=[205,1441],B=[854,1441]
 const ab=[[531,862],[833,935],[759,1242],[457,1169],[531,862]]
 alpha(a,()=>{
 fillPoly(ab,'#1a5ebe9e');path(ab,a,milk,4)
 group(644,1052,1,.237,()=>{
 for(let j=0;j<4;j++)group(0,0,1,j*TA/4,()=>{hatch(-149,-150,298,16,'#ffffff9c',8);line(-139,-131,139,-131,sky,1.6,[10,7])})
 label('LOT',-65,66,milk,'center',26)})
 for(let v of ab.slice(1,4)){dot(...v,10,nav);ring(...v,10,milk,3);cross(...v,20,milk)}
 path([[531,862],[448,747],[174,747]],up(.24),milk,2)
 label(shot().cornerLabel||'LOT CORNER',178,720,milk,'left',32)
 })
 function stand([x,y],v,name){
 alpha(v,()=>{
 let ang=Math.atan2(P[1]-y,P[0]-x)
 group(x,y,1,ang,()=>{
 fillPoly([[0,0],[290,-52],[290,52]],axial(0,0,290,0,'#b9dcff91','#b9dcff00'))
 for(let j=-5;j<=5;j++){let r=.044*j;line(163*cos(r),163*sin(r),181*cos(r),181*sin(r),milk,2)}
 ring(0,0,162,sky,3,-.25,.25)})
 beam(x,y,...P,v)
 dot(x,y,99,conic(x,y));dot(x,y,92,mid);ticks(x,y,97,sky,48,1,t*.11)
 pic('station'+name,x,y,103,0,8)
 type(name,x,y+169,57,milk)
 })}
 stand(A,b,'A');stand(B,e,'B')
 alpha(a,()=>{dot(...P,57,'#0e204e99');scope(...P,58,milk);pin(...P,milk)})
 if(e>.5)alpha((e-.5)*2,()=>{ring(...P,80,sky,3);ring(...P,80+35*((u-2.2)%1),sky+'75',2)})
}
function graticule(R){
 for(let i=-10;i<=10;i++){
 let x=i*R/11,h=Math.sqrt(R*R-x*x)
 line(x,-h,x,h,i===0?'#d7e7ff98':'#8DBAE839',i%5===0?2:1.5)
 line(-h,x,h,x,i===0?'#d7e7ff98':'#8DBAE839',i%5===0?2:1.5)}
 for(let j=0;j<4;j++)group(0,0,1,j*pi/2,()=>{
 for(let i=-20;i<20;i++){let a=i*pi/80,h=R-(i%5?14:30)
 line(h*cos(a),h*sin(a),R*cos(a),R*sin(a),milk,i%5?1.5:3)}
 arrow(R-40,0,pi,1,sky)
 })
}
function compare(){
 let a=up(-.06,.59),b=up(.52,.68),e=up(1.6,.73)


 group(522,1110,.86+.14*a,0,()=>{
 metal(0,0,432,.4*p)
 clipCircle(0,0,387,()=>{alpha(.22,()=>{C.globalCompositeOperation='screen';pic('aerial',0,-50,1000,-.23)})
 graticule(388)
 let x=133+(1-b)*158,y=-75
 ring(0,0,292,sky+'aa',2);ring(0,0,126,sky+'97',2)
 dot(0,0,222*e,'#397edd96')
 ring(0,0,222*e,sky,16,0,TA*e);ring(0,0,232*e,milk,2,0,TA*e)
 alpha(e,()=>{for(let j=0;j<96;j++){let v=j*TA/96
 line(214*cos(v),214*sin(v),229*cos(v+.034),229*sin(v+.034),nav,2)}
 rimText(shot().rim||'ALLOWED GAP',254,-.29,milk,21)})
 line(0,0,x,y,milk,4,[10,7],b)
 pin(0,0,milk);type('1',-44,74,48,milk)
 alpha(b,()=>{pin(x,y,sky);type('2',x+12,y-52,48,milk)})
 alpha(.36,()=>fillPoly([[-530,97],[-182,-436],[209,-436],[-239,277]],axial(-416,0,125,0,'#ffffff90','#ffffff00')))
 })
 })

}
function gap(){
 let a=up(.32,.58),X=325,Y=1040,x=X+115+390*a,y=Y-74
 alpha(.42,()=>grid(46,638,990,952,65))
 group(X,Y,1,0,()=>{
 dot(0,0,255,'#070f3581');dot(0,0,210,'#2b63b88a')
 graticule(260);ring(0,0,210,sky,15)
 for(let j=0;j<96;j++){let v=j*TA/96;line(202*cos(v),202*sin(v),218*cos(v+.034),218*sin(v+.034),nav,2)}
 rimText(shot().rim||'ALLOWED GAP',226,-.31,milk,19)
 })
 line(X,Y-123,X,1403,sky,2,[9,9]);line(x,y,x,1403,sky,2,[9,9])
 measureLine(X+20,1371,x-20,1371,milk,1,3)
 for(let i of [X,x])line(i,1349,i,1393,milk,5)
 if(a>.32){
 let r=up(.38,.51)
 alpha(r,()=>{hatch(X+213,1091,x-X-214,55,'#8dbae8a6',11)
 line(X+213,1089,x,1089,red,6);line(X+213,1071,X+213,1147,milk,3)
 label(shot().excess||'EXCESS',(x+X+213)/2,1197,milk,'center',26)
 bracket(x-70,y-70,140,140,32,milk,3)})
 }
 pin(X,Y,milk);line(X+27,Y,x-20,y,milk,4,[12,10]);pin(x,y,a>.35?red:sky)
 type('1',X,Y+94,54,milk);type('2',x,y-113,54,milk)
 alpha(a,()=>{cross(x,y,52,red,4);label(shot().result||'OUTSIDE TOLERANCE',(X+x)/2,1454,milk,'center',31)})
}
function pedestal(){
 const tags=shot().pedestal||['TRIPOD','SETUP','SIGHT','HEIGHT']
 let a=up(1.36,.48)
 rect(333,1329,411,780,axial(333,0,744,0,nav,'#17396e',mid))
 clipRect(333,1330,411,620,()=>{
 alpha(.47,()=>pic('topo',487,1416,842,.55))
 for(let j=0;j<12;j++){
 let y=1374+j*45
 path([[334,y],[507,y+17],[691,y-4],[746,y+10]],1,'#b3deff38',1.6,[7,7])}
 rect(364,1331,2,664,sky);rect(714,1331,2,664,sky)
 for(let j=0;j<42;j++){line(364,1340+13*j,364+(j%5?12:29),1340+13*j,sky,2)}
 })
 for(let j=0;j<6;j++)line(333,1329+j*7,744,1329+j*7,j%2?sky:mid,3)
 alpha(a,()=>{label(tags[0],537,1494,milk,'center',24);label(tags[1],537,1526,sky,'center',23);target(536,1637,63,sky)})
 alpha(a,()=>{
 path([[616,800],[762,720],[928,720]],1,blue,2)
 label(tags[2],911,695,mid,'right',22);pin(918,720,sky,.48)
 measureLine(268,797,268,1319,blue);line(228,796,443,796,blue,2,[8,6]);line(228,1319,348,1319,blue,2)
 group(236,1055,1,-pi/2,()=>label(tags[3],0,0,mid,'center',25))
 })
}
function optic(){
 let q=up(.44,.69)
 alpha(q,()=>{
 clipCircle(31,50,108,()=>{
 dot(31,50,108,radial(31,50,118,'#8dbae846','#2b63b87d','#080F3Dba'))
 alpha(.7,()=>{C.globalCompositeOperation='screen';pic('ridge',13+22*p,85,396)})
 for(let i=-3;i<4;i++)line(-90,i*32+50,155,i*32+50,'#b4deff66',1)
 rect(-87,-77+q*220,234,3,milk)
 })
 scope(31,50,113,milk,q);ring(31,50,130,sky,3,0,TA*q)
 })
 alpha(up(.72,.4),()=>{
 // The small display is part of the instrument, not a separate caption.
 rect(-165,341,201,133,'#091b3d')
 for(let j=0;j<5;j++)line(-149,439-8*j,-149+9*j,439-8*j,sky,4)
 label(shot().displayTop||'SIGHT',-63,379,sky,'center',21)
 line(-148,388,19,388,sky,1.3)
 label(shot().displayBottom||'LOCKED',-49,427,milk,'center',24)
 for(let j=0;j<4;j++)rect(-6+7*j,353,4,9,sky)
 })
}
function property(){
 let q=up(.25,.92),f=up(.78,.6)
 let corners=[[112,1305],[728,1400],[932,1243]]
 path(corners,q,nav,12);path(corners,q,milk,4)
 for(let [j,v] of corners.entries())alpha(up(.23+.2*j),()=>{
 line(v[0],v[1],v[0],v[1]-134,sky,3,[10,7]);pin(...v,milk,.76);dot(v[0],v[1]-134,8,milk)})
 alpha(f,()=>{
 path([[112,1305],[112,1490],[235,1603],[574,1603]],f,milk,2)
 label(shot().edgeLabel||'BOUNDARY LINE',250,1574,milk,'left',26)
 measureLine(124,1443,712,1534,sky,f)
 line(728,1400,711,1556,sky,2,[8,8])
 })
}
function steelMeasure(){
 let a=up(u>2.8?2.81:.04,.63)
 for(let y of [510,950])line(885,y,969,y,blue,3)
 rect(895,515,60,430,axial(895,0,955,0,'#f0f6fd','#a6b8d1','#e4f1ff'))
 for(let j=0;j<61;j++){
 let h=j%10?j%5?12:21:31
 line(895,520+j*7,895+h,520+j*7,mid,2)
 if(j%10===0)label(String(j/2),951,526+j*7,mid,'right',17)}
 let y=520+280*a
 arrow(890,y,0,1.3,blue);line(876,y,965,y,blue,3)
}

function rimTextAt(){group(540,927,1,0,()=>{rimText(shot().tags[1],455,-.32,mid,21);ring(0,0,470,blue,2,-1.24,1.24);ring(0,0,470,blue,2,1.9,4.38)})}
