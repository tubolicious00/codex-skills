import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';

async function planTools() {
  return import('./plan.mjs').catch((error) => {
    if (error.code === 'ERR_MODULE_NOT_FOUND') assert.fail('Plan validation and retiming are not implemented.');
    throw error;
  });
}

const plan = {
  id: 'test-film', title: 'Test film', film: 1, fps: 30, width: 1920, height: 1080, totalFrames: 180,
  scenes: [
    {start: 0, end: 60, headline: 'FIRST.', label: '', layout: 'roll', theme: 'red', board: 'Enter.', bridge: 'push: 55–66'},
    {start: 60, end: 120, headline: 'THEN THIS.', label: '', layout: 'product', theme: 'light', board: 'Connect.', bridge: 'expand: 115–126', lockedStart: true},
    {start: 120, end: 180, headline: 'LAST.', label: '', layout: 'outro', theme: 'dark', board: 'Resolve.', bridge: 'End of film'},
  ],
  events: [{id: 'card', scene: 1, frame: 90}],
  cues: [{eventId: 'card', frame: 90, cue: 'pop'}, {eventId: 'card', frame: 84, cue: 'riser'}],
};

test('retiming preserves locked boundaries and exact text, with aligned events and audio pre-roll', async () => {
  const {retime, validate} = await planTools();
  const next = retime(plan, {totalFrames: 240, boundaries: {2: 150}});
  assert.deepEqual(next.scenes.map(({start, end}) => [start, end]), [[0, 60], [60, 150], [150, 240]]);
  assert.deepEqual(next.scenes.map(({headline}) => headline), plan.scenes.map(({headline}) => headline));
  assert.equal(next.scenes[1].bridge, 'expand: 145–156');
  assert.equal(next.events[0].frame, 105);
  assert.deepEqual(next.cues.map(({frame}) => frame), [105, 99]);
  assert.doesNotThrow(() => validate(next));
  assert.equal(plan.events[0].frame, 90);
});

test('locked conflicts and unresolved audio event IDs fail with their location', async () => {
  const {retime, validate} = await planTools();
  assert.throws(() => retime(plan, {boundaries: {1: 75}}), /boundary 1 is locked at frame 60/i);
  assert.throws(() => validate({...plan, cues: [{eventId: 'missing', frame: 90, cue: 'pop'}]}), /cues\[0\].*missing/);
  const broken = structuredClone(plan);
  broken.scenes[1].start++;
  assert.throws(() => validate(broken), /scenes\[1\].*start/);
});

test('unlocked downstream beats stay positive when compressed, with half-up rounding', async () => {
  const {retime, secondsToFrames} = await planTools();
  assert.equal(secondsToFrames(.15, 30), 5);
  const next = retime(plan, {totalFrames: 90});
  assert.deepEqual(next.scenes.map(({end}) => end), [60, 75, 90]);
  assert.equal(next.events[0].frame, 68);
});

test('sample film partition and all three bridge styles validate at 30 seconds', async () => {
  const {validate} = await planTools();
  const films = JSON.parse(readFileSync(new URL('../src/films.json', import.meta.url), 'utf8'));
  for (const film of films.filter(({film}) => film <= 5)) {
    validate(film);
    assert.equal(film.totalFrames / film.fps, 30);
    assert.deepEqual(film.scenes.map(({end}) => end), [28, 56, 113, 169, 225, 281, 338, 394, 450, 506, 563, 675, 788, 900]);
    assert.equal(new Set(film.scenes.slice(0,-1).map(({bridge}) => bridge.split(':')[0])).size, 3);
  }
});
