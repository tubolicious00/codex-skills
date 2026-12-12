"""A 15-bar loop. The picture clock determines cue timing and each typed letter."""
import numpy as np,av,wave,sys,json,math
from pathlib import Path
plan=json.loads(Path(sys.argv[1]).read_text(encoding='utf8'))
out=Path(sys.argv[2]);out.mkdir(exist_ok=True,parents=True)
sr=48000;N=int(sr*plan['seconds']);dt=60/plan['bpm'];pi=np.pi
rng=np.random.default_rng(4095)
voice,music,fx=[np.zeros((N,2)) for i in range(3)]
def save(n,a):
 with wave.open(str(out/(n+'.wav')),'wb') as f:
  f.setparams((2,2,sr,0,'NONE','none'));f.writeframes(np.int16(np.clip(a,-.9999,.9999)*32767).tobytes())
def emit(a,t,x,vol=1,pan=0):
 i=round(t*sr)%N
 z=x[:,None]*vol*np.sqrt([1-pan,1+pan])
 j=min(len(x),N-i);a[i:i+j]+=z[:j]
 if j<len(x):a[:len(x)-j]+=z[j:]
def time(d):return np.arange(round(d*sr))/sr
def sin(t):return np.sin(2*pi*t)
def env(t,d=.15,a=.001):return np.minimum(t/a,1)*np.exp(-t/d)*np.minimum(1,(t[-1]-t)/.011)
def noise(t):return rng.standard_normal(len(t))
def band(t,lo,hi):
 z=noise(t);f=np.fft.rfftfreq(len(z),1/sr)
 z=np.fft.irfft(np.fft.rfft(z)*np.minimum(1,f/lo)**4*np.minimum(1,hi/np.maximum(1,f))**6,len(z))
 return z/(np.std(z)+1e-9)
def hz(n):return 440*2**((n-69)/12)
def tone(t,f):return sin(t*f)
def tick(t):return t*1.0
def kick(s,v):
 t=time(.39)
 x=sin(47*t+2.4*(1-np.exp(-t*49))+.56*(1-np.exp(-t*315)))*env(t,.106,.0016)
 emit(music,s,x+.16*band(t,850,4600)*env(t,.006),v*.192)
def clap(s,v):
 t=time(.24)
 x=band(t,1280,8400)*(env(t,.045)+env(np.maximum(0,t-.011),.014)+env(np.maximum(0,t-.023),.037))
 emit(music,s,x,.032*v)
 emit(music,s+.012,tone(t,196)*env(t,.044),.054*v)
def hat(s,v,d,pan):
 t=time(.24)
 emit(music,s,band(t,6900,14200)*env(t,d,.0006),.022*v,pan)
def bass(s,m,d,v):
 t=time(d)
 p=t*hz(m)
 x=np.tanh(1.14*sin(p+.09*sin(p*2)*np.exp(-15*t))+.45*sin(p*2)+.21*sin(p*3)+.08*sin(p*4))
 emit(music,s,x*env(t,.21,.007)*np.clip((d-t)*29,0,1),.093*v)
def pluck(s,n,d,v,pan):
 t=time(d);p=hz(n)*t
 x=sin(p+.20*sin(2*p)*np.exp(-t*17))+.25*sin(2.002*p)+.16*sin(p*3.007)+.10*sin(4*p)
 x*=env(t,d*.25,.006)
 emit(music,s,x,v,pan);emit(music,s+.375,x,v*.22,-pan);emit(music,s+.75,x,v*.09,pan)
def chord(s,ns,v):
 for i,n in enumerate(ns):
  pluck(s+i*.007,n,.49,v*.019,(i-1.4)*.38)
for bar in range(15):
 root,notes=[(38,[57,60,64,65]),(34,[53,57,60,62]),(41,[57,60,65,69]),(36,[55,60,62,64])][bar%4]
 s=bar*2
 if bar==14:
  kick(s,.86);chord(s,[57,62,64,69],.85);hat(29.75,.7,.037,.22);continue
 if bar==5:
  kick(s,.9)
  chord(s+.83,[57,60,64,69],.95)
  for i in range(4):hat(s+1.5+.125*i,.49+.21*i,.024,.45*(-1)**i)
  continue
 energy=.90 if bar<4 else 1
 for j in range(4):
  if bar==4 and j>=1:continue
  if not (j==2 and bar in [1,3,8,11,13]):kick(s+j*.5,energy*(1 if not j else .80))
  if j%2==1:clap(s+j*.5,.96)
  hat(s+j*.5+.253,.77,.038 if j%2==0 else .057,(-1)**j*.42)
  if bar>1:
   hat(s+j*.5+.127,.28,.019,-.23)
   hat(s+j*.5+.389,.34,.015,.41)
 if bar==4:continue
 for idx,m,d,vel in [(0,root,.32,.82),(3,root+12,.095,.62),(5,root,.31,1),(8,root,.185,.7),(10,root+7,.12,.52),(11,root+12,.105,.84),(13,root,.26,.94)]:
  bass(s+idx*.125+.021,m,d,vel)
 for j in [2,7,10,14]:
  chord(s+.125*j,notes,.85 if j in (2,10) else .59)
 if bar in [0,1,3,6,7,9,10,12,13]:
  for j,m in zip([0,3,6,9,12],[2,3,1,2,0]):
   pluck(s+.125*j,notes[m]+12,.31,.016,(-1)**m*.35)
 if bar in [3,7,11]:
  kick(s+1.75,.7)
  for j in range(3):clap(s+1.75+.063*j,.27+.10*j)
