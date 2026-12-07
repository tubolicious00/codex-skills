import {mkdirSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';

const rate = 48_000;
const sine = (cycles) => Math.sin(cycles * 2 * Math.PI);
const fade = (t, attack) => Math.min(1, t / attack);
const frequency = (midi) => 440 * 2 ** ((midi - 69) / 12);
const db = (amplitude) => 20 * Math.log10(amplitude);

function seededRandom(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

const pop = (t, noise, pitch) => (
  sine((248 * t + 2.3 * (1 - Math.exp(-t * 68))) * pitch) * Math.exp(-t * 32)
  + .19 * sine(t * 567 * pitch) * Math.exp(-t * 63)
  + .075 * noise * Math.exp(-t * 134)
);
const tick = (t, noise, pitch) => (
  .7 * sine(t * 1780 * pitch) * Math.exp(-t * 140)
  + .3 * noise * Math.exp(-t * 186)
);
const swipe = (direction) => (t, noise, pitch, position) => (
  Math.sin(Math.PI * position) ** 2.6
  * (noise * .43 + sine((284 * t + direction * 250 * t * t) * pitch) * .24)
);
const cues = {
  pop: [.18, pop],
  pop_double: [.18, pop],
  tick: [.06, tick],
  type_cluster: [.055, tick],
  snap: [.13, (t, noise, pitch) => (
    .46 * noise * Math.exp(-t * 72)
    + .8 * sine((176 * t + 1.1 * (1 - Math.exp(-t * 93))) * pitch) * Math.exp(-t * 45)
  )],
  swipe_up: [.37, swipe(1)],
  swipe_down: [.37, swipe(-1)],
  impact: [.31, (t, noise, pitch) => (
    .82 * sine((46 * t + 1.25 * (1 - Math.exp(-t * 68))) * pitch) * Math.exp(-t * 16)
    + .22 * noise * Math.exp(-t * 111)
    + .16 * sine(t * 777 * pitch) * Math.exp(-t * 125)
  )],
  bass_tap: [.21, (t, noise, pitch) => sine((69 * t + 1.4 * (1 - Math.exp(-t * 80))) * pitch) * Math.exp(-t * 31)],
  shimmer: [.74, (t, noise, pitch) => (
    (.41 * sine(t * 587 * pitch) + .29 * sine(t * 880 * pitch) + .14 * sine(t * 1175 * pitch))
    * Math.exp(-t * 5.6)
  )],
  riser: [.44, (t, noise, pitch, position) => (
    Math.sin(Math.PI * position) ** 3.6
    * (noise * .27 + sine((136 * t + 670 * t * t) * pitch) * .44)
  )],
};
const variants = [.91, .97, 1.04, 1.1];
const bassRhythm = [1, .70, 0, .83, 1, 0, .79, .87];
const accent = [0, -12, 0, 7, 0, 7, 12, -12];
const progressions = [
  [0, 0, 3, -2], [0, 5, 3, -2], [0, 3, 7, 5],
  [0, -2, 5, 3], [0, 0, 5, 7],
];
const motifs = [
  [0, 7, 12, 10, 7, 0, 10, 3], [0, 3, 7, 3, 2, 7, 12, 7],
  [3, 7, 2, 9, 10, 7, 3, 2], [7, 12, 14, 7, 10, 3, 12, 10],
  [0, 12, 7, 14, 15, 7, 10, 12],
];

function renderMusic(left, right, duck, {bpm, seed, profile}) {
  const beat = 60 / bpm;
  const total = left.length / rate;
  const lastBar = Math.max(0, Math.ceil(total / (beat * 4)) - 1);
  const score = (profile ?? (seed >>> 0) % motifs.length);
  const rootNote = [35, 40, 42, 37, 38][score];
  const progression = progressions[score];
  const motif = motifs[score];
  const random = seededRandom(seed);
  const dark = Math.min(.465, Math.max(.32, .385 + score * .013)) * total;
  let priorNoise = 0;
  let smoothedNoise = 0;
  let rootHz, bassHz, melodyHz, previousHz, chordHz;
  let previousEighth = -1;
  for (let i = 0; i < left.length; i++) {
    const t = i / rate;
    const beats = t / beat;
    const bar = Math.floor(beats / 4);
    const inBar = beats % 4;
    const inBeat = (beats % 1) * beat;
    const eighth = Math.floor(beats * 2);
    const step = eighth % 8;
    const inEighth = (beats * 2 % 1) * beat / 2;
    const inSixteenth = (beats * 4 % 1) * beat / 4;
    const closing = bar === lastBar && total >= 6;
    if (eighth !== previousEighth) {
      const root = rootNote + (closing ? 0 : progression[bar % 4]);
      rootHz = frequency(root);
      bassHz = frequency(root + accent[step]);
      previousHz = melodyHz ?? frequency(root + 24);
      melodyHz = frequency(root + 24 + motif[(step + Math.floor(bar / 2)) % 8]);
      chordHz = [12, 19, 24, 27].map((note) => frequency(root + note));
      previousEighth = eighth;
    }
    const noise = random() * 2 - 1;
    smoothedNoise += (noise - smoothedNoise) * .38;
    const highNoise = noise - priorNoise;
    priorNoise = noise;
    const contrast = Math.min(1, Math.abs(t - dark) / Math.min(total * .155, 2.9));
    const pulse = closing ? Math.max(0, 1 - inBar / 1.95) : .32 + contrast * .68;
    const kick = fade(inBeat, .004) * (.27 + pulse * .2) * Math.exp(-inBeat * 17)
      * sine(53 * inBeat + 1.04 * (1 - Math.exp(-inBeat * 66)));
    const bassEnvelope = fade(inEighth, .012) * Math.exp(-inEighth * 9) * bassRhythm[step];
    const bassPhase = inEighth * bassHz;
    const bass = (.80 * sine(bassPhase) + .21 * sine(bassPhase * 2) + .085 * sine(bassPhase * 3))
      * bassEnvelope * (.36 + .64 * fade(inBeat, .09)) * (.13 + .23 * pulse);
    const clap = Math.floor(inBar) % 2 * fade(inBeat, .003) * pulse * .175
      * ((.53 * highNoise + .28 * smoothedNoise) * Math.exp(-inBeat * 37)
      + .16 * sine(176 * inBeat) * Math.exp(-inBeat * 62));
    const fill = (bar + 1) % 4 === 0 && inBar > 3.28 && !closing;
    const hatTime = fill ? inSixteenth : inEighth;
    const hat = highNoise * fade(hatTime, .0015) * Math.exp(-hatTime * (step % 2 ? 50 : 90))
      * (step % 2 ? .078 : .043) * (fill ? 1.35 : pulse);
    const note = (.8 * sine(inEighth * melodyHz) + .15 * sine(inEighth * melodyHz * 2.01)
      + .08 * sine(inEighth * melodyHz * 3)) * fade(inEighth, .004) * Math.exp(-inEighth * 16);
    const delay = sine(inEighth * previousHz) * fade(inEighth, .005) * Math.exp(-inEighth * 13) * .29;
    const tone = (inBar >= 2.5 && !closing ? inBar - 2.5 : inBar) * beat;
    const chord = fade(tone, closing ? .028 : .006) * Math.exp(-tone * (closing ? 1.55 : 8))
      * (.30 * sine(tone * chordHz[0]) + .30 * sine(tone * chordHz[1])
      + .23 * sine(tone * chordHz[2]) + .17 * sine(tone * chordHz[3]));
    const tail = closing ? .15 * sine(inBar * beat * rootHz) * fade(inBar * beat, .04) * Math.exp(-inBar * .54) : 0;
    const dry = kick + bass + clap + chord * (.12 + pulse * .065);
    const high = (closing ? 0 : .052 + .068 * contrast);
    const panning = (step + score) % 2 ? .34 : .90;
    const macro = Math.min(1, t / .017, (total - t) / .15) * (1 - Math.min(.22, duck[i]));
    left[i] = (dry + tail + hat * .72 + high * (note * panning + delay * (1 - panning))) * macro;
    right[i] = (dry + tail + hat + high * (note * (1.25 - panning) + delay * panning)) * macro;
  }
}

function renderEffects(left, right, duck, film, events) {
  const random = seededRandom(film.seed ^ 0x13e04b7);
  for (const event of events) {
    const [, synthesize] = cues[event.cue];
    const panFrom = event.direction === 'right' ? -.42 : event.direction === 'left' ? .42 : event.pan;
    for (const [pulse, offset] of event.pulseFrames.entries()) {
      const start = Math.round((event.frame - event.leadFrames + offset) / film.fps * rate);
      const pitch = variants[(event.variant + pulse) % variants.length] * (.985 + .03 * random());
      const samples = Math.ceil(event.durationSeconds * rate);
      let filtered = 0;
      for (let step = Math.max(0, -start); step < samples && start + step < left.length; step++) {
        const i = start + step;
        const t = step / rate;
        const position = step / samples;
        const pan = panFrom + (event.pan - panFrom) * position;
        const noise = random() * 2 - 1;
        filtered += (noise - filtered) * (event.cue === 'swipe_down' ? .47 - position * .29 : .18 + position * .29);
        const envelope = fade(t, .0025) * Math.min(1, (event.durationSeconds - t) / .014);
        const tail = Math.min(1, (left.length - i) / 960);
        const gain = event.gain * (.84 ** pulse) * envelope * tail;
        const value = synthesize(t, (noise - filtered) * .53 + filtered, pitch, position) * gain;
        left[i] += value * Math.sqrt((1 - pan) / 2);
        right[i] += value * Math.sqrt((1 + pan) / 2);
        const duckEnvelope = /^(swipe|riser)/.test(event.cue)
          ? Math.sin(Math.PI * position) ** 2 : fade(t, .008) * Math.exp(-12 * t);
        duck[i] += event.gain * .61 * duckEnvelope;
      }
    }
  }
}

function prepareEvents(film) {
  const ids = new Set();
  const random = seededRandom(film.seed ^ 0x661d234);
  return [...(film.events ?? [])].sort((a, b) => a.frame - b.frame || a.eventId.localeCompare(b.eventId, 'en')).map((event) => {
    const {eventId, cue, frame, gain = .22, pan = 0, direction = 'center', leadFrames = 0} = event;
    if (ids.has(eventId)) throw new Error(`Duplicate event ID: ${eventId}`);
    ids.add(eventId);
    if (typeof eventId !== 'string' || !eventId.trim() || !Object.hasOwn(cues, cue)) {
      throw new Error(`Invalid audio event: ${eventId} (${cue})`);
    }
    const durationSeconds = event.durationSeconds ?? cues[cue][0];
    const pulseFrames = event.pulseFrames ?? (cue === 'pop_double' ? [0, 3] : [0]);
    if (!Number.isInteger(frame) || frame < 0 || frame >= film.frames
      || !Number.isInteger(leadFrames) || leadFrames < 0
      || !Number.isFinite(gain) || gain < 0 || gain > 1
      || !Number.isFinite(pan) || pan < -1 || pan > 1
      || !Number.isFinite(durationSeconds) || durationSeconds <= 0
      || !Array.isArray(pulseFrames) || pulseFrames[0] !== 0
      || !pulseFrames.every((item, index) => Number.isInteger(item) && (index === 0 || item > pulseFrames[index - 1]) && frame + item < film.frames)) {
      throw new Error(`Invalid audio timing or level: ${eventId}`);
    }
    const variant = Math.floor(random() * variants.length);
    return {...event, eventId, cue, frame, gain, pan, direction, leadFrames, durationSeconds, pulseFrames, variant};
  });
}

function writeWave(path, left, right) {
  const bytes = Buffer.alloc(44 + left.length * 4);
  bytes.write('RIFF', 0);
  bytes.writeUInt32LE(bytes.length - 8, 4);
  bytes.write('WAVEfmt ', 8);
  bytes.writeUInt32LE(16, 16);
  bytes.writeUInt16LE(1, 20);
  bytes.writeUInt16LE(2, 22);
  bytes.writeUInt32LE(rate, 24);
  bytes.writeUInt32LE(rate * 4, 28);
  bytes.writeUInt16LE(4, 32);
  bytes.writeUInt16LE(16, 34);
  bytes.write('data', 36);
  bytes.writeUInt32LE(left.length * 4, 40);
  for (let i = 0; i < left.length; i++) {
    bytes.writeInt16LE(Math.round(left[i] * 32767), 44 + i * 4);
    bytes.writeInt16LE(Math.round(right[i] * 32767), 46 + i * 4);
  }
  writeFileSync(path, bytes);
}

function biquad(b0, b1, b2, a1, a2) {
  let z1 = 0;
  let z2 = 0;
  return (sample) => {
    const out = sample * b0 + z1;
    z1 = sample * b1 + z2 - a1 * out;
    z2 = sample * b2 - a2 * out;
    return out;
  };
}

function kWeight() {
  const shelf = biquad(1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, .73248077421585);
  const filter = biquad(1, -2, 1, -1.99004745483398, .99007225036621);
  return (sample) => filter(shelf(sample));
}

function measure(left, right) {
  // BS.1770 K weighting at 48 kHz with overlapping 400 ms gating blocks.
  const filterL = kWeight();
  const filterR = kWeight();
  const windows = [];
  let peak = 0;
  let sum = 0;
  for (let i = 0; i < left.length; i++) {
    sum += filterL(left[i]) ** 2 + filterR(right[i]) ** 2;
    peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]));
    if ((i + 1) % 4800 === 0) {
      windows.push(sum / 4800);
      sum = 0;
    }
  }
  const blocks = windows.slice(3).map((value, i) => (value + windows[i] + windows[i + 1] + windows[i + 2]) / 4);
  const absolute = blocks.filter((energy) => energy > 10 ** ((-70 + .691) / 10));
  const mean = (values) => values.reduce((total, value) => total + value, 0) / values.length;
  const average = mean(absolute);
  const gated = absolute.filter((energy) => energy > average / 10);
  return {peak, lufs: gated.length ? -.691 + 10 * Math.log10(mean(gated)) : -Infinity};
}

