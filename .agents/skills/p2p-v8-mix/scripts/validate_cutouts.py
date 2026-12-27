"""Inspect alpha, attempt segmentation to a NEW file only on an explicit command."""
import sys,os
from pathlib import Path
import numpy as np
from PIL import Image
def inspect(p,key):
    role=key.split('-',1)[-1]
    with Image.open(p) as im:
        if im.format!='PNG' or im.mode not in ('RGB','RGBA'):raise ValueError(f'{key} use RGB/RGBA PNG')
        if min(im.size)<256:raise ValueError(f'{key} resolution too low')
        if role.startswith('field'):
            if im.mode=='RGBA' and im.getchannel('A').getextrema()[1]<80:raise ValueError(f'{key} field is transparent')
            return {'field':'context','size':im.size}
        if im.mode!='RGBA':raise ValueError(f'{key} has no alpha. Use isolate or request transparent regeneration.')
        a=np.array(im.getchannel('A'))
        clear=float((a<=8).mean());body=a>127
        if clear<.035 or body.mean()<.02 or (a>=242).mean()<.01:raise ValueError(f'{key} lacks a clear background or solid subject. Isolate or regenerate.')
        x=np.where(body.any(axis=0))[0];y=np.where(body.any(axis=1))[0]
        fill=float(body[y[0]:y[-1]+1,x[0]:x[-1]+1].mean())
        if fill>.974:raise ValueError(f'{key} opaque rectangle with padded border. Isolate again or replace.')
        if role=='ridge' and (a[:max(1,len(a)//6)]<9).mean()<.15:raise ValueError(f'{key} needs an open sky')
        if role!='ridge' and np.concatenate((a[0],a[-1],a[:,0],a[:,-1])).mean()>200:
            raise ValueError(f'{key} outer edges mostly opaque. Inspect source and isolate again.')
        return dict(clear=round(clear,4),fill=round(fill,4),size=im.size)
def isolate(source,target,key):
    dest=Path(target)
    if dest.exists():raise ValueError('Choose a new filename. Keep the source.')
    if '-field' in key:raise ValueError('Context backgrounds are full frames.')
    try:
        from rembg import remove,new_session
        session=new_session(os.getenv('P2P_MASK_MODEL','u2netp'),providers=['CPUExecutionProvider'])
        with Image.open(source) as im:
            result=remove(im.convert('RGB'),session=session).convert('RGBA')
        with dest.open('xb') as out:result.save(out,'PNG')
    except Exception as e:raise ValueError('Automatic isolation unavailable. Generate a new transparent original or use authorized background removal. '+str(e)[:180]) from None
    print(inspect(dest,key));print('Inspect edges on white and navy before acceptance.')
def scan(assets,folder=None):
    failures=[];stats={}
    for k,v in assets.items():
        if v['kind']!='image':continue
        try:
            stats[k]=inspect(v['file'],k)
            if folder and '-field' not in k:
                with Image.open(v['file']) as im:
                    im.thumbnail((380,460),Image.Resampling.LANCZOS)
                    pair=Image.new('RGB',(800,480),'#080F3D');pair.paste('#F7F8FA',(0,0,400,480))
                    for dx in (0,400):pair.paste(im,(dx+(400-im.width)//2,(480-im.height)//2),im)
                    pair.save(Path(folder)/(k+'.jpg'),quality=95)
        except (ValueError,OSError) as e:failures.append(f'{k} {e}')
    if failures:raise ValueError('\n'.join(failures))
    return stats
