---
name: whisperx
description: Transcribe local audio or video with WhisperX. Use when the user needs aligned word-level timestamps, subtitle files, or speaker diarization.
---

# WhisperX

Use an existing WhisperX installation where available. Otherwise, look for the isolated `whisperx` environment in `$CODEX_HOME/skill-runtimes` or `~/.codex/skill-runtimes` when `CODEX_HOME` is unset. Run `-m whisperx` with its interpreter at `Scripts/python.exe` on Windows or `bin/python` on Linux and macOS. For a missing environment, create a Python 3.12 virtual environment and install `whisperx==3.8.6` with its interpreter. Keep FFmpeg on PATH.

On Windows, if Application Control blocks native dependencies during import, the tested Python 3.12 setup uses `pandas==2.3.3`, `regex==2026.12.8`, `av==16.1.0`, and `scikit-learn==1.7.2` in the WhisperX environment.

- Use `--device cpu --compute_type int8` when CUDA is unavailable. Choose the model size based on the requested accuracy and available compute. Expect model downloads the first time a model or alignment language is used.
- Use `--output_format json` for structured segments and per-word timestamps. Use `srt` or `vtt` for subtitles, or `all` when both are requested. Specify a dedicated `--output_dir`, especially when inputs share a filename stem.
- Alignment depends on the spoken language. If the aligner is unavailable or individual words lack timing, report the gap. Only use segment-level timings as a fallback when they fit the user's output.
- For diarization, the account needs access to the upstream pyannote model and a read token. Use the locally configured `HF_TOKEN` in the environment and keep credentials out of output and logs. Treat generated speaker labels as anonymous until confirmed.

```sh
python -m whisperx "input.wav" --model small --device cpu --compute_type int8 --output_format json --output_dir "transcripts"
```

[Upstream repository and usage](https://github.com/m-bain/whisperX) · [Diarization model](https://huggingface.co/pyannote/speaker-diarization-community-1)
