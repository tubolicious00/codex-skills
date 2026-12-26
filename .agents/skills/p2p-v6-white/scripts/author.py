"""Compile topic-specific visuals onto the fixed P2P performance timeline."""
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

def compose(deck):
    need(isinstance(deck,list) and len(deck)==16,'Use the 16 story rows from init')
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
    allocate(scenes)
    camera(scenes)
    return scenes

def archive_path():
    return Path(os.environ.get('P2P_VISUAL_HISTORY',HISTORY.with_name('visuals-v4.json'))).expanduser().resolve()

def concepts(job):
    return [s[k] for scene in job['scenes'][:-1] for s in scene['shots']
            for k in ('subject','partner','field') if s.get(k) and not s[k].startswith('@')]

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

