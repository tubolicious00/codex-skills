# Produce an episode

## Inputs and reusable settings

- `starter/profile.json` is the shared brand, music tempo, video format, and voice. Retain the same ElevenLabs voice and model for each new episode. The source project documents the faceted A and licenses for the fonts in `starter/assets`.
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
| `cta` | `keyword` | Show the brand and type a message keyword. |

A custom storyboard can reuse scene types in any sequence after the hook. Implement new beats in `starter/compose.cjs` and update validation and cue timing in `starter/build.py`. The final transition starts 0.6 seconds before the end and reveals the opening directly. Finish the final action before that window.

## Render from the skill directory

```powershell
npm --prefix starter ci
python -m pip install -r starter/requirements.txt
python starter/build.py examples/stock.json preview --preview
python starter/build.py examples/stock.json full --voice examples/stock-voice.mp3
```

The supplied MP3 belongs to the inventory example. Pass a new take for each new script. Use a fresh output folder. The build writes a picture pass, MP4 with mix, independent audio tracks, cues, and an English SRT for a narrated episode. The preview mode uses 360 × 640 and music with effects. The default full render uses 1080 × 1920 at 60 fps.

For the final master, normalize the mix to about −14 LUFS and keep true peaks below −1 dBTP. Mux the normalized WAV with `starter/render.py` by passing the episode, output MP4, picture MP4, and WAV in that order. Add the SRT as an English caption track or deliver the SRT alongside the MP4. Check the finished package. Use the current workspace's delivery rule for the final copy.
