"""Decode the final movies, audit delivery streams and generate timed review sheets."""
import io
import json
import os
from pathlib import Path
import re
import subprocess
import sys
from PIL import Image, ImageDraw, ImageChops, ImageStat

root = Path(__file__).resolve().parents[1]
os.chdir(root)
def binary(name):
    override=os.environ.get(name.upper())
    bundled=root/'node_modules'/'@remotion'/'compositor-win32-x64-msvc'/(name+'.exe')
    return override or (str(bundled) if bundled.exists() else name)
def run(name, *args):
    return subprocess.run([binary(name),*map(str,args)],capture_output=True,check=True)
def sheet(path, frames, labels, cols=4):
    w,h=frames[0].size
    sheet=Image.new('RGB',(cols*(w+8)+8,((len(frames)+cols-1)//cols)*(h+24)+8),'#15181e')
    draw=ImageDraw.Draw(sheet)
    for idx,(im,label) in enumerate(zip(frames,labels)):
        x=8+(idx%cols)*(w+8)
        y=8+(idx//cols)*(h+24)
        sheet.paste(im,(x,y))
        draw.text((x+3,y+h+2),label,fill='#e7ebef')
    sheet.save(path,quality=91)
custom = len(sys.argv)>1 and sys.argv[1]=='--plan'
if custom:
    if len(sys.argv)!=4:
        raise SystemExit('Usage: python scripts/qa.py --plan <plan-or-props.json> <export.mp4>')
    plan=json.loads(Path(sys.argv[2]).read_text(encoding='utf-8-sig'))
    plans=[plan.get('plan',plan)]
else:
    plans=json.loads(Path('src/films.json').read_text(encoding='utf-8-sig'))
Path('qa').mkdir(exist_ok=True)
for p in plans:
    if not custom and len(sys.argv)>1 and p['id'] not in sys.argv[1:]: continue
    slug=p['id']
    file=Path(sys.argv[3]) if custom else Path('out')/('apollo-v2-'+slug+'.mp4')
    total,fps=p['totalFrames'],p['fps']
    thumb_width,thumb_height=(180,320) if p['height']>p['width'] else (320,180)
    meta=json.loads(run('ffprobe','-v','error','-show_streams','-show_format','-of','json',file).stdout)
    v=next(s for s in meta['streams'] if s['codec_type']=='video')
    a=next((s for s in meta['streams'] if s['codec_type']=='audio'),None)
    assert (v['codec_name'],v['pix_fmt'],v['width'],v['height'],v['r_frame_rate'],int(v['nb_frames']))==('h264','yuv420p',p['width'],p['height'],f'{fps}/1',total)
    duration=float(meta['format']['duration'])
    assert abs(duration-total/fps)<.001,(slug,duration,total/fps)
    loud=None
    expect_audio=p.get('audioPath')!='' or bool(p.get('voice'))
    assert bool(a)==expect_audio, (slug,'audio presence mismatch')
    if a:
        assert (a['codec_name'],a['sample_rate'],a['channels'])==('aac','48000',2)
        levels=run('ffmpeg','-hide_banner','-nostats','-i',file,'-vn','-af','loudnorm=print_format=json','-f','null','-').stderr.decode(errors='replace')
        loud=json.loads(re.findall(r'\{[^{}]*"input_i"[^{}]*\}',levels)[-1])
        assert -30<float(loud['input_i'])<-6 and float(loud['input_tp'])<0
    data=run('ffmpeg','-v','error','-i',file,'-an','-vf',f'scale={thumb_width}:{thumb_height}:force_original_aspect_ratio=decrease','-c:v','mjpeg','-q:v','5','-f','image2pipe','-').stdout
    pieces=data.split(b'\xff\xd9')[:-1]
    assert len(pieces)==total
    def frame(n):
        return Image.open(io.BytesIO(pieces[n]+b'\xff\xd9')).convert('RGB')
    def label(n):return 'f%03d   %05.2fs'%(n,n/fps)
    mid=[(s['start']+s['end'])//2 for s in p['scenes']]
    windows=[]
    for scene in p['scenes'][:-1]:
        end=scene['end']
        span=re.search(r'(\d+)[–-](\d+)$',scene['bridge'])
        start,stop=map(int,span.groups()) if span else (end-round(5*fps/30),end+round(6*fps/30))
        windows.append((start,end,stop))
    edges=sorted({max(0,min(total-1,n)) for start,end,stop in windows for n in (start-1,end,stop)})
    for title,indices,cols in [('boards',mid,4),('bridges',edges,3),('seconds',list(range(min(fps//2,total-1),total,fps)),5)]:
        if not indices: continue
        sheet(Path('qa')/(slug+'-'+title+'.jpg'),[frame(n) for n in indices],[label(n) for n in indices],cols)
    # Inspect every decoded frame for unintended blank intervals, and changes during each bridge.
    thumbs=[frame(n).resize((80,45)).convert('L') for n in range(total)]
    # Verify dark candidates at sheet resolution so thin crimson contour lines survive.
    candidates=[n for n,im in enumerate(thumbs) if im.getextrema()[1]-im.getextrema()[0]<12]
    blank=[n for n in candidates if max(hi-lo for lo,hi in frame(n).getextrema())<12]
    if not custom: assert not blank, (slug,'blank frames',blank)
    moving=[]
    for start,end,stop in windows:
        delta=[round(ImageStat.Stat(ImageChops.difference(thumbs[n],thumbs[n-1])).mean[0],3) for n in range(max(1,start+1),min(total,stop+1))]
        if not custom: assert max(delta)>1, (slug,'static bridge',end)
        moving.append({'boundary':end,'frameDifferences':delta})
    log={'blankFrames':blank,'bridgeMotion':moving,'id':slug,'duration':meta['format']['duration'],'framesDecoded':len(pieces),'video':v,'audio':a,'loudness':loud}
    Path('qa',slug+'-probe.json').write_text(json.dumps(log,indent=2))
    print(slug, f'{total} frames', duration, 'seconds', loud or 'silent', flush=True)




