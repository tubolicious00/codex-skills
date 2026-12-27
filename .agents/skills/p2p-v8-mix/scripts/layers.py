"""Shot-level media allocation, foreground anchoring and edit decisions."""
import math, re
from validate_motion import need
from motion_plan import cues

STYLES=('dial','lens','arch','split','window','contour','sweep','plain')
MEDIA=dict(subject='photo',partner='pair',field='field',mid='mid')
GL=('cut','Match','Iris','SurveyWipe','WallZoom','PullBack','Glide','Directional','DirectionalWipe','CircleOpen','Fade','CrossZoom')
ALLOWED={
    'proof':'demo',
    'custom':'draw params subject partner',
    'photo':'subject partner enter scale dx dy focus trace warning links partnerScale partnerDx partnerDy travel partnerTravel',
    'type':'',
    'map':'plot links site',
    'diagram':'links plot',
    'rulers':'rulers',
    'gap':'offset'
}

def number(v,low,high):
    return type(v) in (float,int) and math.isfinite(v) and low<=v<=high

def point(v):
    return isinstance(v,list) and len(v)==2 and all(number(x,0,1) for x in v)

def text(x,n=250):
    return isinstance(x,str) and 0<len(x.strip())<=n

def choose(old,s,index):
    if not old:return 'cut'
    if 'gl' in s:return s['gl']
    a,b=old['kind'],s['kind']
    if a==b=='gap':return 'Fade'
    if b in ('map','rulers','diagram'):return 'DirectionalWipe' if a in ('diagram','map','rulers') else 'WallZoom'
    if b=='type' or b=='gap':return 'CircleOpen'
    if index or s.get('partner'):return 'Glide'
    if a=='photo' and old.get('sources',{}).get('subject')==s['sources'].get('subject'):return 'Fade'
    if a=='map':return 'PullBack'
    if s.get('style') in ('sweep','split'):return 'Glide'
    return 'WallZoom'

