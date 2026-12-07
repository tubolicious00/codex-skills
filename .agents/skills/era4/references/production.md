# Tools and production

| Tool | When to use it |
| --- | --- |
| Node.js, npm, React 19.2, TypeScript, Remotion 4.0.548 and Chromium | Use the pinned starter for every editable ERA4 production. Use Remotion Studio for frame scrubbing, the official renderer for capture, and frame-derived transforms through useCurrentFrame. |
| SVG and CSS | Build original line icons, panels, routes, and UI state changes. Compose them with the shipped Pop, Rail, Rings, card, grid, and text patterns. No graphics service or animation plugin is required. |
| Local Node audio engine, FFmpeg and ffprobe | Generate deterministic audio, mux aligned WAV to stereo AAC, decode the export, and measure stream properties and loudness. Use the bundled Windows FFmpeg build when available or select system binaries. Python with Pillow builds benchmark contact sheets. |
| remotion-best-practices, verification-before-completion, systematic-debugging | If installed, use Remotion guidance for unfamiliar APIs and Studio workflows, verification guidance before delivery, and debugging guidance if rendering or sync fails. Apply the bundled source and this style reference when tool advice offers multiple options. |
| ElevenLabs or supplied recordings | Optional if the script calls for narration or the user requests sourced sound. Use the relevant ElevenLabs speech skill and authorized connector if available. Otherwise use a recording supplied by the user. Lock voice placement to the brief. The benchmark score and SFX came from the local procedural engine. |

GSAP remains in the inherited lockfile. The benchmark renderer computes motion in React and SVG without a GSAP timeline. HyperFrames, stock footage, generative imagery, external effects libraries, and hosted plugins were unnecessary for the five films. Use optional services only for additional user-requested assets they directly support. Check what is installed before relying on an optional skill or plugin.

Preflight with node --version, npm --version, and a working Python 3 executable that can import PIL. Use its full path if python opens the Microsoft Store alias on Windows. Install Pillow in the selected environment where needed. Use the platform Remotion FFmpeg and ffprobe binaries after npm ci where supported, or supply working system paths using the overrides below.

## Create and validate

1. Run node <skill-folder>/scripts/init-project.mjs <new-directory> and npm ci in the new directory. Use npm run studio to scrub. Run npm run build to recreate the five baseline exports, or run npm run audio -- solar-speed-to-lead followed by npm run render -- solar-speed-to-lead for one benchmark.
2. For a new film, use plans/portrait-props.json for the input format. Write a separate plan in a Remotion props wrapper {"plan":{...}}. Set id, title, film, width, height, fps, totalFrames, and scenes. Give deliberately text-free beats an empty headline and label. Each scene has start, end, headline, label, layout, theme, board, and bridge. An interval is zero-based, start-inclusive and end-exclusive. Convert decimal seconds via floor(seconds × fps + .5). Check that scenes partition the timeline with no gaps and explicit bridge spans overlap both plates around the cut. Run node scripts/plan.mjs validate <plan.json>.
3. Use the built-in cards array for a simple original product board. For a full illustrative sequence, implement the product's own SVG module and wire it to the product layout. Product.tsx maps film numbers 1–5 to those specific product families. Use a new positive film ID and your own art routing to prevent sample assets from appearing in the new topic. Verify that optional labels, caption times, voice start and CTA words match the brief. The built-in outro draws the Automation ERA mark, wordmark, and URL. Use that treatment when these elements fit the supplied brief. For another closing treatment, use a suitable layout or make the lockup editable before rendering. If a locked short clip would hide a late element, adapt its entrance duration while preserving the supplied boundary.
4. Keep events [{id, scene, frame}] as named visual landmarks. Put cue records in cues [{eventId, frame, cue}] and use audio for optional bpm, seed, profile or music=false. A cue can carry gain, pan, leadFrames, durationSeconds and pulseFrames. Retiming through scripts/plan.mjs preserves locked scene endpoints and moves linked events. Compare generated cue frames with the actual animation after retiming. Fixed local entrance offsets may need a deliberate cue update. The retimer also regenerates explicit bridge ranges around moved cuts from the default 5/6-frame recipe. Reapply user-locked custom bridge windows and revalidate before rendering.

## Sound and render

At 128 BPM the 30-second benchmark contains 16 bars of 4/4. The original engine synthesizes five arrangements using kick, clap, hats, syncopated bass, plucks and short chord stabs. It ducks music up to 22% under SFX and uses a shared gain curve so the stems add to the master. Each reference uses 44 cues. Match cue placement to visible action, such as product pop peaks, roll pulses every three frames, transition travel, and the logo, wordmark and CTA accents. Place lighter hits around the strong ones. Regenerate after changing frame timing.

For a custom plan with procedural sound, set plan.audioPath to audio/<id>/master.wav and generate the aligned WAVs in that folder. For narration, mix the recording into the final master WAV at the requested frame offset and use that master for the final mux. Omit plan.voice in that final render to avoid double playback. A separate plan.voice track is useful when previewing an unmixed recording. The mux replaces the encoded audio with the supplied WAV. For a silent composition set audioPath to an empty string and omit mux. Use a locally installed Chrome executable if Remotion's browser download is unavailable. The starter render script detects the standard Chrome installation on Windows and accepts ERA_CHROME. The direct CLI command below uses Remotion browser discovery. To use a local browser, append --browser-executable="<absolute Chrome or Chromium executable path>".

```sh
node scripts/plan.mjs validate plans/new-film-props.json
node scripts/audio.mjs --plan plans/new-film-props.json
npx remotion render src/index.tsx solar-speed-to-lead out/new-film.mp4 --props=plans/new-film-props.json --pixel-format=yuv420p --audio-codec=aac --audio-bitrate=320k --sample-rate=48000
node scripts/mux.mjs out/new-film.mp4 public/audio/new-film/master.wav
```

The registered composition is an entry point. Props replace its example plan and can override size, fps and duration. The mux helper writes limited-range yuv420p when necessary and aligns AAC duration to the full-length WAV. For the five original examples use python scripts/qa.py with Pillow. It expects their benchmark timing and filenames, generates decoded board, bridge and one-second sheets, and measures exact frame count, signals and format. For a new film run python scripts/qa.py --plan plans/new-film-props.json out/new-film.mp4. Custom QA reports low-contrast frames and bridge changes for review against the brief. Set FFMPEG and FFPROBE for the Python checker and ERA_FFMPEG for the mux helper if using non-default binaries.

## Acceptance and handoff

Check actual playback around roll, punch, product pops, major color cuts and the outro. Inspect a contact sheet for every beat, plus frames just before, during and after each bridge. Compare the edit with the brief and benchmark. Fix cropped words, crowded cards, invisible status, blank flashes, and mismatched audio cues at the source. Probe the exported file for dimensions, fps, frame count, exact planned duration, H.264 yuv420p and, where present, AAC stereo 48 kHz. Benchmark mixes measure near −15 LUFS integrated and stay below −2.70 dBTP. Target roughly −15 LUFS and no higher than −1.5 dBTP unless the user gives another spec. Report signal checks and any actual listening separately.

Deliver the editable code and plan, verified MP4, contact sheet, stems, cue manifest, and QA for full production. For storyboard-only work, hand off the mapped beats and timing without generating the video. In this workspace, copy the primary final MP4 to the root outputs directory and verify the copy while keeping the project export.


