"""Compile topic-specific visuals onto the fixed P2P performance timeline."""
import os
import re
import tempfile
import unicodedata
from pathlib import Path
from fresh import ROOT, HISTORY, read, write, locked
from validate_motion import need, camera

SCORE = ROOT / 'assets/structure.json'
STYLES = ('dial','window','sweep','arch','split','lens','contour')
# Common reskins of the reference. Human storyboard review covers other languages and synonyms.
REFERENCE = re.compile(
    r'\b(?:tape measure|measuring tape|survey tape|tape reel|tripod|theodolite|total station|'
    r'eye|eyeball|iris|survey prism|prism pole|bubble level|spirit level|survey monument|'
    r'concrete (?:survey )?mark(?:er)?|control monument|aerial lot|house cutaway|cutaway house|'
    r'surveyor profile|surveyor portrait)\b|\b(?:hand|pen|pencil)\b.*\b(?:plan|map|blueprint)s?\b|'
    r'\b(?:plan|map|blueprint)s?\b.*\b(?:hand|pen|pencil)\b|(?:surveyor|engineer).*(?:hard hat|profile|tablet)')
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
    deck=[]
    for i,row in enumerate(read(SCORE)[:-1],1):
        count=3 if i==1 else 2 if row['swipe'] else 1
        deck.append(dict(scene=i,section='',lines=[['']*(3 if len(b)>7 else 2) for b in row['beats']],
                         shots=[dict(subject='',action='',view='',style='',motion={'main':{'highlight':'','phrase':''}}) for _ in range(count)]))
    return deck

def roles(shots):
    art={}
    for i,shot in enumerate(shots,1):
        art[f'photo{i}']={}
        if shot.get('partner'):
            art[f'pair{i}']={}
    return art

def check_shots(scenes):
    seen=set()
    patterns=[]
    for i,row in enumerate(scenes[:-1],1):
        shots=row['shots']
        count=3 if i==1 else 2 if row['swipe'] else 1
        need(len(shots)==count,f'Scene {i} needs {count} different pictures')
        need(roles(shots)==row['art'],f'Scene {i} artwork changed. Edit story.json and apply.')
        for j,shot in enumerate(shots,1):
            where=f'Scene {i}.{j}'
            known={'subject','action','view','style','motion','partner','focus','trace','label','scale','dx','dy','enter','warning'}
            need(not set(shot)-known,f'{where} unsupported fields {set(shot)-known}')
            for field in ('subject','action','view','style'):
                need(isinstance(shot.get(field),str) and shot[field].strip(),f'{where} write {field}')
            need(shot['style'] in STYLES,f'{where} select one of {STYLES}')
            from motion_plan import cues
            list(cues(row, j-1, scenes[i]['at'], where))
            patterns.append(shot['style'])
            for k in ('partner','label'):
                if k in shot:need(isinstance(shot[k],str) and shot[k].strip(),f'{where} write text for {k} or omit it')
            need(isinstance(shot.get('warning',False),bool),f'{where} use true or false for warning')
            names=[shot[k] for k in ('subject','partner') if shot.get(k)]
            for name in names:
                need(isinstance(name,str) and key(name),f'{where} describe a concrete subject')
                need(not REFERENCE.search(' '.join(words(name))),f'{where} echoes the master. Change the subject: {name}')
                need(key(name) not in seen,f'{where} repeated subject {name}. Show different evidence.')
                seen.add(key(name))
            for k in ('dx','dy','scale','enter'):
                if k in shot:need(type(shot[k]) in (int,float),f'{where} use a number for {k}')
            need(.5<=shot.get('scale',1)<=1.6 and shot.get('enter',1) in (-1,1),f'{where} check scale or entrance')
            need(abs(shot.get('dx',0))<=320 and abs(shot.get('dy',0))<=320,f'{where} keep subject on stage')
            points=shot.get('trace',[])
            need(isinstance(points,list) and ('trace' not in shot or len(points)>=2),f'{where} trace needs two or more points')
            if 'focus' in shot:points=points+[shot['focus']]
            for pt in points:
                need(isinstance(pt,list) and len(pt)==2 and all(type(x) in (int,float) and 0<=x<=1 for x in pt),f'{where} use normalized [x,y] from 0 to 1')
            need(len(shot.get('label',''))<=24,f'{where} shorten technical label')
            need(not shot.get('warning') or points,f'{where} mark a visible error')
    need(len(set(patterns))>=4,'Mix at least four compositions to retain the reference variety')
    need(all(len(set(patterns[i:i+3]))>1 for i in range(len(patterns)-2)),'Change composition after two uses')

def compose(deck):
    need(isinstance(deck,list) and len(deck)==16,'Use the 16 story rows from init')
    scenes=read(SCORE)
    for i,(item,scene) in enumerate(zip(deck,scenes),1):
        need(item.get('scene')==i and set(item)=={'scene','section','lines','shots'},f'Check story row {i}')
        scene['section']=item['section']
        scene['shots']=item['shots']
        scene['art']=roles(item['shots'])
        need(len(item['lines'])==len(scene['beats']),f'Keep the number of lines in scene {i}')
        for line,beat in zip(item['lines'],scene['beats']):
            need(isinstance(line,list) and len(line)==(3 if len(beat)>7 else 2) and all(isinstance(x,str) for x in line),f'Check phrase format at {i}')
            if len(beat)>6 and beat[6] in ('hook','answer','band'):
                need(not line[0],f'Scene {i} keep first field empty on a punch word')
            beat[1:3]=line[:2]
            if len(line)==3:
                need(line[2].strip(),f'Scene {i} fill the third line')
                beat[7]=line[2]
    camera(scenes)
    return scenes

def archive_path():
    return Path(os.environ.get('P2P_VISUAL_HISTORY',HISTORY.with_name('visuals-v4.json'))).expanduser().resolve()

def concepts(job):
    return [s[k] for scene in job['scenes'][:-1] for s in scene['shots']
            for k in ('subject','partner') if s.get(k)]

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

def guide(job,rows):
    from motion_plan import sheet
    sheet(job['scenes'])
    text=['# '+job['topic'],'','Fresh photographic sources. Follow each brief and inspect the cutout against white and navy.']
    for i,scene in enumerate(job['scenes'][:-1],1):
        text.extend(['',f"## {i:02} · {scene['at']}s · {scene['section']}"])
        for j,s in enumerate(scene['shots'],1):
            for kind,role in [('subject','photo'),('partner','pair')]:
                if not s.get(kind):continue
                dest=rows[f's{i:02}-{role}{j}']['file']
                look='Single isolated cutout. Transparent surroundings, complete silhouette, no floor shadow.'
                text.extend(['',f"**{dest}** · {s['style']}",
                  f"{s[kind]}. {s['view']}. Scene action: {s['action']}. {look} Natural-color editorial photograph. Keep authentic material colors and fine textures. No lettering, logo, annotations or watermark."])
    Path('shots.md').write_text('\n'.join(text)+'\n',encoding='utf8')