def allocate(scenes):
    registry={}
    old=None
    for i,scene in enumerate(scenes[:-1],1):
        scene['art']={}
        for j,s in enumerate(scene['shots'],1):
            w=f'Shot {i}.{j}'
            kind=s.setdefault('kind','photo')
            need(kind in ALLOWED,w+' unknown kind')
            base='kind action view style field mask ghost label gl motion fieldMode opacity pivot'
            if 'say' in scene:
                base+=' directed layout box camera mid depth interaction'
            else:
                need(kind not in ('custom','proof') and s.get('gl') not in ('Match','Iris','SurveyWipe'),w+' use V8 story format')
            extra=set(s)-set((base+' '+ALLOWED[kind]).split())
            need(not extra,f'{w} unsupported controls {extra}')
            need(s.get('gl','Fade') in GL and ('gl' not in s or old is not None),w+' choose a supported GL transition after the opener')
            if 'pivot' in s:need(point(s['pivot']),w+' pivot is a normalized screen point')
            style=s.setdefault('style','dial' if kind in ('type','photo') else 'plain')
            need(style in STYLES and (kind=='photo' or (kind=='type' and style in ('dial','plain','window')) or style=='plain'),w+' check style for '+kind)
            for k in ('label','ghost'):
                if k in s:need(text(s[k],24 if k=='label' else 16),w+' shorten '+k)
            for k in ('mask','warning'):
                need(type(s.get(k,False)) is bool,w+' '+k+' needs a boolean')
            if s.get('mask'):need('field' in s and style in ('dial','window','lens','arch'),w+' mask needs a field and a dial, window, arch or lens')
            if 'fieldMode' in s or 'opacity' in s:need('field' in s,w+' supply field')
            need(s.get('fieldMode','landscape') in ('landscape','aerial') and number(s.get('opacity',.32),.08,.60),w+' check field framing or opacity')
            if kind=='photo':
                need('subject' in s,w+' missing subject')
                need(s.get('enter',1) in (-1,1),w+' use enter 1 or -1')
                for k in ('scale','partnerScale'):need(number(s.get(k,1),.5,1.6),w+' invalid size')
                for k in ('dx','dy','partnerDx','partnerDy'):need(number(s.get(k,0),-320,320),w+' invalid position')
                for key in ('travel', 'partnerTravel'):
                    if key not in s:
                        continue
                    move = s[key]
                    limits = {'x': 160, 'y': 120, 'zoom': 14, 'turn': 12}
                    need(isinstance(move, dict) and any(move.values()) and set(move) <= set(limits),
                         f'{w} {key} needs x, y, zoom or turn')
                    for axis, amount in move.items():
                        need(number(amount, -limits[axis], limits[axis]),
                             f'{w} {key}.{axis} must be within +/-{limits[axis]}')
                if 'focus' in s:need(point(s['focus']),w+' check focus')
                if 'trace' in s:need(isinstance(s['trace'],list) and len(s['trace'])>=2 and all(map(point,s['trace'])),w+' check trace')
                need(not s.get('warning') or 'focus' in s or 'trace' in s,w+' anchor warning')
                if 'links' in s or any(k.startswith('partner') for k in s):need('partner' in s,w+' add a partner')
            if kind=='rulers':
                bars=s.get('rulers')
                need(isinstance(bars,list) and 2<=len(bars)<=4,w+' choose two to four rulers')
                for bar in bars:
                    need(isinstance(bar,dict) and set(bar)=={'start','span','value'} and number(bar['start'],0,.75) and number(bar['span'],.25,1) and bar['start']+bar['span']<=1.00001 and text(bar['value'],12),w+' fix ruler bounds or value')
            if kind=='gap':
                off=s.get('offset')
                need(isinstance(off,list) and len(off)==2 and all(number(a,-1.85,1.85) for a in off) and .12<=math.hypot(*off)<=1.85,w+' supply offset in radii')
            if kind=='map':need('field' in s and 'plot' in s and 'links' in s,w+' overlay map on field and supply plot and links')
            if kind=='diagram':need('links' in s or 'plot' in s,w+' supply plot or links')
            if 'plot' in s:
                plot=s['plot']
                need(isinstance(plot,list) and len(plot)>=3 and all(map(point,plot)) and len({tuple(x) for x in plot})>=3,w+' draw a polygon')
            if 'links' in s:
                links=s['links']
                need(isinstance(links,list) and 1<=len(links)<=8,w+' supply one to eight links')
                for link in links:
                    need(isinstance(link,dict) and set(link)<=set('from to name mode angle'.split()) and point(link.get('from')) and point(link.get('to')) and link.get('mode','beam') in ('beam','measure','dash') and number(link.get('angle',0),-.85,.85) and ('name' not in link or text(link['name'],14)),w+' invalid link')
            s['sources']={}
            new={}
            for k,role in MEDIA.items():
                if k not in s:continue
                value=s[k]
                need(text(value),w+' name the '+k)
                if value.startswith('@'):
                    ref=value[1:]
                    need(ref in registry and (role=='field')==(registry[ref]=='field'),w+' reference a previous original of the same media class')
                else:
                    if k!='field':need(text(s.get('action')) and text(s.get('view')),w+' give action and view for new cutouts')
                    slot=role+str(j)
                    scene['art'][slot]={}
                    ref=f's{i:02}-{slot}'
                    new[ref]=role
                s['sources'][k]=ref
            if 'site' in s:
                val=s['site']
                need(text(val) and val.startswith('@') and registry.get(val[1:]) in ('photo','pair'),w+' use an earlier cutout for station icons')
                s['sources']['site']=val[1:]
            registry.update(new)
            s['mix']=choose(old,s,j-1)
            old=s
            list(cues(scene,j-1,scenes[i]['at'],w))
    need('field' in registry.values(),'Supply a black-and-white background field in at least one shot')
    need('say' in scenes[0] or any(a['kind']=='type' for b in scenes for a in b['shots']),'Give one punch line its own type shot')

def brief(s,k):
    if k=='field':
        return [s[k],s.get('fieldMode','aerial' if s['kind']=='map' else 'landscape'),'Monochrome photographic background. Wide scene, real depth, clean horizon or overhead texture. No people in foreground, lettering or marks. RGB PNG, opaque.']
    return [s[k],s['view'],s['action'],'Black and white editorial photograph. Complete isolated silhouette, transparent RGBA PNG. No text, logo or cast shadow.']

def guide(job,rows):
    from motion_plan import sheet
    sheet(job['scenes'])
    out=['# '+job['topic'],'','Each original has one file. Repeated slots share that original.']
    for i,scene in enumerate(job['scenes'][:-1],1):
        for j,s in enumerate(scene['shots'],1):
            out.extend(['',f"## {i}.{j} · {scene['section']} · {s['kind']} · {s['mix']}"])
            for k,ref in s['sources'].items():
                note='Use existing image' if s[k].startswith('@') else '. '.join(brief(s,k))
                out.append(f"- {k} · {rows[ref]['file']} · {note}")
    from pathlib import Path
    Path('shots.md').write_text('\n'.join(out)+'\n',encoding='utf8')

