import {readFileSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {renderAudio} from './audio-engine.mjs';
import {validate} from './plan.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (path) => JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));
const films = read(resolve(root, 'src/films.json'));
const productCues = read(resolve(root, 'src/product-cues.json'));

// Keys are beat numbers. Each pair names the visible product element and its cue.
const selectiveAccents = {
  1: {
    3: [[0, 'bass_tap'], [2, 'snap']], 4: [[0, 'pop'], [1, 'pop_double']], 6: [[1, 'pop'], [2, 'tick']],
    7: [[0, 'pop'], [2, 'tick']], 9: [[1, 'tick']], 10: [[1, 'bass_tap']], 11: [[1, 'snap']],
    13: [[0, 'pop'], [2, 'tick'], [4, 'snap']],
  },
  2: {
    3: [[0, 'bass_tap'], [1, 'pop']], 4: [[0, 'pop_double']], 6: [[0, 'pop'], [1, 'tick']],
    7: [[0, 'tick'], [2, 'pop']], 9: [[0, 'pop'], [2, 'snap']], 10: [[1, 'pop']],
    11: [[1, 'tick']], 13: [[0, 'pop'], [1, 'tick'], [2, 'snap']],
  },
  3: {
    3: [[0, 'pop'], [2, 'tick']], 4: [[0, 'tick'], [5, 'snap']], 6: [[0, 'pop'], [2, 'tick']],
    7: [[1, 'pop']], 8: [[0, 'bass_tap'], [2, 'tick']], 9: [[2, 'snap']],
    11: [[0, 'pop'], [5, 'tick']], 13: [[0, 'pop'], [5, 'snap']],
  },
  4: {
    3: [[0, 'pop'], [1, 'pop']], 4: [[1, 'pop']], 5: [[0, 'pop'], [1, 'pop_double']],
    7: [[0, 'pop'], [2, 'pop_double']], 8: [[0, 'tick'], [1, 'pop']],
    10: [[0, 'pop'], [1, 'snap']], 11: [[1, 'tick']], 12: [[0, 'pop'], [1, 'shimmer']],
  },
  5: {
    3: [[0, 'bass_tap'], [1, 'swipe_down'], [2, 'tick']], 5: [[1, 'pop'], [2, 'tick']],
    8: [[0, 'pop'], [2, 'snap']], 9: [[0, 'pop'], [1, 'pop_double']],
    10: [[1, 'shimmer']], 11: [[0, 'pop'], [3, 'tick']], 13: [[1, 'tick'], [2, 'snap']],
  },
};

const elementGain = {pop: .24, pop_double: .20, tick: .23, bass_tap: .23, snap: .25, shimmer: .23, swipe_down: .21};

function defaultEvents(film) {
  const events = [];
  film.scenes.forEach((scene, i) => {
    const beat = i + 1;
    const id = `b${beat}`;
    const {start, end, layout, headline} = scene;
    const eventId = `${id}-enter`;
    const entrance = {eventId, scene: i, subject: headline};
    if (layout === 'roll' || layout === 'product') {
      const pulseFrames = headline.trim().split(/\s+/).map((_, word) => word * 3);
      events.push({...entrance, frame: start + 4, cue: 'type_cluster', pulseFrames, gain: layout === 'roll' ? .27 : .135, pan: -.08});
    } else if (layout === 'punch') {
      events.push({...entrance, frame: start + 8, cue: scene.theme === 'red' || i === 0 ? 'impact' : 'snap', gain: .42});
    } else if (layout === 'echo') {
      events.push({...entrance, frame: start + 10, cue: scene.theme === 'red' ? 'snap' : 'bass_tap', gain: .33});
    } else if (layout === 'outro') {
      events.push(
        {...entrance, frame: start, cue: 'bass_tap', gain: .17, subject: 'Nested contour reveal'},
        {eventId: `${id}-logo`, scene: i, frame: start + 12, cue: 'impact', gain: .35, subject: 'Faceted A'},
        {eventId: `${id}-wordmark`, scene: i, frame: start + 25, cue: 'snap', gain: .18, subject: 'Automation ERA'},
        {eventId: `${id}-cta`, scene: i, frame: start + 42, cue: 'shimmer', gain: .33, subject: 'CTA, URL and underline'},
      );
    }
    if (i + 1 < film.scenes.length) {
      const bridge = scene.bridge.split(':')[0];
      const direction = {push: 'left', rise: 'up', expand: 'out'}[bridge];
      if (!direction) throw new Error(`Unknown visual bridge ${bridge} at ${film.id}/${id}`);
      events.push({
        eventId: `${id}-bridge`, scene: i + 1, frame: end, leadFrames: 5,
        cue: {push: 'swipe_down', rise: 'swipe_up', expand: 'riser'}[bridge], direction,
        durationSeconds: 10 / film.fps, gain: beat === 13 ? .25 : ({push: .10, rise: .14, expand: .17}[bridge]),
        pan: bridge === 'push' ? -.31 : 0, subject: `${bridge} into beat ${beat + 1}`,
      });
    }
    for (const [index, cue] of selectiveAccents[film.film][beat] ?? []) {
      const onset = productCues[String(film.film)][String(beat)][index];
      const companion = productCues[String(film.film)][String(beat)][index + 1];
      events.push({
        eventId: `${id}-element-${index}`, scene: i, frame: start + onset + 8,
        subject: `${scene.label} / product element ${index + 1}`,
        cue, gain: elementGain[cue], pan: [-.25, .22, .02, -.15, .18, 0][index],
        ...(cue === 'pop_double' ? {pulseFrames: [0, companion - onset]} : {}),
        ...(cue === 'swipe_down' ? {leadFrames: 6, durationSeconds: .36, direction: 'down'} : {}),
      });
    }
  });
  return events;
}

const selection = process.argv[2] ?? 'all';
const input = process.argv[3];
if (selection === '--plan') {
  if (!input) throw new Error('Use node scripts/audio.mjs --plan path/to/plan.json [output-folder]');
  const data = read(resolve(input));
  const plan = validate(data.plan ?? data);
  const audio = plan.audio ?? {};
  const output = process.argv[4] ?? resolve(root, 'public/audio', plan.id);
  renderAudio({
    id: plan.id, fps: plan.fps, frames: plan.totalFrames,
    bpm: audio.bpm ?? 128, seed: audio.seed ?? 42, profile: audio.profile,
    music: audio.music, events: plan.cues ?? [],
  }, output);
} else {
  const selected = films.filter((film) => selection === 'all' || [String(film.film), film.id].includes(selection));
  if (!selected.length) throw new Error(`Unknown film ${selection}. Use all, 1–5 or a film ID.`);
  const overrides = input ? read(resolve(input)) : {};
  for (const film of selected) {
    const events = defaultEvents(film);
    const changes = overrides[film.id] ?? overrides[String(film.film)] ?? {};
    for (const id of Object.keys(changes)) {
      if (!events.some((event) => event.eventId === id)) throw new Error(`Unknown event override ${film.id}/${id}`);
    }
    const profile = film.film - 1;
    const seed = 42 + profile * 113;
    const manifest = renderAudio({
      id: film.id, fps: film.fps, frames: film.totalFrames, bpm: 128, seed, profile,
      events: events.map((event) => ({...event, ...changes[event.eventId], eventId: event.eventId})),
    }, resolve(root, 'public/audio', String(film.film)));
    const planPath = resolve(root, 'plans', `${film.id}.json`);
    const plan = read(planPath);
    plan.events = manifest.events.map(({eventId, scene, frame, subject}) => ({id: eventId, scene, frame, subject}));
    plan.audio = {bpm: 128, seed, profile};
    plan.cues = manifest.events;
    writeFileSync(planPath, JSON.stringify(plan, null, 2) + '\n');
    console.log(`${film.id}: ${manifest.events.length} cues, ${manifest.integratedLufs} LUFS, ${manifest.samplePeakDbfs} dBFS, ${manifest.samples} stereo samples`);
  }
}
