"""Derive a single-track real-sound arrangement from this project's edit."""
from fresh import ROOT,read,write
from clockwork import length,music_stop,frames,HALF,CLOSE
from validate_motion import need
from pathlib import Path
from layers import number
import numpy as np
LEVELS=dict(hook=0,stakes=1,tension=1,warning=-2,reveal=-4,proof=-2,explain=-2,clarity=-1,solution=1,relief=0)
def config():
    return dict(choice='',bpm=None,sourceStart=0,gainDb=-17,fadeSeconds=1.1,sceneDb={})

def arrangement(s,plan):
    need(isinstance(plan,dict) and set(plan)==set(config()),'Check audio/music.json plan keys')
    at=plan['sourceStart']
    fade=plan['fadeSeconds']
    bpm=plan['bpm']
    need(number(at,0,36000) and number(fade,.25,4) and number(plan['gainDb'],-45,6),'Check source start, gain or fade')
    need(bpm is None or number(bpm,20,360),'Use measured tempo or null for free time')
    override=plan['sceneDb']
    need(isinstance(override,dict) and all(k in {str(i) for i in range(1,len(s))} and number(v,-36,6) for k,v in override.items()),'Check sceneDb numbers and gains')
    stop=music_stop(s)
    points=[]
    prev=None
    for i,row in enumerate(s[:-1],1):
        key=row.get('mood','')
        val=override.get(str(i),LEVELS.get(key,-3 if row['shots'][0]['kind']=='type' else -1))
        t=row['at']
        if prev is None:points.append([0,val])
        elif val!=prev:
            points.extend([[round(t-.22,5),prev],[round(t+.14,5),val]])
        prev=val
    points.extend([[stop,prev],[stop+2/30,-1000]])
    # No fade handle beyond the segment. Leave 100 ms for filter decay before the first transition frame.
    seg=dict(src_from=at,src_to=at+stop,at=0,fade_in=.02,fade_out=0,tail_fade=fade)
    mu=read(ROOT/'assets/sounddesign.json')['music']
    mu.update(gain_db=plan['gainDb'],segments=[seg])
    if bpm is not None:mu.update(src_bpm=bpm,target_bpm=bpm)
    return dict(duration=length(s),music=mu,buses=dict(music=dict(auto=points)))

def roles(s):
    from motion_plan import sound
    if s and 'say' in s[0]:
        return sorted({event['kind'] for event in sound(s)['events']})
    return ['click','whoosh','hit','bell']

def configure_effects(s,design):
    defaults=read(ROOT/'assets/sounddesign.json')
    samples={'voice':defaults['samples']['voice']}
    rules=[]
    pools={'voice':['voice']}
    for role in roles(s):
        original=defaults['samples'].get(role)
        if not original:
            original=dict(file=f'audio/assets/{role}.wav',norm_peak_db=-25 if role in ('field','concrete') else -21,
                          fade_in=.012,fade_out=.09,pitch=0)
        samples[role]=design['samples'].get(role,original)
        rule=next((r for r in defaults['rules'] if r['name']==role),None)
        if not rule:
            rule=dict(name=role,match=dict(kind=role),pool=role,pitch=[0,0],
                      align='start' if role in ('field','concrete','rustle') else 'attack')
        rules.append(rule)
        pools[role]=[role]
    design.update(samples=samples,rules=rules,pools=pools)

def compile_music(s):
    path=Path('audio/music.json')
    if not path.exists():write(path,config())
    design=read('audio/sounddesign.json')
    configure_effects(s,design)
    plan=read(path)
    design.update(arrangement(s,plan))
    write('audio/sounddesign.json',design)
    print(f"Score compiled. Music fade ends by {music_stop(s):.3f}s.")
    if not str(plan['choice']).strip():
        print("Set the track and levels in audio/music.json, then run score.")

def verify_design(d,s):
    import soundfile as sf
    plan=read('audio/music.json')
    need(isinstance(plan['choice'],str) and len(plan['choice'].strip())>10,'Explain the track choice and scene arc in audio/music.json')
    expected=arrangement(s,plan)
    need(all(d[k]==v for k,v in expected.items()),'Run score for this edit and music plan')
    need(not any(d.get(k) for k in ('include','ambience','slices')),'Keep music on one dedicated bus')
    need(set(d['samples'])==set(roles(s))|{'voice'},'Use only the approved sources')
    info=sf.info(d['music']['file'])
    need(info.duration+1/info.samplerate>=d['music']['segments'][0]['src_to'],'Choose a longer section or arrange the same track first')

def verify_tail(s,path='out/audio/stems/music.wav'):
    import soundfile as sf
    x,sr=sf.read(path,always_2d=True)
    first=frames(s)-CLOSE-HALF['PullBack']
    boundary=round(first*sr/30)
    need(len(x)==round(length(s)*sr) and np.isfinite(x).all(),'Incomplete music stem')
    peak=float(np.max(np.abs(x[boundary:])))
    body=float(np.max(np.abs(x[:boundary])))
    report=dict(first_transition_frame=first,first_sample=boundary,music_stop=music_stop(s),logo_peak=peak,body_peak=body)
    write('out/qa/logo-silence.json',report)
    need(body>.001 and peak==0,'Music must be audible in the story and silent from the first logo transition sample')
    return report
