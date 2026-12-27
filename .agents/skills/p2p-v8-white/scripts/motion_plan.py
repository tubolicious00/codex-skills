"""Match authored emphasis to the stage and print an editor's cue sheet."""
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
    starts = scene['starts']+[round(end-scene['at'],6)]
    return starts[index], starts[index + 1]


def cues(scene, index, end, where):
    shot = scene['shots'][index]
    start, stop = window(scene, index, end)
    if 'say' in scene:
        for key,spec in shot['motion'].items():
            yield key,spec['at'],spec.get('detail',key),spec['phrase']
        return
    expected = [key for key in (*LAYERS,'field','ghost') if key=='main' or key in shot]
    for group,stem in [('links','link'),('rulers','row')]:
        expected.extend(stem+str(i+1) for i in range(len(shot.get(group,[]))))
    if shot['kind']=='gap':expected.extend(['reading','limit'])
    motion = shot.get('motion')
    need(isinstance(motion, dict) and set(motion) == set(expected),
         f'{where} motion needs exactly {expected}. Give each a highlight and phrase.')
    parts = [(at, text) for at, text in caption_parts(scene) if round(start,3) <= at < round(stop,3)]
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
    from clockwork import HALF
    for i,s in enumerate(scenes):
        closing=i==len(scenes)-1
        for j,a in enumerate([dict(mix='PullBack')] if closing else s['shots']):
            offset=0 if closing else s['starts'][j]
            t=round(s['at']+offset,7)
            name=a['mix']
            result.append(dict(scene=i,index=j,time=t,frame=round(t*30),name=name,half=HALF[name]))
    return result

def action_sound(scenes):
    from clockwork import frames, music_stop
    events=[]
    for i,s in enumerate(scenes[:-1],1):
        for name,mark in s['shots'][0]['motion'].items():
            kind=mark.get('sfx','none')
            if kind=='none':continue
            frame=round((s['at']+mark['at'])*30)
            need(frame<round(music_stop(scenes)*30),'Move last action effect before the logo')
            events.append(dict(id=f'{i}-{name}-{frame}',kind=kind,f=frame))
    events.append(dict(id='brand',kind='bell',f=round(scenes[-1]['at']*30)+31))
    return dict(fps=30,total=frames(scenes),events=sorted(events,key=lambda e:e['f']))

def sound(scenes):
    if 'say' in scenes[0]:
        return action_sound(scenes)
    items={}
    def add(f,k,key):
        if k=='none':return
        items[f]=dict(id=f'{key}-{f}',kind=k,f=f)
    for c in timeline(scenes):
        i,j=c['scene'],c['index']
        if i==len(scenes)-1:
            add(c['frame']+31,'bell','brand')
            continue
        s=scenes[i]
        a=s['shots'][j]
        if 'sfx' not in a['motion']['main']:
            if a['kind']=='type' and any(len(b)>6 and b[6]=='answer' for b in s['beats']):
                add(c['frame']+2,'hit','answer')
            elif c['name'] in ('WallZoom','PullBack','Glide','Directional','CrossZoom','DirectionalWipe'):
                add(c['frame'],'whoosh',c['name'])
        for key,at,_,_ in cues(s,j,scenes[i+1]['at'],str(i+1)):
            fx=a['motion'][key].get('sfx')
            if fx:
                frame=round((s['at']+at)*30)
                if fx=='none':items.pop(frame,None)
                else:add(frame,fx,f's{i+1}-{key}')
    from clockwork import frames
    return dict(fps=30,total=frames(scenes),events=[items[k] for k in sorted(items)])

def score_files(scenes):
    from fresh import write
    score=sound(scenes)
    write('out/cues.json',score)
    aliases=dict(bell='chime',latch='click',trace='data',stake='thump',fence='hit',concrete='ambience',
                 debris='shatter',confirm='success',field='ambience',rustle='paper',rise='riser')
    write('out/real-sfx.json',[dict(type=aliases.get(e['kind'],e['kind']),role=e['kind'],t=round(e['f']/30,6)) for e in score['events']])
    write('out/qa/transitions.json',timeline(scenes)[1:])

def sheet(scenes):
    cuts=timeline(scenes)
    if 'say' in scenes[0]:
        return direct_sheet(scenes,cuts)
    lines=['# Motion and speech targets','','Contact times are planned. Check against the recorded take.',
           'The compass, chapter and progress marks follow each chapter. The paper is specified for each shot.']
    for c,nxt in zip(cuts,cuts[1:]):
        i,j=c['scene'],c['index']
        s=scenes[i]
        a=s['shots'][j]
        out=f"{nxt['name']} at {nxt['time']:.2f}s"
        lines.extend(['',f"## {i+1}.{j+1} · {s['section']} · {c['name']} at {c['time']:.2f}s",'',
            '| Time | Layer | Highlight | Entrance | Exit | Spoken cue |','|---|---|---|---|---|---|'])
        def add(t,k,h,e,x,p):
            lines.append('| '+' | '.join(str(v).replace('|',' / ').replace('\n',' ') for v in [f'{t:.2f}',k,h,e,x,p])+' |')
        lines.insert(-2,('White' if s['paper'] else 'Blue')+' · '+s.get('mood','')+' · '+str(a.get('travel','continuous camera'))+' · partner '+str(a.get('partnerTravel','automatic' if 'partner' in a else 'absent')))
        side='right'  if a.get('enter',1)>0 else 'left'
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
    from clockwork import length,music_stop
    lines.extend(['',f"## Close · {scenes[-1]['at']:.3f}–{length(scenes):.3f}",f"Finish music by {music_stop(scenes):.3f} s. Pull back into the compass and lift the wordmark over the brand line. Only narration and isolated brand SFX may remain."])
    Path('motion.md').write_text('\n'.join(lines)+'\n',encoding='utf8')


def direct_sheet(scenes,cuts):
    from clockwork import music_stop
    lines=['# Picture and narration','','Listen for the words at each cue.']
    for i,row in enumerate(scenes[:-1]):
        a=row['shots'][0]
        lines.extend(['',f"## {i+1} · {row['section']} · {row['at']:.2f} s",
                      row['say'],f"{a['layout']} / {a['kind']} / {a['mix']} / {row['edit']}",
                      f"Camera {a['camera']} · {a.get('demo',a.get('draw',a.get('interaction','')))}"])
        for title in row['titles']:
            lines.append(f"- {row['at']+title['at']:.2f} s · Type · {title['phrase']}")
        for k,m in sorted(a['motion'].items(),key=lambda pair:pair[1]['at']):
            lines.append(f"- {row['at']+m['at']:.2f} s · {k} · {m.get('detail','')} · {m['phrase']} · {m.get('sfx','none')}")
    lines.append(f"Music ends by {music_stop(scenes):.3f} s. Compass at {scenes[-1]['at']:.3f} s.")
    Path('motion.md').write_text(chr(10).join(lines)+chr(10),encoding='utf8')
