"""Compile topic-specific visuals onto the P2P story clock."""
import os
import re
import tempfile
import unicodedata
from pathlib import Path
from fresh import ROOT, HISTORY, read, write, locked
from validate_motion import need, camera

SCORE = ROOT / 'assets/structure.json'
from layers import allocate,guide,STYLES
def words(text):
    return re.findall(r'[^\W_]+', unicodedata.normalize('NFKC',text).casefold())

def key(text):
    ignored={'a','an','the','old','new','silver','black','white','blue','red','steel','metal',
             'small','large','close','macro','up','view','side','front','rear','angle','corrugated'}
    ignored.update({'overhead','3d','2d','oblique','detailed','isolated','cropped','wide','shot','photo','closeup'})
    normalized=' '.join(words(text))
    for pattern,common in [(r'\bdrain ?pipes?\b','drainpipe'),(r'\b(?:mapping |camera |survey |aerial )?(?:quadcopter|drone|uav)s?\b','drone'),
                           (r'\b(?:smart ?phone|mobile phone|cell ?phone)s?\b','phone'),(r'\b(?:gps|gnss) receiver\b','satellite receiver')]:
        normalized=re.sub(pattern,common,normalized)
    terms=[w.removesuffix('s') if len(w)>4 and w.endswith('s') and not w.endswith('ss') else w for w in normalized.split() if w not in ignored]
    return ' '.join(sorted(terms))

def blank():
    result=[]
    for i,row in enumerate(read(SCORE)[:-1],1):
        slots=[]
        count=3 if i==1 else 2 if row['swipe'] else 1
        for j in range(count):
            s=dict(kind='photo',subject='',action='',view='',style='dial',motion={'main':dict(highlight='',phrase='')})
            if i==3:s=dict(kind='type',style='dial',motion=s['motion'])
            if i==1 and j==0:
                s.update(field='',mask=True)
                s['motion']['field']=dict(highlight='',phrase='')
            if i==1 and j==2:
                s=dict(kind='photo',subject='@s01-photo1',field='@s01-field1',mask=True,style='dial',motion=dict(main=dict(highlight='',phrase=''),field=dict(highlight='',phrase='')))
            slots.append(s)
        result.append(dict(scene=i,section='',lines=[['']*(3 if len(b)>7 else 2) for b in row['beats']],shots=slots))
    return result

def classic(deck):
    need(isinstance(deck,list) and len(deck)==16,'Use the V8 hooks, selected and scenes object, or a valid legacy array')
    scenes=read(SCORE)
    for i,(item,scene) in enumerate(zip(deck,scenes),1):
        need(item.get('scene')==i and set(item)=={'scene','section','lines','shots'},f'Check story row {i}')
        scene['section']=item['section']
        import copy
        scene['shots']=copy.deepcopy(item['shots'])
        count=3 if i==1 else 2 if scene['swipe'] else 1
        need(len(scene['shots'])==count,f'Scene {i} requires {count} shots')
        need(len(item['lines'])==len(scene['beats']),f'Keep the number of lines in scene {i}')
        for line,beat in zip(item['lines'],scene['beats']):
            need(isinstance(line,list) and len(line)==(3 if len(beat)>7 else 2) and all(isinstance(x,str) for x in line),f'Check phrase format at {i}')
            if len(beat)>6 and beat[6] in ('hook','answer','band'):
                need(not line[0],f'Scene {i} keep first field empty on a punch word')
            beat[1:3]=line[:2]
            if len(line)==3:
                need(line[2].strip(),f'Scene {i} fill the third line')
                beat[7]=line[2]
    for row in scenes[:-1]:
        row['starts']=[0]+([row['swipe']] if row['swipe'] else [])+([2.8] if row['at']==0 else [])
    return scenes

def starter():
    # Short editable rows. No fixed number of shots, captions or chapters.
    result=[]
    for i,(mood,seconds) in enumerate([('hook',2.5),('stakes',3),('reveal',1.6),('explain',3),('proof',3.5),('proof',3),('clarity',3.4),('solution',3.5),('relief',3)]):
        a=dict(kind='photo',subject='',action='',view='',style='dial',motion=dict(main=dict(highlight='',phrase='')))
        if i==0:
            a.update(field='',mask=True)
            a['motion']['field']=dict(highlight='',phrase='')
        if i==2:a=dict(kind='type',style='dial',motion=a['motion'])
        result.append(dict(seconds=seconds,section='',mood=mood,paper='auto',lines=[['','']],shots=[a]))
    return result

