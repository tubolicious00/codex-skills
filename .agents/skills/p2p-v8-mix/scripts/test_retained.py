"""Portable contract tests, offline. Use the same Python as reel.py."""
import unittest,copy,os,tempfile,sys,subprocess,json
from pathlib import Path
from PIL import Image,ImageDraw
K=Path(__file__).resolve().parents[1]
def scenes():return json.loads((K/'assets/structure.json').read_text('utf8'))
class Contract(unittest.TestCase):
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
            inspect(p,'s04-field1')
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
            from unittest.mock import patch
            reference=next(row for row in fresh.read(K/'assets/blocked.json') if row.get('pcm'))
            recording=Path(td)/'recording.wav'
            recording.touch()
            asset=dict(kind='audio',file=str(recording),source='tts:unrelated',license='Gemini Fenrir',verified=True)
            fingerprint={**reference,'sha':'different file encoding','source':asset['source']}
            with patch('fresh.fingerprint',return_value=fingerprint):
                with self.assertRaisesRegex(ValueError,'reuse detected'):fresh.audit('test',{'voice':asset})
        finally:fresh.HISTORY=previous
 def test_visual_review_expires(self):
    from validate_motion import stamped
    with tempfile.TemporaryDirectory() as td:
        f=Path(td)/'artwork';f.write_bytes(b'old')
        prior=stamped([f]);f.write_bytes(b'new')
        self.assertNotEqual(stamped([f]),prior)
 def test_voice_actually_mixed(self):
    from generate_voice import check_design
    d=json.loads((K/'assets/sounddesign.json').read_text('utf8'))
    from unittest.mock import patch
    with patch("score.verify_design"):
        check_design(d,[])
        for field,val in [('place',[]),('rules',[])]:
            with self.subTest(field=field),self.assertRaises(ValueError):check_design(dict(d,**{field:val}),[])
        d['samples']['voice']['gain_db']=-75
        with self.assertRaises(ValueError):check_design(d,[])
if __name__=='__main__':unittest.main(verbosity=2)
