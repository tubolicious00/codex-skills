// gl-transitions 3.9.0 · see GL-LICENSE.txt and embedded authors
const shaders={
  "CircleOpen": {
    "glsl": "// Author: gre\n// License: MIT\n// Description: A soft-edged circle opens from the center to reveal the incoming image\n// Tags: circle, iris, wipe\n// @param Softness of the circle's edge\nuniform float smoothness; // = 0.3\n// @param Open the circle; false closes it instead\nuniform bool opening; // = true\n// @param Point the circle opens from, or closes to: (0, 0) is the bottom left, (1, 1) the top right\nuniform vec2 center; // = vec2(0.5, 0.5)\n\nvec4 transition (vec2 uv) {\n  float x = opening ? progress : 1.-progress;\n  // Distance in radii of the circle that reaches the farthest corner\n  float d = distance(center, uv) / length(max(center, 1.0 - center));\n  float m = smoothstep(-smoothness, 0.0, d - x*(1.+smoothness));\n  return mix(getFromColor(uv), getToColor(uv), opening ? 1.-m : m);\n}\n",
    "params": {
      "smoothness": {
        "type": "float",
        "default": 0.3,
        "description": "Softness of the circle's edge"
      },
      "opening": {
        "type": "bool",
        "default": true,
        "description": "Open the circle; false closes it instead"
      },
      "center": {
        "type": "vec2",
        "default": [
          0.5,
          0.5
        ],
        "description": "Point the circle opens from, or closes to: (0, 0) is the bottom left, (1, 1) the top right"
      }
    },
    "preview": 0.3,
    "author": "gre",
    "license": "MIT"
  },
  "CrossZoom": {
    "glsl": "// License: MIT\n// Author: rectalogic\n// Description: A crossfade through a strong zoom blur\n// Tags: zoom, blur, blend\n// Preview: 0.5\n// ported by gre from https://gist.github.com/rectalogic/b86b90161503a0023231\n\n// Converted from https://github.com/rectalogic/rendermix-basic-effects/blob/master/assets/com/rendermix/CrossZoom/CrossZoom.frag\n// Which is based on https://github.com/evanw/glfx.js/blob/master/src/filters/blur/zoomblur.js\n// With additional easing functions from https://github.com/rectalogic/rendermix-basic-effects/blob/master/assets/com/rendermix/Easing/Easing.glsllib\n\n// @range(0, 1) Blur strength\nuniform float strength; // = 0.4\n\nconst float PI = 3.141592653589793;\n\nfloat Linear_ease(in float begin, in float change, in float duration, in float time) {\n    return change * time / duration + begin;\n}\n\nfloat Exponential_easeInOut(in float begin, in float change, in float duration, in float time) {\n    if (time == 0.0)\n        return begin;\n    else if (time == duration)\n        return begin + change;\n    time = time / (duration / 2.0);\n    if (time < 1.0)\n        return change / 2.0 * pow(2.0, 10.0 * (time - 1.0)) + begin;\n    return change / 2.0 * (-pow(2.0, -10.0 * (time - 1.0)) + 2.0) + begin;\n}\n\nfloat Sinusoidal_easeInOut(in float begin, in float change, in float duration, in float time) {\n    return -change / 2.0 * (cos(PI * time / duration) - 1.0) + begin;\n}\n\nfloat rand (vec2 co) {\n  return fract(sin(dot(co.xy ,vec2(12.9898,78.233))) * 43758.5453);\n}\n\nvec4 crossFade(in vec2 uv, in float dissolve) {\n    return mix(getFromColor(uv), getToColor(uv), dissolve);\n}\n\nvec4 transition(vec2 uv) {\n    vec2 texCoord = uv.xy / vec2(1.0).xy;\n\n    vec2 center = vec2(Linear_ease(0.25, 0.5, 1.0, progress), 0.5);\n    float dissolve = Exponential_easeInOut(0.0, 1.0, 1.0, progress);\n\n    // Mirrored sinusoidal loop. 0->strength then strength->0\n    float strength = Sinusoidal_easeInOut(0.0, strength, 0.5, progress);\n\n    vec4 color = vec4(0.0);\n    float total = 0.0;\n    vec2 toCenter = center - texCoord;\n\n    /* randomize the lookup values to hide the fixed number of samples */\n    float offset = rand(uv);\n\n    for (float t = 0.0; t <= 40.0; t++) {\n        float percent = (t + offset) / 40.0;\n        float weight = 4.0 * (percent - percent * percent);\n        color += crossFade(texCoord + toCenter * percent * strength, dissolve) * weight;\n        total += weight;\n    }\n    return color / total;\n}\n",
    "params": {
      "strength": {
        "type": "float",
        "default": 0.4,
        "min": 0,
        "max": 1,
        "description": "Blur strength"
      }
    },
    "preview": 0.5,
    "author": "rectalogic",
    "license": "MIT"
  },
  "Directional": {
    "glsl": "// Author: Ga\u00ebtan Renaudeau\n// License: MIT\n// Description: The incoming image pushes the outgoing one out in a given direction\n// Tags: slide, push, directional\n\n// @param Direction of the movement\nuniform vec2 direction; // = vec2(0.0, 1.0)\n\nvec4 transition (vec2 uv) {\n  vec2 p = uv + progress * sign(direction);\n  vec2 f = fract(p);\n  return mix(\n    getToColor(f),\n    getFromColor(f),\n    step(0.0, p.y) * step(p.y, 1.0) * step(0.0, p.x) * step(p.x, 1.0)\n  );\n}\n",
    "params": {
      "direction": {
        "type": "vec2",
        "default": [
          0,
          1
        ],
        "description": "Direction of the movement"
      }
    },
    "preview": 0.3,
    "author": "Ga\u00ebtan Renaudeau",
    "license": "MIT"
  },
  "DirectionalWipe": {
    "glsl": "// Author: gre\n// License: MIT\n// Description: A straight wipe in any direction, diagonal and soft-edged by default; a smoothness of 0 gives a hard edge\n// Tags: wipe, directional\n\n// @param Direction of the wipe\nuniform vec2 direction; // = vec2(1.0, -1.0)\n// @param Softness of the edge\nuniform float smoothness; // = 0.5\n \nconst vec2 center = vec2(0.5, 0.5);\n \nvec4 transition (vec2 uv) {\n  vec2 v = normalize(direction);\n  v /= abs(v.x)+abs(v.y);\n  float d = v.x * center.x + v.y * center.y;\n  float m =\n    (1.0-step(progress, 0.0)) * // there is something wrong with our formula that makes m not equals 0.0 with progress is 0.0\n    (1.0 - smoothstep(-smoothness, 0.0, v.x * uv.x + v.y * uv.y - (d-0.5+progress*(1.+smoothness))));\n  return mix(getFromColor(uv), getToColor(uv), m);\n}\n",
    "params": {
      "direction": {
        "type": "vec2",
        "default": [
          1,
          -1
        ],
        "description": "Direction of the wipe"
      },
      "smoothness": {
        "type": "float",
        "default": 0.5,
        "description": "Softness of the edge"
      }
    },
    "preview": 0.3,
    "author": "gre",
    "license": "MIT"
  },
  "Fade": {
    "glsl": "// Author: gre\n// License: MIT\n// Description: A linear crossfade between the two images\n// Tags: fade, blend\n\nvec4 transition (vec2 uv) {\n  return mix(\n    getFromColor(uv),\n    getToColor(uv),\n    progress\n  );\n}\n",
    "params": {},
    "preview": 0.3,
    "author": "gre",
    "license": "MIT"
  }
};

