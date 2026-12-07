import assert from 'node:assert/strict';
import {mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {renderAudio} from './audio-engine.mjs';

const directory = mkdtempSync(join(tmpdir(), 'apollo-v2-audio-'));
const film = {id: 'test', fps: 30, frames: 30, bpm: 128, seed: 42, events: [
  {eventId: 'arrival', frame: 15, cue: 'pop', gain: .3, pan: 0},
]};

try {
  renderAudio(film, directory);
  const stems = ['master', 'music', 'sfx'].map((kind) => readFileSync(join(directory, `${kind}.wav`)));
  const [master, music, sfx] = stems;
  for (const wav of stems) {
    assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
    assert.equal(wav.readUInt16LE(22), 2);
    assert.equal(wav.readUInt32LE(24), 48_000);
    assert.equal(wav.readUInt32LE(40), 48_000 * 4);
  }
  const cueSample = 44 + 24_000 * 4;
  assert(!sfx.subarray(44, cueSample).some(Boolean));
  assert(sfx.subarray(cueSample, cueSample + 1024).some(Boolean));
  for (let index = 44; index < master.length; index += 2) {
    assert(Math.abs(master.readInt16LE(index) - music.readInt16LE(index) - sfx.readInt16LE(index)) <= 1);
  }
  renderAudio(film, directory);
  assert.deepEqual(readFileSync(join(directory, 'master.wav')), master);
  assert.throws(() => renderAudio({...film, events: [...film.events, ...film.events]}, directory), /Duplicate event ID/);
  console.log('Audio synthesis verified at frame 15: sample alignment, full-length stereo stems, sum, determinism and validation.');
} finally {
  rmSync(directory, {recursive: true, force: true});
}
