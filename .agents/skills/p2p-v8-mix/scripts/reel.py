#!/usr/bin/env python3
"""Create, storyboard, check, score and render P2P V8 reels. Run actions after init inside a project."""
import sys, os, uuid, re, shutil, subprocess as sp, json, tempfile, threading, base64
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from contextlib import contextmanager
from PIL import Image,ImageDraw
from fresh import ROOT,read,write,sha,audit
from paper import make
from clockwork import length,frames,budget
from score import compile_music,roles
import director,alignment
from motion_plan import cues, verify_script
from validate_motion import camera,clean,protected,story,stamped,walk
from validate_cutouts import scan,isolate
import generate_voice as voice
from compare_reference import evidence,pairs,compare
from io import BytesIO
import numpy as np

A=ROOT/'assets'
def need(test,why):
    if not test:raise ValueError(why)
def call(*a):sp.run([str(x) for x in a],check=True)
def names(j):
    roles={}
    for i,s in enumerate(j['scenes'],1):
        for k in s['art']:
            need(re.fullmatch('[a-zA-Z0-9_-]+',k),'Invalid asset key')
            key=f's{i:02}-{k}'
            roles[key]='img/'+key+'.png'
    return roles
def sync(j):
    prev=read('assets.json') if Path('assets.json').exists() else {}
    slots=names(j)
    slots.update({k:'audio/assets/'+k+'.wav' for k in roles(j['scenes'])+['music']})
    slots['voice']='vo.wav'
    rows={}
    for k,f in slots.items():
        image=f.endswith('.png')
        row=dict(source='',license='',page='',terms='',verified=False)
        if image:row['watermark_free']=False
        previous=prev.get(k,{})
        if image:
            scene,role=k.split('-')
            shot=j['scenes'][int(scene[1:])-1]['shots'][int(role[-1])-1]
            from layers import brief as media_brief
            brief=media_brief(shot,{'photo':'subject','pair':'partner','field':'field','mid':'mid'}[role[:-1]])
            if previous.get('brief')!=brief:
                if Path(f).exists() and previous:
                    row['retired_sha']=sha(f)
                previous={}
            row['brief']=brief
        row.update(previous)
        row.update(file=f,kind='image' if image else 'audio')
        rows[k]=row
    write('assets.json',rows)
    from author import guide
    guide(j,rows)
    from motion_plan import score_files
    score_files(j['scenes'])
    compile_music(j['scenes'])
    style=Path('style.txt')
    raw=style.read_text('utf-8-sig')
    timing=f"Reach the brand near {length(j['scenes'])-3.2:.2f} seconds and finish by {length(j['scenes'])-1.4:.2f} seconds."
    style.write_text(re.sub(r'Reach the brand (?:at|near) .*?(?= Say Point)',timing,raw),encoding='utf8')
    print(len(names(j)),'images. Audio roles',roles(j['scenes']), 'music and voice')
    if director.modern(j['scenes']):
        report=director.review(j['scenes'])
        write('out/qa/story.json',report)
        print(f"Story copy covers {report['coverage']:.1%} of narration.")
        for issue in report['issues']+report['notes']:print(issue)
def init(dest,topic):
    need(bool(topic.strip()),'Supply a topic')
    need(not Path(dest).exists(),'Choose a new destination for each new reel.')
    shutil.copytree(A/'stage',dest);os.chdir(dest)
    for folder in ['audio/assets','out/qa','out/audio','img']:Path(folder).mkdir(parents=True,exist_ok=True)
    from author import past
    job=dict(id=uuid.uuid4().hex,topic=topic,scenes=[])
    write('reel.json',job)
    write('story.json',read(ROOT/'references/story-v8.json'))
    write('out/qa/avoid.json',past())
    make(job['id'])
    shutil.copy(A/'sounddesign.json','audio/sounddesign.json')
    shutil.copy(A/'fenrir.txt','style.txt')
    print('Fill story.json for',topic,'then run apply. Check out/qa/avoid.json first.')
