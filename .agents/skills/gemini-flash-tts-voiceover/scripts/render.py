#!/usr/bin/env python3
"""Align one recorded take to phrase cues, duck a bed, and verify an MP4."""

import argparse
import hashlib
import json
import math
from pathlib import Path
import subprocess
import tempfile
import wave

RATE = 48000


def run(*args, data=None):
    result = subprocess.run(args, input=data, capture_output=True)
    if result.returncode:
        raise ValueError(result.stderr.decode(errors="replace").strip())
    return result.stdout


def ffmpeg(*args, data=None):
    return run("ffmpeg", "-nostdin", "-v", "error", *args, data=data)


def probe(path):
    result = json.loads(run("ffprobe", "-v", "error", "-show_streams", "-of", "json", str(path)))
    streams = result["streams"]
    video = next((s for s in streams if s["codec_type"] == "video"), None)
    return streams, video


def sample(time):
    if isinstance(time, bool) or not isinstance(time, (float, int)) or not math.isfinite(time):
        raise ValueError("Cue times must be finite numbers in seconds")
    return round(time * RATE)


def align(take, cue_path, frame_count, max_tempo, out):
    pcm = ffmpeg("-i", str(take), "-map", "0:a:0", "-ar", str(RATE), "-ac", "1", "-f", "s16le", "pipe:1")
    cues = json.loads(cue_path.read_text(encoding="utf-8"))
    if not isinstance(cues, list) or not cues:
        raise ValueError("Cue JSON must be a nonempty array")
    timeline = bytearray(2 * frame_count)
    previous_take_end = previous_end = 0
    for number, cue in enumerate(cues, 1):
        first, last, start, end = (sample(cue[field]) for field in ("take_start", "take_end", "start", "end"))
        if not (previous_take_end <= first < last <= len(pcm) // 2):
            raise ValueError(f"Cue {number} source range overlaps, is unsorted, or falls outside the take")
        if not (previous_end <= start < end <= frame_count):
            raise ValueError(f"Cue {number} destination range overlaps, is unsorted, or falls outside the video")
        previous_take_end, previous_end = last, end
        pieces = []
        cursor = first
        for cut_start, cut_end in cue.get("cuts", []):
            a, b = sample(cut_start), sample(cut_end)
            if not cursor < a < b < last:
                raise ValueError(f"Cue {number} cuts must be ordered inside the source range")
            pieces.append(pcm[2 * cursor:2 * a])
            cursor = b
        pieces.append(pcm[2 * cursor:2 * last])
        chunk = b"".join(pieces)
        seconds = len(chunk) / (2 * RATE)
        slot = (end - start) / RATE
        headroom = min(0.025, slot * 0.10)
        ratio = max(1.0, seconds / (slot - headroom)) if seconds > slot else 1.0
        if ratio > max_tempo:
            raise ValueError(f"Cue {number} needs {ratio:.2f}× tempo for its {slot:.2f}s window. Review timing or rerecord.")
        if ratio > 1:
            chunk = ffmpeg(
                "-f", "s16le", "-ar", str(RATE), "-ac", "1", "-i", "pipe:0",
                "-af", f"atempo={ratio:.8f}", "-f", "s16le", "pipe:1", data=chunk,
            )
        count = len(chunk) // 2
        if count > end - start:
            raise ValueError(f"Cue {number} spills beyond its window. Tighten a pause or adjust the cue.")
        fade = min(round(0.006 * RATE), count // 3)
        if fade == 0:
            raise ValueError(f"Cue {number} is too short")
        chunk = ffmpeg(
            "-f", "s16le", "-ar", str(RATE), "-ac", "1", "-i", "pipe:0",
            "-af", f"afade=ns={fade},afade=t=out:ss={count-fade}:ns={fade}",
            "-f", "s16le", "pipe:1", data=chunk,
        )
        timeline[2 * start:2 * start + len(chunk)] = chunk
        print(f"Cue {number}: {start/RATE:.3f}–{(start+count)/RATE:.3f}s at {ratio:.3f}×")
    with wave.open(str(out), "wb") as audio:
        audio.setparams((1, 2, RATE, 0, "NONE", "not compressed"))
        audio.writeframes(timeline)


def picture_hash(path):
    return ffmpeg("-i", str(path), "-map", "0:v", "-c", "copy", "-f", "streamhash", "-hash", "sha256", "-")


def loudness(path):
    result = subprocess.run(
        ["ffmpeg", "-nostdin", "-hide_banner", "-i", str(path), "-map", "0:a:0", "-vn",
         "-af", "loudnorm=print_format=json", "-f", "null", "-"],
        capture_output=True, check=True, text=True,
    )
    report, _ = json.JSONDecoder().raw_decode(result.stderr[result.stderr.rfind("{"):])
    integrated = float(report["input_i"])
    true_peak = float(report["input_tp"])
    if not math.isfinite(integrated) or not math.isfinite(true_peak) or true_peak >= 0:
        raise ValueError("The mix is silent or its true peak reaches clipping")
    return integrated, true_peak


def render(args):
    if args.output.suffix.lower() != ".mp4" or args.output.exists():
        raise ValueError("Choose a new .mp4 output path")
    if not (1 <= args.max_tempo <= 2 and 0 <= args.bed_gain <= 1 and 0.001 <= args.threshold <= 1):
        raise ValueError("Expected tempo 1–2, bed gain 0–1, and threshold 0.001–1")
    streams, video = probe(args.video)
    if not video or len([s for s in streams if s["codec_type"] == "video"]) != 1:
        raise ValueError("Expected one source picture stream")
    duration = float(video["duration"])
    origin = float(video.get("start_time", 0))
    if not math.isfinite(duration) or duration <= 0 or abs(origin) > 0.001:
        raise ValueError("Expected a positive picture duration and a video starting at time zero")
    frames = round(duration * RATE)
    with tempfile.TemporaryDirectory(dir=args.output.parent) as folder:
        narration = Path(folder) / "aligned.wav"
        pending = Path(folder) / "verified.mp4"
        align(args.take, args.cues, frames, args.max_tempo, narration)
        inputs = ["-i", str(args.video), "-i", str(narration)]
        voice = (
            "[1:a:0]highpass=f=65,pan=stereo|c0=c0|c1=c0,"
            "acompressor=threshold=0.23:ratio=2.7:attack=5:release=95:makeup=1.48"
        )
        limit = f"alimiter=limit=0.82:level=0:latency=1,apad,atrim=end_sample={frames}[out]"
        filters = voice + "," + limit
        if not args.no_bed:
            bed = "0:a:0" if args.use_source_bed else "2:a:0"
            if args.bed:
                inputs += ["-i", str(args.bed)]
            elif not any(s["codec_type"] == "audio" for s in streams):
                raise ValueError("The source has no audio track")
            filters = (
                voice + ",asplit=2[narration][key];"
                f"[{bed}]aresample={RATE},aformat=channel_layouts=stereo,volume={args.bed_gain}[bed];"
                f"[bed][key]sidechaincompress=threshold={args.threshold}:ratio=4:attack=14:"
                "release=260:detection=rms[ducked];"
                "[narration][ducked]amix=inputs=2:duration=first:normalize=0," + limit
            )
        ffmpeg(
            *inputs, "-filter_complex", filters, "-map", "0:v:0", "-map", "[out]", "-map", "0:s?",
            "-c:v", "copy", "-c:s", "copy", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", str(pending),
        )
        ffmpeg("-xerror", "-i", str(pending), "-map", "0:v:0", "-map", "0:a:0", "-f", "null", "-")
        exported, picture = probe(pending)
        soundtrack = next(s for s in exported if s["codec_type"] == "audio")
        if picture_hash(args.video) != picture_hash(pending) or abs(float(picture["duration"]) - duration) > 0.001:
            raise ValueError("The export changed the picture or its duration")
        if abs(float(soundtrack["duration"]) - duration) > 0.025:
            raise ValueError("The export audio length does not match the picture")
        integrated, true_peak = loudness(pending)
        with pending.open("rb") as file:
            md5 = hashlib.file_digest(file, "md5").hexdigest()
        args.output.hardlink_to(pending)
    print(json.dumps({
        "output": str(args.output), "duration_seconds": duration,
        "integrated_lufs": integrated, "true_peak_dbtp": true_peak,
        "size_bytes": args.output.stat().st_size, "md5": md5, "picture_stream_identical": True,
    }, indent=2))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ("video", "take", "cues", "output"):
        parser.add_argument(name, type=Path)
    bed = parser.add_mutually_exclusive_group(required=True)
    bed.add_argument("--bed", type=Path)
    bed.add_argument("--use-source-bed", action="store_true")
    bed.add_argument("--no-bed", action="store_true")
    parser.add_argument("--bed-gain", type=float, default=0.63)
    parser.add_argument("--threshold", type=float, default=0.048)
    parser.add_argument("--max-tempo", type=float, default=1.25)
    args = parser.parse_args()
    try:
        render(args)
    except (ValueError, KeyError, OSError, TypeError, subprocess.SubprocessError) as error:
        parser.exit(1, f"Render failed: {error}\n")


if __name__ == "__main__":
    main()
