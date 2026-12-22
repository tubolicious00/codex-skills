"""Match authored emphasis to the fixed stage and print an editor's cue sheet."""
from pathlib import Path
import re
from validate_motion import need

LAYERS = ('main', 'partner', 'focus', 'trace', 'label')


def tokens(value):
    return re.findall(r'[^\W_]+', value.casefold())


def caption_parts(scene):
    for beat in scene['beats']:
        for index, delay in [(1, 0), (2, beat[3]), (7, beat[8] if len(beat) > 8 else 0)]:
            if index < len(beat) and beat[index]:
                yield round(beat[0] + delay, 3), beat[index]


def window(scene, index, end):
    starts = [0]
    if scene['swipe']:
        starts.append(scene['swipe'])
    if scene['at'] == 0:
        starts.append(2.8)
    starts.append(round(end - scene['at'], 3))
    return starts[index], starts[index + 1]


def cues(scene, index, end, where):
    shot = scene['shots'][index]
    start, stop = window(scene, index, end)
    expected = [key for key in LAYERS if key == 'main' or key in shot]
    motion = shot.get('motion')
    need(isinstance(motion, dict) and set(motion) == set(expected),
         f'{where} motion needs exactly {expected}. Give each a highlight and phrase.')
    parts = [(at, text) for at, text in caption_parts(scene) if start <= at < stop]
    for key in expected:
        cue = motion[key]
        prefix = f'{where} motion.{key}'
        need(isinstance(cue, dict) and set(cue) == {'highlight', 'phrase'},
             f'{prefix} needs highlight and phrase')
        highlight, phrase = cue['highlight'], cue['phrase']
        need(isinstance(highlight, str) and len(tokens(highlight)) >= 2,
             f'{prefix} describe the physical detail')
        need(isinstance(phrase, str) and tokens(phrase), f'{prefix} supply a spoken phrase')
        matches = [at for at, text in parts if tokens(text) == tokens(phrase)]
        need(len(matches) == 1, f'{prefix} copy one unambiguous caption part from {parts}')
        yield key, matches[0], highlight, phrase


def verify_script(scenes, narration):
    remaining = tokens(narration)
    for scene in scenes[:-1]:
        for _, text in caption_parts(scene):
            phrase = tokens(text)
            pos = next((i for i in range(len(remaining)) if remaining[i:i+len(phrase)] == phrase), None)
            need(pos is not None, f'Restore spoken cue in script order or edit the storyboard and rerun apply and text: {text}')
            remaining = remaining[pos+len(phrase):]


def sheet(scenes):
    lines = ['# Motion and speech targets', '',
             'Times are planned cue onsets in seconds. Listen and check the actual landing in playback.',
             'The compass bug, section name and drafting marks identify the chapter. They travel with the camera on its opening phrase and leave on the chapter cut.']
    for n, scene in enumerate(scenes[:-1]):
        next_scene = scenes[n+1]
        end = next_scene['at']
        outgoing = 'push in and cut' if next_scene['transition'] == 'zoom' else 'cut into the next slam'
        lines.extend(['', f"## {n+1} · {scene['section']} · {scene['transition']}", '',
                      '| Cue | Graphic | Highlight | Enter | Exit | Spoken phrase |',
                      '|---|---|---|---|---|---|'])
        def add(at, layer, highlight, entrance, exit_move, phrase):
            cells = [f"{scene['at']+at:.2f}", layer, highlight, entrance, exit_move, phrase]
            lines.append('| ' + ' | '.join(x.replace('|', ' / ').replace('\n',' ') for x in cells) + ' |')
        for i, shot in enumerate(scene['shots']):
            start, stop = window(scene, i, end)
            leave = outgoing if i+1 == len(scene['shots']) else ('swipe left' if stop == scene['swipe'] else 'cut')
            side = shot.get('enter', 1 if (n+i+1)%2 else -1)
            moves = dict(main='slide from ' + ('right' if side == 1 else 'left') + ' with ' + shot['style'] + ' framing',
                         partner='slide from ' + ('left' if side == 1 else 'right'),
                         trace='draw between pins', focus='tighten the reticle', label='fade up the label')
            for key, at, detail, phrase in cues(scene, i, end, str(n+1)):
                title = dict(main=shot['subject'], partner=shot.get('partner'), label=shot.get('label')).get(key, key)
                exit_at = f"{leave} at {scene['at']+stop:.2f}"
                add(at, title, detail, moves[key], exit_at, phrase)
                if shot.get('warning') and key == ('focus' if 'focus' in shot else 'trace'):
                    add(at, 'Conflict brackets', detail, 'fade in around the marked feature', exit_at, phrase)
        for b, beat in enumerate(scene['beats']):
            last = b+1 == len(scene['beats'])
            stop = end if last else scene['at'] + scene['beats'][b+1][0]
            exit_move = outgoing if last else ('swipe left' if scene['beats'][b+1][0] == scene['swipe'] else 'replace on beat')
            for at, text in caption_parts({'beats':[beat]}):
                add(at, 'Type', text, 'rise into place', f'{exit_move} at {stop:.2f}', text)
    lines.extend(['', '## Close · 41.50–45.00', '',
                  'Compass rotates and settles on “Point to Point”. Reveal the wordmark upward on “Surveying Services”. Hold both to the final cut.'])
    Path('motion.md').write_text('\n'.join(lines)+'\n', encoding='utf8')
