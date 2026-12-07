# Plans, sound, and rendering

## Edit a film

Work from the packaged starter. Run `npm ci` in the new project to install the pinned dependencies. The five samples use `src/films.json`. A new film can be tried as `{"plan":{...}}` props on an existing composition to use Remotion's metadata overrides. The included `plans/portrait-props.json` gives a complete original 15-second example. Register the final plan in `src/films.json` to assign its own composition ID.

Record the intended audience, product claim evidence, creative scope and requested audio in a small JSON brief. A resolved film has `id`, `title`, `film` (positive integer icon motif), `width`, `height`, `fps`, `totalFrames` and a `scenes` array. Each scene supplies `start`, `end`, `headline`, `label`, `layout`, `theme`, `board` and `bridge`. Use `roll`, `punch`, `echo`, `product` or `outro` for layouts and `dark`, `red` or `light` for themes. `board` documents product action. `bridge` is `push`, `rise` or `expand`, optionally followed by a range such as `push: 23–34`. Use `End of film` for the final scene.

For a new product, simple card labels can be supplied as scene `cards`. Build workflow-specific vector modules using the reusable renderer for more elaborate action. Use card stacking and dedicated SVG coordinates for responsive portrait layouts. A project-local `colors` object can override the film's `dark`, `light`, `red` or `white`. Default colors and the rest of the official assets are local. Burn in `captions` from a list of `{from, to, text}` entries with zero-based absolute frame intervals. Preview a separate recording with `voice: {path, from, gain}`, then mix it into the local master for final mux. After retiming visuals, review the caption and voice frames against the unmodified recording.

```sh
node scripts/plan.mjs validate plans/portrait-props.json
node scripts/plan.mjs validate src/films.json
node --test scripts/plan.test.mjs
```

## Retiming and sound

`node scripts/plan.mjs retime <plan.json> <changes.json> <edited-plan.json>` accepts `totalFrames` and `boundaries` with zero-based boundary indices as keys, for example `{"totalFrames":510,"boundaries":{"4":190}}`. A scene's `lockedStart` and `lockedEnd` preserve the respective boundaries. The tool proportionally fits free beats between anchors and refuses inconsistent locks. It retimes authored absolute visual events at the same relative position within their scene and moves each linked cue with its event while keeping the cue offset where possible. Review fixed entrance recipes after changing scene length and set their event frame back to the actual visual landing when required. Regenerate audio for new timings.

Use optional `events` entries `{id, scene, frame}` as unique visual landmarks with a zero-based scene index and global frame. Then supply `cues` entries `{eventId, frame, cue}`; each must link to an event. Add sound-specific options such as `gain`, `pan`, `direction`, `leadFrames`, `durationSeconds` or `pulseFrames` when appropriate. The audio engine emits an event manifest and aligned 48 kHz stereo master, music and SFX WAVs. Start with an original 128 BPM groove, purposeful card pops, type accents, occasional travel sounds and a resolved closing accent. Leave space between strong hits. The reference soundtrack is inspiration for coordination and energy. All procedural output comes from the engine's own oscillator and noise synthesis.

For new film audio, set `audioPath` relative to `public/` and generate its aligned master:

```sh
node scripts/audio.mjs --plan plans/portrait-props.json public/audio/appointment-reminder-portrait
```

`audio` options include `bpm`, `seed`, `profile`, and `music`. To use an authorized soundtrack, provide the local mixed file through `audioPath`. Use an empty path for a silent render. Audio changes can leave the visual scene plan intact.

## Render and review

Use the official Remotion renderer. This example selects a registered composition entry point and supplies the portrait plan as props.

```sh
npx remotion render src/index.tsx solar-speed-to-lead qa/appointment-reminder-portrait.mp4 --props=plans/portrait-props.json --pixel-format=yuv420p --audio-codec=aac --audio-bitrate=320k --sample-rate=48000
node scripts/mux.mjs qa/appointment-reminder-portrait.mp4 public/audio/appointment-reminder-portrait/master.wav
node --test scripts/portrait.test.mjs
```

The mux step writes limited-range yuv420p when required and encodes the aligned WAV directly to AAC. It avoids a short audio tail the Remotion CLI can add. If the browser download stalls, supply a local Chromium executable with Remotion's `--browser-executable` flag. For the five recreation films, the project README documents the single-film and batch commands. Keep fonts, logo and audio local and let font loading finish before seeking. If the official renderer cannot run, use an available deterministic Chromium frame-seek path that waits for assets and captures exactly the planned frame count before FFmpeg muxing.

Inspect representative motion around push, rise, expand and popup landings, all final end cards, and contact sheets at roughly one-second intervals. Check legibility near 480p. Probe the final MP4 for dimensions, frame rate, frame count, duration, H.264, yuv420p, AAC stereo and 48 kHz. Measure encoded audio for integrated loudness and true peak, aiming near −15 LUFS and at or below −1.5 dBTP unless the brief specifies another target. Report listening only if an audio listening path was actually used.

Deliver the editable plan and code, local asset licenses, source package, final MP4, relevant stems and cue manifest, contact sheet, and technical QA for full-production requests. Follow workspace instructions for where the primary export is copied.
