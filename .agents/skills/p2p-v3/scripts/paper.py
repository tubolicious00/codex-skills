from pathlib import Path
import hashlib
import numpy as np,cv2
def make(seed):
    Path('img').mkdir(exist_ok=True)
    y,x=np.mgrid[0:1920,0:1080]; a=x/1080;b=y/1920
    rng=np.random.default_rng(int(hashlib.sha256(seed.encode()).hexdigest()[:12],16))
    d=((a-.48)**2*.95+(b-.47)**2*2.2)**.78
    z=rng.normal(0,1,x.shape)
    for name,h in [('night',[[17,26,82],[3,7,32]]),('light',[[255,255,255],[187,194,208]])]:
        p=(d**1.11)[...,None]
        c=np.clip(np.array(h[0])*(1-p)+np.array(h[1])*p+z[...,None]*4,0,255).astype('uint8')
        cv2.imwrite('img/'+name+'.jpg',c[:,:,::-1],[1,95])
    x=x+rng.uniform(-600,600);y=y+rng.uniform(-600,600)
    field=np.sin(x/238+y/354)+np.cos(y/115-x/230)+np.sin(np.cos(x/211)*3+y/309)+.2*np.cos(x/60+y/120)
    v=np.zeros((1920,1080,4),np.uint8)
    for m,q in enumerate(np.arange(-3,3.3,.125)):
        cs,_=cv2.findContours((field>q).astype('uint8'),cv2.RETR_LIST,cv2.CHAIN_APPROX_SIMPLE)
        for line in cs:
            if len(line)>60:cv2.polylines(v,[cv2.approxPolyDP(line,.95,1)],True,(232,186,141,195 if m%5==0 else 110),2 if m%5==0 else 1,cv2.LINE_AA)
    cv2.imwrite('img/topo.png',v)
