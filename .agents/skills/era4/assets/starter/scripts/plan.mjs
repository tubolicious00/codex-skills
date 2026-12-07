import {readFileSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const layouts = ['roll', 'punch', 'echo', 'product', 'outro'];
const themes = ['dark', 'light', 'red'];
const bridgePattern = /^(push|rise|expand)(?:: (\d+)[–-](\d+))?$/;
const record = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const integer = (value, minimum=0) => Number.isSafeInteger(value) && value >= minimum;
const nonempty = (value) => typeof value === 'string' && value.trim().length > 0;
const requireValue = (condition, field, expectation) => {
  if (!condition) throw new Error(`${field} ${expectation}`);
};

export function secondsToFrames(seconds, fps) {
  requireValue(Number.isFinite(seconds) && seconds >= 0, 'seconds', 'must be nonnegative and finite');
  requireValue(integer(fps, 1), 'fps', 'must be a positive integer');
  return Math.floor(seconds * fps + .5);
}

export function validate(plan) {
  requireValue(record(plan), 'plan', 'must be an object');
  requireValue(nonempty(plan.id) && /^[a-z][a-z0-9-]*$/.test(plan.id), 'id', 'must be a lowercase composition ID');
  requireValue(nonempty(plan.title), 'title', 'must be nonempty text');
  for (const field of ['width', 'height']) {
    requireValue(integer(plan[field], 2) && plan[field] % 2 === 0, field, 'must be a positive even integer');
  }
  for (const field of ['film', 'fps', 'totalFrames']) {
    requireValue(integer(plan[field], 1), field, 'must be a positive integer');
  }
  requireValue(plan.audioPath === undefined || typeof plan.audioPath === 'string', 'audioPath', 'must be a string');
  if (plan.voice !== undefined) {
    requireValue(record(plan.voice), 'voice', 'must be an object');
    requireValue(nonempty(plan.voice.path), 'voice.path', 'must identify a local voice recording');
    requireValue(integer(plan.voice.from) && plan.voice.from < plan.totalFrames, 'voice.from', 'must be an absolute frame inside the film');
    requireValue(plan.voice.gain === undefined || (Number.isFinite(plan.voice.gain) && plan.voice.gain >= 0), 'voice.gain', 'must be nonnegative');
  }
  if (plan.captions !== undefined) {
    requireValue(Array.isArray(plan.captions), 'captions', 'must be an array');
    let previousEnd = 0;
    for (const [index, caption] of plan.captions.entries()) {
      const field = `captions[${index}]`;
      requireValue(record(caption), field, 'must be an object');
      requireValue(integer(caption.from, previousEnd), `${field}.from`, 'must be an absolute frame at or after the previous caption');
      requireValue(integer(caption.to, caption.from + 1) && caption.to <= plan.totalFrames, `${field}.to`, 'must follow its start and fit the duration');
      requireValue(nonempty(caption.text), `${field}.text`, 'must be nonempty text');
      previousEnd = caption.to;
    }
  }
  if (plan.colors !== undefined) {
    requireValue(record(plan.colors), 'colors', 'must be an object');
    for (const [key, color] of Object.entries(plan.colors)) {
      requireValue(typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color), `colors.${key}`, 'must be a six-digit hex color');
    }
  }
  requireValue(Array.isArray(plan.scenes) && plan.scenes.length > 0, 'scenes', 'must contain at least one scene');
  let nextStart = 0;
  for (const [index, scene] of plan.scenes.entries()) {
    const field = `scenes[${index}]`;
    const last = index === plan.scenes.length - 1;
    requireValue(record(scene), field, 'must be an object');
    requireValue(scene.start === nextStart, `${field}.start`, `must be frame ${nextStart}`);
    requireValue(integer(scene.end, nextStart + 1) && scene.end <= plan.totalFrames, `${field}.end`, 'must follow start and fit the duration');
    requireValue(typeof scene.headline === 'string', `${field}.headline`, 'must be text; use an empty string for an intentionally text-free scene');
    requireValue(typeof scene.label === 'string', `${field}.label`, 'must be text');
    requireValue(nonempty(scene.board), `${field}.board`, 'must describe visible action');
    requireValue(layouts.includes(scene.layout), `${field}.layout`, `must be one of ${layouts.join(', ')}`);
    requireValue(themes.includes(scene.theme), `${field}.theme`, `must be one of ${themes.join(', ')}`);
    for (const lock of ['lockedStart', 'lockedEnd']) {
      requireValue(scene[lock] === undefined || typeof scene[lock] === 'boolean', `${field}.${lock}`, 'must be boolean');
    }
    if (scene.cards !== undefined) {
      requireValue(Array.isArray(scene.cards) && scene.cards.length > 0 && scene.cards.every(nonempty), `${field}.cards`, 'must contain nonempty labels');
    }
    if (last) {
      requireValue(scene.bridge === 'End of film', `${field}.bridge`, 'must be End of film');
    } else {
      const bridge = typeof scene.bridge === 'string' && scene.bridge.match(bridgePattern);
      requireValue(bridge, `${field}.bridge`, 'must specify push, rise, or expand');
      if (bridge[2] !== undefined) {
        requireValue(Number(bridge[2]) >= scene.start && Number(bridge[2]) < scene.end &&
          Number(bridge[3]) > scene.end && Number(bridge[3]) <= plan.scenes[index + 1]?.end,
        `${field}.bridge`, 'must straddle this scene boundary within its adjacent scenes');
      }
    }
    nextStart = scene.end;
  }
  requireValue(nextStart === plan.totalFrames, 'scenes', `must end at frame ${plan.totalFrames}`);

  requireValue(plan.events === undefined || Array.isArray(plan.events), 'events', 'must be an array');
  const eventIds = new Set();
  for (const [index, event] of (plan.events ?? []).entries()) {
    const field = `events[${index}]`;
    requireValue(record(event) && nonempty(event.id) && !eventIds.has(event.id), `${field}.id`, 'must be unique nonempty text');
    requireValue(integer(event.scene) && event.scene < plan.scenes.length, `${field}.scene`, 'must be a valid zero-based scene index');
    const scene = plan.scenes[event.scene];
    requireValue(integer(event.frame, scene.start) && event.frame < scene.end, `${field}.frame`, 'must be an absolute frame within its scene');
    eventIds.add(event.id);
  }
  requireValue(plan.cues === undefined || Array.isArray(plan.cues), 'cues', 'must be an array');
  for (const [index, cue] of (plan.cues ?? []).entries()) {
    const field = `cues[${index}]`;
    requireValue(record(cue) && eventIds.has(cue.eventId), `${field}.eventId`, `does not resolve to a visual event (${cue?.eventId})`);
    requireValue(integer(cue.frame) && cue.frame < plan.totalFrames, `${field}.frame`, 'must be an absolute frame inside the film');
    requireValue(nonempty(cue.cue), `${field}.cue`, 'must name a sound family');
  }
  return plan;
}

