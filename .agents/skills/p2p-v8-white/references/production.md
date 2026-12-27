# Running P2P V8 White

Use a short fresh project path outside the installed skill, especially under Windows. Run commands yourself. Replace K with the actual folder containing SKILL.md. Use a WebGL-capable Chromium browser, Python 3.12 x64, FFmpeg and FFprobe on PATH. Do not pip install into the skill itself. Standard PowerShell setup from the parent of the new job follows.

```powershell
$K = Join-Path $HOME '.codex/skills/p2p-v8-white'
$R = Join-Path $K 'scripts/reel.py'
python -m venv .p2p-runtime
$py = (Resolve-Path '.p2p-runtime/Scripts/python.exe').Path
& $py -m pip install -r "$K/scripts/requirements.txt"
& $py $R doctor
& $py $R init 'new-job' 'REPLACE WITH THE REQUESTED TOPIC'
Set-Location -LiteralPath 'new-job'
```

Reuse a working environment. For an extracted ZIP set K to the extracted p2p-v8-white folder. On macOS or Linux run the same script with the virtual environment's bin/python. Use `-m playwright install chromium` if no browser is detected or set P2P_CHROME to its executable. No Linux shell is required on Windows. The first rembg isolation may fetch the u2netp model. A transparent original requires no model download.

Use `doctor --visual` for a storyboard. Full production also needs the user's installed gemini-flash-tts-voiceover and real-sound skills plus real-sfx or sound-effects, Gemini credentials via environment and local listening. Discovery checks the sibling directory, CODEX_HOME/skills, ~/.codex/skills by default and ~/.agents/skills. REAL_SOUND, REAL_SFX, SOUND_EFFECTS and P2P_TTS override their skill roots. SOUND_PY can point to a separate sound interpreter. Production charges and data transfer follow the user's authorization. Never store keys in a project.

## Local speech timing

For automatic alignment install scripts/alignment-requirements.txt in the runtime and provision a local faster-whisper base.en model before requesting a take. Select another compatible cached model or full model directory with P2P_ALIGN_MODEL. Use a multilingual model for other languages. P2P_ALIGN_PY can point at a separate Python with numpy, opencv and faster-whisper. No automatic model download. Alternatively provide corrected word times from WhisperX or equivalent on this exact fitted vo.wav.

Run align with no argument for the local model or align words.json with an array of {"word":"Could","start":0.16,"end":0.43} records in ascending seconds including the brand. A words array inside a JSON object also works. Preserve all words. Inspect any estimated tokens in out/qa/alignment.json and correct omissions or mistimings in the input. Agreement below 80% stops alignment. If automatic alignment fails after a successful voice call, reuse the existing approved take and run align again. Do not charge for another take just to fix timing.

Changing story.json requires apply and text followed by align again. When the spoken content, timing direction or approved voice changes, refresh the actual recording. Never edit a receipt. After realignment review titles and sound timing again. A changed visual file requires a fresh board and review. If iterating a silent draft, timing is provisional.

## Separate accounts and temporary Cloud jobs

Set K to the actual installed skill, for example REPO/.agents/skills/p2p-v8-white. On Linux use a writable project directory outside the skill. Set R to its absolute scripts/reel.py before changing directories. Run python "$R" doctor --visual, then python "$R" init new-job "requested topic", then cd new-job. Use python "$R" ACTION thereafter.

The default private folder is ~/.local/share/p2p-v2 for compatibility with earlier media records. P2P_HISTORY points to history.json for file and source fingerprints. P2P_VISUAL_HISTORY points to visuals-v4.json for planned subjects. Use absolute paths. Set both before init and keep them consistent through delivery. For independent machines transfer both records privately between sessions, or use the same persistent storage with a single writer. New storage cannot know unseen episodes. Check recent boards manually for semantic similarity and episodes made before V4. Never commit private job history, keys or receipts to the public repository.

## The editing loop

Run each action separately with `& $py $R ACTION` in the job directory. Stop on a nonzero result, fix the cause, repeat. A topic only labels the job. The agent supplies the new story. Choose the length, number of rows and direction from the story. Replace the starter entries to suit the topic. Each new job starts with a complete syntax example. Replace its hooks, story and shot briefs. Use custom.js for original scene code. Use the [shot guide](story.md).