function levelMix(musicL, musicR, sfxL, sfxR) {
  const dryL = musicL.map((sample, i) => sample + sfxL[i]);
  const dryR = musicR.map((sample, i) => sample + sfxR[i]);
  const totalL = new Float32Array(dryL.length);
  const totalR = new Float32Array(dryR.length);
  const {lufs: rawLufs} = measure(dryL, dryR);
  const window = 192;
  const blocks = new Float32Array(Math.ceil(dryL.length / window));
  const ceiling = 10 ** (-3.5 / 20);
  for (let i = 0; i < dryL.length; i++) {
    const block = Math.floor(i / window);
    blocks[block] = Math.max(blocks[block], Math.abs(dryL[i]), Math.abs(dryR[i]),
      Math.abs(musicL[i]), Math.abs(musicR[i]), Math.abs(sfxL[i]), Math.abs(sfxR[i]));
  }
  // Use the next 4 ms block for lookahead and release over approximately 35 ms.
  const curve = (level) => {
    const limits = blocks.map((peak) => Math.min(level, ceiling / Math.max(.001, peak)));
    const knots = new Float32Array(limits.length + 1);
    knots[0] = limits[0];
    for (let i = 0; i < limits.length; i++) {
      knots[i + 1] = Math.min(limits[i], limits[i + 1] ?? level, knots[i] + (level - knots[i]) * .108);
    }
    return knots;
  };
  const sampleGain = (knots, i) => {
    const block = Math.floor(i / window);
    const fraction = i % window / window;
    return knots[block] + (knots[block + 1] - knots[block]) * fraction;
  };

  let level = Number.isFinite(rawLufs) ? 10 ** ((-15 - rawLufs) / 20) : 1;
  let stats;
  let knots;
  for (let pass = 0; pass < 4; pass++) {
    knots = curve(level);
    for (let i = 0; i < dryL.length; i++) {
      const gain = sampleGain(knots, i);
      totalL[i] = dryL[i] * gain;
      totalR[i] = dryR[i] * gain;
    }
    stats = measure(totalL, totalR);
    if (!Number.isFinite(stats.lufs) || Math.abs(stats.lufs + 15) < .07) break;
    level *= 10 ** ((-15 - stats.lufs) / 20);
  }
  for (let i = 0; i < dryL.length; i++) {
    const gain = sampleGain(knots, i);
    musicL[i] *= gain;
    musicR[i] *= gain;
    sfxL[i] *= gain;
    sfxR[i] *= gain;
  }
  return {totalL, totalR, ...stats};
}

