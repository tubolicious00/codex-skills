"""Local freshness audit. Source/rights/watermark attestations require actual inspection."""
from pathlib import Path
import hashlib,os,json,subprocess,tempfile
from contextlib import contextmanager
@contextmanager
def locked(p):
    with open(p,'a+b') as f:
        if os.name=='nt':
            import msvcrt
            if f.tell()==0:f.write(b'0');f.flush()
            f.seek(0);msvcrt.locking(f.fileno(),msvcrt.LK_LOCK,1)
        else:
            import fcntl
            fcntl.flock(f,fcntl.LOCK_EX)
        try:yield
        finally:
            if os.name=='nt':
                f.seek(0);msvcrt.locking(f.fileno(),msvcrt.LK_UNLCK,1)
            else:fcntl.flock(f,fcntl.LOCK_UN)

import numpy as np,cv2
ROOT=Path(__file__).resolve().parents[1]
HISTORY=Path(os.environ.get('P2P_HISTORY',str(Path.home()/'.local/share/p2p-v2/history.json'))).expanduser().resolve()
def sha(p):return hashlib.sha256(Path(p).read_bytes()).hexdigest()
def read(p):return json.loads(Path(p).read_text(encoding='utf-8-sig'))
def write(p,obj):Path(p).write_text(json.dumps(obj,indent=2,ensure_ascii=False)+'\n',encoding='utf8')
def image_hash(p):
    im=cv2.imdecode(np.fromfile(p,dtype=np.uint8),cv2.IMREAD_UNCHANGED)
    if im is None or im.ndim!=3 or im.shape[-1] not in (3,4) or im.dtype!=np.uint8:
        raise ValueError('Use 8-bit RGB/RGBA PNG: '+str(p))
    gray=cv2.cvtColor(im[:,:,:3],cv2.COLOR_BGR2GRAY).astype(np.float32)
    if im.shape[2]==4:
        a=im[:,:,3].astype(np.float32)/255
        gray=gray*a+128*(1-a)
        x,y,w,h=cv2.boundingRect((a>.25).astype('uint8'))
        if not w*h:raise ValueError('empty image '+str(p))
        gray=gray[y:y+h,x:x+w]
    if gray.std()<3:raise ValueError('blank image '+str(p))
    def digest(g):
        v=cv2.dct(cv2.resize(g,(32,32),interpolation=cv2.INTER_AREA))[:8,:8].flatten()
        return np.packbits(v>np.median(v[1:])).tobytes().hex()
    return [digest(gray),digest(gray[:,::-1])]
def fingerprint(p,source,kind):
    record=dict(source=source.strip().lower(),sha=sha(p))
    if kind=='image':
        record['ph']=image_hash(p)
    else:
        pcm=subprocess.check_output(['ffmpeg','-v','error','-nostdin','-i',str(p),'-vn','-ac','1','-ar','16000','-f','s16le','-'])
        if not pcm:raise ValueError('No audio '+str(p))
        record['pcm']=hashlib.sha256(pcm).hexdigest()
    return record
def clash(a,b):
    if a['sha']==b['sha'] or a['source']==b['source']:return True
    if 'pcm' in a and a['pcm']==b.get('pcm'):return True
    return any((int(x,16)^int(y,16)).bit_count()<=6 for x in a.get('ph',[]) for y in b.get('ph',[]))
def audit(job,files,commit=False):
    HISTORY.parent.mkdir(parents=True,exist_ok=True)
    with locked(str(HISTORY)+'.lock'):
        history=read(HISTORY) if HISTORY.exists() else {}
        old=read(ROOT/'assets/blocked.json')
        old.extend(read(ROOT/'assets/comparison-only.json'))
        for uid,entries in history.items():
            if uid!=job:old.extend(entries)
        errors=[];batch=[]
        for key,a in files.items():
            p=Path(a['file'])
            if not p.is_file():
                errors.append(key+' missing '+str(p));continue
            if a.get('retired_sha')==sha(p):errors.append(key+' still uses the previous brief image')
            src=a.get('source','').strip();lic=a.get('license','').strip()
            if a['kind']=='image' and a.get('watermark_free') is not True:
                errors.append(key+' watermark review absent or failed')
            if a.get('verified') is not True or not lic or not src:
                errors.append(key+' missing verified origin and usage rights')
            offline=src.startswith('local:') and lic=='Commercial permission' and bool(a.get('rights','').strip()) and len(src)>6
            music=src.startswith('sound:') and key=='music' and len(src)>6 and lic=='generated'
            if src.startswith('local:') and not offline:errors.append(key+' missing offline permission details')
            if music or offline:pass
            elif src.startswith('gen:'):
                if lic!='generated' or a['kind']!='image':errors.append(key+' invalid generation license')
            elif src.startswith('tts:'):
                if lic!='Gemini Fenrir' or key!='voice':errors.append(key+' invalid narration license')
            elif lic not in {'CC0','Public Domain','CC BY','Pexels','Unsplash','Pixabay','Mixkit','Commercial permission'}:
                errors.append(key+' disallowed or unknown license')
            if key=='voice' and not src.startswith('tts:'):errors.append('Use a fresh Fenrir take')
            if not (offline or music) and not src.startswith(('gen:','tts:')) and not all(str(a.get(k,'')).startswith('https://') for k in ('page','terms')):
                errors.append(key+' missing source page or license URL')
            row=fingerprint(p,src,a['kind'])
            if any(clash(row,b) for b in old+batch):
                errors.append(key+' reuse detected — obtain a different original')
            batch.append(row)
        if errors:raise ValueError('\n'.join(errors))
        if commit:
            data=history.setdefault(job,[])
            data.extend(a for a in batch if a not in data)
            with tempfile.NamedTemporaryFile(dir=HISTORY.parent,delete=False,mode='w') as f:
                json.dump(history,f,indent=1)
            os.replace(f.name,HISTORY)
    return {k:v['sha'] for k,v in zip(files,batch)}
