# Fenrir and the sound edit

**Listen before directing the take.** If you have the original Point to Point pace reference, review 0.00–8.04 and 38.00–45.00 locally. Listen for the change in pitch on the repeated opening, space around the answer, the sentence that runs over the last cut and the chime under the company name. Keep the reference audio local and use it for listening only. The manifest rejects it as production audio.

Use the P2P V7 voice action from [production](production.md). Never substitute a local narrator, change providers, edit out/voice.json or use an old mix. The wrapper invokes the installed Gemini synthesis script with the single voice Fenrir. It requires credentials in the environment. Keep keys and receipts private. Provider failures stop sound delivery. Resolve credential or timing errors without printing secrets. Avoid repeated paid requests outside the authorized scope.

Turn the kinetic copy into natural sentences in script.txt before recording. Spell units out. Keep each caption part verbatim in order. Write spoken units in the storyboard first. Add connective words between parts if needed. Check motion.md against the final script before recording. Set style.txt to address one owner directly. Give the first three phrases distinct stresses, a thoughtful pause just after the answer and a quiet landing on the brand. Match the language of the brief. The reference delivery is about 140 wpm. Avoid clipped sentence fragments, an announcer cadence, artificial cheer and a monotonous pitch. Use contractions when appropriate. Keep direction out of the spoken script.

The voice action measures the take at −39 dBFS, rejects silence, obvious clipping or a speed correction outside 0.92–1.08, starts speech near 0.16 s and targets the last consonant about 1.4 seconds before the end and pads a 48 kHz WAV. A local receipt links the actual take, direction, job ID, processed audio and script. It catches changed files. It cannot prove voice identity or performance quality. Mark the voice verified only after listening.

Check every target in motion.md against the preview and the recording. The automatic check only confirms the planned phrases are in script order. Check every word and the quiet spaces against waveform or local speech timestamps and actual listening. Time the question, demonstration and closing thought to this job. The brand starts about 0.3 seconds into the logo. For a robotic or mistimed take, improve punctuation, clause length and delivery. Adjust scene lengths to the natural speech where needed. Run apply and text for a changed story and review the generated timing in style.txt and captions.srt before recording. Record an honest listening finding. Inability to hear the result is a blocker for final approval.

## Choosing the effects

**Choose the available SFX skill before sourcing.** Check $real-sfx with python scripts/setup.py check from that skill. If it has a usable library and index, follow its typed-cues reference. Otherwise invoke $sound-effects. Use that skill's sfx/manifest.json and LICENSES.md to audition the bundled kit and alternatives. Match click to click, whoosh to whoosh, hit to impact, and bell to ding. Check usable attack and tail, choose a fresh source for each role and transfer its source_url, credit and CC0 documentation. Credit the Vox sound-pass approach. Keep the V7 delivery targets and use one mixer only. Use the project's actual frame map. The V7 apply action emits out/real-sfx.json with seconds and types, and out/cues.json with the identical contacts in 30 fps frames for $real-sound. After a visual change run apply again and review both. Keep hand edits in story.json.

1. Render a private silent rehearsal with approved imagery. When using $real-sfx, use real-sfx/scripts/from_cues.py with the explicit out/real-sfx.json path, --video out/rehearsal.mp4 and --out work/cues.json, using absolute project paths from the skill folder. Run its mix.py in --plan mode to audition and select licensed recorded sounds. Never auto-publish a second cut or double the effects.
2. Choose muted mechanical clicks for a target lock or ruler endpoint, a compact air pass for motion, a soft low hit for a decisive answer and one restrained chime as the brand resolves. The compiler supplies transition contacts and the chime. Set sfx on motion entries to click, hit, whoosh or none. An explicit main cue replaces the automatic entrance sound, including the answer hit. At any one frame only the last explicit choice plays. none removes the cue at that frame. Keep comparison pauses quiet. Check the visual contact before committing each effect.
3. Choose one approved source for each of click, whoosh, hit and bell. If neither library contains an appropriate effect, use $real-sound to select an authorized recording. Verify actual rights before use. Never synthesize placeholder effects. Document license evidence, source IDs and files. The proposed sound map is a guide. Only $real-sound mixes this reel, using out/cues.json. Keep its separate SFX stem for inspection.
## Score each story with $real-sound

