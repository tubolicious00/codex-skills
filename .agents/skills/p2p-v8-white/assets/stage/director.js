// V8 scene direction. All transforms are functions of the requested timeline position.
let sharedPass=''
const sharedPoses={}
const drawings=Object.create(null)
function registerScene(name,draw){
    if(drawings[name] || typeof draw!=='function')throw Error('Invalid drawing '+name)
    drawings[name]=draw
}
function smooth(v){
    v=clamp(v)
    return v*v*(3-2*v)
}
function interpolate(a,b,f){return a+(b-a)*f}
function mark(key,fallback){
    return art.motion[key]?.at??fallback*shotLength
}
function landAt(key,fallback,span=.56){
    const at=mark(key,fallback)
    return smooth((age-at+span)/span)
}
function progressBetween(a,b){
    return smooth((age/shotLength-a)/(b-a))
}
function cameraAt(a,phase){
    const frames=a.camera
    const f=clamp(phase)*(frames.length-1)
    const i=Math.min(frames.length-2,Math.floor(f))
    const k=(f-i)*.65+.35*smooth(f-i)
    return frames[i].map((start,j)=>interpolate(start,frames[i+1][j],k))
}
function throughCamera(camera,weight,draw){
    const [x,y,z]=camera
    group(540+x*weight,1130+y*weight,1+(z-1)*weight,0,()=>{
        C.translate(-540,-1130)
        draw()
    })
}
function background(camera){
    const field=I[art.sources.field]
    const depth=art.depth??{}
    const full=['wide','beforeAfter','plan','sequence'].includes(art.layout)
    if(field){
        if(!land)land=plane(W,H)
        const g=land.getContext('2d')
        g.clearRect(0,0,W,H)
        g.save()
        const weight=art.kind==='map'?1:depth.far??.32
        const [dx,dy,z]=camera
        const blur=(depth.blur??0)*(depth.rack?1-progressBetween(.32,.72):1)
        if(blur>.1)g.filter='blur('+blur+'px)'
        const y=full?0:535
        g.translate(540+dx*weight,1130+dy*weight)
        const zoom=1+weight*(z-1)
        g.scale(zoom,zoom)
        g.translate(-540,-1130)
        cover(g,field,0,y,W,H-y,art.kind==='map'?0:(.5-travelPhase)*.028)
        g.restore()
        g.save()
        g.globalCompositeOperation='destination-in'
        const mat=g.createLinearGradient(0,0,0,H)
        const layers=full?[[0,0],[.13,.2],[.25,.13],[.47,.86],[.72,1],[.94,.49],[1,0]]:
                          [[0,0],[.30,0],[.52,.58],[.76,1],[.95,.35],[1,0]]
        for(const [pos,alpha] of layers)mat.addColorStop(pos,'rgba(0,0,0,'+alpha+')')
        g.fillStyle=mat
        g.fillRect(0,0,W,H)
        g.restore()
        C.save()
        C.globalCompositeOperation=lite?'multiply':'screen'
        C.globalAlpha=(art.opacity??(art.kind==='proof'?.18:full?.48:.35))*(mark('field',0)>0?landAt('field',0):1)
        C.drawImage(land,0,0)
        C.restore()
    }
    topo(depth.topo??(full?.026:.054))
    if(art.sources.mid){
        throughCamera(camera,depth.mid??.61,()=>{
            alpha(.76,()=>subject(art.sources.mid,art.mid,540,1280,1230,860))
        })
    }
}
function titleBox(){
    const layouts={
        wide:[82,356,902,256,'left'],
        editorial:[83,413,625,423,'left'],
        portrait:[92,341,896,278,'center'],
        detail:[80,324,920,250,'left'],
        compare:[86,360,908,283,'center'],
        plan:[85,339,910,262,'left'],
        impact:[78,674,924,585,'center'],
        quiet:[132,397,816,250,'center'],
        beforeAfter:[80,371,920,265,'left'],
        sequence:[78,341,924,267,'center'],
        custom:[90,327,900,305,'left']
    }
    return layouts[art.layout]
}
function headline(){
    const i=sc.titles.findLastIndex(title=>title.at<=u+.0001)
    if(i<0)return
    const title=sc.titles[i]
    const [left,top,width,height,align]=titleBox()
    const words=title.phrase.trim().split(/\s+/)
    const impact=art.layout==='impact'
    let size=impact?232:art.layout==='quiet'?94:126
    let rows=[]
    while(size>=60){
        C.font='800 '+size+'px Man'
        C.letterSpacing=(-size*.057)+'px'
        rows=['']
        for(const word of words){
            const row=rows.at(-1)
            const next=row?row+' '+word:word
            if(row && C.measureText(next).width>width)rows.push(word)
            else rows[rows.length-1]=next
        }
        if(rows.length*size*1.04<=height && rows.every(row=>C.measureText(row).width<=width))break
        size-=2
    }
    if(rows.length===2 && words.length>2){
        let best=Infinity
        for(let k=1;k<words.length;k++){
            const lines=[words.slice(0,k).join(' '),words.slice(k).join(' ')]
            const [a,b]=lines.map(line=>C.measureText(line).width)
            if(Math.max(.82*a,b)>width)continue
            const score=Math.abs(.82*a-b)+(k===words.length-1?width*.25:0)
            if(score<best){best=score;rows=lines}
        }
    }
    if(size<60)window.p2pOverflow?.add('Shorten headline in scene '+(n+1))
    const reveal=n===0&&i===0?1:ease((u-title.at+.035)/.19)
    const x=align==='left'?left:left+width/2
    const y=top+size*.82+(impact?(height-rows.length*size*1.04)/2:0)
    alpha(reveal,()=>{
        for(let j=0;j<rows.length;j++){
            const lineSize=j===0&&rows.length>1?size*.82:size
            type(rows[j],x,y+j*size*1.04+24*(1-reveal),lineSize,ink,'b',align,width,-.057)
        }
        if(impact){
            const baseline=y+(rows.length-1)*size*1.04+58
            line(440,baseline,440+200*ease((u-title.at)/.45),baseline,ink,6)
        }
    })
}
function imageBox(a,second){
    if(second)return [798,1150,468,850]
    if(a.box)return a.box
    if(a.partner && a.layout!=='beforeAfter')return [280,1135,464,900]
    return ({
        wide:[528,1160,1160,1100],
        editorial:[721,1180,845,974],
        portrait:[540,1162,853,1030],
        detail:[517,1232,1310,1260],
        quiet:[546,1120,640,790],
        beforeAfter:[540,1150,965,943],
        sequence:[539,1124,810,910]
    })[a.layout]??[540,1152,896,940]
}
function scenePhoto(second,boxOverride){
    const role=second?'partner':'subject'
    const image=I[art.sources[role]]
    const [x,y,w,h]=boxOverride??imageBox(art,second)
    const scale=(second?art.partnerScale:art.scale)??1
    const move=photoMove(second)
    const f=travelPhase
    const at=mark(second?'partner':'main',0)
    const entry=(art.mix==='Match'&&!second)||(n===0&&!at)?1:ease((age-Math.max(0,at-.45))/.45)
    const release=landAt('act',.58)
    const act=art.interaction
    const sign=second?1:-1
    const offsetX=(second?art.partnerDx:art.dx)??0
    const offsetY=(second?art.partnerDy:art.dy)??0
    let cx=x+offsetX+move.x*(f-.5)+(art.partner?sign:art.enter??1)*92*(1-entry)
    let cy=y+offsetY+move.y*(f-.5)+45*(1-entry)
    let turn=move.turn*f
    if(act==='separate')cx+=sign*89*(release-1)
    if(act==='lift'&&!second)cy-=80*release
    if(act==='place'&&!second)cy-=114*(1-release)
    if(act==='tilt'&&!second)turn+=6*(release-1)
    if(act==='aim'&&!second)turn-=4*(1-release)
    const zoom=scale*(1+move.zoom*f/100)
    const fit=image?Math.min(w/image.width,h/image.height):1
    const width=image?image.width*fit:w
    const height=image?image.height*fit:h
    const matrix=new DOMMatrix().translate(cx,cy).rotate(turn).scale(zoom)
    const screen=C.getTransform().multiply(matrix)
    const pose={x:screen.e,y:screen.f,w:width*Math.hypot(screen.a,screen.b),
                h:height*Math.hypot(screen.a,screen.b),r:Math.atan2(screen.b,screen.a),image}
    poses[role]=[pose.x,pose.y,screen.a,screen.b]
    if(sharedPass&&!second&&image){
        sharedPoses[sharedPass]=pose
    }else{
        C.save()
        C.globalAlpha*=entry
        C.transform(matrix.a,matrix.b,matrix.c,matrix.d,matrix.e,matrix.f)
        if(art.depth?.shadow!==false){
            const ellipse=C.createRadialGradient(0,0,0,0,0,1)
            ellipse.addColorStop(0,lite?'#08143c3b':'#00041799')
            ellipse.addColorStop(1,'#00123400')
            C.save()
            C.translate(0,height*.491)
            C.scale(width*.48,Math.min(58,height*.085))
            rect(-1,-1,2,2,ellipse)
            C.restore()
        }
        if(act==='unfold'&&!second){
            C.beginPath()
            C.rect(-width/2,-height/2,width*(.12+.88*release),height)
            C.clip()
        }
        if(art.depth?.rack)C.filter='blur('+(3*progressBetween(.32,.72))+'px)'
        subject(art.sources[role],art[role],0,0,w,h)
        C.restore()
    }
    return ([a,b])=>{
        const pt=matrix.transformPoint({x:(a-.5)*width,y:(b-.5)*height})
        return [pt.x,pt.y]
    }
}
function sharedImage(q){
    const a=sharedPoses.out,b=sharedPoses.in
    if(!a||!b||a.image!==b.image)return
    const mix=k=>interpolate(a[k],b[k],q)
    group(mix('x'),mix('y'),1,mix('r'),()=>{
        C.shadowColor='#02082b55'
        C.shadowBlur=26
        C.shadowOffsetY=18
        C.drawImage(a.image,-mix('w')/2,-mix('h')/2,mix('w'),mix('h'))
    })
}
function photographs(){
    const box=imageBox(art,false)
    if(art.style!=='plain')backing(box[0],box[1],Math.min(box[2]/805,1.21),rise('main'))
    if(art.layout==='beforeAfter'){
        const x=95+890*landAt('act',.75,Math.min(1.65,shotLength*.6))
        for(const second of [true,false]){
            C.save()
            C.beginPath()
            C.rect(second?0:x,0,second?x:W-x,H)
            C.clip()
            scenePhoto(second,box)
            C.restore()
        }
        line(x,685,x,1635,ink,5)
        target(x,1160,30,ink,1)
        return
    }
    const main=scenePhoto(false)
    if(art.partner){
        const other=scenePhoto(true)
        if(art.interaction==='aim'&&!art.links){
            connector(main([.65,.25]),other([.46,.32]),{mode:'beam'},landAt('act',.6))
        }
        for(const [i,l] of (art.links??[]).entries()){
            connector(main(l.from),other(l.to),l,rise('link'+(i+1),.56))
        }
    }
    if(art.trace){
        const pts=art.trace.map(main)
        path(pts,rise('trace'),paper,13)
        path(pts,rise('trace'),ink,5)
    }
    if(art.focus){
        const [x,y]=main(art.focus)
        alpha(rise('focus'),()=>{ring(x,y,68,paper,8);scope(x,y,74,ink,1)})
    }
    if(art.warning){
        const [x,y]=main(art.focus??art.trace.at(-1))
        alpha(rise(art.focus?'focus':'trace'),()=>bracket(x-102,y-102,204,204,36,ink,6))
    }
}
function directShot(index,headlineOpacity){
    const camera=cameraAt(art,travelPhase)
    background(camera)
    if(art.ghost)alpha(rise('ghost'),()=>ghost(art.ghost,1520,330,ink,.08))
    throughCamera(camera,1,()=>{
        if(art.kind==='photo')photographs()
        else if(art.kind==='proof')demonstrate(art.demo)
        else if(art.kind==='custom'){
            const draw=drawings[art.draw]
            if(!draw)throw Error('Register '+art.draw+' in custom.js')
            C.save()
            draw({ctx:C,age,phase:travelPhase,duration:shotLength,ink,paper,lite,params:art.params??{},
                  cue:landAt,photo:scenePhoto,word:type,progress:progressBetween,images:I,sources:art.sources})
            C.restore()
        }else if(art.kind==='type'){
            if(art.style!=='plain'&&art.layout!=='impact')backing(540,1130,1,rise('main'))
        }else if(art.kind==='map'||art.kind==='diagram')mapDrawing()
        else if(art.kind==='rulers')offsetDrawing()
        else if(art.kind==='gap')comparison()
        if(art.label)alpha(rise('label'),()=>label(art.label,540,1725,ink,'center',27))
    })
    frame(sc.section,String(n+1).padStart(2,'0'))
    alpha(headlineOpacity,headline)
}
