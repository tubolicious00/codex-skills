# Produce an episode

## Inputs and reusable settings

- `starter/profile.json` contains the shared brand, music tempo, and video format. Select narration per episode. The source project documents the faceted A and licenses for the fonts in `starter/assets`.
- The episode JSON owns the topic, wording, timing, visuals and sequence. Follow `examples/stock.json`. Each beat has a `kind`, a `duration` in seconds, one or two headline `lines`, and optional `label`, `tone`, or `script`. Set `tone` to dark, light, or crimson. The first beat uses `headline`. Durations sum to 30 seconds.
- Use one idea per beat. Let a reveal settle so the audience can read it. Keep copy short and the important action near center. Edge crops may be intentional on fast transitions.
- For each narrated beat, `read.in` and `read.out` select the words from the new voice take, in seconds. `read.delay` places the cut relative to the beat start. Locate phrase breaks from the generated alignment and verify them against the waveform. `script` becomes the caption. Set intentional quiet beats by omitting their lines.

| Scene | Extra fields | Visual purpose |
| --- | --- | --- |
| `headline` | `icon` or `art` | Opening question, statement, or return. Artwork can be a local SVG or PNG path relative to the plan. |
| `stack` | `cards` of `label`, `value`, optional `icon` | Stagger one to four cards. The final card gets the crimson emphasis. |
| `route` | `nodes`, optional `icons`, `target` | Feed one to four items into a shared destination. |
| `metric` | `from`, `to`, `unit`, `status` | Show a count change and result badge. Use example numbers only when their context is obvious. |
| `typing` | `typed` | Type one to three lines while moving toward the panel. Keystrokes follow the characters. |

A custom storyboard can reuse scene types in any sequence after the hook. Implement new beats in `starter/compose.cjs` and update validation and cue timing in `starter/build.py`. The final transition starts 0.6 seconds before the end and reveals the opening directly. Finish the final action before that window.

## Imagery and branding

- Prefer a supplied image when it fits. Generate an illustration for a fictional or conceptual shot, or find a watermark-free image online with a license or permission that covers the intended use. Check the asset page and the actual image. Skip assets with unclear rights or visible watermarks. Use real assets for factual depictions.
- Keep a local copy of approved art in the episode project's assets folder. Record each sourced image's relative file path, source page URL, creator, reuse terms, and required attribution alongside the storyboard. Include attribution where required. Point a headline beat's `art` to the local file using a path relative to the episode plan so it can render without fetching the image again. Check the crop, visual hierarchy, and caption clearance in the preview. For other scene types, extend the scene deliberately.
- For a story beat that benefits from brand identification, set `branding` to `mark` or `name` on that scene. The starter renders one small identifier on that beat. Leave it unset for all other scenes.

## Render from the skill directory

```powershell
npm --prefix starter ci
python -m pip install -r starter/requirements.txt
python starter/build.py examples/stock.json preview --preview
python starter/build.py episode.json full --voice narration.mp3
```

The inventory example includes script lines without recording timestamps. For a narrated build, select the voice through the episode's voice skill or plugin, generate or supply narration, then add `read` timing for the exact take. Use a fresh output folder. The build writes a picture pass, MP4 with mix, independent audio tracks, cues, and captions for a narrated episode. Preview mode uses 360 × 640 and music with effects. The default full render uses 1080 × 1920 at 60 fps.

For the final master, normalize the mix to about −14 LUFS and keep true peaks below −1 dBTP. Mux the normalized WAV with `starter/render.py` by passing the episode, output MP4, picture MP4, and WAV in that order. Add the SRT as an English caption track or deliver the SRT alongside the MP4. Check the finished package. Use the current workspace's delivery rule for the final copy.
