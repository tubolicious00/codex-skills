"""Compare a decoded P2P V8 encode with the 45-second reference. No reference pixel enters the renderer."""
from pathlib import Path
import json,sys
import numpy as np
import cv2 as cv
from PIL import Image, ImageDraw
from fresh import ROOT,read,write
from validate_motion import need
REF=ROOT/'references'
def evidence():return read(REF/'measurements.json')
def sheet(pictures,columns,out,label,wide=180):
    h=wide*16//9
    s=Image.new('RGB',((wide+5)*columns+5,((len(pictures)+columns-1)//columns)*(h+29)+5),'#080F3D');pen=ImageDraw.Draw(s)
    for i,(k,im) in enumerate(pictures):
        x=5+(i%columns)*(wide+5);y=5+(i//columns)*(h+29)
        s.paste(im.resize((wide,h),Image.Resampling.LANCZOS),(x,y))
        pen.text((x+3,y+h+4),label(k,i),fill='#8DBAE8',font_size=14)
    s.save(out,quality=93,subsampling=0)
def samples(s):
    from clockwork import frames
    total=frames(s)
    return [round(f*(total-105)/1245) if f<1245 else total-1350+f for f in evidence()['samples']]
def pairs(pics,out,s):
    match=dict(zip(evidence()['samples'],samples(s)))
    out=Path(out);out.mkdir(parents=True,exist_ok=True)
    for i in range(3):
        images=[]
        for k in evidence()['samples'][12*i:12*(i+1)]:
            with Image.open(REF/f'frames/{k:04}.jpg') as im:images.extend([(k,im.copy()),(match[k],pics[match[k]])])
        sheet(images,6,out/f'pairs-{i+1}.jpg',lambda k,j:('MASTER' if j%2==0 else 'JOB')+f'   F{k:04}',198)
def compare(file,folder='out/qa/encoded'):
    out=Path(folder);out.mkdir(parents=True,exist_ok=True)
    from motion_plan import timeline
    from clockwork import frames as count
    s=read('reel.json')['scenes']
    total=count(s)
    cuts=timeline(s)
    ref=evidence()
    ref['samples']=samples(s)
    if Path('reel.json').exists():
        ref['events']=[dict(frame=c['frame'],kind=c['name'],peak=c['frame']) for c in timeline(read('reel.json')['scenes'])[1:]]
    pics={};candidate=[];C=cv.VideoCapture(str(file));old=None
    need(C.isOpened() and abs(C.get(cv.CAP_PROP_FPS)-30)<.001,'Need a readable 30 fps movie')
    need((int(C.get(3)),int(C.get(4)))==(1080,1920),'Use a native 1080 × 1920 encode')
    strip=lambda f:[f+i for i in (-8,-4,-2,-1,0,1,3,8)]
    frames=set(ref['samples']).union(*[strip(e['frame']) for e in ref['events']])
    while True:
        ok,frame=C.read()
        if not ok:break
        i=len(candidate)
        w=cv.resize(frame,(270,480),interpolation=cv.INTER_AREA)
        if i in frames:pics[i]=Image.fromarray(cv.cvtColor(w,cv.COLOR_BGR2RGB))
        corners=np.stack([w[:8,:8],w[:8,-8:],w[-8:,:8],w[-8:,-8:]])
        paper=next(row['paper'] for row in reversed(s) if round(row['at']*30)<=i)
        switching=any(abs(i-c['frame'])<c['half'] and not c['index'] and s[c['scene']-1]['paper']!=s[c['scene']]['paper'] for c in cuts)
        error=0 if switching else np.max(np.abs(np.median(corners,axis=(1,2)) - ([255]*3 if paper else [61,15,8])))
        candidate.append([i,float(error),0. if old is None else float(cv.absdiff(w,old).mean())])
        old=w
    C.release();need(len(candidate)==total,f'Expected {total} decoded frames, got {len(candidate)}')
    pairs(pics,out,s)
    c=np.array(candidate);found=[];issues=[]
    for e in ref['events']:
        # The original changes the entire field. Measure foreground changes near the cut.
        t=e['frame']
        peak=int(t-4+np.argmax(c[t-4:t+5,2]))
        level=float(c[peak,2])
        passed=level>=.25
        found.append(dict(kind=e['kind'],contact=t,expected=e['peak'],observed=peak,delta=round(level,2),ok=passed))
        if not passed:issues.append(f"Check {e['kind']} F{t}. Peak F{peak} strength {level:.1f}")
        sheet([(k,pics[k]) for k in strip(t)],8,out/('move-%04d.jpg'%t),lambda k,j:f'F{k:04}',162)
    # Fixed close only. New photographs and text are expected to differ elsewhere.
    with Image.open(REF/'frames/1320.jpg') as end:
        anchor=np.asarray(end.convert('L').resize((270,480)),dtype=float)
    corr=float(np.corrcoef(np.asarray(pics[total-30].convert('L')).flatten(),anchor.flatten())[0,1])
    corr=corr*(-1 if s[-1]['paper'] else 1)
    if not corr>=.93:issues.append('Logo composition differs from master in the final second')
    if c[:,1].max()>24:issues.append('Check scene background near frame %d'%c[:,1].argmax())
    report=dict(frames=len(c),events=found,matched=sum(e['ok'] for e in found),logo_correlation=round(corr,5) if np.isfinite(corr) else None,max_corner_error=round(float(c[:,1].max()),5),issues=issues)
    write(out/'report.json',report)
    print(f"Decoded {total} frames, {report['matched']}/{len(found)} event windows, logo correlation {corr:.4f}. Inspect {out}.")
    need(not issues,'\n'.join(issues))
    return report
if __name__=='__main__':compare(sys.argv[1],sys.argv[2] if len(sys.argv)>2 else 'out/qa/encoded')
