"""Freeze word times against the current script and voice, then rebuild the edit."""
from difflib import SequenceMatcher
from pathlib import Path
import os
import subprocess
import sys
from fresh import read, write, sha
from motion_plan import tokens
from validate_motion import need

def split_words(value):
    words=tokens(value)
    need(words,'Empty narration')
    return words

def timed_rows(rows,starts,aligned):
    from director import BRAND
    if aligned is None:
        return [[round((starts[i]+(starts[i+1]-starts[i])*k/len(split_words(row['say'])))/30,4)
                 for k in range(len(split_words(row['say'])))] for i,row in enumerate(rows)]
    count=sum(len(split_words(r['say'])) for r in rows)
    need(len(aligned)==count+len(tokens(BRAND)),'Alignment word count changed')
    need(all(0<=t<starts[-1]/30+3.5 for t in aligned) and all(l<=r for l,r in zip(aligned,aligned[1:])),
         'Correct out-of-range or unsorted word marks')
    need(abs(aligned[count]-starts[-1]/30)<.85,'Brand misses the logo. Refit the delivery.')
    result=[]
    pos=0
    for i,r in enumerate(rows):
        if i:
            starts[i]=round(aligned[pos]*30)
        n=len(split_words(r['say']))
        result.append(aligned[pos:pos+n])
        pos+=n
    need(result[-1][-1] < starts[-1]/30,'Spoken story extends into the logo')
    return result

def map_words(script,records):
    target=split_words(script)
    heard=[]
    times=[]
    for word in records:
        a,b=float(word['start']),float(word['end'])
        need(0<=a<=b and (not times or times[-1]<=a),'Word timestamps must be ordered')
        parts=tokens(word['word'])
        for k,part in enumerate(parts):
            heard.append(part)
            times.append(a+(b-a)*k/len(parts))
    matches=SequenceMatcher(None,target,heard,autojunk=False).get_matching_blocks()
    mapping={m.a+i:times[m.b+i] for m in matches for i in range(m.size)}
    need(len(mapping)>=.80*len(target),'Low word agreement. Check transcription or supply corrected timestamps.')
    positions=sorted(mapping)
    estimated=[]
    for i,word in enumerate(target):
        if i in mapping:continue
        left=max((k for k in positions if k<i),default=-1)
        right=min((k for k in positions if k>i),default=len(target))
        lo=mapping.get(left,0)
        hi=mapping.get(right,float(records[-1]['end']))
        mapping[i]=lo+(hi-lo)*(i-left)/(right-left)
        estimated.append([i,word])
    return [round(mapping[k],4) for k in range(len(target))],estimated

def record(deck,source=None):
    from director import script,build
    need(Path('script.txt').read_text('utf-8-sig')==script(build(deck)),'Use text after editing say')
    if source:
        raw=read(source)
        records=raw['words'] if isinstance(raw,dict) else raw
    else:
        exe=os.environ.get('P2P_ALIGN_PY',sys.executable)
        subprocess.run([exe,'-B',str(Path(__file__).resolve()),'transcribe'],check=True)
        records=read('out/transcript.json')
    times,estimated=map_words(Path('script.txt').read_text('utf-8-sig'),records)
    build(deck,times)
    return dict(vo=sha('vo.wav'),story=sha('story.json'),script=sha('script.txt'),times=times,estimated=estimated)

def checked(receipt):
    for k,p in [('story','story.json'),('script','script.txt'),('vo','vo.wav')]:
        need(receipt[k]==sha(p),'Alignment is stale. Run apply, text and align for the current approved take.')
    return receipt['times']

def subtitles(scenes,receipt=None):
    from director import BRAND
    from clockwork import length
    import re
    def stamp(t):
        value=round(t*1000)
        return f'00:00:{value//1000:02},{value%1000:03}'
    rows=[]
    for scene in scenes[:-1]:
        parts=scene['say'].split()
        start=0
        word=0
        while start<len(parts):
            end=min(len(parts),start+9)
            if end<len(parts):
                stops=[k+1 for k in range(start+3,end) if re.search('[.,?!]$',parts[k])]
                if stops:end=stops[-1]
                if len(parts)-end==1:end-=1
            line=' '.join(parts[start:end])
            rows.append((scene['words'][word],line))
            word+=len(tokens(line))
            start=end
    close=length(scenes)-3.22
    if receipt:
        close=receipt['times'][-len(tokens(BRAND))]
    rows.append((close,BRAND))
    rows.append((length(scenes)-.8,''))
    need(all(a[0]<b[0] for a,b in zip(rows,rows[1:])),'Review the SRT word marks')
    return ''.join(f'{n+1}\n{stamp(a)} --> {stamp(b)}\n{line}\n\n'
                   for n,((a,line),(b,_)) in enumerate(zip(rows,rows[1:])))

def transcribe():
    import numpy as np
    try:
        from faster_whisper import WhisperModel
    except ImportError:
        sys.exit('Keep vo.wav. Install scripts/alignment-requirements.txt, set P2P_ALIGN_PY or run align WORDS.json.')
    raw=subprocess.check_output(['ffmpeg','-v','error','-i','vo.wav','-ar','16000','-ac','1','-f','f32le','-'])
    name=os.environ.get('P2P_ALIGN_MODEL','base.en')
    try:
        model=WhisperModel(name,device='cpu',compute_type='int8',local_files_only=True)
    except (OSError,RuntimeError,ValueError):
        sys.exit('Keep vo.wav. Set P2P_ALIGN_MODEL to a local faster-whisper model or run align WORDS.json.')
    segments,_=model.transcribe(np.frombuffer(raw,np.float32),word_timestamps=True,beam_size=4)
    words=[dict(word=w.word,start=w.start,end=w.end) for seg in segments for w in seg.words]
    write('out/transcript.json',words)

if __name__=='__main__':
    transcribe()
