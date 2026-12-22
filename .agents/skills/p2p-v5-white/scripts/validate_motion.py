"""P2P V5 White contract. The camera and drawing implementation are package inputs, not per-job edits."""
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
    ref=read(A/'structure.json')
    need(len(s)==17,'Restore all 17 scene slots')
    for i,(row,base) in enumerate(zip(s,ref),1):
        for k in ('at','transition','swipe','paper'):
            need(k in row and row[k]==base[k],f'Scene {i} restore {k} to {base[k]}')
        need(row['layout']==base['layout'],f'Scene {i} use the P2P V5 White renderer')
        def timing(b):
            return (b[0],b[3],b[4],b[5],b[6] if len(b)>6 else '',b[8] if len(b)>8 else None)
        need([timing(b) for b in row['beats']]==[timing(b) for b in base['beats']],f'Restore caption rhythm for scene {i}')
        if i<17:
            need(row['section'].strip() and row['beats'],f'Empty chapter or phrase at scene {i}')
            if i==1:need([b[0] for b in row['beats']]==[0,1.3,2.8],'Restore opening subshots')
            if i==14:need([b[0] for b in row['beats']]==[0,1.01],'Restore review swipe')
            for j,b in enumerate(row['beats']):
                stop=row['beats'][j+1][0] if j+1<len(row['beats']) else ref[i]['at']-row['at']
                mode=b[6] if len(b)>6 else ''
                need(mode in ('','third','tail','hook','answer','band'),'Unknown caption mode')
                if mode in ('third','tail'):need(len(b)>=9 and b[7] and b[3]<b[8]<=stop-b[0]-.32,'Fix last line timing')
                need(0<=b[3]<=stop-b[0]-.32 and 72<=b[4]<=284 and 300<=b[5]<=1000,f'Check type size, baseline or dwell in scene {i}')
        else:need(not row['beats'] and not row['section'],'Leave the close clear')
    from author import check_shots
    check_shots(s)
    need(not s[-1]['art'] and not s[-1]['shots'],'Logo hold must stay clear')
    walk(s)
def protected():
    for f in ('index.html','edit.js','detail.js','logo.svg','fonts/manrope-800.woff2','fonts/source-sans-3.woff2'):
        need(Path(f).is_file() and sha(f)==sha(A/'stage'/f),'Restore the packaged stage file '+f+'. Edit story.json and apply.')
def cues(c):
    ref=read(A/'cues.json')
    need(c['fps']==30 and c['total']==1350,'Restore 30 fps and 1350 frames')
    events=c['events']
    need(len({e['id'] for e in events})==len(events),'Duplicate cue ID')
    for e in events:need(e['kind'] in ('click','whoosh','hit','bell') and type(e['f'])==int and 0<=e['f']<1350,'Invalid cue')
    for k in ('whoosh','hit','bell'):
        f=lambda x:sorted(e['f'] for e in x if e['kind']==k)
        a,b=f(events),f(ref['events'])
        need(len(a)==len(b) and all(abs(x-y)<=1 for x,y in zip(a,b)),f'Restore {k} contacts {b} within one frame')
    need(any(e['kind']=='click' for e in events),'Place clicks on physical contacts')
def story(j):
    s=j['scenes']
    for name in ['script.txt','captions.srt','CREDITS.md']:
        p=Path(name);need(p.exists() and p.stat().st_size>8,'Missing '+name)
        if name!='CREDITS.md':
            raw=p.read_text('utf-8-sig');clean(raw)
            need('point to point surveying services' in raw.lower(),'Missing brand in '+name)
            if name=='script.txt':need(95<=len(raw.split())<=108 and raw.strip().lower().rstrip('.!') .endswith('point to point surveying services'),'Use 95–108 spoken words with the brand last')
            else:
                chunks=re.split(r'\n\s*\n',raw.strip())
                need(len(chunks)==sum(len(r['beats']) for r in s)+1,'SRT must follow each phrase and logo line')
                prev=0
                def stamp(x):
                    h,m,v=re.split(':',x);return 3600*int(h)+60*int(m)+float(v.replace(',','.'))
                for c in chunks:
                    lines=c.splitlines();need(len(lines)>2,'Missing SRT text')
                    a,b=map(stamp,lines[1].split(' --> '));need(prev<=a<b<=45,'Overlapping SRT');prev=b
    cues(read('out/cues.json'))