export function renderAudio(film, directory) {
  if (!Number.isFinite(film.fps) || film.fps <= 0 || !Number.isInteger(film.frames) || film.frames < 1
    || !Number.isFinite(film.bpm) || film.bpm <= 0 || !Number.isInteger(film.seed)
    || (film.profile !== undefined && (!Number.isInteger(film.profile) || !motifs[film.profile]))) {
    throw new Error('Invalid film audio configuration.');
  }
  const events = prepareEvents(film);
  const samples = Math.round(film.frames / film.fps * rate);
  const [musicL, musicR, sfxL, sfxR, duck] = Array.from({length: 5}, () => new Float32Array(samples));
  renderEffects(sfxL, sfxR, duck, film, events);
  if (film.music !== false) renderMusic(musicL, musicR, duck, film);
  const {totalL, totalR, peak, lufs} = levelMix(musicL, musicR, sfxL, sfxR);
  mkdirSync(directory, {recursive: true});
  writeWave(join(directory, 'music.wav'), musicL, musicR);
  writeWave(join(directory, 'sfx.wav'), sfxL, sfxR);
  writeWave(join(directory, 'master.wav'), totalL, totalR);
  const rounded = (value) => Number(Number(value).toFixed(2));
  const manifest = {
    schemaVersion: 1, id: film.id, fps: film.fps, totalFrames: film.frames, sampleRate: rate, samples,
    bpm: film.bpm, seed: film.seed, integratedLufs: rounded(lufs), samplePeakDbfs: rounded(db(peak)),
    events,
  };
  writeFileSync(join(directory, 'events.json'), JSON.stringify(manifest, null, 2) + '\n');
  return manifest;
}
