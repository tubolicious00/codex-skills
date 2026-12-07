import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync, readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import test from 'node:test';
import {validate} from './plan.mjs';

const plan = validate(JSON.parse(readFileSync(new URL('../plans/portrait-props.json', import.meta.url), 'utf8')).plan);
const file = process.env.AERA_PORTRAIT_MP4 || resolve('qa/appointment-reminder-portrait.mp4');
const binary = (name) => {
  const bundled = resolve('node_modules/@remotion/compositor-win32-x64-msvc', name + '.exe');
  return process.env[name.toUpperCase()] || (existsSync(bundled) ? bundled : name);
};
const run = (name, args) => execFileSync(binary(name), args, {maxBuffer: 16 * 1024 * 1024});

test('the alternate-format plan uses an original topic, native 9:16, and a 15-second partition', () => {
  assert.equal(plan.width * 16, plan.height * 9);
  assert.equal(plan.totalFrames / plan.fps, 15);
  assert.equal(plan.scenes[2].cards.length, 3);
  const sampleFilms = JSON.parse(readFileSync(new URL('../src/films.json', import.meta.url), 'utf8'));
  const sampleHeadlineSet = new Set(sampleFilms.flatMap(({scenes}) => scenes.slice(0, -1).map(({headline}) => headline)));
  assert.ok(plan.scenes.slice(0, -1).every(({headline}) => !sampleHeadlineSet.has(headline)));
});

test('rendered 9:16 proof has native vertically stacked product cards and AAC audio', {skip: !existsSync(file)}, () => {
  const metadata = JSON.parse(run('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', file]));
  const video = metadata.streams.find((stream) => stream.codec_type === 'video');
  const audio = metadata.streams.find((stream) => stream.codec_type === 'audio');
  assert.equal(Number(metadata.format.duration), 15);
  assert.deepEqual([video.width, video.height, video.nb_frames, video.r_frame_rate, video.codec_name, video.pix_fmt], [1080, 1920, '450', '30/1', 'h264', 'yuv420p']);
  assert.deepEqual([audio.codec_name, audio.channels, audio.sample_rate], ['aac', 2, '48000']);

  const width = 108;
  const frame = run('ffmpeg', ['-v', 'error', '-ss', '2.8', '-i', file, '-frames:v', '1', '-vf', 'scale=108:192', '-pix_fmt', 'rgb24', '-c:v', 'rawvideo', '-f', 'image2pipe', '-']);
  assert.equal(frame.length, width * 192 * 3);
  const x = 80;
  let paleRegions = 0;
  let wasPale = false;
  for (let y = 73; y < 142; y++) {
    const offset = (y * width + x) * 3;
    const pale = frame[offset] > 195 && frame[offset + 1] > 195 && frame[offset + 2] > 195;
    if (pale && !wasPale) paleRegions++;
    wasPale = pale;
  }
  assert.equal(paleRegions, 3, 'three separate pale cards at the same X coordinate');
});
