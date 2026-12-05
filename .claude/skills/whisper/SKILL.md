---
name: whisper
description: Transcribe or translate speech in audio/video files to text, SRT/VTT subtitles or word-level timestamps with OpenAI Whisper (local, open-source) or faster-whisper. Use when the user asks to transcribe a recording, make subtitles/captions, get a transcript of a toolbox meeting or safety briefing, translate spoken Malay/other languages to English, or time captions for a HyperFrames video.
---

# Whisper — speech to text

## Install (once per environment)

```bash
pip install -U openai-whisper        # reference implementation (needs ffmpeg on PATH)
# or, 4x faster on CPU, same models:
pip install -U faster-whisper
```

Check: `whisper --help` / `python -c "import faster_whisper"`. FFmpeg must be installed (see the `ffmpeg` skill).

## Pick a model

| Model | Use when |
|---|---|
| `tiny`, `base` | quick draft, CPU, short clips |
| `small` | good default on CPU |
| `medium` | mixed languages (Malay + English), noisy factory audio |
| `large-v3` / `turbo` | best accuracy; GPU recommended (`turbo` = fast large) |

Models download on first use to `~/.cache/whisper` (or `~/.cache/huggingface`).

## CLI recipes

```bash
# Transcript + all subtitle formats into ./out
whisper input.mp4 --model small --output_dir out --output_format all

# Force language (faster, avoids wrong auto-detect)
whisper meeting.m4a --model medium --language ms --output_format srt

# Translate any language to English text
whisper briefing.mp3 --model medium --task translate --output_format txt

# Word-level timestamps (for kinetic captions)
whisper clip.wav --model small --word_timestamps True --output_format json
```

## Python (faster-whisper)

```python
from faster_whisper import WhisperModel
model = WhisperModel("small", device="cpu", compute_type="int8")
segments, info = model.transcribe("input.mp4", vad_filter=True, word_timestamps=True)
print("language:", info.language)
for s in segments:
    print(f"[{s.start:7.2f} -> {s.end:7.2f}] {s.text.strip()}")
```

## Good practice

- Pre-clean noisy audio: `ffmpeg -i in.mp4 -vn -ac 1 -ar 16000 -af "highpass=f=100,lowpass=f=8000,loudnorm" clean.wav`.
- Long files: use `vad_filter=True` (faster-whisper) to skip silence and reduce hallucinated text.
- Always spot-check names, numbers and safety terms (PPE, permit numbers) — Whisper can mishear them. Use `--initial_prompt "HSSE, PPE, toolbox talk, LOTO"` to bias vocabulary.
- Burn subtitles into video with the `ffmpeg` skill (`subtitles=` filter).
- Recordings of people are personal data: keep transcripts in the team's own storage, don't upload to third parties without consent.
