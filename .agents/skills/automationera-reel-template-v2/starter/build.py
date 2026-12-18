"""Validate a storyboard, derive its cue sheet, and render an episode."""
import argparse
import json
import math
import os
from pathlib import Path
import subprocess
import sys

HERE = Path(__file__).resolve().parent
PROFILE = json.loads((HERE / "profile.json").read_text(encoding="utf8"))
KINDS = {"headline", "stack", "route", "metric", "typing"}
TONES = {"dark", "light", "crimson"}
ICONS = {"box", "mail", "calendar", "receipt", "news", "support", "arrow", "spark"}


def require(condition, message):
    if not condition:
        raise SystemExit(message)


def lines(value, cap):
    return isinstance(value, list) and 1 <= len(value) <= cap and all(
        isinstance(v, str) and v.strip() for v in value
    )


def compile_episode(episode, voice=None):
    shots = episode.get("scenes")
    require(isinstance(shots, list) and len(shots) >= 2, "Provide an ordered scenes list with at least two beats.")
    require(all(isinstance(s, dict) for s in shots), "Each beat must be an object.")
    require(shots[0].get("kind") == "headline", "Begin with a headline. The final transition returns to it.")
    cues = []
    voice_segments = []
    clock = 0.0
    for number, scene in enumerate(shots, 1):
        kind, duration = scene.get("kind"), scene.get("duration")
        prefix = f"Beat {number}"
        require(kind in KINDS, f"{prefix} needs a supported kind.")
        require(isinstance(duration, (int, float)) and math.isfinite(duration)
                and duration >= (2.6 if kind == "typing" else 1.75),
                f"{prefix} needs more time to reveal and hold its content.")
        require(scene.get("tone", "dark") in TONES, f"{prefix} needs a dark, light or crimson tone.")
        require(lines(scene.get("lines"), 2), f"{prefix} needs one or two headline lines.")
        require(scene.get("icon", "box") in ICONS, f"{prefix} has an unknown icon.")
        require(scene.get("branding") in (None, "mark", "name"), f"{prefix} needs 'mark' or 'name' for optional branding.")
        if "art" in scene:
            require(kind == "headline" and isinstance(scene["art"], str) and scene["art"].strip(),
                    f"{prefix} needs a local artwork path on a headline beat.")
        def cue(family, when, marker=kind):
            cues.append((f"{number:02}-{marker}", family, round(clock + when, 4)))
        cue("bell" if number == 1 else "swoop", .03 if number == 1 else .26)
        if kind == "stack":
            cards = scene.get("cards")
            require(isinstance(cards, list) and 1 <= len(cards) <= 4 and all(
                isinstance(c, dict) and c.get("label") and c.get("value") and c.get("icon", "box") in ICONS
                for c in cards), f"{prefix} needs 1–4 cards with labels and values.")
            for i in range(len(cards)):
                cue("pop", .57 + i * .34, f"card-{i+1}")
        if kind == "route":
            require(lines(scene.get("nodes"), 4) and scene.get("target"),
                    f"{prefix} needs 1–4 nodes and a target label.")
            cue("ping", 1.27, "target")
        if kind == "metric":
            require(all(isinstance(scene.get(k), int) and abs(scene[k]) <= 9999 for k in ("from", "to"))
                    and scene.get("unit") and scene.get("status"),
                    f"{prefix} needs integer from/to counts, a unit and status.")
            cue("bell", min(2.01, duration * .63) + .12, "status")
        if kind == "typing":
            require(lines(scene.get("typed"), 3), f"{prefix} needs 1–3 typed lines.")
            letters, start, end = "".join(scene["typed"]), .72, duration - .58
            for i, letter in enumerate(letters, 1):
                if letter != " ":
                    cue("key", start + (end - start) * i / len(letters), f"key-{i}")
        if voice and scene.get("script"):
            timing = scene.get("read") or {}
            start, end, delay = (timing.get(k) for k in ("in", "out", "delay"))
            require(all(isinstance(t, (int, float)) and math.isfinite(t) for t in (start, end, delay))
                    and 0 <= start < end and delay >= 0 and end - start + delay <= duration + .001,
                    f"{prefix} needs valid read in/out/delay and the spoken line must fit the beat.")
            voice_segments.append((scene["script"], start, end, round(clock + delay, 4)))
        clock += duration
    require(math.isclose(clock, PROFILE["seconds"], abs_tol=.0001), f"Scene durations total {clock:g}s. Use 30s.")
    require(not voice or voice_segments, "Add script and read timing for the narration.")
    cues.append(("loop-return", "lift", PROFILE["seconds"] - .37))
    return {**PROFILE, "vo": voice_segments, "cues": cues, "type": []}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("episode", type=Path)
    parser.add_argument("destination", type=Path)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--voice", type=Path, help="New performance of the episode's script")
    mode.add_argument("--preview", action="store_true", help="360p review cut with music and effects")
    mode.add_argument("--check", action="store_true", help="Validate the storyboard only")
    args = parser.parse_args()
    episode = json.loads(args.episode.read_text(encoding="utf-8-sig"))
    plan = compile_episode(episode, args.voice)
    if args.check:
        print(f"Storyboard valid. {len(episode['scenes'])} beats, {PROFILE['seconds']} seconds.")
        return
    require(args.voice or args.preview, "Supply the episode narration with --voice or render with --preview.")
    if args.voice:
        import av
        with av.open(str(args.voice)) as audio:
            require(audio.duration and max(row[2] for row in plan["vo"]) <= audio.duration / av.time_base + .05,
                    "The storyboard extends past the supplied voice recording.")
    target = args.destination
    target.mkdir(exist_ok=True, parents=True)
    require(not (target / "episode.mp4").exists(), "Choose a new destination to preserve the existing render.")
    audio_plan = target / "audio-plan.json"
    audio_plan.write_text(json.dumps(plan, indent=2), encoding="utf8")
    env = dict(os.environ)
    for key in ("FIRST", "LAST"):
        env.pop(key, None)
    if args.preview:
        env["SIZE"] = "360"
    def run(*parts):
        subprocess.run([sys.executable, *map(str, parts)], check=True, env=env)
    source = [args.voice] if args.voice else []
    run(HERE / "sound.py", audio_plan, target, *source)
    run(HERE / "render.py", args.episode, target / "picture.mp4")
    run(HERE / "render.py", args.episode, target / "episode.mp4", target / "picture.mp4", target / "mix.wav")
    print(target / "episode.mp4")


if __name__ == "__main__":
    main()
