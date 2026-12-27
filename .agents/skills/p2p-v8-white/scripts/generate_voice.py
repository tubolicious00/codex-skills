"""Generate via the installed Gemini helper. Bind script, direction, raw take and fitted audio."""
from pathlib import Path
import os,sys,subprocess as sp,json,re,shutil,wave,math
import numpy as np
from fresh import ROOT,sha,read,write
from clockwork import current,budget
from validate_motion import need,clean,stamped
VOICE='gemini-flash-tts-voiceover'
SOUND='real-sound'
def tool(name):
    envname={SOUND:'REAL_SOUND',VOICE:'P2P_TTS','real-sfx':'REAL_SFX','sound-effects':'SOUND_EFFECTS'}[name]
    env=os.getenv(envname)
    paths=[Path(env).expanduser()] if env else [ROOT.parent/name,Path(os.getenv('CODEX_HOME',Path.home()/'.codex'))/'skills'/name,Path.home()/'.agents'/'skills'/name]
    for d in paths:
        if name=='sound-effects':
            if (d/'sfx/manifest.json').is_file():return d.resolve()
            continue
        if (d/'scripts'/{SOUND:'mix.py',VOICE:'synthesize.py','real-sfx':'from_cues.py'}[name]).is_file():return (d/'scripts').resolve()
    raise ValueError('Missing '+name+'. Install the sibling or set '+envname+' to its root folder.')
