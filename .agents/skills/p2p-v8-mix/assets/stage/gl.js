// Full-resolution, two-input WebGL compositor. Each paper is painted independently.
let blend
function initGL(){
 const surface=document.createElement('canvas')
 surface.width=W;surface.height=H
 const gl=surface.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true})
 if(!gl)throw Error('WebGL unavailable. Run doctor --visual with a WebGL-capable Chromium.')
 const vertex='attribute vec2 point; varying vec2 uv; void main(){uv=point*.5+.5;gl_Position=vec4(point,0.,1.);}'
 const head='precision highp float; varying vec2 uv; uniform sampler2D aTex,bTex; uniform float progress,ratio; vec4 getFromColor(vec2 p){return texture2D(aTex,p);}vec4 getToColor(vec2 p){return texture2D(bTex,p);}\n'
 const tail='\nvoid main(){gl_FragColor=progress<=0.?getFromColor(uv):progress>=1.?getToColor(uv):transition(uv);}'
 function compile(type,source){
   const s=gl.createShader(type)
   gl.shaderSource(s,source);gl.compileShader(s)
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
   return s
 }
 const programs={}
 const vert=compile(gl.VERTEX_SHADER,vertex)
 for(const [key,value] of Object.entries(shaders)){
   const pr=gl.createProgram()
   gl.attachShader(pr,vert);gl.attachShader(pr,compile(gl.FRAGMENT_SHADER,head+value.glsl+tail))
   gl.bindAttribLocation(pr,0,'point');gl.linkProgram(pr)
   if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(key+': '+gl.getProgramInfoLog(pr))
   programs[key]=pr
 }
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)
 gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true)
 gl.disable(gl.DITHER)
 for(let j=0;j<2;j++){
   gl.activeTexture(gl.TEXTURE0+j)
   gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
   for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE)
   for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR)
 }
 gl.viewport(0,0,W,H)
 blend=(name,progress,one,two,direction=1,pivot=[.5,.52])=>{
   if(gl.isContextLost())throw Error('WebGL context lost')
   const pr=programs[name],loc=k=>gl.getUniformLocation(pr,k)
   gl.useProgram(pr)
   for(const [j,tex] of [one,two].entries()){
     gl.activeTexture(gl.TEXTURE0+j)
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tex)
     gl.uniform1i(loc(j?'bTex':'aTex'),j)
   }
   gl.uniform1f(loc('ratio'),W/H);gl.uniform1f(loc('progress'),progress)
   const target=[pivot[0],1-pivot[1]]
   const overrides={Iris:{pivot:target},WallZoom:{pivot:target},PullBack:{pivot:target},Glide:{signX:direction},Directional:{direction:[direction,0]},DirectionalWipe:{direction:[1,-.24],smoothness:.17},
                    CrossZoom:{strength:.22},CircleOpen:{smoothness:.18}}
   for(const [key,param] of Object.entries(shaders[name].params)){
     const v=[].concat(overrides[name]?.[key]??param.default).map(Number)
     gl['uniform'+v.length+(param.type==='bool'?'iv':'fv')](loc(key),v)
   }
   gl.drawArrays(gl.TRIANGLES,0,3)
   const error=gl.getError()
   if(error!==gl.NO_ERROR)throw Error('GL transition '+name+' error '+error)
   return surface
 }
}

