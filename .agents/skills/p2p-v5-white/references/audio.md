# Fenrir and the sound edit

**Listen before directing the take.** [The private pace reference](voice-reference.mp3) joins 0.00–8.04 and 38.00–45.00 of the owner's original master. The abrupt join at 8.04 belongs to this listening excerpt only. Listen for the change in pitch on the repeated opening, space around the answer, the way the sentence runs over the last cut and the chime under the company name. This is the old mixed soundtrack. Never source music, effects, training material or narration from it. Never upload it to the provider. The manifest rejects the reference audio.

Use the P2P V5 White voice action from [production](production.md). Never substitute a local narrator, change providers, edit out/voice.json or use an old mix. The wrapper invokes the installed Gemini synthesis script with the single voice Fenrir. It requires credentials in the environment. Keep keys and receipts private. Provider failures stop sound delivery. Resolve credential or timing errors without printing secrets. Avoid repeated paid requests outside the authorized scope.

Turn the kinetic copy into natural sentences in script.txt before recording. Spell units out. Keep each caption part verbatim in order. Write spoken units in the storyboard first. Add connective words between parts if needed. Check motion.md against the final script before recording. Set style.txt to address one owner directly. Give the first three phrases distinct stresses, a thoughtful pause just after the answer and a quiet landing on the brand. Match the language of the brief. The reference delivery is about 140 wpm. Avoid clipped sentence fragments, an announcer cadence, artificial cheer and a monotonous pitch. Use contractions when appropriate. Keep direction out of the spoken script.

The voice action measures the take at −39 dBFS, rejects silence, obvious clipping or a speed correction outside 0.92–1.08, fits speech near 0.16–43.60 seconds and pads a 48 kHz WAV. A local receipt links the actual take, direction, job ID, processed audio and script. It catches changed files. It cannot prove voice identity or performance quality. Mark the voice verified only after listening.

Check every target in motion.md against the preview and the recording. The automatic check only confirms the planned phrases are in script order. Check every word and the quiet spaces against waveform or local speech timestamps and actual listening. Land the question before 6.83, the demonstration around 8.04, fieldwork by 20.37, the closing thought at 39.51, the brand around 41.85 and the last consonant by 44.05. For a robotic or mistimed take, improve punctuation, clause length and delivery, then regenerate. Refit the delivery to the fixed emphasis times. For wording changes edit story.json, apply, run text and check SRT before synthesizing again. Do not shift camera cuts. Record an honest listening finding. Inability to hear the result is a blocker for final approval.

## Music and licensed effects

Use real-sound and its recording analysis, license audit, deterministic mixer and QA. Source new professional recordings for every project. Do not generate sounds procedurally, reuse previous Mixkit files, or use Gemini to manufacture effects. The original music was a clean 105 BPM electronic instrumental in F minor, with light percussion, no vocals, first transient near 74 ms, a build at 16 s, fuller from 18 s, and easing from 36.65 s. Find a different cleared track with that character. A bar is 2.285714 seconds at 105 BPM. Match the opening 19 bars, bring the stronger section under the field procedure, and let the brand resolve on a quiet final interval. Measure tempo and key. Adapt segments and pitch to the new source.

Convert authorized originals to 48 kHz PCM WAV with FFmpeg. Keep original records privately. Use audio/assets/music.wav, click.wav, whoosh.wav, hit.wav and bell.wav. The project sounddesign.json under audio holds all the V2 values. The following start and end numbers are measurements of the original recordings, **never blind trims on replacement files**. Refit them to the first transient and natural decay on the new sources. Match the post-trim duration and tonal character.

| Role | Target | Reference trim in seconds | Peak dBFS | Pitch in semitones | Fade out | Align |
|---|---|---|---:|---:|---:|---|
| click | Short mechanical shutter or instrument latch | 0.129–0.320 | −20 | +1 | 40 ms | attack |
| whoosh | Compact airy pass, no sci-fi tail | 0.140–1.350 | −21 | +7 | 240 ms | peak |
| hit | Muted low thump, no explosion | 0–1.250 | −17 | +2 | 400 ms | attack |
| bell | Gentle tuned confirmation, consonant with bed | 0–1.600 | −28 | +1 | 360 ms | peak |

Effects are filtered 38 Hz–10.9 kHz. Variation spans −2 to +2 semitones except on the fixed bell. Match the recorded key for the chime. Music defaults to −17 dB gain relative to the source, high-pass 38 Hz, low-pass 14.4 kHz, 2 dB cut at 2.15 kHz with Q 0.95. Adjust gain for differing input loudness. The V2 bed starts at zero, plays through 43.50 s with 2.35 s tail fade. Its automation rises by 1 dB at opening, dips to −4 dB at 7 s, returns at 8, lifts 1 at 16, settles at 20, dips 1 at 30, returns at 36, lifts 1 at 40 and ducks by 4–6 on the logo. Keep speech intelligible on a phone. No hard pumping.

### Timing by picture

out/cues.json is the authoritative 30 fps map. The 30 V2 cue anchors before frame rounding are in seconds.

- Clicks at 0.22, 3.04, 9.03, 11.23, 17.11, 19.23, 21.62, 24.95, 27.75, 29.25, 34.74 and 37.02.
- Impacts at 4.28, 6.90, 14.38, 26.13 and 34.17.
- Whooshes at 1.28, 4.19, 8.07, 12.32, 15.99, 20.37, 22.72, 26.04, 30.10, 35.41, 39.50 and 41.50.
- Confirmation peak at 42.55 seconds, frame 1276 or 1277 depending on rounding. Use the shipped JSON as the source of truth.

Keep whooshes, hits and bell within one frame of the supplied contacts. Move clicks to new physical actions. Compute f = round(30 × event time). Sound the latch on the contact frame, the first red warning on the actual color change, the whoosh at peak camera velocity, and the chime as the wordmark becomes readable. Match within one frame where practical. Drop unsupported clicks. Do not punctuate every word. Keep the tolerance question or equivalent comparison quiet.

Run the real-sound license audit and maintain CREDITS.md. Use the actual source license and terms. Run mix and review out/qa/qa.json, mix_report.json, adds.json and the stems. Verify no click edges, clipping, masked events or misplaced peaks. The original master targeted −14 LUFS with a 0.75 linear ceiling, no glue. Aim for −14 ±0.5 LUFS integrated, true peak at or below −1.5 dBTP before AAC and at or below −1 after it. V2 measured −14.06 LUFS and −2.23 dBTP encoded. Its roughly 2.8 LU range is intentional for speech. Let roughly the last second resolve to silence. Never imply listening or license verification you did not perform.