def words(j):
    if director.modern(j['scenes']):
        transcript=director.script(j['scenes'])
        Path('script.txt').write_text(transcript,encoding='utf8')
        Path('captions.srt').write_text(alignment.subtitles(j['scenes'],j.get('alignment')),encoding='utf8')
        print(len(transcript.split()),'spoken words. Target range',budget(j['scenes']))
        return
    def stamp(x):
        m=round(x*1000)
        return f'00:00:{m//1000:02},{m%1000:03}'
    seconds=length(j['scenes'])
    lo,hi=budget(j['scenes'])
    entries=[]
    for s in j['scenes'][:-1]:
        for b in s['beats']:
            txt=' '.join(str(x) for x in [b[1],b[2],b[7] if len(b)>7 else ''] if x)
            entries.append((s['at']+b[0],txt))
    entries.append((seconds-3.22,'Point to Point Surveying Services.'))
    need(all(x[0]<y[0] for x,y in zip(entries,entries[1:])),'Fix overlapping captions')
    Path('script.txt').write_text('\n'.join(x[1] for x in entries)+'\n',encoding='utf8')
    count=sum(len(x[1].split()) for x in entries)
    print(f'{count} spoken words, including the brand.'+(f' Adjust story.json to reach {lo}–{hi} and run apply, text again.' if not lo<=count<=hi else ''))
    Path('captions.srt').write_text(''.join(f'{i+1}\n{stamp(x)} --> {stamp(y)}\n{txt}\n\n' for i,((x,txt),(y,_)) in enumerate(zip(entries,entries[1:]+[(seconds-1.12,'')]))),encoding='utf8')
def setup(j):
    from author import compose,check_history
    protected()
    times=alignment.checked(j['alignment']) if 'alignment' in j else None
    need(j['scenes']==compose(read('story.json'),times),'Run apply to compile story.json')
    check_history(j)
    s=j['scenes']
    for v,w in zip(s,s[1:]):
        need(v['at']<w['at'] and v['beats'] and v['beats'][0][0]==0,'Check scene order and first phrase')
        need(v['transition'] in ('slam','cut','zoom'),'Unknown transition')
        for idx,b in enumerate(v['beats']):
            end=v['beats'][idx+1][0] if idx+1<len(v['beats']) else w['at']-v['at']
            need(0<=b[0]<end and 0<=b[3]<end-b[0] and b[2].strip(),f'Check phrase timing {b}')
    import copy
    from motion_plan import timeline
    data=copy.deepcopy(dict(j,images=list(names(j)),cuts=timeline(s),duration=length(s)))
    for i,scene in enumerate(data['scenes'][:-1]):
        for index,shot in enumerate(scene['shots']):
            targets=cues(scene,index,data['scenes'][i+1]['at'],str(i+1))
            shot['landings']={key:at for key,at,_,_ in targets}
    Path('data.js').write_text('const REEL='+json.dumps(data,ensure_ascii=False)+';\n',encoding='utf8')
def check_edit(j):
    s=j['scenes']
    if not director.modern(s):return
    need('alignment' in j,'Run align on the fitted voice before listening and sealing.')
    need(Path('captions.srt').read_text('utf-8-sig')==alignment.subtitles(s,j['alignment']),'Run text to restore full timed captions.')
    need(read('story.json')!=read(ROOT/'references/story-v8.json'),'Replace the sample story for production')
    issues=director.review(s)['issues']
    need(not issues,chr(10).join(issues))

