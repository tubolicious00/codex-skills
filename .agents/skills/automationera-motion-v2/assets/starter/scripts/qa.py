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
plans=json.loads(Path('src/films.json').read_text(encoding='utf-8-sig'))
for p in plans:
    if len(sys.argv)>1 and p['id'] not in sys.argv[1:]: continue
    slug=p['id']
    file=Path('out')/('apollo-v2-'+slug+'.mp4')
    meta=json.loads(run('ffprobe','-v','error','-show_streams','-show_format','-of','json',file).stdout)
    v,a=[next(s for s in meta['streams'] if s['codec_type']==t) for t in ['video','audio']]
    assert (v['codec_name'],v['pix_fmt'],v['width'],v['height'],v['r_frame_rate'],int(v['nb_frames']))==('h264','yuv420p',1920,1080,'30/1',900)
    assert (a['codec_name'],a['sample_rate'],a['channels'])==('aac','48000',2)
    assert float(meta['format']['duration'])==30,(slug,meta['format']['duration'])
    levels=run('ffmpeg','-hide_banner','-nostats','-i',file,'-vn','-af','loudnorm=print_format=json','-f','null','-').stderr.decode(errors='replace')
    loud=json.loads(re.findall(r'\{[^{}]*"input_i"[^{}]*\}',levels)[-1])
    assert -30<float(loud['input_i'])<-6 and float(loud['input_tp'])<0
    data=run('ffmpeg','-v','error','-i',file,'-an','-vf','scale=320:180','-c:v','mjpeg','-q:v','5','-f','image2pipe','-').stdout
    pieces=data.split(b'\xff\xd9')[:-1]
    assert len(pieces)==900
    def frame(n):
        return Image.open(io.BytesIO(pieces[n]+b'\xff\xd9')).convert('RGB')
    def label(n):return 'f%03d   %05.2fs'%(n,n/30)
    mid=[(s['start']+s['end'])//2 for s in p['scenes']]
    edges=[s['end']+offset for s in p['scenes'][:-1] for offset in [-6,0,6]]
    for title,indices,cols in [('boards',mid,4),('bridges',edges,3),('seconds',list(range(15,900,30)),5)]:
        sheet(Path('qa')/(slug+'-'+title+'.jpg'),[frame(n) for n in indices],[label(n) for n in indices],cols)
    # Inspect every decoded frame for unintended blank intervals, and changes during each bridge.
    thumbs=[frame(n).resize((80,45)).convert('L') for n in range(900)]
    # Verify dark candidates at sheet resolution so thin crimson contour lines survive.
    candidates=[n for n,im in enumerate(thumbs) if im.getextrema()[1]-im.getextrema()[0]<12]
    blank=[n for n in candidates if max(hi-lo for lo,hi in frame(n).getextrema())<12]
    assert not blank, (slug,'blank frames',blank)
    moving=[]
    for scene in p['scenes'][:-1]:
        end=scene['end']
        delta=[round(ImageStat.Stat(ImageChops.difference(thumbs[n],thumbs[n-1])).mean[0],3) for n in range(end-4,end+7)]
        assert max(delta)>1, (slug,'static bridge',end)
        moving.append({'boundary':end,'frameDifferences':delta})
    log={'blankFrames':blank,'bridgeMotion':moving,'id':slug,'duration':meta['format']['duration'],'framesDecoded':len(pieces),'video':v,'audio':a,'loudness':loud}
    Path('qa',slug+'-probe.json').write_text(json.dumps(log,indent=2))
    print(slug,loud['input_i'],'LUFS',loud['input_tp'],'dBTP',flush=True)


