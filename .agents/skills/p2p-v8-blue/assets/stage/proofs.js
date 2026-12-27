// Survey illustrations use one world coordinate system for geometry and measurements.
function draftingGrid(){
    alpha(.38,()=>grid(98,678,884,948,52))
    for(const x of [98,982])for(const y of [678,1626])cross(x,y,14,ink,2)
}
function panel(x,y,w,h,fill,stroke=ink,radius=0,weight=3){
    C.beginPath()
    C.roundRect(x,y,w,h,radius)
    C.fillStyle=fill
    C.fill()
    if(weight>0){
        C.strokeStyle=stroke
        C.lineWidth=weight
        C.stroke()
    }
}
function note(text,x,y,width,invert=false){
    const color=invert?paper:ink
    panel(x-width/2,y-32,width,64,invert?ink:paper,ink,8,3)
    type(text,x,y+12,32,color,'m','center',width-22,.028)
}
function slashBox(x,y,w,h,color){
    if(w<1||h<1)return
    C.save()
    C.beginPath()
    C.rect(x,y,w,h)
    C.clip()
    rect(x,y,w,h,color+'22')
    for(let i=-h;i<w;i+=22)line(x+i,y,x+i+h,y+h,color+'83',3)
    C.restore()
}
function post(x,y,k=1){
    group(x,y,k,0,()=>{
        dot(0,0,17,paper)
        ring(0,0,16,ink,4)
        dot(0,0,6,ink)
    })
}
function bedPlan(){
    const roof=landAt('roof',.34,.75)
    const crossing=landAt('line',.72,.82)
    const conflict=landAt('conflict',.91,.44)
    const base=lite?'#f6faff':'#101f50'
    panel(179,788,722,642,base,ink,0,10)
    // Room divisions, door arcs, walls, a double bed, worktop and a living area.
    line(495,793,495,1028,ink,9)
    line(495,1130,495,1426,ink,9)
    line(495,1184,892,1184,ink,9)
    line(182,1100,310,1100,ink,8)
    line(407,1100,495,1100,ink,8)
    for(const [x,y] of [[495,1028],[310,1100]]){
        line(x,y,x+96,y,ink,4)
        ring(x,y,96,ink+'a0',2,0,pi/2)
    }
    panel(587,823,218,266,ink+'1d',ink,10)
    for(const x of [601,704])panel(x,840,89,52,base,ink,11,3)
    line(588,915,804,915,ink,4)
    line(590,942,804,942,ink,2)
    for(const x of [529,820]){
        panel(x,827,47,57,base,ink,6)
        ring(x+23,856,15,ink,3)
    }
    for(const x of [222,301,380])panel(x,838,68,201,ink+'1c',ink,14)
    panel(224,1302,213,86,ink+'1b',ink,10)
    panel(255,1188,149,58,base,ink,16)
    panel(549,1220,306,72,ink+'19',ink,8)
    for(const x of [574,739])ring(x,1256,19,ink,3)
    for(const x of [227,665]){
        line(x,788,x+124,788,base,11)
        line(x,788,x+124,788,ink,2)
    }
    alpha(1-roof,()=>{
        rect(152,760,776,703,lite?'#d7e7fa':'#153870')
        for(let x=164;x<925;x+=17)line(x,761,x,1462,ink+'40',1.8)
        path([[152,760],[928,760],[928,1463],[152,1463],[152,760]],1,ink,6)
        for(const x of [152,928]){
            line(x,760,540,1001,ink,5)
            line(x,1463,540,1218,ink,5)
        }
        line(540,1001,540,1218,ink,8)
        note('ROOF',540,1110,166)
    })
    if(crossing>0){
        const x=724
        const y=707+808*crossing
        slashBox(x,794,171,Math.min(386,Math.max(0,y-794)),ink)
        line(x,707,x,y,paper,17)
        line(x,707,x,y,ink,8,[23,10])
        post(x,y)
        note('LOT LINE',x,692,222,true)
    }
    alpha(conflict,()=>{
        ring(724,978,74+(1-conflict)*68,ink,5)
        line(662,1016,460,1164,ink,3)
        note('BEDROOM',335,1164,244,true)
    })
}
function accessPlan(){
    const draw=landAt('divide',.27,.78)
    const lit=landAt('one',.48,.48)
    const turn=landAt('turn',.73,1.10)
    const result=landAt('all',.92,.6)
    const x=190,y=738,w=700,h=699
    panel(110,1443,860,141,ink+'18',ink,0,2)
    line(117,1514,963,1514,ink,3,[38,24])
    note('ROAD',540,1514,168)
    panel(x,y,w,h,lite?'#f3f8ff':'#101e4a',ink,0,5)
    const colors=lite?['#cedef4','#adc9f0','#78aaf0']:['#17316c','#214d94','#316dcc']
    // Clip both dividers to the parcel as they rotate around its center.
    C.save()
    C.beginPath()
    C.rect(x,y,w,h)
    C.clip()
    group(540,1087.5,1,-turn*pi/2,()=>{
        alpha(draw,()=>{
            for(let i=0;i<3;i++){
                const top=i===0?-570:-116.5+(i-1)*233
                const bottom=i===2?570:-116.5+i*233
                rect(-570,top,1140,bottom-top,colors[i])
            }
            alpha(lit*(1-turn),()=>slashBox(-350,116.5,700,233,ink))
        })
        for(const offset of [-116.5,116.5]){
            const end=-350+700*draw
            if(draw>0){
                line(-570,offset,draw<1?end:570,offset,ink,5)
                post(end,offset)
            }
        }
    })
    C.restore()
    panel(x,y,w,h,'#00000000',ink,0,5)
    for(const xx of [190,890])for(const yy of [738,1437])post(xx,yy)
    alpha(draw,()=>{
        for(let i=-1;i<=1;i++){
            const theta=turn*pi/2
            const dx=540+i*233*Math.sin(theta)
            const dy=1087.5+i*233*Math.cos(theta)
            note(['A','B','C'][i+1],dx,dy,70)
        }
    })
    alpha(lit*(1-turn),()=>{
        line(201,1430,879,1430,ink,15)
        note('1 FRONTAGE',540,1330,290,true)
    })
    alpha(result,()=>{
        for(const x of [307,540,773]){
            line(x,1298,x,1462,ink,8)
            fillPoly([[x-19,1445],[x+19,1445],[x,1470]],ink)
        }
        note('3 FRONTAGES',540,733,310,true)
    })
}
function cornerPlan(){
    const expect=landAt('point',.22,.58)
    const withdraw=landAt('share',.60,.7)
    const choice=landAt('option',.9,.8)
    const x=232,y=760,w=655,h=679
    rect(106,698,113,862,ink+'18')
    rect(106,1454,854,106,ink+'18')
    path([[162,705],[162,1507],[954,1507]],1,ink,3,[28,16])
    note('ROAD',671,1507,164)
    panel(x,y,w,h,lite?'#eff6ff':'#112855',ink,0,5)
    const q=expect*(1-withdraw)
    alpha(q,()=>{
        slashBox(x,1134,300,305,ink)
        path([[232,1134],[532,1134],[532,1439]],1,ink,5,[15,10])
        note('THIS LOT?',381,1286,247,true)
        ring(x,y+h,30+14*Math.sin(age*4),ink,4)
    })
    alpha(withdraw,()=>{
        slashBox(x,y,w,h,ink)
        note('WHOLE PARCEL',560,1038,343,true)
        line(407,1120,713,1120,ink,4)
    })
    alpha(choice,()=>{
        note('WHICH CORNER?',561,1234,375)
        for(const [a,b] of [[x,y],[x+w,y],[x,y+h],[x+w,y+h]])ring(a,b,42,ink,4)
    })
    for(const xx of [x,x+w])for(const yy of [y,y+h])post(xx,yy)
}
function moveStake(){
    const move=landAt('move',.56,.98)
    const fix=landAt('fix',.86,.7)
    const sx=interpolate(681,344,move)
    const sy=1286-178*Math.sin(move*pi)
    line(116,1286,938,1286,ink,6)
    slashBox(116,1292,822,102,ink)
    // A masonry wall is fixed while the survey stake lifts, moves and seats.
    for(let row=0;row<6;row++){
        const y=1206-row*78
        const ox=row%2?58:0
        for(let x=705-ox;x<930;x+=116){
            const left=Math.max(705,x)
            const right=Math.min(x+112,934)
            panel(left,y,right-left,73,ink+'30',ink,2,3)
        }
    }
    line(344,750,344,1286,ink,3,[13,12])
    group(sx,sy,1,-.13*Math.sin(move*pi),()=>{
        fillPoly([[-18,0],[-18,-354],[18,-354],[18,0],[0,41]],paper)
        path([[-18,0],[-18,-354],[18,-354],[18,0],[0,41],[-18,0]],1,ink,5)
        fillPoly([[17,-337],[107,-308],[17,-276]],ink)
        for(let y=-255;y<-130;y+=26)line(-17,y,0,y,ink,3)
    })
    alpha(fix,()=>{
        post(344,1286)
        ring(344,1286,56,ink,3)
        note('STAKE',344,811,185,true)
        note('WALL',815,712,164)
    })
}
function documentCheck(){
    const open=landAt('open',.44,.8)
    const verify=landAt('verify',.86,.8)
    group(540,1138,1,.09*(1-open),()=>{
        panel(-270,-400,588,788,ink+'22',ink,4)
        panel(-310,-370,590,806,paper,ink,6,5)
        note('RECORD',-12,-260,220)
        for(let k=0;k<8;k++)line(-235,-151+k*51,k%3===2?90:215,-151+k*51,ink+'66',7)
        rect(-245,83,470*verify,48,ink+'22')
        ring(110,294,73,ink,6,0,TA*verify)
        path([[69,292],[99,319],[152,260]],verify,ink,10)
        if(open<1){
            C.save()
            C.translate(-309,0)
            C.scale(1-open,1)
            panel(0,-370,590,806,lite?'#e5efff':'#163067',ink,5)
            for(let x=24;x<560;x+=20)line(x,-348,x,413,ink+'18',2)
            C.restore()
        }
    })
}
function demonstrate(name){
    draftingGrid()
    const demos={bedroom:bedPlan,frontage:accessPlan,corner:cornerPlan,stake:moveStake,deed:documentCheck}
    demos[name]()
}
