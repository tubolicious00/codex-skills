"""Offline regression suite for the P2P V5 White authoring contract."""
import copy
import json
import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

K = Path(__file__).resolve().parents[1]


def brief():
    from author import blank
    rows = blank()
    for i, row in enumerate(rows):
        row['section'] = 'CROSS SECTION'
        for line in row['lines']:
            line[1] = 'water'
            if len(line)==3:line[2]='flows'
            if len(row['lines'])>1 and len(row['shots'])==1:line[1]='water' if line is row['lines'][0] else 'flows'
        for j, shot in enumerate(row['shots']):
            shot.update(subject=f'bronze valve {chr(i+65)}{chr(j+65)}', action='turns under pressure',
                        motion={'main':{'highlight':'water through valve','phrase':'water'}}, view='oblique left', style=['dial','window','sweep','arch','split'][(i+j)%5])
    rows[8]['shots'][1]['motion']['main']['phrase']='flows'
    return rows


class Variation(unittest.TestCase):
    def test_matching_family_and_concrete_details(self):
        from author import key,compose
        for a,b in [('steel drain pipe','new drainpipe'),('white quadcopter','mapping drone'),('rubber boots','rubber boot'),('overhead terrain model','3D terrain model')]:
            self.assertEqual(key(a),key(b))
        self.assertNotEqual(key('landing skid'), key('drone'))
        rows=brief()
        rows[1]['shots'][0]['subject']='planting spade handle'
        compose(rows)
    def test_optional_roles_cannot_copy_another_shot(self):
        from author import compose
        rows=brief()
        rows[15]['shots'][0]['field']=rows[0]['shots'][0]['subject']
        with self.assertRaises(ValueError):compose(rows)
    def test_reject_invalid_shot_directives(self):
        from author import compose
        for k,v in [('label',123),('warning','false'),('focus',[.8,2]),('trace',[]),('partner',True)]:
            rows=brief()
            rows[3]['shots'][0][k]=v
            with self.assertRaises(ValueError):compose(rows)
    def test_new_topic_has_no_starter_photos(self):
        from author import blank, compose
        rows = blank()
        self.assertEqual(20, sum(len(s['shots']) for s in rows))
        for s in rows:
            for shot in s['shots']:
                self.assertEqual('',shot['subject'])
        with self.assertRaises(ValueError):
            compose(rows)

    def test_all_positions_are_replaceable(self):
        from author import compose
        from validate_motion import camera
        a = brief()
        b = copy.deepcopy(a)
        for scene in b:
            for shot in scene['shots']:
                shot['subject'] = shot['subject'].replace('bronze valve','orchid seed')
        first, second = compose(a), compose(b)
        camera(first)
        camera(second)
        for i in range(16):
            self.assertNotEqual(first[i]['shots'], second[i]['shots'])
        self.assertEqual([1.3,1.02,1.01],[s['swipe'] for s in first if s['swipe']])
        first[8]['swipe']=None
        with self.assertRaises(ValueError):
            camera(first)

    def test_reskins_fail(self):
        from author import compose
        for name in ['torn paper eye', 'chrome tape measure', 'surveyor on tripod','hand drawing on a plan']:
            rows=brief()
            rows[1]['shots'][0]['subject']=name
            with self.assertRaises(ValueError, msg=name):
                compose(rows)
        rows=brief()
        rows[8]['shots'][1]=rows[8]['shots'][0]
        with self.assertRaises(ValueError):
            compose(rows)

    def test_prior_subject_survives_new_angle(self):
        from author import compose, remember, check_history
        with tempfile.TemporaryDirectory() as td, patch.dict(os.environ, P2P_VISUAL_HISTORY=str(Path(td)/'memory.json')):
            a=brief()
            a[0]['shots'][0]['subject']='Corrugated drain pipe'
            job=dict(id='a',scenes=compose(a))
            remember(job)
            check_history(job)
            b=brief()
            b[0]['shots'][0].update(subject='drain pipe', view='from below')
            with self.assertRaisesRegex(ValueError,'drain pipe'):
                check_history(dict(id='b',scenes=compose(b)))

if __name__ == '__main__':
    unittest.main()
