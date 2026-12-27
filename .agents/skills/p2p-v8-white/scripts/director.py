"""Compile an authored 2D story. Legacy array decks still use the earlier compiler."""
import copy
import re
from clockwork import paper_for, EDITION
from layers import allocate, number, point, text
from motion_plan import tokens
from validate_motion import camera, need
from score import LEVELS

LAYOUTS = ('wide', 'editorial', 'portrait', 'detail', 'compare', 'plan', 'impact',
           'quiet', 'beforeAfter', 'sequence', 'custom')
DEMOS = ('bedroom', 'frontage', 'corner', 'stake', 'deed')
SOUNDS = ('click', 'hit', 'whoosh', 'paper', 'latch', 'trace', 'stake', 'fence',
          'concrete', 'debris', 'confirm', 'field', 'rustle', 'rise')
BRAND = 'Point to Point Surveying Services.'
CAMERAS = {
    'push': [[0,10,1], [-8,-25,1.085]],
    'reveal': [[-38,12,1.16], [0,0,1]],
    'track': [[64,0,1.05], [-64,0,1.05]],
    'descend': [[0,-56,1.02], [0,16,1.14]],
    'settle': [[0,16,1.025], [0,-6,1]],
    'locked': [[0,0,1], [0,0,1]]
}

def modern(scenes):
    return bool(scenes and 'say' in scenes[0])

def script(scenes):
    return '\n'.join([s['say'] for s in scenes[:-1]]+[BRAND])+'\n'

def locate(words, phrase, where, start=0):
    key = tokens(phrase)
    hits = [i for i in range(start, len(words)) if words[i:i+len(key)] == key]
    need(key and len(hits)==1, f'{where} give a unique spoken phrase in order: {phrase!r}')
    return hits[0], len(key)

def check_shot(a, where):
    kind = a.get('kind','photo')
    default = {'photo':'portrait','proof':'plan','type':'impact','custom':'custom'}
    layout = a.setdefault('layout',default.get(kind,'plan'))
    need(layout in LAYOUTS,where+'unknown layout')
    if kind=='proof':
        need(a.get('demo') in DEMOS,where+'choose a demonstration')
    if kind=='custom':
        need(isinstance(a.get('params',{}),dict),where+'params must be an object')
        need(re.fullmatch(r'[A-Za-z][A-Za-z0-9_]{0,47}',a.get('draw','')) is not None,where+'name a draw routine in custom.js')
    if layout in ('compare','beforeAfter'):
        need(kind=='photo' and a.get('partner'),where+'supply two subjects')
    if layout=='wide':
        need(a.get('field'),where+'wide needs a location photo')
    if 'box' in a:
        box=a['box']
        need(isinstance(box,list) and len(box)==4 and all(number(x,-400,2400) for x in box)
             and min(box[2:])>0,where+'box is [cx,cy,width,height]')
    if 'depth' in a:
        depth=a['depth']
        need(isinstance(depth,dict) and set(depth)<=set('blur far mid topo shadow rack'.split()),where+'check depth keys')
        for key,value in depth.items():
            if key in ('rack','shadow'):
                need(isinstance(value,bool),where+key+' requires a boolean')
            else:
                need(number(value,0,12 if key=='blur' else 1),where+'invalid depth '+key)
    if 'interaction' in a:
        need(kind=='photo' and a['interaction'] in ('aim','place','lift','tilt','unfold','separate'),where+'unsupported interaction')
        if a['interaction'] in ('aim','separate'):
            need('partner' in a,where+'interaction needs a partner')
    if 'mid' in a:
        need(text(a['mid']),where+'name the middle layer')
    if 'pivot' in a:
        need(point(a['pivot']),where+'use normalized pivot')

def camera_path(a, previous, index):
    default = ('push','track','reveal','descend','settle')[index%5]
    path = a.get('camera',default)
    if isinstance(path,str):
        need(path in CAMERAS or path=='carry',f'Scene {index+1} unknown camera')
        if path=='carry':
            need(previous is not None,'Camera carry needs a preceding shot')
            path = [previous['camera'][-1], [0,0,1.02]]
        else:
            path = CAMERAS[path]
    need(isinstance(path,list) and 2<=len(path)<=8,'Use 2–8 camera keyframes')
    for pose in path:
        need(isinstance(pose,list) and len(pose)==3 and number(pose[0],-600,600)
             and number(pose[1],-900,900) and number(pose[2],.55,2.5),'Camera expects [x,y,scale]')
    a['camera']=copy.deepcopy(path)

