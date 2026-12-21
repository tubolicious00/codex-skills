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
function disc(x,y,r,c=blue){
 group(x,y,1,0,()=>{
 dot(0,9,r+8,'#07194230')
 dot(0,0,r+4,milk)
 dot(0,0,r,axial(40,-r,-75,r,'#377fcd',blue,'#173f8b',nav))
 clipCircle(0,0,r,()=>{
 alpha(n===0?.21:.37,()=>{C.globalCompositeOperation='screen';pic('topo',10+76*p,120,1290,.13*p)})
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
