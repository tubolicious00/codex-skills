"""Regression checks for the V8 story, renderer inputs and speech clock."""
from pathlib import Path
from contextlib import chdir
import tempfile
import unittest
from fresh import ROOT, read, write
from clockwork import EDITION, frames, music_stop, budget
from director import build, script, review, DEMOS, SOUNDS, BRAND
from motion_plan import sound, timeline, tokens, score_files
from alignment import record, checked, subtitles, map_words
from score import roles, configure_effects
from validate_motion import protected, story

def deck():
    return read(ROOT/'references/story-v8.json')

def fitted():
    # Simulate a take that pauses for a third of a second after the question.
    values=build(deck())
    line=[w for s in values[:-1] for w in s['words']]
    line=[t+(.33 if t>=values[1]['at'] else .08) for t in line]
    return line+[26.7,27.1,27.4,27.69,28.2]

class DirectedStory(unittest.TestCase):
    def test_starter(self):
        s=build(deck())
        self.assertEqual(frames(s),900)
        self.assertFalse(review(s)['issues'])
        lo,hi=budget(s)
        self.assertTrue(lo<=len(script(s).split())<=hi)
        self.assertEqual({r['paper'] for r in s},{False,True} if EDITION=='mix' else {EDITION=='white'})
        self.assertEqual(s[-1]['paper'],s[-2]['paper'])
        self.assertEqual(s[1]['shots'][0]['sources']['mid'],'s02-mid1')
        self.assertEqual(len({r['shots'][0]['layout'] for r in s[:-1]}),8)

    def test_direction(self):
        for bad in ('hooks','choice','demo','turn','paper','camera','depth','contact','wrong_word','wrong_mark'):
            d=deck()
            r=d['scenes'][0]
            a=r['shot']
            if bad=='hooks':d['hooks'][2]=d['hooks'][0]
            if bad=='choice':d['selected']=2
            if bad=='demo':a['demo']='missing'
            if bad=='turn':d['scenes'][-1]['mood']='tension'
            if bad=='paper':r['paper']='red'
            if bad=='camera':a['camera']=[[0,1,.9],[23,5,8]]
            if bad=='depth':a['depth']={'blur':24}
            if bad=='contact':r['marks']['line']['offset']=2
            if bad=='wrong_word':r['copy']=['New words']
            if bad=='wrong_mark':r['marks']['line']['phrase']='a wall'
            with self.subTest(bad=bad),self.assertRaises(ValueError):build(d)

    def test_library(self):
        source=(ROOT/'assets/stage/proofs.js').read_text('utf8')
        for key in DEMOS:
            d=deck()
            d['scenes'][0]['shot']['demo']=key
            build(d)
            self.assertIn(key+':',source)

    def test_editorial_checks(self):
        d=deck()
        d['scenes'][0]['copy']=['Could','your bedroom']
        d['scenes'][1]['copy']=[]
        d['scenes'][2]['copy']=[]
        issues=review(build(d))['issues']
        self.assertTrue(any('reading time' in msg for msg in issues))
        self.assertTrue(any('60–75%' in msg for msg in issues))

    def test_cut_and_camera_continuity(self):
        s=build(deck())
        names=[c['name'] for c in timeline(s)]
        self.assertEqual(names,['cut','PullBack','Match','cut','Iris','SurveyWipe','Glide','Fade','PullBack'])
        self.assertEqual(s[1]['shots'][0]['camera'][-1],s[2]['shots'][0]['camera'][0])
        d=deck()
        d['scenes'][1]['shot']['gl']='Match'
        with self.assertRaises(ValueError):build(d)

    def test_cues_follow_speech(self):
        a,b=build(deck()),build(deck(),fitted())
        self.assertNotEqual(b[1]['at'],a[1]['at'])
        self.assertEqual(b[1]['at'],round(fitted()[7]*30)/30)
        cues=lambda s:{v['kind']:v['f'] for v in sound(s)['events']}
        self.assertEqual(cues(b)['stake']-cues(a)['stake'],10)
        self.assertEqual(cues(b)['bell'],frames(b)-74)
        self.assertLess(cues(b)['stake'],music_stop(b)*30)
        self.assertEqual(frames(a),frames(b))

    def test_subtitles_and_receipt(self):
        with tempfile.TemporaryDirectory() as folder,chdir(folder):
            d=deck()
            s=build(d)
            write('story.json',d)
            Path('script.txt').write_text(script(s),encoding='utf8')
            Path('vo.wav').write_bytes(b'test receipt only')
            write('marks.json',{'words':[dict(word=w,start=t,end=t+.05) for w,t in zip(tokens(script(s)),fitted())]})
            receipt=record(d,'marks.json')
            self.assertEqual(receipt['estimated'],[])
            aligned=build(d,checked(receipt))
            full=subtitles(aligned,receipt)
            self.assertEqual(tokens(' '.join(full.splitlines()[2::4])),tokens(script(s)))
            self.assertIn(BRAND,full)
            Path('captions.srt').write_text(full,encoding='utf8')
            Path('CREDITS.md').write_text('Local test material')
            Path('out/qa').mkdir(parents=True)
            score_files(aligned)
            story(dict(scenes=aligned))
            Path('vo.wav').write_bytes(b'different recording')
            with self.assertRaises(ValueError):checked(receipt)

    def test_bad_alignment(self):
        records=[dict(word=str(k),start=k,end=k+.2) for k in range(10)]
        target='0 1 2 3 four 5 6 7 8 9'
        times,guesses=map_words(target,records)
        self.assertEqual(guesses,[[4,'four']])
        self.assertEqual(times[4],4)
        with self.assertRaises(ValueError):map_words('an unrelated narration',records)
        with self.assertRaises(ValueError):map_words(target,records[::-1])
        with self.assertRaises(ValueError):build(deck(),[t+2 for t in fitted()])

    def test_action_audio(self):
        for effect in SOUNDS:
            d=deck()
            d['scenes'][0]['marks']['line']['sfx']=effect
            s=build(d)
            config=read(ROOT/'assets/sounddesign.json')
            configure_effects(s,config)
            self.assertIn(effect,roles(s))
            self.assertEqual(set(config['samples']),set(roles(s))|{'voice'})
            self.assertEqual(set(roles(s)),{rule['name'] for rule in config['rules']})

    def test_custom_scene_editable(self):
        import shutil
        with tempfile.TemporaryDirectory() as folder,chdir(folder):
            shutil.copytree(ROOT/'assets/stage','.',dirs_exist_ok=True)
            protected()
            Path('custom.js').write_text('// job drawing')
            protected()
            Path('director.js').write_text('// unexpected stage change')
            with self.assertRaises(ValueError):protected()

if __name__=='__main__':unittest.main()
