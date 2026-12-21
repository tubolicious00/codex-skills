"""Create an editable copy deck and role-specific, per-shot production briefs."""
from pathlib import Path
from fresh import read,write
from validate_motion import camera,need,walk
BRIEFS={
 'tape':'Hero object, three-quarter view facing left. Keep upper left free for the hook. Whole silhouette, no base.',
 'return':'Same kind of object in a new angle with different highlights. Keep the hook visible.',
 'full':'Full surveyor and tripod in profile facing right. Include every foot and leg. Keep sight aperture visible.',
 'ridge':'3:2 wide foothills, palms and continuous field to bottom edge. Transparent sky. No buildings in the center.',
 'aerial':'True 9:16 overhead farmland, central empty plot, road and houses near edges, no lines. Opaque full frame.',
 'eye':'Single detailed human eye, gaze into lens, inside a long torn paper strip with two irregular fiber edges. Center iris at 50%,50%. Transparent beyond torn edges.',
 'profile':'Surveyor in hard hat operating an optical instrument, close profile facing right. Natural contact at eyepiece, crop lower torso.',
 'station':'Total station front view, circular lens and clear rectangular display. Aim straight at viewer, full housing.',
 'mark':'Weathered concrete survey monument, engraved cross in inset metal cap. Three-quarter view from above. Unlettered.',
 'level':'Top-down isolated circular bubble level. Bubble centered within engraved rings. No perspective tilt.',
 'prism':'One front-facing prism head without pole. Center of reflector at 50%,36%. The stage adds the pole.',
 'stationA':'Compact centered total station with base only, three-quarter left profile. No tripod.',
 'stationB':'Second total station from other side, full base and housing, no tripod.',
 'woman':'Surveyor studying a tablet with a natural hand grip. Face in three-quarter profile looking down. Mid torso.',
 'house':'Isometric detached house on clean rectangular land cutaway. Front left, near right and far right corners exposed.',
 'plan':'Rolled survey plan with fine black linework, no letters, isolated. Low oblique angle from front. Leave center blank.',
 'hand':'Hand holding a mechanical pencil approaching from upper right. Visible graphite tip near lower left. No desk or paper.',
 'hero':'Physical object that proves the bold phrase. Name the exact feature the leader touches. Single clear silhouette.'}
def brief(i,k,scene):
    if k=='full' and i==1 and scene.get('ruler') is False:return 'Tall standing subject of this hook, full height, centered over pedestal, flat feet or base.'
    if k=='mark' and i==8:return 'Macro view of the engraved cap on a monument, cross centered near 51%, 31%.'
    if k=='station' and i==9:return 'Upright total station on full tripod, center axis vertical, all feet visible.'
    return BRIEFS[k]
def guide(job,rows):
    text=['# '+job['topic'],'','Use the subject prescribed by your new story. Each row is a distinct new original. Inspect the linked owner frame separately.','','For foregrounds use monochrome silver-gelatin studio photography, true alpha, crisp texture, no baked shadow, labels, lettering or watermark. Studio light from upper left. Fields are quiet, low contrast.']
    sample=[24,184,222,352,414,466,530,587,663,759,879,943,1052,1128,1169,1227,1320]
    story=[]
    for i,s in enumerate(job['scenes'],1):
        text.extend(['',f"## {i:02} • {s['layout']} • {s['at']}s • references/frames/{sample[i-1]:04}.jpg",s['section']+' | '+' → '.join(b[2] for b in s['beats'])])
        if i<17:
            entry=dict(scene=i,section=s['section'],lines=[[b[1],b[2]]+([b[7]] if len(b)>7 else []) for b in s['beats']])
            for k in ('tags','echo','value','pedestal'):
                if k in s:entry[k]=s[k]
            story.append(entry)
        for k in s['art']:
            role=f's{i:02}-{k}';text.append('- '+rows[role]['file']+' — '+brief(i,k,s))
    if not Path('story.json').exists():write('story.json',story)
    Path('shots.md').write_text('\n'.join(text)+'\n',encoding='utf8')
def apply(j):
    draft=read('story.json');walk(draft)
    need(len(draft)==16,'Write 16 scene rows and leave the brand automatic.')
    for i,(row,s) in enumerate(zip(draft,j['scenes']),1):
        need(row['scene']==i and len(row['lines'])==len(s['beats']),f'Scene {i} keep the phrase count.')
        for b,line in zip(s['beats'],row['lines']):
            need(isinstance(line,list) and len(line)==(3 if len(b)>7 else 2) and all(isinstance(x,str) for x in line) and line[1].strip(),f'Scene {i} lines need setup, emphasis and optional third line')
            if len(b)>6 and b[6] in ('hook','band','answer'):need(not line[0],f'Scene {i} keep first text empty')
            b[1:3]=line[:2]
            if len(line)==3:b[7]=line[2]
        allowed={'scene','lines','section','tags','echo','value','ruler','pedestal','leftLabel','rightLabel','displayTop','displayBottom','edgeLabel','rim','excess','result','cornerLabel','origin','distanceLabel','prismLabel','beamLabel'}
        need(not set(row)-allowed,'Geometry and layout changes go in reel.json after apply.')
        s.update({k:v for k,v in row.items() if k not in ('lines','scene')})
    camera(j['scenes']);return j
