"""V3 contract. The camera and drawing implementation are package inputs, not per-job edits."""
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
        if i in (1,2,3,9,14,17):need(row['layout']==base['layout'],f'Scene {i} needs {base["layout"]} for the signature move')
        else:need(row['layout'] in (base['layout'],'poster','diagram'),f'Scene {i} choose native, poster or diagram')
        layout=row['layout'];roles=set(row['art'])
        if layout=='diagram':
            wanted={'aerial'}
            need(len(row.get('plot',[]))>=3 and row.get('links') and row.get('notes'),f'Scene {i} draw parcel, links and labels')
            for a,b,delay,kind in row['links']:
                need(kind in ('beam','dashed','measure') and 0<=delay<ref[i]['at']-base['at']-.2 and a!=b,'Bad diagram link')
        elif layout=='poster':
            wanted={'hero','ridge' if row['paper'] else 'aerial'}
            need(len(row.get('focus',[]))==6,f'Scene {i} add focus [x,y,r,leaderX,leaderY,label]')
        else:wanted=set(base['art'])
        need(roles==wanted,f'Scene {i} art keys must be {sorted(wanted)}')
        if layout in ('yes','reading'):need(len(row.get('tags',[]))==2,'Use two rim tags')
        if layout=='offset':need(row.get('value'),'Offset requires a value')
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
    if s[11]['layout']==s[12]['layout']=='diagram':
        def geometry(row):
            return (row['plot'],[(a,b,k) for a,b,_,k in row['links']],
                    [(x,y,w,h,warn) for x,y,w,h,_,warn in row.get('bands',[])])
        need(geometry(s[11])!=geometry(s[12]),'Scene 13 repeats scene 12. Keep the reference fixed but move the second point, change a measured link or hatch the actual difference.')
    walk(s)
def protected():
    for f in ('index.html','edit.js','detail.js','logo.svg','dark.svg','fonts/manrope-800.woff2','fonts/source-sans-3.woff2'):
        need(Path(f).is_file() and sha(f)==sha(A/'stage'/f),'Restore the packaged stage file '+f+'. Change reel.json instead.')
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
    for name,ref in [('accuracy',read(A/'structure.json')),('fence',read(ROOT/'references/fence.json'))]:
        def words(row):
            raw=' '.join(' '.join([b[1],b[2],b[7] if len(b)>7 else '']) for b in row['beats'])
            return re.sub(r'[\W_]+','',raw.casefold())
        same=sum(words(r)==words(t) for r,t in zip(s[:-1],ref[:-1]))
        need(same<10,f'Replace starter copy ({same} of 16 scenes still match {name}).')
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
