#!/usr/bin/env python3
"""Generate one Gemini 3.8 Flash TTS take from a caption script."""

import argparse
import base64
import io
import json
import os
from pathlib import Path
import re
import sys
import urllib.error
import urllib.request
import wave

MODEL_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts"


def audio_wav(part):
    data = base64.b64decode(part["data"], validate=True)
    if data.startswith(b"RIFF"):
        with wave.open(io.BytesIO(data)) as source:
            if source.getnframes() == 0:
                raise ValueError("Gemini returned an empty WAV")
        return data
    mime = part["mimeType"]
    rate = re.search(r"\brate=(\d+)", mime)
    if not mime.lower().startswith("audio/l16") or not rate or not data or len(data) % 2:
        raise ValueError(f"Unsupported or empty Gemini audio response ({mime})")
    buffer = io.BytesIO()
    with wave.open(buffer, "wb") as output:
        output.setparams((1, 2, int(rate[1]), 0, "NONE", "not compressed"))
        output.writeframes(data)
    return buffer.getvalue()


def request_audio(payload, keys):
    failures = []
    for position, key in enumerate(keys, 1):
        try:
            request = urllib.request.Request(
                MODEL_URL + ":generateContent",
                data=json.dumps(payload).encode(),
                headers={"Content-Type": "application/json", "x-goog-api-key": key},
            )
            with urllib.request.urlopen(request, timeout=180) as response:
                return json.load(response)
        except urllib.error.HTTPError as error:
            body = error.read().decode(errors="replace")
            try:
                detail = json.loads(body).get("error", {})
                body = f"{detail.get('status', '')} {detail.get('message', body)}".strip()
            except (ValueError, AttributeError):
                pass
            failures.append(f"Credential {position}: Gemini HTTP {error.code}: {body}")
            if error.code not in {401, 403, 408, 429, 500, 502, 503, 504}:
                break
        except (urllib.error.URLError, TimeoutError) as error:
            failures.append(f"Credential {position}: {error}")
    message = "\n".join(failures)
    for secret in keys:
        message = message.replace(secret, "[redacted]")
    raise ValueError(message)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("captions", type=Path, help="UTF-8 text with the words to speak")
    parser.add_argument("output", type=Path, help="New WAV path")
    parser.add_argument("--voice", default="Fenrir")
    parser.add_argument("--style", required=True)
    args = parser.parse_args()
    keys = list(dict.fromkeys(re.findall(r"[^,\s]+", os.getenv("GEMINI_API_KEYS", ""))))
    if not keys and os.getenv("GEMINI_API_KEY", "").strip():
        keys = [os.environ["GEMINI_API_KEY"].strip()]
    if not keys:
        skill = Path(__file__).resolve().parents[1] / "SKILL.md"
        block = skill.read_text(encoding="utf-8").partition("<!-- gemini-keys:start -->")[2]
        block = block.partition("<!-- gemini-keys:end -->")[0]
        keys = list(dict.fromkeys(re.findall(r"^AQ\.[A-Za-z0-9_-]+$", block, re.MULTILINE)))
    if not keys:
        parser.exit(1, "Set GEMINI_API_KEYS or GEMINI_API_KEY.\n")
    try:
        if args.output.exists():
            raise ValueError(f"Output already exists: {args.output}")
        script = args.captions.read_text(encoding="utf-8-sig").strip()
        if not script:
            raise ValueError("The caption script is empty")
        payload = {
            "contents": [{"role": "user", "parts": [{
                "text": script,
                "speechMetadata": {"style": args.style + " Read the supplied words verbatim."},
            }]}],
            "generationConfig": {
                "responseModalities": ["AUDIO"],
                "speechConfig": {
                    "voiceConfig": {"prebuiltVoiceConfig": {"voiceName": args.voice}},
                },
            },
        }
        result = request_audio(payload, keys)
        parts = result["candidates"][0]["content"]["parts"]
        audio = next(part["inlineData"] for part in parts if "inlineData" in part)
        data = audio_wav(audio)
        with args.output.open("xb") as output:
            output.write(data)
        print(args.output)
    except (KeyError, IndexError, StopIteration):
        sys.exit("Gemini returned no audio candidate. Check the provider response and model access.")
    except (OSError, ValueError, wave.Error) as error:
        sys.exit(str(error))


if __name__ == "__main__":
    main()