def flexible(deck):
    import copy
    from layers import number
    scenes=[]
    frame=0
    for i,item in enumerate(deck,1):
        w=f'Scene {i} '
        need(isinstance(item,dict) and {'seconds','section','lines','shots'}<=set(item)<=set('seconds section lines shots mood paper starts timing'.split()),w+'check row keys')
        need(number(item['seconds'],.8,56.5),w+'give seconds, at least 0.8')
        count=round(item['seconds']*30)
        need(isinstance(item.get('mood',''),str),w+'mood is a short text label')
        shots=copy.deepcopy(item['shots'])
        need(isinstance(shots,list) and 1<=len(shots)<=9 and all(isinstance(x,dict) for x in shots),w+'use 1 to 9 shots in a chapter')
        starts=item.get('starts',[0])
        need(isinstance(starts,list) and len(starts)==len(shots) and starts[0]==0 and all(number(v,0,count/30) for v in starts),w+'starts must give each shot a local time from zero')
        sf=[round(v*30) for v in starts]+[count]
        need(all(b-a>=24 for a,b in zip(sf,sf[1:])),w+'each shot needs 24 frames')
        lines=item['lines']
        need(isinstance(lines,list) and lines,w+'supply captions')
        opts=item.get('timing',[{} for _ in lines])
        need(isinstance(opts,list) and len(opts)==len(lines),w+'supply one timing object per caption')
        beats=[]
        for j,(line,cfg) in enumerate(zip(lines,opts)):
            need(isinstance(line,list) and len(line) in (2,3) and all(isinstance(x,str) for x in line) and line[1].strip(),w+'use [lead, emphasis] with optional tail')
            need(isinstance(cfg,dict) and set(cfg)<=set('at delay size y mode after'.split()),w+'bad timing controls')
            at=cfg.get('at',starts[j] if len(lines)==len(shots) else j*count/(30*len(lines)))
            need(number(at,0,count/30),w+'bad caption start')
            at=round(at*30)/30
            mode=cfg.get('mode','third' if len(line)==3 else 'answer' if not line[0] and shots[0].get('kind')=='type' else '')
            need((len(line)==3)==(mode in ('third','tail')),w+'third line needs third or tail mode')
            special=mode in ('answer','band','hook')
            need(not special or not line[0],w+'leave lead empty for a punch')
            delay=cfg.get('delay',min(.45,count/30/len(lines)*.32) if line[0] else 0)
            size=cfg.get('size',165 if special else 114)
            y=cfg.get('y',990 if mode=='answer' else 834 if mode=='hook' else 532 if mode=='band' else 404)
            after=cfg.get('after',1.05)
            need(all(number(v,0,1100) for v in (delay,size,y,after)) and (not special or delay==0),w+'check timing and size')
            beats.append([at,*line[:2],delay,size,y,mode]+([line[2],after] if len(line)==3 else []))
        scenes.append(dict(at=frame/30,starts=[x/30 for x in sf[:-1]],layout='visual',transition='cut' if not frame else 'zoom',section=item['section'],beats=beats,shots=shots,art={}))
        frame+=count
    scenes.append(dict(at=frame/30,layout='end',section='',beats=[],shots=[],art={},transition='zoom'))
    return scenes

def compose(deck,aligned=None):
    if isinstance(deck,dict):
        from director import build
        return build(deck,aligned)
    from clockwork import paper_for
    need(isinstance(deck,list) and deck and isinstance(deck[0],dict),'Supply story rows')
    scenes=flexible(deck) if 'seconds' in deck[0] else classic(deck)
    previous=False
    for row,item in zip(scenes,deck):
        row['paper']=previous=paper_for(item,previous)
        row['mood']=item.get('mood','')
    scenes[-1]['paper']=previous
    camera(scenes)
    allocate(scenes)
    return scenes

def archive_path():
    return Path(os.environ.get('P2P_VISUAL_HISTORY',HISTORY.with_name('visuals-v4.json'))).expanduser().resolve()

def concepts(job):
    return [s[k] for scene in job['scenes'][:-1] for s in scene['shots']
            for k in ('subject','partner','field','mid') if s.get(k) and not s[k].startswith('@')]

def past():
    path=archive_path()
    return read(path) if path.exists() else {}

def check_history(job,records=None):
    records=past() if records is None else records
    current=concepts(job)
    prior={key(name) for uid,names in records.items() if uid!=job['id'] for name in names}
    conflicts=[name for name in current if key(name) in prior]
    need(not conflicts,'Change previously used subjects: '+', '.join(conflicts))

def remember(job):
    path=archive_path()
    path.parent.mkdir(parents=True,exist_ok=True)
    with locked(str(path)+'.lock'):
        records=past()
        check_history(job,records)
        records[job['id']]=sorted(set(records.get(job['id'],[])+concepts(job)))
        with tempfile.NamedTemporaryFile(dir=path.parent,delete=False) as fp:
            temp=Path(fp.name)
        write(temp,records)
        os.replace(temp,path)