def cue(name,kind,s,i):
 pan=rng.uniform(-.3,.3)
 if kind in ('ping','bell'):
  for j,n in enumerate(([81,88] if kind=='bell' else [86,93])):
   t=time(.59);q=t*hz(n)
   x=(sin(q)+.29*sin(2.012*q)+.097*sin(3.12*q))*env(t,.098,.002)
   emit(fx,s+.086*j,x,.071,pan*(1-2*j))
   emit(fx,s+.23+.086*j,x,.015,-pan)
 if kind in ['pop','tick','key']:
  key=kind=='key'
  t=time(.098 if key else .18)
  base= (390+i%5*93) if key else ((240+35*(i%7)) if kind=='pop' else 568)
  a=base*t+base*.007*(1-np.exp(-100*t))
  x=sin(a)*env(t,.009 if key else .04)+band(t,1600,6500)*env(t,.007,.0003)*(.83 if key else .25)
  x+=.52*sin(2.7*a)*env(t,.008)
  emit(fx,s,x,(.027+.008*rng.random()) if key else .087,pan)
  if key:emit(fx,s+.02,x[::-1],.006,-pan)
 if kind in ['sweep','fly','swoop']:
  d=.49 if kind!='fly' else .67
  t=time(d);r=t/d
  window=np.sin(pi*r)**3
  x=(band(t,380,2150)*.50+band(t,2100,7600)*.25+sin(130*t+433*t*t)*.20)*window
  vol=.046 if kind=='swoop' else .031
  emit(fx,s-d*.56,x*(1-r),vol,-.76);emit(fx,s-d*.56,x*r,vol,.76)
  if kind=='swoop':emit(fx,s,sin(92*t+3*(1-np.exp(-t*34)))*env(t,.063),.079)
 if kind=='lift':
  t=time(.57);q=t/.57
  rise=np.sin(pi*q)**1.75
  airy=band(t,1200,6000)
  x=(.6*sin(t*226+t*t*310)+.4*sin(t*338+t*t*462)+.6*airy)*rise
  emit(fx,s-.43,x,.021,-.27)
  emit(fx,s-.415,x,.011,.62)
 if kind=='bass':
  t=time(.96);x=sin(41*t+6*(1-np.exp(-t*22)))
  emit(fx,s,x*env(t,.22)+.39*sin(t*82)*env(t,.23),.16)
  emit(fx,s,band(t,100,900)*env(t,.14),.041)
ledger=[]
for i,(label,family,s) in enumerate(plan['cues']):
 cue(label,family,s,i)
 ledger.append([label,family,round(s*plan['fps']),round(s*sr)])
for a,b,k in plan['type']:
 txt=plan['copy'][k];txt=''.join(txt)
 for j,char in enumerate(txt):
  if char==' ':continue
  s=a+(b-a)*(j+1)/len(txt)
  cue(k,'key',s,j)
  ledger.append([k+'-'+str(j),'key',round(s*plan['fps']),round(s*sr)])
(out/'cues.csv').write_text('marker,family,frame,sample_48k\n'+'\n'.join(','.join(map(str,r)) for r in sorted(ledger,key=lambda r:r[-1])))
def tc(s):
 ms=round(s*1000)
 return f'00:{ms//60000:02d}:{ms//1000%60:02d},{ms%1000:03d}'
if len(sys.argv)>3:
 cap=av.open(sys.argv[3]);res=av.AudioResampler(format='fltp',layout='mono',rate=sr)
 samples=np.concatenate([g.to_ndarray().ravel() for f in cap.decode(audio=0) for g in res.resample(f)]+[g.to_ndarray().ravel() for g in res.resample(None)])
 captions=[]
 for idx,(phrase,a,b,dest) in enumerate(plan['vo']):
  v=samples[round(a*sr):round(b*sr)].copy()
  v[:300]*=np.linspace(0,1,300);v[-300:]*=np.linspace(1,0,300)
  assert dest+len(v)/sr<plan['seconds']
  v=np.tanh(v*2.3)*.75
  emit(voice,dest,v)
  content=phrase.replace('your connected','your\nconnected')
  captions.append(f'{idx+1}\n{tc(dest)} --> {tc(min(dest+b-a,plan["vo"][idx+1][3]-.015 if idx+1<len(plan["vo"]) else plan["seconds"]))}\n{content}\n')
 (out/'captions.srt').write_text('\n'.join(captions),encoding='utf8')
 save('voice',voice)
# Pull the beat under each vocal phrase and let it spring back in the gaps.
activity=np.sqrt(np.mean(voice[:,0].reshape(-1,480)**2,axis=1))
key=np.clip(np.convolve(activity,np.ones(18)/18,'same')*13,0,1)
music*=(1.02-.34*np.interp(np.arange(N)/480,np.arange(len(key)),key))[:,None]
save('music',music);save('effects',fx)
mix=.89*np.tanh((voice+music+fx)*1.44)
save('mix',mix)
print('rms dB',*[round(10*np.log10(1e-9+np.mean(a*a)),2) for a in [voice,music,fx,mix]],'peak dB',20*np.log10(abs(mix).max()))

