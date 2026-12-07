import {spawnSync} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {existsSync, readFileSync, renameSync, rmSync} from 'node:fs';
import {basename, dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const bundled = resolve(root, 'node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe');
const ffmpeg = process.env.ERA_FFMPEG ?? (existsSync(bundled) ? bundled : 'ffmpeg');

function inspectVideo(path) {
  const probe = spawnSync(ffmpeg, ['-hide_banner', '-i', path], {encoding: 'utf8', windowsHide: true});
  if (probe.error) throw probe.error;
  const video = probe.stderr.split(/\r?\n/).find((line) => /Stream #.*Video: h264/.test(line));
  if (!video) throw new Error(`Unable to probe H.264 video in ${path}\n${probe.stderr}`);
  return {video, report: probe.stderr};
}

export function muxAudio(video, master) {
  const input = inspectVideo(video);
  const temporary = join(dirname(video), `.${basename(video)}.${randomUUID()}.mp4`);
  const fullRange = /\byuvj420p\b|\byuv420p\(pc(?:[,)]|$)/.test(input.video);
  const videoOptions = fullRange
    ? ['-vf', 'scale=in_range=full:out_range=limited,format=yuv420p', '-color_range', 'tv',
      '-c:v', 'libx264', '-preset', 'fast', '-crf', '16']
    : ['-c:v', 'copy'];
  try {
    const result = spawnSync(ffmpeg, [
      '-hide_banner', '-loglevel', 'error', '-i', video, '-i', master,
      '-map', '0:v:0', '-map', '1:a:0', ...videoOptions,
      '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', temporary,
    ], {encoding: 'utf8', windowsHide: true});
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error(result.stderr || `FFmpeg exited with status ${result.status}.`);
    const output = inspectVideo(temporary);
    if (!/\byuv420p\b/.test(output.video) || !/Audio: aac.*48000 Hz, stereo/.test(output.report)) {
      throw new Error(`Unexpected video or audio format after muxing ${video}\n${output.report}`);
    }
    renameSync(temporary, video);
    console.log(`${basename(video)}: ${fullRange ? 'converted video to limited-range yuv420p' : 'copied video stream'}, encoded AAC stereo at 48 kHz`);
  } finally {
    rmSync(temporary, {force: true});
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const selection = process.argv[2] ?? 'all';
  if (process.argv[3]) {
    muxAudio(resolve(selection), resolve(process.argv[3]));
  } else {
    const films = JSON.parse(readFileSync(resolve(root, 'src/films.json'), 'utf8'));
    const selected = films.filter((film) => selection === 'all' || selection === film.id || selection === String(film.film));
    if (!selected.length) throw new Error(`Unknown film ${selection}. Use a film ID or supply both MP4 and WAV paths.`);
    for (const film of selected) {
      muxAudio(resolve(root, 'out', `apollo-v2-${film.id}.mp4`), resolve(root, 'public/audio', String(film.film), 'master.wav'));
    }
  }
}