def guard(j):
    check_edit(j)
    story(j)
    verify_script(j['scenes'],Path('script.txt').read_text('utf-8-sig'))
    a=read('assets.json');images=names(j)
    scan(a)
    voice.validate(a['voice']['source'])
    check_review('listen',['vo.wav','script.txt','out/voice.json','reel.json','motion.md','captions.srt'])
    need(set(a)==set(images)|set(roles(j['scenes']))|{'voice','music'},'Run sync for the changed slots')
    for k,v in a.items():
        expected=images.get(k,'vo.wav' if k=='voice' else 'audio/assets/'+k+'.wav')
        need(v['file']==expected and v['kind']==('image' if k in images else 'audio'),'Run sync to restore file roles')
    hashes=audit(j['id'],a)
    ref=read(A/'structure.json')
    need([s['beats'] for s in j['scenes']]!=[s['beats'] for s in ref],'Replace the example story')
    need(all(v.get('review_sha')==hashes[k] for k,v in a.items()),'Review source files, then run seal --reviewed. Files changed or unreviewed.')
    for f in ['script.txt','captions.srt','CREDITS.md']:
        need(Path(f).is_file() and Path(f).stat().st_size>8,'Missing '+f)
        hashes[f]=sha(f)
    cfg=read('audio/sounddesign.json')
    voice.check_design(cfg,j['scenes'])
    for k in roles(j['scenes'])+['voice','music']:
        src=cfg['music'] if k=='music' else cfg['samples'][k]
        need(src['file']==a[k]['file'],'Sound map differs from audited file '+k)
    for f in ['audio/music.json','audio/sounddesign.json','out/cues.json']:hashes[f]=sha(f)
    hashes.update(stamped(['custom.js','motion.md','reel.json','assets.json','out/voice.json','style.txt','data.js','img/topo.png']))
    return hashes
