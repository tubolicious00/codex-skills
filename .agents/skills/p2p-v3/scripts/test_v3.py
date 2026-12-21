"""Portable contract tests, offline. Use the same Python as reel.py."""
import unittest,copy,os,tempfile,sys,subprocess,json
from pathlib import Path
from PIL import Image,ImageDraw
K=Path(__file__).resolve().parents[1]
def scenes():return json.loads((K/'assets/structure.json').read_text('utf8'))
class Contract(unittest.TestCase):
 def test_windows_init_and_board_inputs(self):
    with tempfile.TemporaryDirectory() as td:
        dest=Path(td)/'job with spaces'
        run=subprocess.run([sys.executable,str(K/'scripts/reel.py'),'init',str(dest),'Should you trust a fence?','--fence'],capture_output=True,text=True,encoding='utf8')
        self.assertEqual(run.returncode,0,run.stderr)
        self.assertIn('fence', (dest/'reel.json').read_text('utf8').lower())
        self.assertEqual(43,len(json.loads((dest/'assets.json').read_text('utf8'))))
 def test_reference_camera(self):
    from validate_motion import camera
    camera(scenes())
    for change in [dict(transition='cut'),dict(at=4.3),dict(paper=True)]:
        seq=scenes();seq[1].update(change)
        with self.assertRaises(ValueError):camera(seq)
    seq=scenes();seq[8]['swipe']=None
    with self.assertRaises(ValueError):camera(seq)
    seq=scenes();seq[0]['layout']='poster'
    with self.assertRaises(ValueError):camera(seq)
 def test_notes_and_subtitles(self):
    from validate_motion import clean
    for x in ['Illustrative design','illUStrative image','illustrative / scale','Illustration only','Scale – for reference only','Not to scale','For demonstration purposes only','Example lot','sample diagram','Artist’s impression','Conceptual rendering','Enlarged view / illustration','not drawn to scale','for display only','I L L U S T R A T I V E','Larawan para sa ilustrasyon lamang','Halimbawa lamang','indicative only','diagram for visualization purposes','image shown for clarity only']:
        with self.subTest(text=x),self.assertRaises(ValueError):clean(x)
    clean('Check the scale on your plan. Locate the reference point.')
    clean('Look for reference marks before measuring a lot.')
    for bad in ['Image for visual purposes only','Drawing is a representation only','Scale is approximate','Indicative layout','Concept only','This diagram is not to any scale','N.T.S.','For example purposes only','Reference image','Artist rendition']:
        with self.subTest(label=bad),self.assertRaises(ValueError):clean(bad)
    clean('Compare the field measurements. Point to Point Surveying Services.')
 def test_opaque_and_fake_border(self):
    from validate_cutouts import inspect
    with tempfile.TemporaryDirectory() as td:
        p=Path(td)/'subject.png'
        for mode in ['RGB','RGBA']:
            im=Image.new(mode,(640,800),'white');im.save(p)
            with self.assertRaises(ValueError):inspect(p,'s01-tape')
            inspect(p,'s04-aerial')
        im=Image.new('RGBA',(640,800));d=ImageDraw.Draw(im)
        d.rectangle((90,90,550,710),fill='white');im.save(p)
        with self.assertRaises(ValueError):inspect(p,'s01-tape')
        d.rectangle((0,0,639,799),fill=(0,0,0,0));d.ellipse((90,90,550,710),fill='gray');im.save(p)
        self.assertGreater(inspect(p,'s01-tape')['clear'],0.1)
 def test_voice_requires_receipt(self):
    from generate_voice import validate
    with tempfile.TemporaryDirectory() as td:
        prev=Path.cwd()
        try:
            os.chdir(td);Path('vo.wav').write_bytes(b'unknown')
            with self.assertRaisesRegex(ValueError,'[Rr]eceipt'):validate('tts:claimed')
        finally:os.chdir(prev)
 def test_reference_audio_cannot_be_reused(self):
    import fresh
    with tempfile.TemporaryDirectory() as td:
        previous=fresh.HISTORY
        try:
            fresh.HISTORY=Path(td)/'history.json'
            asset=dict(kind='audio',file=str(K/'references/voice-reference.mp3'),source='tts:unrelated',license='Gemini Fenrir',verified=True)
            with self.assertRaisesRegex(ValueError,'reuse detected'):fresh.audit('test',{'voice':asset})
        finally:fresh.HISTORY=previous
 def test_visual_review_expires(self):
    from validate_motion import stamped
    with tempfile.TemporaryDirectory() as td:
        f=Path(td)/'artwork';f.write_bytes(b'old')
        prior=stamped([f]);f.write_bytes(b'new')
        self.assertNotEqual(stamped([f]),prior)
 def test_cues(self):
    from validate_motion import cues
    c=json.loads((K/'assets/cues.json').read_text('utf8'));cues(c)
    c['events'][-1]['f']=900
    with self.assertRaises(ValueError):cues(c)
 def test_diagram_must_show_a_change(self):
    from validate_motion import camera
    s=json.loads((K/'references/fence.json').read_text('utf8'));camera(s)
    for key in ('links','plot','notes','bands'):
        s[12][key]=copy.deepcopy(s[11].get(key,[]))
    s[12]['links'][1][2]=.25
    with self.assertRaisesRegex(ValueError,'13'):camera(s)
 def test_copy_is_independent_of_position(self):
    from validate_motion import story
    seq=scenes()
    for row in seq:
        for b in row['beats']:b[5]-=1
    with self.assertRaisesRegex(ValueError,'starter copy'):story({'scenes':seq})
 def test_anchor_retains_arrival(self):
    import reel
    with tempfile.TemporaryDirectory() as td:
        prev=Path.cwd()
        try:
            reel.init(str(Path(td)/'anchor'),'Test anchored picture')
            with reel.player(True) as f:
                xy=f.page.evaluate("""() => {
                    seek(4.23);let log=[];
                    let test=document.createElement('canvas');test.width=test.height=512;
                    function sample(n0,key,local,tx,ty) {
                      n=n0;u=local;shot().art[key].anchor=[.5,.5,tx,ty];
                      I[slot(key)]=test;let saved=C.drawImage;
                      C.drawImage=function(img){if(img===test){let m=C.getTransform();log.push([m.e,m.f])}}
                      pic(key,0,0,400);C.drawImage=saved
                    }
                    sample(1,'eye',0,533,1039);sample(1,'eye',.7,533,1039);
                    sample(9,'full',0,320,1046);sample(9,'prism',0,0,0);
                    return log
                }""")
                self.assertEqual([[1083,1039],[533,1039],[16,1046],[0,420]],xy)
        finally:os.chdir(prev)
 def test_voice_actually_mixed(self):
    from generate_voice import check_design
    d=json.loads((K/'assets/sounddesign.json').read_text('utf8'))
    check_design(d)
    for field,val in [('place',[]),('rules',[]),('duration',30)]:
        with self.subTest(field=field),self.assertRaises(ValueError):check_design(dict(d,**{field:val}))
    d['samples']['voice']['gain_db']=-75
    with self.assertRaises(ValueError):check_design(d)
if __name__=='__main__':unittest.main(verbosity=2)
