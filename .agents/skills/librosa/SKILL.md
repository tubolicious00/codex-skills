---
name: librosa
description: Analyze local audio or music in Python with librosa. Use for tempo and beats, onsets, pitch, loudness features, spectrograms, chroma, MFCCs, or resampling.
---

# librosa

Use the project's Python environment when it already contains librosa. Otherwise, look for the isolated `librosa` environment in `$CODEX_HOME/skill-runtimes` or `~/.codex/skill-runtimes` when `CODEX_HOME` is unset. Its interpreter is `Scripts/python.exe` on Windows or `bin/python` on Linux and macOS. To set up a missing environment, create a Python 3.12 virtual environment and use its interpreter to run `-m pip install librosa==1.0.1`.

- Preserve the original sample rate with `librosa.load(path, sr=None)`. Loading defaults to mono. Use `mono=False` for channel-level work and select or combine channels deliberately before algorithms that expect mono.
- Convert an unsupported input to PCM WAV with FFmpeg if decoding fails. Use a separate output path so the source stays intact.
- Keep the same sample rate and hop length through onset or beat detection and frame-to-time conversion. Tempo is an estimate. Check weak, half-time, and double-time detections against the beat times when the result determines edit timing.
- Report timestamps in seconds and include feature parameters such as sample rate and hop length when the results need to be reproduced.

```python
import librosa
import numpy as np

signal, sample_rate = librosa.load("audio.wav", sr=None)
hop_length = 512
tempo, frames = librosa.beat.beat_track(
    y=signal, sr=sample_rate, hop_length=hop_length
)
beat_times = librosa.frames_to_time(
    frames, sr=sample_rate, hop_length=hop_length
)
bpm = np.asarray(tempo).item()  # One global estimate for mono audio.
```

[Upstream repository](https://github.com/librosa/librosa) · [API documentation](https://librosa.org/doc)
