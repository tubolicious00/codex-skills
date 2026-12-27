"""Offline contract tests. Run from the skill's scripts folder."""
import os,copy,unittest
from pathlib import Path
from fresh import read, ROOT
from author import compose,blank
from reel import names

def cue(phrase,why='track the same target',**kw):
    return dict(highlight=why,phrase=phrase,**kw)

def spec():
    rows=blank()
    for i,row in enumerate(rows):
        row['section']='FIELD CHECK'
        for j,line in enumerate(row['lines']):
            line[1]=['first','next','last'][j]
            if len(line)==3:line[2]='another'
        for j in range(len(row['shots'])):
            phrase='another' if i==8 and j else row['lines'][j][1]
            row['shots'][j]=dict(kind='type',motion={'main':cue(phrase)})
    opening=rows[0]['shots']
    opening[0]=dict(kind='photo',subject='survey tape',view='profile',action='blade feeds out',style='dial',
                    field='hills',mask=True,ghost='DISTANCE',motion={k:cue('first') for k in ('main','ghost','field')})
    opening[2]=dict(kind='photo',subject='@s01-photo1',field='@s01-field1',style='dial',mask=True,
                    motion={k:cue('last') for k in ('main','field')})
    rows[3]['shots'][0]=dict(kind='rulers',rulers=[dict(start=x,span=.6,value='20 m') for x in (0,.2,.2)],
        motion=dict(main=cue('first'),row1=cue('first'),row2=cue('next'),row3=cue('last',sfx='click')))
    rows[9]['shots'][0]=dict(kind='photo',subject='@s01-photo1',partner='survey prism',view='profile',action='aim at the lens',
        style='split',links=[{'from':[.8,.6],'to':[.5,.3]}],
        motion=dict(main=cue('first'),partner=cue('first'),link1=cue('next')))
    rows[10]['shots'][0]=dict(kind='map',field='aerial',site='@s01-photo1',plot=[[.4,.14],[.8,.2],[.75,.6],[.3,.5]],
        links=[{'from':[x,.87],'to':[.4,.14],'name':tag} for x,tag in ((.15,'A'),(.85,'B'))],
        motion=dict(main=cue('first'),field=cue('first'),link1=cue('first',delay=.35),link2=cue('next',sfx='click')))
    for i,off in [(11,[.54,-.35]),(12,[1.48,-.2])]:
        rows[i]['shots'][0]=dict(kind='gap',offset=off,motion=dict(main=cue('first'),reading=cue('first',delay=.34),limit=cue('first',delay=.67)))
    return rows

class Contract(unittest.TestCase):
    def test_real_roles_and_recall(self):
        s=compose(spec())
        self.assertEqual(set(names(dict(scenes=s))),{'s01-photo1','s01-field1','s10-pair1','s11-field1'})
        self.assertEqual(s[2]['art'],{})
        self.assertEqual(s[0]['shots'][2]['sources']['subject'],'s01-photo1')
        from clockwork import EDITION
        self.assertEqual(len({a['paper'] for a in s}),2 if EDITION=='mix' else 1)
    def test_scene_choices(self):
        s=compose(spec())
        self.assertEqual(s[10]['shots'][0]['mix'],'WallZoom')
        self.assertEqual(s[2]['shots'][0]['mix'],'CircleOpen')
        self.assertEqual(s[12]['shots'][0]['mix'],'Fade')
        rows=spec()
        rows[10]['shots'][0]['gl']='CrossZoom'
        self.assertEqual(compose(rows)[10]['shots'][0]['mix'],'CrossZoom')
    def test_bad_inputs(self):
        for i,patch in [(0,{'field':'@s01-photo1'}),(0,{'mask':True,'style':'contour'}),(0,{'subject':'@s16-photo1'}),
                        (1,{'gl':'FadeColor'}),(1,{'paper':'#abc'}),(2,{'subject':'hidden photo'}),(3,{'rulers':[]}),
                        (9,{'links':[{'from':[1.2,0],'to':[0,0]}]}),(10,{'plot':[]}),
                        (11,{'offset':[12,.2]}),(12,{'motion':{'main':cue('first')}})]:
            with self.subTest(i=i,patch=patch), self.assertRaises(ValueError):
                rows=spec()
                rows[i]['shots'][0].update(patch)
                compose(rows)
    def test_cue_sheet_follows_picture(self):
        scenes=compose(spec())
        from motion_plan import sound
        score=sound(scenes)
        self.assertIn(('click',332),[(x['kind'],x['f']) for x in score['events']])
        self.assertIn(('click',855),[(x['kind'],x['f']) for x in score['events']])
        self.assertNotIn(('whoosh',1015),[(x['kind'],x['f']) for x in score['events']])
    def test_missing_field_and_ambiguous_cues(self):
        with self.assertRaises(ValueError):
            rows=spec()
            rows[0]['shots']=[dict(kind='type',motion={'main':cue(x)}) for x in ('first','next','last')]
            rows[9]['shots'][0]=dict(kind='type',motion={'main':cue('first')})
            rows[10]['shots'][0]=dict(kind='type',motion={'main':cue('first')})
            compose(rows)
        with self.assertRaises(ValueError):
            rows=spec()
            rows[10]['shots'][0]['motion']['link2']['phrase']='absent phrase'
            compose(rows)
    def test_custom_hit_replaces_answer_and_transition_automatics(self):
        from motion_plan import sound
        for fx in ['hit','none']:
            rows=spec()
            rows[2]['shots'][0]['motion']['main']['sfx']=fx
            rows[2]['shots'][0]['gl']='CrossZoom'
            events=sound(compose(rows))['events']
            self.assertEqual([(e['kind'],e['f']) for e in events if 200<=e['f']<=210],[] if fx=='none' else [('hit',205)])

    def test_example(self):
        demo=ROOT/'references/example.json'
        self.assertTrue(demo.exists())
        self.assertEqual(len(compose(read(demo))),17)
if __name__=='__main__':unittest.main()



