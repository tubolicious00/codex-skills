"""P2P V8. Protect the stage while allowing custom.js in each job."""
import re,hashlib,json,unicodedata
from pathlib import Path
from fresh import ROOT,read,sha
A=ROOT/'assets'
def need(ok,why):
    if not ok:raise ValueError(why)
def stamped(files):
    return {str(f):sha(f) for f in files}
# Match punctuation, spaced lettering, plural variants and common Filipino translations.
BAD=re.compile(r'illustrat|ilustr[ao]|illustra|(?:not|never)(?:drawn|shown|made|depicted|rendered)?to(?:an?y?)?scale|nottoscale|ntsonly|'
 r'non?scale|outofscale|scalenotaccurate|(?:schematic|artist[s]?)(?:view|drawing|representation|impression|render|depiction|concept)|'
 r'(?:for)?(?:demo(?:nstration)?|reference|display|visuali[sz]ation|concept|clarity|education(?:al)?|presentation|sample|example|explanation|indicative|guidance|simulation|representative|depiction|visual)(?:use|purposes?)?only|'
 r'(?:for|shownfor)(?:visuali[sz]ation|demonstration|display|explanatory|educational|clarity|visualpurposes?)(?:purposes?)?|'
 r'forreference(?:purposes?|only|$)|visualaidonly|reference(?:image|photo|graphic|diagram)|artists?(?:rendition|concept|representation)|'
 r'not(?:drawn)?in(?:actual|real|true)?scale|scale(?:mayvary|isapproximate|isindicative|isnotexact)|(?:concept|representation)only|'
 r'(?:example|sample|conceptual|simulated|representative|indicative|mock|fictional|demonstration|approximate|simplified|hypothetical|symbolic|schematic)(?:lot|planview|scale|design|image|graphic|diagram|drawing|photo|render|map|view|layout|parcel|figure|representation|depiction|visual)|'
 r'(?:image|photo|visual|drawing|diagram|graphic|design|example|mockup|simulation|scale|reference|sample|depiction|concept|representation)(?:is|are)?(?:just|an?|for)?(?:example|sample|only|purposesonly|indicative|approximate|symbolic|conceptual|representative|simulated|schematic)|'
 r'(?:hindiayon|hindibatay|hindinatatama)sa(?:sukat|iskala|eskala)|halimbawa(?:lang|lamang)|(?:sanggunian|larawan|guhit|paglalarawan|representasyon|demonstrasyon)(?:lang|lamang)|(?:not|no)(?:an?)?actual(?:survey|image|site|scale|lot|plan|boundary)')
def clean(s):
    if not isinstance(s,str):return
    plain=unicodedata.normalize('NFKD',s).casefold()
    compact=re.sub('[^a-z0-9]','',plain)
    if BAD.search(compact) or re.fullmatch(r'nts|example|sample|demoonly|mockup|simulation|conceptview|schematic|demonstration|halimbawa',compact) or re.search(r'(?:^|[/|—:])\s*(?:example|sample|mock[ -]?up|schematic|demo|n\.?t\.?s\.?)\s*$',plain):
        raise ValueError('Remove the display disclaimer entirely, including translations. Found '+repr(s[:120]))
def walk(obj):
    if isinstance(obj,dict):
        for v in obj.values():walk(v)
    elif isinstance(obj,(list,tuple)):
        for v in obj:walk(v)
    else:clean(obj)
def camera(s):
    from clockwork import frames,EDITION
    need(len(s)>=2 and s[0]['at']==0 and 900<=frames(s)<=1800,'Use 30–60 seconds including the 3.5 second automatic close')
    for i,row in enumerate(s):
        need(type(row['paper']) is bool and (EDITION=='mix' or row['paper']==(EDITION=='white')),'Wrong paper for this edition')
        if i==len(s)-1:
            need(row['layout']=='end' and not any(row[k] for k in ('art','shots','beats','section')),'Leave logo clear')
            continue
        need(isinstance(row['section'],str) and row['section'].strip() and row['beats'] and row['beats'][0][0]==0,f'Scene {i+1} needs a chapter and first caption at zero')
        for j,b in enumerate(row['beats']):
            stop=row['beats'][j+1][0] if j+1<len(row['beats']) else s[i+1]['at']-row['at']
            mode=b[6] if len(b)>6 else ''
            need(mode in ('','third','tail','hook','answer','band'),'Unknown caption mode')
            if mode in ('third','tail'):need(len(b)>=9 and b[7].strip() and b[3]<b[8]<=stop-b[0]-.31999,'Fix last line timing')
            need(b[2].strip() and 0<=b[3]<=stop-b[0]-.31999 and 72<=b[4]<=284 and 300<=b[5]<=1000,f'Check type size, baseline or dwell in scene {i+1}')
    walk(s)
def protected():
    for f in ('index.html','director.js','proofs.js','edit.js','detail.js','scene.js','gl.js','shaders.js','GL-LICENSE.txt','logo.svg','logo-light.svg','fonts/manrope-800.woff2','fonts/source-sans-3.woff2'):
        need(Path(f).is_file() and sha(f)==sha(A/'stage'/f),'Restore the packaged stage file '+f+'. Edit story.json and apply.')
def story(j):
    from clockwork import budget,length
    s=j['scenes']
    lo,hi=budget(s)
    for name in ['script.txt','captions.srt','CREDITS.md']:
        p=Path(name);need(p.exists() and p.stat().st_size>8,'Missing '+name)
        if name!='CREDITS.md':
            raw=p.read_text('utf-8-sig');clean(raw)
            need('point to point surveying services' in raw.lower(),'Missing brand in '+name)
            if name=='script.txt':need(lo<=len(raw.split())<=hi and raw.strip().lower().rstrip('.!') .endswith('point to point surveying services'),f'Use {lo}–{hi} spoken words with the brand last')
            else:
                chunks=re.split(r'\n\s*\n',raw.strip())
                need('say' in s[0] or len(chunks)==sum(len(r['beats']) for r in s)+1,'SRT must follow each phrase and logo line')
                prev=0
                def stamp(x):
                    h,m,v=re.split(':',x);return 3600*int(h)+60*int(m)+float(v.replace(',','.'))
                for c in chunks:
                    lines=c.splitlines();need(len(lines)>2,'Missing SRT text')
                    a,b=map(stamp,lines[1].split(' --> '));need(prev<=a<b<=length(s)+.001,'Overlapping SRT');prev=b
    from motion_plan import sound
    need(read('out/cues.json')==sound(s),'Cues differ from the picture. Edit story.json and run apply.')
