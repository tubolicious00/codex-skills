"""Flexible timing, edition, camera and real-sound contracts."""
import os,tempfile,unittest
from pathlib import Path
from unittest.mock import patch
import numpy as np
import soundfile as sf
from author import compose
from clockwork import EDITION,frames,length,music_stop,budget
from motion_plan import timeline,sound
from fresh import ROOT,read,write
from score import arrangement,config,verify_tail,verify_design
def example():
    return read(ROOT/'references/flexible.json')
class V7(unittest.TestCase):
    def test_lengths(self):
        for size in (30,39.5,45,60):
            d=example()
            d[-1]['seconds']+=size-30
            s=compose(d)
            self.assertEqual(frames(s),size*30)
            self.assertEqual(sound(s)['total'],frames(s))
            self.assertEqual(timeline(s)[-1]['frame'],frames(s)-105)
            self.assertEqual(timeline(s)[-1]['name'],'PullBack')
            self.assertEqual(sound(s)['events'][-1]['f'],frames(s)-74)
            self.assertAlmostEqual(music_stop(s),size-3.5-10/30)
            self.assertTrue(budget(s)[0]<budget(s)[1])
        for size in (29.9,60.1):
            d=example()
            d[-1]['seconds']+=size-30
            with self.assertRaises(ValueError):compose(d)
    def test_editions(self):
        s=compose(example())
        self.assertEqual({r['paper'] for r in s},{True,False} if EDITION=='mix' else {EDITION=='white'})
        d=example()
        d[0]['paper']='white' if EDITION!='white' else 'blue'
        if EDITION=='mix':self.assertTrue(compose(d)[0]['paper'])
        else:
            with self.assertRaises(ValueError):compose(d)
    def test_shot_cues(self):
        d=example()
        a,b=d[:2]
        a.update(seconds=a['seconds']+b['seconds'],starts=[0,a['seconds']],shots=a['shots']+b['shots'],lines=a['lines']+b['lines'],timing=a['timing']+b['timing'])
        d.pop(1)
        d[2]['shots'][0]['partner']='@s01-photo2'
        d[-1]['shots'][0]['subject']='@s01-photo2'
        s=compose(d)
        self.assertEqual(timeline(s)[1]['frame'],75)
        self.assertEqual(timeline(s)[1]['name'],'Glide')
        d[0]['starts'][1]=.1
        with self.assertRaises(ValueError):compose(d)
    def test_motion(self):
        s=compose(example())
        self.assertEqual([c['name'] for c in timeline(s)][:5],['cut','WallZoom','CircleOpen','Glide','WallZoom'])
        for key,value in [('travel',{'x':0}),('travel',{'turn':13}),('partnerTravel',{'x':40}),('pivot',[.6,1.01])]:
            d=example()
            d[0]['shots'][0][key]=value
            with self.assertRaises(ValueError):compose(d)
    def test_music_plan(self):
        s=compose(example())
        plan=dict(config(),sceneDb={'2':-6},bpm=88,sourceStart=2.3)
        design=arrangement(s,plan)
        self.assertEqual(design['music']['src_bpm'],88)
        self.assertAlmostEqual(design['music']['segments'][0]['src_to'],music_stop(s)+2.3)
        self.assertIn(-6,[v for t,v in design['buses']['music']['auto']])
        with self.assertRaises(ValueError):arrangement(s,dict(plan,sceneDb={'10':2}))
    def test_logo_is_music_free(self):
        s=compose(example())
        with tempfile.TemporaryDirectory() as td,patch('score.write'):
            p=Path(td)/'test.wav'
            x=np.zeros(frames(s)*1600,np.float32)
            x[200]=.1
            sf.write(p,x,48000,subtype='FLOAT')
            r=verify_tail(s,p)
            self.assertEqual(r['logo_peak'],0)
            x[r['first_sample']]=.0001
            sf.write(p,x,48000,subtype='FLOAT')
            with self.assertRaises(ValueError):verify_tail(s,p)