| Action | Input and observable result |
|---|---|
| apply | Edit story.json first, then compile it to reel.json. Read the generated motion.md and check the highlight, entry, exit and spoken cue of every graphic. |
| sync | Refresh shots.md, data.js and assets.json from a compiled story. Edit only story.json for captions and visuals. |
| text | Overwrites script.txt and captions.srt. Run before final speech edits. Save custom edits before rerunning. |
| board --draft | Inspect draft.jpg alongside shots.md before sourcing photos. Missing image markers are allowed only here and in rehearsal. |
| remember | Save selected subjects in the private history. Future jobs will reject repeated descriptions. |
| cutouts | Inspect the alpha report and each light/dark pair under out/qa. Resolve all missing/invalid foregrounds. |
| voice | Sends approved speech and direction to Gemini Fenrir. Writes vo.wav and out/voice.json, then runs local word alignment. |
| align [WORDS.json] | Rebuilds cut points, titles, marks, SRT, sound events and score from vo.wav. Check out/qa/alignment.json, story.json under out/qa and motion.md. Run board --draft again. |
| listen "specific finding" | Only after listening to the full take. Compare motion.md with playback and note any pronunciation, pace or brand adjustment. Enter honest verification in assets.json. |
| seal --reviewed | After actual visual, voice, license and freshness inspection, seal the bytes. Requires CREDITS.md. |
| check | Validates registered materials, copy, motion, cue and review dependencies. |
| score | Fill audio/music.json and run this after changing track, level or timing. Rebuild the single music segment and scene automation. Check the reported cutoff. |
| mix | Runs the real-sound mixer, QA and AAC loudness measurement. Inspect out/qa/qa.json, stems, logo-silence.json, adds.json, loudness.json and mix.m4a. Fix all failures and assess warnings. |
| board | Build board.jpg with full media, white/navy edge sheets and 36 time-normalized master/job pairs. Open them and inspect the images. |
| review "specific finding" | Record the actual visual and mix checks. Never run automatically on the strength of a successful command. |
| render --reviewed | Create reel.mp4 only after the source and review checks. Reads every drawn string and decodes all frames. Refuses to overwrite. |

## Review before delivery

1. Cover captions and watch the first 12 seconds. Can the owner identify what changes without narration? Use [motion review](motion.md) to check each transition and the sustained photo travel between transitions. In the project load index.html and pause audio to call window.seek(seconds). Inspect mid-motion and settled frames at 360 × 640 and full size. Compare framing and hierarchy to the owner frames, allowing for the new edit length and subject and reject card slides, missing foregrounds, detached lines and squeezed type.
2. Review every foreground and background at full size. Read any baked lettering in the photos, plan, equipment and artwork. Check actual playback and captions, including translations. The text scanner cannot read pixels, judge semantics or hear words. Reject any disclaimer, label or note about the illustrative status of a visual. Replace offending artwork or remove the whole annotation. If a disclosure is legally required, choose different artwork or a different factual demonstration.
3. For the mix, listen at phone volume as well as on headphones. Confirm each cue in motion.md, each big word, mechanical contact, whoosh peak and quiet close. If a review cannot be done, name the missing check and retain the editable work.
4. Review out/qa/encoded/report.json, the three encoded paired sheets, the move strips and loudness.json. Check for flashes, cropping and lipless narration timing. The comparison checks foreground change within four frames of each contact, the planned scene color at the corners away from palette changes and the fixed logo. It does not score overall artistic similarity. For a revision archive the old export locally before rendering again.
5. Deliver the verified master, matching SRT, script, credits and an editable archive with stage, data, images, fonts, font licenses and permitted soundtrack. Keep restricted originals, credentials, history, take receipts, proof footage and temporary files private. Follow workspace rules about placing the primary final in outputs with its original filename and verifying the copy. Never upload or send without explicit authorization.

For a silent technical test, `rehearse` renders all 900 to 1,800 frames and checks the shader timeline, seek repeatability and encoded transitions. It can show slot markers. Keep out/rehearsal.mp4 outside deliverables. For a separate finished video enter the job folder containing its reel.json and run `python "$K/scripts/compare_reference.py" FILE.mp4 NEW_REPORT_FOLDER`, with a writable report path outside it.