export function retime(plan, {totalFrames=plan.totalFrames, boundaries={}}={}) {
  validate(plan);
  requireValue(integer(totalFrames, 1), 'totalFrames', 'must be a positive integer');
  requireValue(record(boundaries), 'boundaries', 'must map boundary indices to frames');
  const count = plan.scenes.length;
  const oldFrames = [0, ...plan.scenes.map(({end}) => end)];
  const anchors = new Map([[0, 0]]);
  for (const [index, scene] of plan.scenes.entries()) {
    if (scene.lockedStart) anchors.set(index, scene.start);
    if (scene.lockedEnd) anchors.set(index + 1, scene.end);
  }
  function setAnchor(index, frame) {
    requireValue(integer(index) && index <= count && integer(frame), `boundary ${index}`, 'must identify a boundary and a nonnegative integer frame');
    if (anchors.has(index) && anchors.get(index) !== frame) {
      throw new Error(`Boundary ${index} is locked at frame ${anchors.get(index)}; requested frame ${frame}.`);
    }
    anchors.set(index, frame);
  }
  setAnchor(count, totalFrames);
  for (const [index, frame] of Object.entries(boundaries)) setAnchor(Number(index), frame);

  const points = [...anchors.entries()].sort(([a], [b]) => a - b);
  const frames = [0];
  for (let pair = 1; pair < points.length; pair++) {
    const [left, startFrame] = points[pair - 1];
    const [right, endFrame] = points[pair];
    requireValue(endFrame - startFrame >= right - left, `boundaries ${left} and ${right}`, 'leave fewer than one frame per scene');
    for (let index = left + 1; index <= right; index++) {
      const ratio = (oldFrames[index] - oldFrames[left]) / (oldFrames[right] - oldFrames[left]);
      const proportionalFrame = startFrame + Math.floor(ratio * (endFrame - startFrame) + .5);
      frames[index] = Math.max(frames[index - 1] + 1, Math.min(proportionalFrame, endFrame - (right - index)));
    }
  }

  const next = structuredClone(plan);
  next.totalFrames = totalFrames;
  for (const [index, scene] of next.scenes.entries()) {
    scene.start = frames[index];
    scene.end = frames[index + 1];
    if (index < count - 1) {
      const before = Math.min(scene.end - scene.start, Math.max(1, secondsToFrames(5 / 30, plan.fps)));
      const after = Math.min(frames[index + 2] - scene.end, Math.max(1, secondsToFrames(6 / 30, plan.fps)));
      scene.bridge = `${scene.bridge.split(':')[0]}: ${scene.end - before}–${scene.end + after}`;
    }
  }
  const shifts = new Map();
  for (const event of next.events ?? []) {
    const oldScene = plan.scenes[event.scene];
    const newScene = next.scenes[event.scene];
    const relative = (event.frame - oldScene.start) / (oldScene.end - oldScene.start);
    const newFrame = Math.min(newScene.end - 1, newScene.start + Math.floor(relative * (newScene.end - newScene.start) + .5));
    shifts.set(event.id, newFrame - event.frame);
    event.frame = newFrame;
  }
  for (const cue of next.cues ?? []) {
    cue.frame = Math.max(0, Math.min(totalFrames - 1, cue.frame + shifts.get(cue.eventId)));
  }
  return validate(next);
}

function main() {
  const [mode, filename, changes, output] = process.argv.slice(2);
  if (!filename || !['validate', 'retime'].includes(mode) || (mode === 'retime' && (!changes || !output))) {
    throw new Error('Usage: node scripts/plan.mjs validate <plan.json> OR retime <plan.json> <changes.json> <output.json>');
  }
  const data = JSON.parse(readFileSync(filename, 'utf8').replace(/^\uFEFF/, ''));
  const plan = data.plan ?? data;
  if (mode === 'retime') {
    const changed = retime(plan, JSON.parse(readFileSync(changes, 'utf8').replace(/^\uFEFF/, '')));
    writeFileSync(output, JSON.stringify(data.plan ? {...data, plan: changed} : changed, null, 2) + '\n');
    console.log(`${changed.id}: ${changed.totalFrames} frames → ${output}`);
    return;
  }
  const plans = Array.isArray(plan) ? plan : [plan];
  const ids = new Set();
  for (const item of plans) {
    validate(item);
    requireValue(!ids.has(item.id), item.id, 'is a duplicate composition ID');
    ids.add(item.id);
    console.log(`${item.id}: ${item.scenes.length} scenes / ${item.totalFrames} frames at ${item.fps} fps / ${item.width}×${item.height}`);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