1. Read the current $real-sound skill. Map the opening emotion, stakes, inspection, turning point and resolution to the compiled scenes. Write the desired arc before selecting a file. The Drive references are examples of music under narration. Never sample or reconstruct their soundtracks. There is no house track, fixed genre, BPM or required mood. Choose fresh music for every episode based on the new story and recent usage history.
2. Audition several authorized instrumentals under the actual voice. Compare the first question, the densest explanation, the turn and the final spoken advice. A family inheritance story could use warm, spacious acoustic textures. A location error could use a restrained investigative pulse. A field process might favor a light, precise rhythm. Choose by topic, cultural fit, phrasing, space around consonants, and an ending you can resolve. Reject distracting vocals, overpowering drums or a tone that sensationalizes an owner's problem.
3. Use one recording for the entire story. Use $real-sound scripts/analyze.py with --music to inspect tempo, dynamics and sections. Use its arrange.py for phrase or bar choices when needed. Select an excerpt long enough to play through, or prepare a single continuous WAV from different sections of that same approved recording. Make phrase edits at musical boundaries with clean fades. Let the arrangement thin for details and open up for the solution. Avoid abrupt switches, repetitive short loops and volume pumping. Never change tracks mid-video.
4. Use authorized local or user-provided music, or an approved new original instrumental from the Sound skill. Never fetch protected music or reuse a comparison clip. Keep rights evidence and source records. For approved original Sound music record source sound: plus the real generation ID and license generated. For offline permission use a unique local: ID, Commercial permission and a rights field naming the reviewed document. Keep the same source ID through edits. The freshness audit checks prior jobs sharing the history. Record credits for the actual source.
5. Fill audio/music.json after apply. choice states the chosen track, why it suits the topic and where intensity changes. bpm is measured or null for unmetered material. sourceStart is seconds in the WAV, gainDb the base gain, fadeSeconds the tail fade length. sceneDb uses one-based scene numbers as strings and overrides the scene offsets relative to gainDb. Default offsets depend on the mood and use short smoothed ramps. Listen and adjust. A possible plan follows.

~~~json
{
  "choice": "Instrumental A has a sparse intro for the dispute, a steady middle for the field check and a lighter final phrase.",
  "bpm": null,
  "sourceStart": 0,
  "gainDb": -17,
  "fadeSeconds": 1.1,
  "sceneDb": {"1": 0, "2": 1, "3": -5, "4": -2, "7": 1}
}
~~~

Run score after edits. Apply and sync also rebuild the music arrangement. Check the scene numbers after a reorder. Adjust the source or levels to place the most delicate words well above the bed. Music uses its own bus with a 38 Hz high-pass, a 14.4 kHz low-pass and room near 2.15 kHz for speech. Keep the track audible under the body and leave room for the real effects.

**The entire logo animation must have zero music.** The renderer reserves the last 3.5 seconds for the brand. PullBack begins seven frames before that mark. The arrangement finishes its fade three more frames earlier, then zeroes the bus before the transition. On a 45-second job the fade ends at 41.167 s and the protected interval begins at 41.267 s. The mixer checks every sample of the music stem through the end and writes out/qa/logo-silence.json. A nonzero peak fails. Keep the Fenrir sign-off and the isolated brand chime. Never hide music on speech or effects buses. Check the decoded final close by ear.

## Prepare and verify the mix

Convert authorized originals to 48 kHz PCM WAV with FFmpeg. Keep original records privately. Use audio/assets/music.wav, click.wav, whoosh.wav, hit.wav and bell.wav. The project sounddesign.json under audio holds the initial mix settings. The following start and end numbers are measurements of the original recordings, **never blind trims on replacement files**. Refit them to the first transient and natural decay on the new sources. Match the post-trim duration and tonal character.

| Role | Target | Reference trim in seconds | Peak dBFS | Pitch in semitones | Fade out | Align |
|---|---|---|---:|---:|---:|---|
| click | Short mechanical shutter or instrument latch | 0.129–0.320 | −20 | +1 | 40 ms | attack |
| whoosh | Compact airy pass, no sci-fi tail | 0.140–1.350 | −21 | +7 | 240 ms | peak |
| hit | Muted low thump, no explosion | 0–1.250 | −17 | +2 | 400 ms | attack |
| bell | Gentle tuned confirmation, consonant with bed | 0–1.600 | −28 | +1 | 360 ms | peak |

Effects are filtered 38 Hz–10.9 kHz. Variation spans −2 to +2 semitones except on the fixed bell. Match the recorded key for the chime. Refit the samples in audio/sounddesign.json. Run score before check and mix. Use out/cues.json and audition each attack or peak within one frame of its visual contact. The bell follows the moving logo time. Trim the previous whoosh if it distracts from the brand.

Run the real-sound license audit and maintain CREDITS.md. Use the actual source license and terms. Run mix and review out/qa/qa.json, mix_report.json, adds.json and the stems. Verify no click edges, clipping, masked events or misplaced peaks. The original master targeted −14 LUFS with a 0.75 linear ceiling, no glue. Aim for −14 ±0.5 LUFS integrated, true peak at or below −1.5 dBTP before AAC and at or below −1 after it. V2 measured −14.06 LUFS and −2.23 dBTP encoded. Its roughly 2.8 LU range is intentional for speech. Let roughly the last second resolve to silence. Never imply listening or license verification you did not perform.