// V7 original handoffs. UV-space shutter integration around an editorial pivot.
// The strongest streaks coincide with the swap. The incoming frame settles fast.
for(const reverse of [false,true]){
 shaders[reverse?'PullBack':'WallZoom']={
   params:{pivot:{type:'vec2',default:[.5,.48]}},
   glsl:`
uniform vec2 pivot;
vec4 transition(vec2 uv){
 float q=progress;
 float attack=smoothstep(.01,.54,q);
 float settle=1.-smoothstep(.43,.94,q);
 float swap=smoothstep(.36,.62,q);
 float blur=pow(sin(3.14159265*q),4.);
 vec2 delta=uv-pivot;
 vec4 color=vec4(0.);
 float weight=0.;
 for(int i=0;i<15;i++){
   float s=(float(i)-7.)/7.;
   float a=1.-.65*abs(s);
   float f=1.+(${reverse?'0.44':'-0.42'}+.15*s*blur)*attack;
   float g=1.+(${reverse?'-0.36':'-0.18'}+.19*s*blur)*settle;
   vec2 at=pivot+delta*f;
   vec2 bt=pivot+delta*g;
   // For the retreat, continue the clean paper beyond the departing frame.
   vec2 edge=min(at,1.-at);
   float live=smoothstep(0.,.065,min(edge.x,edge.y));
   vec4 old=getFromColor(at);
   ${reverse?'old=mix(getFromColor(vec2(.01,.004)),old,live);':''}
   color+=a*mix(old,getToColor(bt),swap);
   weight+=a;
 }
 return color/weight;
}`}
}
shaders.Glide={params:{signX:{type:'float',default:1}},glsl:`
uniform float signX;
vec4 transition(vec2 uv){
 float x=smoothstep(0.,1.,progress);
 float speed=4.*x*(1.-x);
 vec4 color=vec4(0.);
 for(int i=0;i<13;i++){
   float time=x+.075*speed*(float(i)-6.)/6.;
   vec2 a=uv+vec2(signX*time,0.);
   vec2 b=a-vec2(signX,0.);
   color+=(a.x<0.||a.x>1.)?getToColor(b):getFromColor(a);
 }
 return color/13.;
}`}

// The moving rule is parallel to the sight line and softens over its last few pixels.
shaders.SurveyWipe={params:{},glsl:`
vec4 transition(vec2 p){
 float distance=p.x+.16*(p.y-.5);
 float line=mix(-.13,1.13,progress);
 float k=smoothstep(-.018,.018,line-distance);
 vec4 color=mix(getFromColor(p),getToColor(p),k);
 float stroke=1.-smoothstep(.001,.004,abs(line-distance));
 return mix(color,vec4(.29,.62,.96,1.),stroke*.78);
}`}
shaders.Iris={params:{pivot:{type:'vec2',default:[.5,.5]}},glsl:`
uniform vec2 pivot;
vec4 transition(vec2 p){
 vec2 aspect=vec2(ratio,1.);
 float radius=length(max(pivot,1.-pivot)*aspect);
 float d=length((p-pivot)*aspect);
 return mix(getFromColor(p),getToColor(p),smoothstep(-.03,.03,progress*(radius+.06)-.03-d));
}`}
