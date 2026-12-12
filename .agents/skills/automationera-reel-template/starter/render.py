"""Render the vector pass, then mux a mastered mix. All paths relative to the chosen plan."""
from pathlib import Path
import sys,os,subprocess,json,time,av, numpy as np,wave
from fractions import Fraction
here=Path(__file__).resolve().parent
plan=Path(sys.argv[1]).resolve()
cfg=json.loads((here/"profile.json").read_text(encoding="utf8"))
size=int(os.environ.get("SIZE","1080"))
w,h=size,size*16//9
fps=cfg["fps"]
first=int(os.environ.get('FIRST',0))
last=int(os.environ.get('LAST',cfg['seconds']*fps))
target=Path(sys.argv[2])
target.parent.mkdir(exist_ok=True,parents=True)
start=time.time()
def render():
 p=subprocess.Popen(['node',str(here/'compose.cjs'),str(plan)],stdout=subprocess.PIPE,bufsize=1024*1024)
 with av.open(str(target),'w',options={'movflags':'+faststart'}) as out:
  enc=out.add_stream('libx264',rate=fps)
  enc.width=w;enc.height=h;enc.pix_fmt='yuv420p'
  enc.options={'preset':'veryfast','crf':'15','g':'120','threads':'8','x264-params':'colorprim=bt709:transfer=bt709:colormatrix=bt709'}
  enc.codec_context.color_primaries=1;enc.codec_context.color_trc=1;enc.codec_context.colorspace=1
  for i in range(first,last):
   b=p.stdout.read(w*h*4)
   if len(b)!=w*h*4: raise RuntimeError(f'Frame {i} missing')
   a=np.frombuffer(b,np.uint8).reshape(h,w,4)
   f=av.VideoFrame.from_ndarray(a,format='rgba')
   f=f.reformat(format='yuv420p',dst_colorspace='ITU709')
   f.pts=i-first;f.time_base=Fraction(1,fps)
   for packet in enc.encode(f):out.mux(packet)
   if (i-first)%120==0:print('Frame',i,'of',last,'at',round(time.time()-start,2),'s',flush=True)
  for pkt in enc.encode():out.mux(pkt)
 if p.wait():raise RuntimeError('node exited with error')
def mux():
 with wave.open(sys.argv[4],'rb') as wav:
  rate=wav.getframerate()
  assert rate==48000 and wav.getnchannels()==2 and wav.getsampwidth()==2
  mix=np.frombuffer(wav.readframes(wav.getnframes()),'<i2').reshape(-1,2).T.astype(np.float32)/32768
 with av.open(sys.argv[3]) as src,av.open(str(target),'w',options={'movflags':'+faststart','movie_timescale':'48000'}) as dst:
  v=src.streams.video[0]
  vs=dst.add_stream_from_template(v)
  ac=dst.add_stream('aac',rate=rate)
  ac.layout='stereo';ac.bit_rate=256000
  assert abs(v.duration*v.time_base*rate-mix.shape[1])<1
  def pcm():
   for j in range(0,mix.shape[1],1024):
    f=av.AudioFrame.from_ndarray(np.ascontiguousarray(mix[:,j:j+1024]),format='fltp',layout='stereo')
    f.sample_rate=rate;f.pts=j;f.time_base=Fraction(1,rate)
    yield from ac.encode(f)
   yield from ac.encode()
  aud=pcm();n=next(aud,None)
  for packet in src.demux(v):
   if packet.dts is None:continue
   while n is not None and n.dts*n.time_base<=packet.dts*packet.time_base:
    dst.mux(n);n=next(aud,None)
   packet.stream=vs;dst.mux(packet)
  if n is not None:dst.mux(n)
  for n in aud:dst.mux(n)
if len(sys.argv)>3:mux()
else:render()
print(target,round(time.time()-start,2),'s')
