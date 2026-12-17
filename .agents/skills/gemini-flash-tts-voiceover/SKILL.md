---
name: gemini-flash-tts-voiceover
description: Use when creating or replacing a video voiceover with Gemini 3.8 Flash TTS, particularly when narration must follow existing captions, music and effects must stay audible under speech, or the finished MP4 must replace an existing Google Drive file.
---

# Gemini 3.8 Flash TTS voiceover

Use the source video, the approved caption text, and the user's delivery notes. Keep the picture, captions, and runtime intact. Use a single Gemini take when the user wants a continuous read. The local helpers require Python 3.11+ and FFmpeg with FFprobe.

## Source and timing

1. Identify the source clip and read its duration, streams, and start time. When updating a Drive file, capture its ID, MIME type, parent, size, and checksum or revision before editing. Download or materialize the original and verify that it matches the intended clip.
2. Use supplied SRT/VTT or embedded subtitles first. For burned-in captions, inspect frames or use OCR and review the text and cue boundaries against the picture. Time phrases to the caption and scene beats. Group word-by-word captions into natural phrases and keep the approved words verbatim.
3. Use separate music and effects stems when available. Otherwise inspect the source audio. If it contains an old narration, recover the bed with a local separation tool such as UVR MDX. Check the bed in isolation for intelligible old speech and for effects that the separator removed or weakened. If the mixed source cannot be separated cleanly, report the limitation before delivering. A source audio track with no old narration can be used directly as the bed.

## Preview voices and confirm

Rank five supported Gemini voices for the script language, audience, and tone. Give a short reason for each recommendation. Generate an individually labeled WAV preview for each voice using the same 5–10 second excerpt from the actual script and identical style instructions. Use the synthesis helper below with each candidate's `--voice`. Present five playable samples using chat attachments, available deliverable links, or an authorized sharing location, then ask which voice to use. Wait for the user's choice before rendering the full narration unless they already selected a voice or waived previews. If generation fails, report the provider error and share any previews that finished. Carry the selected voice and delivery notes into the full take.

### Tagalog sample previews

These five samples use the same opening from the 100sqm surveying reel. Use them to compare delivery. Generate fresh previews when a new project calls for a different excerpt or language.

- [Fenrir](assets/voice-previews/Fenrir.wav)
- [Sulafat](assets/voice-previews/Sulafat.wav)
- [Puck](assets/voice-previews/Puck.wav)
- [Achird](assets/voice-previews/Achird.wav)
- [Kore](assets/voice-previews/Kore.wav)

## Record one take

Follow [Google's Gemini 3.8 Flash TTS notebook](https://github.com/GoogleCloudPlatform/generative-ai/blob/main/audio/speech/getting-started/gemini_3_8_flash_tts.ipynb). The helper uses the Gemini Developer API host `generativelanguage.googleapis.com`, the exact model `gemini-3.8-flash-tts`, a prebuilt voice, AUDIO output, and the notebook's `speechMetadata.style` pattern. Set the environment secret `GEMINI_API_KEYS` to a comma- or newline-separated list in priority order. The helper falls back to `GEMINI_API_KEY` when the list is empty. Put the key values in your local environment secrets. The helper moves to the next distinct key after auth, rate limit, network, or temporary server failures. Correct invalid requests before trying again. Google keys in the same project can share a quota. On failure, report the exact HTTP status and provider message with credentials redacted. Distinguish a missing binding from a network failure, a quota limit, and a model error. Report a blocker before switching providers and follow the user's provider preference.

Put only the caption script in `captions.txt`. Put delivery, pronunciation, pacing, and line-specific direction in the style. Fenrir is the default prebuilt voice and can be overridden.

```sh
python3 scripts/synthesize.py captions.txt take.wav --voice Fenrir \
  --style 'A warm, lively founder explaining a demo to one person. Crisp emphasis on the hook and calm confidence in the close.'
```

Verify the rendered script with a listen-through when audio playback is available. Local word timestamps from Faster Whisper plus waveform or silence inspection can help. Inspect short lines individually when a transcript drops them. If text was skipped or a delivery cue needs a new take, correct the prompt or pacing and regenerate.

## Align and mix

Make a JSON array mapping the verified phrase boundaries in the take to the caption windows. Times are seconds from each file's start. Use speech boundaries with a little silence on each edge. Optional `cuts` remove internal pauses in the selected range, such as a silence from 2.12 to 2.40. They should leave a natural pause and preserve consonants. The helper uses pitch-preserving tempo adjustment only when needed to fit and stops above 1.25× by default. Verify speech onsets against the picture and use a new read for substantial pacing problems.

```json
[
  {"take_start": 0.08, "take_end": 1.8, "start": 0.1, "end": 2.0},
  {"take_start": 1.98, "take_end": 3.05, "start": 2.1, "end": 3.1}
]
```

```sh
python3 scripts/render.py source.mp4 take.wav cues.json finished.mp4 --bed music-and-effects.wav
```

The bed should start at video time zero. Use `--use-source-bed` only when the source audio is free of old speech, or `--no-bed` when no background audio is wanted or available. Tune the bed gain and ducking threshold to the clip. Check that the music and effects remain audible and that the narration is clear in both busy and quiet scenes. The render helper decodes the export, verifies video packet hashes and A/V duration, and reports integrated loudness, true peak, and the local MD5. Review the sync and audio before upload. Re-render if the mix clips or the limiter audibly pumps. Report any check that could not be performed.

## Replace an existing Drive MP4

Use the Google Drive connector. Read back the target immediately before upload and compare the original checksum or revision to catch edits made during the mix. If the content changed, resolve which version to replace before proceeding. Use `update_file` with the existing `fileId`, the absolute local MP4 path as `file_uri`, and `mime_type: video/mp4`. Leave the name and parent arguments unset. For this operation use the existing file ID throughout and avoid a duplicate upload. Use an atomic revision precondition if the available update tool offers one.

Read metadata again and compare the same ID, parent, size, and MD5 against the local export. If the response is ambiguous, read back before retrying. If MD5 is unavailable, download the updated file and verify its bytes when possible. Report the observed Drive link only after confirming the replacement. On failure keep the finished local MP4 and report the exact upload or verification blocker.