def speech_times(file):
    import soundfile as sf
    x,sr=sf.read(str(file),always_2d=True);x=x.mean(axis=1)
    n=sr//100
    blocks=x[:len(x)//n*n].reshape(-1,n)
    idx=np.where(np.sqrt((blocks**2).mean(axis=1))>10**(-39/20))[0]
    need(len(idx)>500 and np.max(abs(x))<.99999,'Voice is silent, too short or clipped. Listen and rerecord.')
    return round(idx[0]*n/sr,3),round((idx[-1]+1)*n/sr,3),len(x)/sr,sr
def voice_files(take):
    return stamped(['script.txt','style.txt',take,'vo.wav'])
def generate():
    duration=current()
    lo,hi=budget(read('reel.json')['scenes'])
    script=Path('script.txt').read_text('utf-8-sig').strip()
    style=Path('style.txt').read_text('utf-8-sig').strip()
    clean(script);need(lo<=len(script.split())<=hi and script.lower().rstrip('.!').endswith('point to point surveying services'),f'Fix word count ({lo}–{hi}) and spoken brand close before synthesis.')
    need(len(style)>80,'Write performance direction in style.txt')
    helper=tool(VOICE)/'synthesize.py'
    need(os.getenv('GEMINI_API_KEY') or os.getenv('GEMINI_API_KEYS'),'Set Gemini credentials in the environment. Do not substitute a voice.')
    needs=Path('out/takes');needs.mkdir(exist_ok=True)
    take=(needs/('fenrir-'+os.urandom(6).hex()+'.wav')).as_posix()
    sp.run([sys.executable,'-I',str(helper),'script.txt',take,'--voice','Fenrir','--style',style],check=True)
    raw=sha(take);start,end,_,_=speech_times(take)
    speed=(end-start)/(duration-1.56)
    need(.92<=speed<=1.08,f'Take would require {speed:.3f}x. Revise delivery or script, record another take. Raw file {take}')
    tmp=Path('out/fitted.wav')
    chain=f'atrim=start={max(0,start-.04)}:end={end+.12},asetpts=PTS-STARTPTS,atempo={speed:.7f},highpass=f=76,acompressor=threshold=0.14:ratio=2:attack=8:release=110,adelay=120:all=1,apad=whole_dur={duration}'
    sp.run(['ffmpeg','-nostdin','-v','error','-y','-i',take,'-af',chain,'-ar','48000','-t',str(duration),'-c:a','pcm_s16le',str(tmp)],check=True)
    lead,tail,dur,rate=speech_times(tmp)
    need(.04<=lead<=.42 and duration-1.95<=tail<=duration-.95 and abs(dur-duration)<.015,'Check voice boundaries. Never cut a syllable.')
    os.replace(tmp,'vo.wav')
    source='tts:fenrir:'+raw
    data=read('assets.json');data['voice'].update(source=source,license='Gemini Fenrir',verified=False)
    write('assets.json',data)
    write('out/voice.json',dict(voice='Fenrir',provider='Gemini',job=read('reel.json')['id'],source=source,helper=sha(helper),take=take,tempo=speed,files=voice_files(take),start=lead,end=tail))
    print(f'Fenrir {lead:.2f}–{tail:.2f}s, {speed:.3f}x. Listen through vo.wav. Check every word, pause and brand landing. Verify the manifest entry only after listening.')
def validate(source):
    receipt=Path('out/voice.json')
    need(receipt.is_file(),'No Fenrir receipt. Generate with the voice action.')
    r=read(receipt);take=r.get('take','')
    need(r.get('helper')==sha(tool(VOICE)/'synthesize.py'),'The local Gemini helper differs from the receipt. Verify provider and regenerate through the trusted installation.')
    need(re.fullmatch('out/takes/fenrir-[0-9a-f]{12}.wav',take) and Path(take).is_file(),'Missing original Fenrir take')
    need(r['provider']=='Gemini' and r['voice']=='Fenrir' and r['job']==read('reel.json')['id'] and r['source']==source=='tts:fenrir:'+sha(take),'Mismatched Fenrir provenance')
    need(r['files']==voice_files(take),'Script, style, take or processed recording changed. Resynthesize.')
    start,end,dur,sr=speech_times('vo.wav')
    duration=current()
    need(sr==48000 and abs(dur-duration)<.015 and .04<=start<=.42 and duration-1.95<=end<=duration-.95,'Invalid Fenrir timing')
def check_design(d,s):
    from score import verify_design
    verify_design(d,s)
    default=read(ROOT/'assets/sounddesign.json')
    from score import configure_effects
    configure_effects(s,default)
    need(d.get('place')==default['place'] and
         d.get('samples',{}).get('voice')==default['samples']['voice'],
         'Restore the single full-level Fenrir placement at zero on the amb bus.')
    need(d.get('rules')==default['rules'] and d.get('pools')==default['pools'],'Restore active cue rules and their sample pools.')

def check_stems():
    from score import verify_tail
    verify_tail(read('reel.json')['scenes'])
    import soundfile as sf
    rpt=read('out/qa/mix_report.json')
    takes=[p for p in rpt['placements'] if p.get('sample')=='voice']
    need(len(takes)==1 and takes[0]['t']==0 and not rpt['unsounded_events'],'Missing voice or effects in real-sound mix')
    x,hz=sf.read('vo.wav',always_2d=True);y,rate=sf.read('out/audio/stems/amb.wav',always_2d=True)
    x=x.mean(axis=1);y=y.mean(axis=1)
    need(hz==rate and len(y)==len(x) and np.max(abs(y))>.01 and np.corrcoef(x,y)[0,1]>.995,'Speech stem differs from approved vo.wav')
    for name in ('sfx','music'):
        track,_=sf.read('out/audio/stems/'+name+'.wav')
        need(np.max(abs(track))>.001,'Silent '+name+' stem')
def loudness(path):
    res=sp.run(['ffmpeg','-nostdin','-hide_banner','-nostats','-i',str(path),'-vn','-af','loudnorm=I=-14:TP=-1.5:LRA=7:print_format=json','-f','null','-'],capture_output=True,check=True)
    log=res.stderr.decode(errors='replace');a=json.loads(log[log.rfind('{'):log.rfind('}')+1])
    m={k:float(a[k]) for k in ['input_i','input_tp','input_lra']}
    need(abs(m['input_i']+14)<=.5 and m['input_tp']<=-1,'Adjust the master and remix. '+str(m))
    return m