def mix(j):
    before=guard(j)
    tools=voice.tool(voice.SOUND)
    py=os.getenv('SOUND_PY',sys.executable)
    call(py,'-I',tools/'mix.py','--root','.','--design','audio/sounddesign.json','--cues','out/cues.json','--trace','out/qa/adds.json')
    call(py,'-I',tools/'qa.py','--layers')
    voice.check_stems()
    call('ffmpeg','-v','error','-y','-i','out/audio/soundtrack.wav','-c:a','aac','-b:a','224k','mix.m4a')
    write('out/qa/loudness.json',voice.loudness('mix.m4a'))
    write('out/mix-inputs.json',dict(before,mix=sha('mix.m4a')))
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
@contextmanager
def player(draft):
    from playwright.sync_api import sync_playwright
    with ThreadingHTTPServer(('127.0.0.1',0),Quiet) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        opts=dict(headless=True,args=['--disable-accelerated-2d-canvas','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
        if os.getenv('P2P_CHROME'):opts['executable_path']=os.environ['P2P_CHROME']
        elif not Path(pw.chromium.executable_path).exists():
            if shutil.which('chromium'):opts['executable_path']=shutil.which('chromium')
            elif os.name=='nt':opts['channel']='chrome' if (Path(os.getenv('ProgramFiles','C:/Program Files'))/'Google/Chrome/Application/chrome.exe').exists() else 'msedge'
        browser=pw.chromium.launch(**opts)
        try:
            page=browser.new_page()
            page.add_init_script('window.p2pWords=new Set();window.p2pOverflow=new Set();window.p2pTrace=a=>{window.lastMove=a}')
            if draft:page.add_init_script('window.BOARD=true')
            page.goto('http://127.0.0.1:%s/index.html'%server.server_port)
            page.wait_for_function('window.ready || window.failure')
            need(page.evaluate('window.ready'),str(page.evaluate('window.failure')))
            def frame(t):
                raw=page.evaluate("""time=>{window.seek(time);return document.querySelector('canvas').toDataURL('image/jpeg',.951).split(',')[1]}""",t)
                return base64.b64decode(raw)
            frame.page=page
            yield frame
        finally:
            browser.close();server.shutdown()
def export(j):
    hashes=guard(j)
    check_review('review',review_files())
    need(read('out/qa/board-inputs.json')==stamped(visual_files()),'Rebuild the board for changed inputs')
    need(read('out/mix-inputs.json')==dict(hashes,mix=sha('mix.m4a')),'Inputs changed since mix')
    need('--reviewed' in sys.argv,'Review imagery, text, sound and rights before --reviewed')
    need(not Path('reel.mp4').exists(),'Archive previous version first')
    from author import remember
    remember(j)
    audit(j['id'],read('assets.json'),commit=True)
    total=frames(j['scenes'])
    args='ffmpeg -nostdin -loglevel error -y -f image2pipe -framerate 30 -vcodec mjpeg -i - -i mix.m4a -map 0:v -map 1:a -vf scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -threads 4 -preset veryfast -crf 16 -maxrate 15M -bufsize 25M -c:a copy -video_track_timescale 30000 -t DURATION -movflags +faststart -f mp4 out/working.part'.replace('DURATION',str(total/30)).split()
    with player(False) as frame, sp.Popen(args,stdin=sp.PIPE) as proc:
        try:
            moves=[]
            for i in range(total):
                proc.stdin.write(frame(i/30))
                moves.append(frame.page.evaluate('window.lastMove'))
                if not i%150:print(i,'/',total,flush=True)
            drawn(frame)
        finally:proc.stdin.close()
        need(proc.wait()==0,'Encoding failed')
    verify_moves(j,moves)
    f='out/working.part'
    info=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',f]))
    vid,aud=info['streams']
    need((vid['width'],vid['height'],vid['nb_frames'],vid['avg_frame_rate'],aud['codec_name'])==(1080,1920,str(total),'30/1','aac'),'Check streams')
    need(all(abs(float(x['duration'])-total/30)<.025 for x in [vid,aud]),'Check A/V duration')
    call('ffmpeg','-v','error','-xerror','-i',f,'-f','null','-')
    need(vid['codec_name']=='h264' and vid['pix_fmt']=='yuv420p' and vid['color_space']=='bt709' and aud['sample_rate']=='48000' and aud['channels']==2,'Check delivery codecs')
    compare(f)
    write('out/qa/encoded/loudness.json',voice.loudness(f))
    need(guard(j)==hashes,'Inputs changed during export')
    Path(f).rename('reel.mp4')
    print('Verified reel.mp4',sha('reel.mp4'))

def visual_files():
    return ['custom.js','reel.json','data.js','img/topo.png',*names(read('reel.json')).values()]
def review_files():
    return [*visual_files(),'out/qa/board-inputs.json','board.jpg',*[f'out/qa/pairs-{i}.jpg' for i in (1,2,3)],'mix.m4a','out/mix-inputs.json','captions.srt','assets.json','out/qa/qa.json','out/qa/logo-silence.json']
def attest(action,files):
    note=' '.join(sys.argv[2:]).strip()
    need(len(note)>=25,'Give the specific listening or visual review finding in quotes, after inspection.')
    write('out/qa/'+action+'.json',dict(note=note,files=stamped(files)))
def check_review(action,files):
    p=Path('out/qa/'+action+'.json')
    need(p.is_file() and read(p)['files']==stamped(files),'Missing or stale '+action+' review. Check the current files.')
def drawn(frame):
    words,over=frame.page.evaluate('[Array.from(p2pWords),Array.from(p2pOverflow)]')
    walk(words)
    write('out/qa/visible-text.json',dict(words=words,overflows=over))
    need(not over,'Caption compression: '+' | '.join(over))
def board(j):
    draft='--draft' in sys.argv
    if not draft:
        quality=scan(read('assets.json'),'out/qa');write('out/qa/cutouts.json',quality)
        initial=stamped(visual_files())
    from compare_reference import sheet
    from motion_plan import timeline
    from compare_reference import samples
    points=samples(j['scenes'])+[c['frame'] for c in timeline(j['scenes'])[1:]]
    times=sorted(set(points+[int(30*(s['at']+b[0]+(b[8] if len(b)>8 else b[3])+.27)) for s in j['scenes'][:-1] for b in s['beats']]))
    if director.modern(j['scenes']):
        for s,next_scene in zip(j['scenes'],j['scenes'][1:]):
            duration=next_scene['at']-s['at']
            points.extend(round((s['at']+duration*f)*30) for f in (.22,.6,.85))
            points.extend(round((s['at']+title['at']+.22)*30) for title in s['titles'])
        times=sorted(set(times+points))
    with player(draft) as frame:
        pics={k:Image.open(BytesIO(frame(k/30))).convert('RGB').resize((432,768),Image.Resampling.LANCZOS) for k in times}
        drawn(frame)
    if not draft:pairs(pics,'out/qa',j['scenes'])
    sheet(list(pics.items()),6,'draft.jpg' if draft else 'board.jpg',lambda i,j:f'F{i:04}   {i/30:.2f}s')
    if not draft:
        need(initial==stamped(visual_files()),'Media changed mid-board. Rebuild.')
        write('out/qa/board-inputs.json',initial)
    print('Review draft.jpg with shots.md' if draft else 'Review board.jpg, out/qa/pairs-1.jpg through pairs-3.jpg and cutout pairs.')
def rehearse(j):
    # Separate silent bench test, never a route to deliver a reel.
    dst='out/rehearsal.mp4'
    total=frames(j['scenes'])
    args='ffmpeg -nostdin -loglevel error -y -f image2pipe -framerate 30 -vcodec mjpeg -i - -an -vf scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -threads 4 -preset veryfast -crf 17 -movflags +faststart'.split()
    with player(True) as frame,sp.Popen(args+[dst],stdin=sp.PIPE) as proc:
        try:
            moves=[]
            for k in range(total):
                raw=frame(k/30);proc.stdin.write(raw)
                if not k%150:print(k,flush=True)
                moves.append(frame.page.evaluate('window.lastMove'))
            drawn(frame)
        finally:proc.stdin.close()
        need(proc.wait()==0,'Rehearsal encoding failed')
        write('out/qa/trace.json',moves)
        verify_moves(j,moves)
        for k in sorted({0,24,total-30,*[c['frame'] for c in read('out/qa/transitions.json')]}):
            x=frame(k/30);frame(.32);need(x==frame(k/30),f'Seek mismatch at {k}')
    compare(dst,'out/qa/rehearsal')
    print('Silent technical proof only. Missing artwork is marked. Never deliver rehearsal.mp4 as a reel.')
def verify_moves(j,moves):
    from motion_plan import timeline
    cuts=timeline(j['scenes'])
    need(len(moves)==frames(j['scenes']),'Missing render samples')
    for cut,nxt in zip(cuts,cuts[1:]):
        a=j['scenes'][cut['scene']]['shots'][cut['index']]
        if a['kind']!='photo':continue
        lo=max(cut['frame']+15,round(cut['frame']+.4*(nxt['frame']-cut['frame'])))
        hi=nxt['frame']-nxt['half']-1
        if hi-lo<6:continue
        for key in ('subject','partner'):
            if key not in a:continue
            p,q=[np.array(moves[i]['poses'][key]) for i in (lo,hi)]
            travel=np.linalg.norm((q-p)*[1,1,400,400])
            need(travel>1,f"Frozen {key} after entry near frame {lo}. Increase travel or change the shot.")
    for f,m in enumerate(moves):
        active=next((c for c in cuts[1:] if abs(f-c['frame'])<c['half']),None)
        expected=active['name'] if active else None
        need(m['gl']==expected and m['paper']==j['scenes'][cuts[m['shot']]['scene']]['paper'],f'Wrong GL or theme at {f}')
        if active:
            q=(f-active['frame']+active['half'])/(2*active['half'])
            need(abs(q-m['progress'])<1e-5,f'Wrong GL progress at {f}')
        need(m['shot']==max(k for k,c in enumerate(cuts) if c['time']<=f/30+1e-7),f'Wrong picture at {f}')

def doctor():
    from playwright.sync_api import sync_playwright
    for binary in ('ffmpeg','ffprobe'):need(shutil.which(binary),'Missing '+binary)
    with sync_playwright() as pw:
        browser=os.getenv('P2P_CHROME') or pw.chromium.executable_path
        if not Path(browser).is_file():
            browser=shutil.which('chromium') or next((p for p in ['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'] if Path(p).exists()),None)
        need(browser,'Install Chromium via python -m playwright install chromium')
        b=pw.chromium.launch(executable_path=browser,headless=True,args=['--disable-accelerated-2d-canvas','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        need(b.new_page().evaluate("!!document.createElement('canvas').getContext('webgl')"),'Chromium needs WebGL')
        print('Browser',b.version,'WebGL OK');b.close()
    print('Visual tools ready. Python',sys.version.split()[0])
    if '--visual' in sys.argv:return
    print(voice.tool(voice.VOICE),voice.tool(voice.SOUND))
    try:
        fx=voice.tool('real-sfx')
        cfg=read(fx.parent/'config.json')
        if not cfg.get('libraries') or sp.run([sys.executable,fx/'setup.py','check'],cwd=fx.parent,capture_output=True).returncode:
            raise ValueError('Real SFX library unavailable')
        print('SFX: real-sfx',fx)
    except (OSError,ValueError):
        print('SFX: sound-effects',voice.tool('sound-effects'))
    call(os.getenv('SOUND_PY',sys.executable),'-I','-c','import scipy,soundfile,soxr,pyloudnorm')
    need(os.getenv('GEMINI_API_KEYS') or os.getenv('GEMINI_API_KEY'),'Set Gemini credentials locally for finished videos')
    print('Audio tools present. Provider access and listening are separate checks.')
def compile_job(j,align=False,source=None):
    from author import compose
    deck=read('story.json')
    j.pop('alignment',None)
    if align:
        need(isinstance(deck,dict),'Use a V8 deck for speech alignment')
        j['alignment']=alignment.record(deck,source)
        print('Interpolated words to check:',j['alignment']['estimated'])
    j['scenes']=compose(deck,j.get('alignment',{}).get('times'))
    setup(j)
    write('reel.json',j)
    sync(j)
    if align:
        write('out/qa/alignment.json',j['alignment'])
        words(j)

def main():
    op=sys.argv[1] if len(sys.argv)>1 else 'help'
    if op=='help':print('doctor [--visual] | init DIR TOPIC | apply | remember | sync | score | text | align [WORDS.json] | board [--draft] | isolate SOURCE NEW.png SLOT | cutouts | voice | listen NOTE | seal --reviewed | check | mix | review NOTE | render --reviewed | rehearse');return
    if op=='doctor':return doctor()
    if op=='init':
        need(len(sys.argv)>=4,'Supply a new project folder and a topic.')
        return init(sys.argv[2],sys.argv[3])
    if op=='isolate':return isolate(*sys.argv[2:])
    j=read('reel.json')
    if op in ('apply','align'):
        return compile_job(j,op=='align',sys.argv[2] if len(sys.argv)>2 else None)
    setup(j)
    if op in ('voice','listen','seal'):
        verify_script(j['scenes'],Path('script.txt').read_text('utf-8-sig'))
    if op=='remember':
        from author import remember
        remember(j)
    elif op=='sync':sync(j)
    elif op=='score':compile_music(j['scenes'])
    elif op=='text':words(j)
    elif op=='board':board(j)
    elif op=='rehearse':rehearse(j)
    elif op=='cutouts':write('out/qa/cutouts.json',scan(read('assets.json'),'out/qa'))
    elif op=='voice':
        if director.modern(j['scenes']):
            need(read('story.json')!=read(ROOT/'references/story-v8.json'),'Replace the starter story before requesting a paid take.')
            need(Path('script.txt').read_text('utf-8-sig')==director.script(j['scenes']),'Run text to refresh the narration')
        voice.generate()
        if director.modern(j['scenes']):
            compile_job(j,True)
    elif op=='listen':
        check_edit(j)
        voice.validate(read('assets.json')['voice']['source'])
        attest('listen',['vo.wav','script.txt','out/voice.json','reel.json','motion.md','captions.srt'])
    elif op=='seal':
        check_edit(j)
        need('--reviewed' in sys.argv,'Inspect rights, imagery and audio before sealing')
        a=read('assets.json');scan(a);story(j);voice.validate(a['voice']['source']);check_review('listen',['vo.wav','script.txt','out/voice.json','reel.json','motion.md','captions.srt'])
        for k,h in audit(j['id'],a).items():a[k]['review_sha']=h
        write('assets.json',a)
    elif op=='check':guard(j);print('Inputs checked. Visual and listening reviews still required.')
    elif op=='mix':mix(j)
    elif op=='review':
        need(read('out/qa/board-inputs.json')==stamped(visual_files()),'Rebuild board')
        need(read('out/mix-inputs.json')==dict(guard(j),mix=sha('mix.m4a')),'Remix changed inputs')
        attest('review',review_files())
    elif op=='render':export(j)
    else:raise ValueError('Unknown action. Run help.')
if __name__=='__main__':
    try:main()
    except (ValueError,OSError,KeyError,IndexError,sp.CalledProcessError) as e:sys.exit(str(e))