def transition(previous,a,reason,recent):
    if previous is None:
        need('gl' not in a,'First scene opens directly')
        return 'cut'
    shared = a.get('subject','').startswith('@') and a['subject'][1:]==previous['sources'].get('subject')
    if 'gl' in a:
        result = a['gl']
    elif shared:
        result = 'Match'
    elif reason in ('same','impact'):
        result = 'cut'
    elif reason=='compare':
        result = 'Glide'
    elif reason=='relief':
        result = 'Fade'
    elif reason=='evidence':
        result = 'SurveyWipe'
    elif reason=='context':
        result = 'PullBack'
    elif reason=='reveal':
        result = 'Iris'
    elif a['kind']=='type':
        result = 'cut'
    else:
        result = 'WallZoom'
    if 'gl' not in a and result not in ('cut','Match') and recent[-2:]==[result,result]:
        result='cut'
    if result=='Match':
        need(shared and previous['kind']==a['kind']=='photo','Match needs the same primary cutout in both pictures. Use an @ reference.')
    return result

def build(deck, aligned=None):
    from alignment import split_words, timed_rows
    need(set(deck)=={'hooks','selected','scenes'},'Provide hooks, selected and scenes')
    hooks=deck['hooks']
    need(isinstance(hooks,list) and len(hooks)==3 and all(isinstance(h,dict)
         and all(text(h.get(k)) for k in ('line','visual','reason')) for h in hooks)
         and len({h['line'].casefold() for h in hooks})==3,'Draft three distinct hooks with line, visual and reason')
    selected=deck['selected']
    need(type(selected) is int and 1<=selected<=3,'Select hook 1, 2 or 3')
    rows=deck['scenes']
    need(isinstance(rows,list) and rows,'Write a scene list')
    need(all(isinstance(r,dict) and isinstance(r.get('shot'),dict) and
             text(r.get('say'),1000) and 'seconds' in r and isinstance(r.get('marks',{}),dict)
             for r in rows),'Each scene needs seconds, say and a shot object. Place events inside marks.')
    need(tokens(hooks[selected-1]['line'])==tokens(rows[0]['say']),'Start with the selected hook')
    need(any(r.get('mood')=='relief' for r in rows),'Show what improves for the owner in a relief scene')
    need(any(r['shot'].get('kind') in ('proof','custom','map','rulers','diagram','gap') or
             r['shot'].get('interaction') for r in rows),'Show the problem in motion')
    starts=[0]
    for r in rows:
        need(number(r['seconds'],.8,56.5),'Use at least 0.8 seconds per scene')
        starts.append(starts[-1]+round(r['seconds']*30))
    need(795<=starts[-1]<=1695,'Budget 26.5–56.5 seconds plus the 3.5 s close')
    timing=timed_rows(rows,starts,aligned)
    scenes=[]
    prev=None
    for i,(r,word_times) in enumerate(zip(rows,timing)):
        where=f'Scene {i+1} '
        need(set(r)<=set('seconds section say copy shot marks mood paper edit'.split()),where+'unknown property')
        need(text(r.get('say'),1000) and text(r.get('section'),30),where+'write say and section')
        need(r.get('mood','explain') in LEVELS,where+'choose a known mood')
        words=split_words(r['say'])
        start=starts[i]/30
        duration=(starts[i+1]-starts[i])/30
        need(duration>=.8,where+'too brief after alignment. Rebalance the take or group lines.')
        a=copy.deepcopy(r['shot'])
        check_shot(a,where)
        camera_path(a,prev,i)
        prev=a
        reason=r.get('edit','detail')
        need(reason in ('detail','same','impact','compare','relief','evidence','context','reveal'),where+'invalid edit')
        titles=[]
        pos=0
        copy_lines=r.get('copy',[])
        need(isinstance(copy_lines,list) and all(text(x,100) for x in copy_lines),where+'copy must contain spoken excerpts')
        for phrase in copy_lines:
            k,size=locate(words,phrase,where,pos)
            pos=k+size
            titles.append(dict(at=max(0,round(word_times[k]-start,4)),phrase=phrase,count=size))
        if i==0:
            need(titles and titles[0]['at']<=0.85,where+'open with words from the start of the hook')
        if i==0 and titles:
            titles[0]['at']=0
        if a.get('kind')=='type':
            need(titles,where+'type needs visible words')
        marks={}
        for key,spec in r.get('marks',{}).items():
            if isinstance(spec,str):spec=dict(phrase=spec)
            need(re.fullmatch('[a-zA-Z][a-zA-Z0-9_]*',key) and isinstance(spec,dict)
                 and set(spec)<=set('phrase offset sfx detail'.split()) and text(spec.get('phrase')),where+'check mark '+key)
            k,_=locate(words,spec['phrase'],where)
            offset=spec.get('offset',0)
            need(number(offset,-2,2) and spec.get('sfx','none') in (*SOUNDS,'none'),where+'invalid sound or offset')
            when=round(max(0,word_times[k]-start+offset),4)
            need(when<duration-.035,where+'mark beyond cut '+key)
            marks[key]=dict(spec,at=when)
        for key in ['main','partner','field','focus','trace','label','ghost','reading','limit',
                    *[f'link{k+1}' for k in range(len(a.get('links',[])))],
                    *[f'row{k+1}' for k in range(len(a.get('rulers',[])))]]:
            if key in a or key=='main' or key.startswith(('link','row')) or (a.get('kind')=='gap' and key in ('reading','limit')):
                marks.setdefault(key,dict(phrase=r['say'],at=0))
        a['motion']=marks
        a['directed']=True
        a.setdefault('style','plain')
        paper=paper_for(dict(r,shots=[a]),scenes[-1]['paper'] if i else False)
        # Keep one anchor for the legacy media and caption inspection tools.
        beats=[[0,'',r['say'],0,100,410]]
        scenes.append(dict(at=start,layout='visual',section=r['section'],transition='cut' if i==0 else 'zoom',
                           beats=beats,shots=[a],art={},paper=paper,mood=r.get('mood',''),starts=[0],
                           say=r['say'],titles=titles,edit=reason,words=word_times))
    scenes.append(dict(at=starts[-1]/30,layout='end',section='',beats=[],shots=[],art={},transition='zoom',paper=scenes[-1]['paper']))
    camera(scenes)
    allocate(scenes)
    recent=[]
    prev=None
    for s in scenes[:-1]:
        a=s['shots'][0]
        a['mix']=transition(prev,a,s['edit'],recent)
        recent.append(a['mix'])
        prev=a
    return scenes

