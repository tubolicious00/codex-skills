"""Test the spoken targets and shot boundaries using the actual compiler."""
import unittest
from test_v4 import brief
from author import compose
from motion_plan import verify_script


class MotionBriefTests(unittest.TestCase):
    def test_missing_main_cue(self):
        deck = brief()
        del deck[0]['shots'][0]['motion']
        with self.assertRaisesRegex(ValueError, 'motion'):
            compose(deck)

    def test_backdrop_rejected(self):
        deck = brief()
        deck[4]['shots'][0]['field'] = 'distant valley'
        with self.assertRaisesRegex(ValueError, 'field'):
            compose(deck)

    def test_all_layers_have_their_own_cue(self):
        deck = brief()
        shot = deck[2]['shots'][0]
        shot.update(trace=[[0.1,0.2],[0.9,0.8]], partner='field boot', focus=[0.3,0.6], label='OUTLET')
        for key in ['partner','focus','trace','label']:
            with self.assertRaisesRegex(ValueError, 'motion'):
                compose(deck)
            shot['motion'][key] = dict(highlight='the pinched outlet', phrase='water')
        compose(deck)
        shot['motion']['trace']['highlight'] = ''
        with self.assertRaisesRegex(ValueError, 'motion.trace'):
            compose(deck)

    def test_phrase_belongs_to_the_visible_shot(self):
        deck = brief()
        deck[8]['shots'][1]['motion']['main']['phrase'] = 'water'
        with self.assertRaisesRegex(ValueError, 'motion.main'):
            compose(deck)

    def test_missing_or_disordered_speech(self):
        scenes = [{'beats':[[0,'A fallen','branch.',0.4],[1,'Blocks the','flow.',0.5]]}, {}]
        verify_script(scenes,'A fallen branch blocks the flow.')
        with self.assertRaisesRegex(ValueError,'branch'):
            verify_script(scenes,'A fallen tree blocks the flow.')
        with self.assertRaises(ValueError):
            verify_script(scenes,'Blocks the flow. A fallen branch.')

    def test_fixed_field_including_logo(self):
        scenes = compose(brief())
        self.assertEqual(len({s['paper'] for s in scenes}),1)
        self.assertEqual(scenes[-1]['at'],41.5)

