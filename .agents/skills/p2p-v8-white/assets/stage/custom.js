// Job-owned Canvas 2D drawing. Additional scenes can be registered here.
// "measure" shows a baseline growing between two real endpoints.
registerScene('measure',({ctx,ink,paper,params,cue,word})=>{
    const end=cue('arrive',.68,.93)
    const a=params.start??[209,1336]
    const b=params.end??[857,872]
    const dx=b[0]-a[0],dy=b[1]-a[1]
    const len=Math.hypot(dx,dy)
    ctx.save()
    ctx.translate(a[0],a[1])
    ctx.rotate(Math.atan2(dy,dx))
    ctx.fillStyle=ink
    ctx.fillRect(0,-22,len*end,44)
    ctx.fillStyle=paper
    for(let n=0;n<end*50;n++){
        ctx.fillRect(n*len/50,-22,3,n%5?12:30)
    }
    ctx.restore()
    for(const [x,y] of [a,[a[0]+dx*end,a[1]+dy*end]]){
        ctx.beginPath()
        ctx.arc(x,y,26,0,2*Math.PI)
        ctx.fillStyle=paper
        ctx.fill()
        ctx.strokeStyle=ink
        ctx.lineWidth=7
        ctx.stroke()
    }
    if(end>.98)word(params.label??'BASELINE',530,1500,47,ink,'m','center',740)
})
