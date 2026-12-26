"""Match authored emphasis to the fixed stage and print an editor's cue sheet."""
from pathlib import Path
import re
from validate_motion import need

LAYERS = ('main', 'partner', 'focus', 'trace', 'label')


def tokens(value):
    return re.findall(r'[^\W_]+', value.casefold())


def caption_parts(scene):
    for beat in scene['beats']:
        for index, delay in [(1, 0), (2, beat[3]), (7, beat[8] if len(beat) > 8 else 0)]:
            if index < len(beat) and beat[index]:
                yield round(beat[0] + delay, 3), beat[index]


def window(scene, index, end):
    starts = [0]
    if scene['swipe']:
        starts.append(scene['swipe'])
    if scene['at'] == 0:
        starts.append(2.8)
    starts.append(round(end - scene['at'], 3))
    return starts[index], starts[index + 1]


def cues(scene, index, end, where):
    shot = scene['shots'][index]
    start, stop = window(scene, index, end)
    expected = [key for key in (*LAYERS,'field','ghost') if key=='main' or key in shot]
    for group,stem in [('links','link'),('rulers','row')]:
        expected.extend(stem+str(i+1) for i in range(len(shot.get(group,[]))))
    if shot['kind']=='gap':expected.extend(['reading','limit'])
    motion = shot.get('motion')
    need(isinstance(motion, dict) and set(motion) == set(expected),
         f'{where} motion needs exactly {expected}. Give each a highlight and phrase.')
    parts = [(at, text) for at, text in caption_parts(scene) if start <= at < stop]
    for key in expected:
        cue = motion[key]
        prefix = f'{where} motion.{key}'
        need(isinstance(cue, dict) and {'highlight','phrase'}<=set(cue)<={'highlight','phrase','delay','sfx'},
             f'{prefix} needs highlight and phrase')
        highlight, phrase = cue['highlight'], cue['phrase']
        need(isinstance(highlight, str) and len(tokens(highlight)) >= 2,
             f'{prefix} describe the physical detail')
        need(isinstance(phrase, str) and tokens(phrase), f'{prefix} supply a spoken phrase')
        matches = [at for at, text in parts if tokens(text) == tokens(phrase)]
        need(len(matches) == 1, f'{prefix} copy one unambiguous caption part from {parts}')
        delay=cue.get('delay',0)
        need(type(delay) in (int,float) and 0<=delay and matches[0]+delay<stop-.06,prefix+' delay beyond shot')
        need(cue.get('sfx','none') in ('none','click','hit','whoosh'),prefix+' bad sfx')
        yield key,round(matches[0]+delay,4),highlight,phrase


def verify_script(scenes, narration):
    remaining = tokens(narration)
    for scene in scenes[:-1]:
        for _, text in caption_parts(scene):
            phrase = tokens(text)
            pos = next((i for i in range(len(remaining)) if remaining[i:i+len(phrase)] == phrase), None)
            need(pos is not None, f'Restore spoken cue in script order or edit the storyboard and rerun apply and text: {text}')
            remaining = remaining[pos+len(phrase):]


def timeline(scenes):
    result=[]
    for i,s in enumerate(scenes):
        for j,a in enumerate(s['shots'] if i<16 else [dict(mix='CircleOpen')]):
            offset=window(s,j,scenes[i+1]['at'])[0] if i<16 else 0
            t=round(s['at']+offset,4)
            name=a['mix']
            half={'cut':0,'CircleOpen':5,'CrossZoom':5,'Directional':5,'DirectionalWipe':5,'Fade':4}[name]
            result.append(dict(scene=i,index=j,time=t,frame=round(t*30),name=name,half=half))
    return result

def sound(scenes):
    items={}
    def add(f,k,key):
        if k=='none':return
        items[f]=dict(id=f'{key}-{f}',kind=k,f=f)
    for c in timeline(scenes):
        i,j=c['scene'],c['index']
        if i==16:
            add(1276,'bell','brand')
            continue
        s=scenes[i]
        a=s['shots'][j]
        if 'sfx' not in a['motion']['main']:
            if a['kind']=='type' and i==2:
                add(c['frame']+2,'hit','answer')
            elif c['name'] in ('Directional','CrossZoom','DirectionalWipe'):
                add(c['frame'],'whoosh',c['name'])
        for key,at,_,_ in cues(s,j,scenes[i+1]['at'],str(i+1)):
            fx=a['motion'][key].get('sfx')
            if fx:
                frame=round((s['at']+at)*30)
                if fx=='none':items.pop(frame,None)
                else:add(frame,fx,f's{i+1}-{key}')
    return dict(fps=30,bpm=105,total=1350,events=[items[k] for k in sorted(items)])

def score_files(scenes):
    from fresh import write
    score=sound(scenes)
    write('out/cues.json',score)
    write('out/real-sfx.json',[dict(type='chime' if e['kind']=='bell' else e['kind'],t=round(e['f']/30,6)) for e in score['events']])
    write('out/qa/transitions.json',timeline(scenes)[1:])

def sheet(scenes):
    cuts=timeline(scenes)
    lines=['# Motion and speech targets','','Contact times are planned. Check against the recorded take.',
           'The compass, chapter and progress marks follow each chapter. The paper color stays fixed.']
    for c,nxt in zip(cuts,cuts[1:]):
        i,j=c['scene'],c['index']
        s=scenes[i]
        a=s['shots'][j]
        out=f"{nxt['name']} at {nxt['time']:.2f}s"
        lines.extend(['',f"## {i+1}.{j+1} · {s['section']} · {c['name']} at {c['time']:.2f}s",'',
            '| Time | Layer | Highlight | Entrance | Exit | Spoken cue |','|---|---|---|---|---|---|'])
        def add(t,k,h,e,x,p):
            lines.append('| '+' | '.join(str(v).replace('|',' / ').replace('\n',' ') for v in [f'{t:.2f}',k,h,e,x,p])+' |')
        side='right' if a.get('enter',1)>0 else 'left'
        entry=dict(photo='slide from '+side,type='expand '+a['style']+' and lift type',map='trace the parcel',
                   diagram='reveal the diagram grid',gap='expand calibrated face',rulers='register baseline')
        moves=dict(main=entry[a['kind']],partner='slide from opposite side',field='fade behind the subject and drift'+(' inside mask' if a.get('mask') else ''),
                   ghost='drift behind subject',label='fade in',trace='draw between pins',focus='tighten reticle',limit='sweep allowance and hatch excess',reading='plot second point')
        for key,at,why,phrase in cues(s,j,scenes[i+1]['at'],str(i+1)):
            move=moves.get(key,'extend ruler')
            if key.startswith('link'):move='draw '+a['links'][int(key[4:])-1].get('mode','beam')+' between anchors'
            add(s['at']+at,key,why,move,out,phrase)
            if a.get('warning') and key==('focus' if 'focus' in a else 'trace'):add(s['at']+at,'warning',why,'bracket conflict',out,phrase)
        for k,b in enumerate(s['beats']):
            stop=s['at']+s['beats'][k+1][0] if k+1<len(s['beats']) else scenes[i+1]['at']
            for at,phrase in caption_parts({'beats':[b]}):
                when=round(s['at']+at,4)
                if c['time']<=when<nxt['time']:
                    add(when,'Type',phrase,'rise',out if stop>=nxt['time'] else f'replace at {stop:.2f}s',phrase)
    lines.extend(['','## Close · 41.50–45.00','CircleOpen reveals the rotating compass on “Point to Point”. Lift the wordmark on “Surveying Services”. Hold to the end.'])
    Path('motion.md').write_text('\n'.join(lines)+'\n',encoding='utf8')

