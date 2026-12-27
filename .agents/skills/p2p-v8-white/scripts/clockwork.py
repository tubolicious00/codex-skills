"""A single 30 fps clock shared by authoring, playback, subtitles, music and QA."""
from fresh import ROOT,read
EDITION=read(ROOT/'assets/edition.json')['edition']
FPS=30
CLOSE=105
HALF={'cut':0,'Match':7,'SurveyWipe':6,'Iris':7,'WallZoom':7,'PullBack':7,'Glide':6,'CircleOpen':5,'CrossZoom':5,'Directional':5,'DirectionalWipe':5,'Fade':4}
def frames(s):
    return round(s[-1]['at']*FPS)+CLOSE
def length(s):
    return frames(s)/FPS
def current():
    return length(read('reel.json')['scenes'])
def budget(s):
    seconds=length(s)
    return (round(seconds*2.1),round(seconds*2.4))
def music_stop(s):
    # Finish three clear frames before even the incoming edge of the logo dissolve.
    return (frames(s)-CLOSE-HALF['PullBack']-3)/FPS
def paper_for(row,previous=False):
    p=row.get('paper','auto')
    if p not in ('auto','blue','white'):raise ValueError('Choose blue, white or auto for paper')
    if EDITION!='mix':
        if p not in ('auto',EDITION):raise ValueError('This edition keeps '+EDITION+' paper throughout')
        return EDITION=='white'
    if p!='auto':return p=='white'
    mood=row.get('mood','')
    if mood in ('stakes','tension','hook','warning','reveal'):return False
    if mood in ('clarity','relief','solution','explain','proof'):return True
    kind=row['shots'][0].get('kind','photo')
    if kind in ('rulers','map','diagram'):return True
    if kind=='type':return False
    return previous