def review(scenes):
    from alignment import split_words
    from motion_plan import timeline
    cuts=timeline(scenes)
    displayed=spoken=0
    issues=[]
    notes=[]
    summary=[]
    for i,s in enumerate(scenes[:-1]):
        a=s['shots'][0]
        stop=scenes[i+1]['at']-s['at']-cuts[i+1]['half']/30
        spoken+=len(split_words(s['say']))
        titles=s['titles']
        for j,title in enumerate(titles):
            displayed+=title['count']
            end=titles[j+1]['at'] if j+1<len(titles) else stop
            available=end-max(cuts[i]['half']/30,title['at'])-.12
            if available<max(.68,title['count']*.19):
                issues.append(f"S{i+1} allow more reading time for {title['phrase']} ({available:.2f}s)")
        if i>=2 and all(p['layout']==a['layout'] for p in summary[-2:]):
            notes.append(f'S{i+1} check three consecutive {a["layout"]} compositions')
        if i==0 and stop>3.2:
            notes.append('Inspect the opening at three seconds. Show the consequence before then.')
        summary.append(dict(scene=i+1,layout=a['layout'],edit=s['edit'],transition=a['mix'],
                            seconds=round(scenes[i+1]['at']-s['at'],3),camera=a['camera'],paper=s['paper']))
    coverage=displayed/spoken
    if EDITION=='mix' and len({s['paper'] for s in scenes[:-1]})<2:
        issues.append('Mix needs both papers. Choose a story turn to change paper.')
    if not any(mark.get('sfx','none')!='none' for row in scenes[:-1] for mark in row['shots'][0]['motion'].values()):
        notes.append('No action sounds before the logo. Check whether a visible contact deserves a recording.')
    if not .60<=coverage<=.75:
        issues.append(f'Show 60–75% of story words. Current {displayed}/{spoken} ({coverage:.1%})')
    report=dict(displayed=displayed,spoken=spoken,coverage=coverage,issues=issues,notes=notes,shots=summary)
    return report
