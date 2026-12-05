---
name: yt-dlp
description: Download video, audio, subtitles, thumbnails or metadata from YouTube and other video sites with yt-dlp. Use when the user gives a video URL and wants it saved, wants just the audio/MP3, wants the captions/transcript, wants a specific quality, or wants to pull a reference/training video to cut, transcribe (Whisper) or remake (HyperFrames).
---

# yt-dlp — download from video sites

## Install / update (sites change often — update before debugging)

```bash
pip install -U "yt-dlp[default]"     # or: brew install yt-dlp
yt-dlp --version
```

Needs `ffmpeg` on PATH to merge best video + best audio.

## Before downloading

- Only download content the user has the right to use: their own uploads, Creative Commons, or for personal/internal reference as the site's terms allow. Don't help bypass paywalls, DRM or private/login-only content the user doesn't own.
- Look before you fetch: `yt-dlp -F URL` (list formats), `yt-dlp --print title --print duration_string URL`.

## Recipes

```bash
# Best quality, merged to MP4, safe filename
yt-dlp -f "bv*+ba/b" --merge-output-format mp4 -o "%(title).80s [%(id)s].%(ext)s" URL

# Cap at 720p (smaller files for phones)
yt-dlp -f "bv*[height<=720]+ba/b[height<=720]" --merge-output-format mp4 URL

# Audio only, MP3
yt-dlp -x --audio-format mp3 --audio-quality 0 URL

# Subtitles only (manual + auto-generated), no video
yt-dlp --skip-download --write-subs --write-auto-subs --sub-langs "en.*,ms" --convert-subs srt URL

# Just a section (01:00–02:30)
yt-dlp --download-sections "*00:01:00-00:02:30" --force-keyframes-at-cuts URL

# Thumbnail + metadata JSON
yt-dlp --skip-download --write-thumbnail --write-info-json URL

# Whole playlist into numbered files, skip ones already done
yt-dlp --download-archive done.txt -o "%(playlist_index)03d - %(title).80s.%(ext)s" PLAYLIST_URL
```

## Troubleshooting

- `HTTP 403` / `Sign in to confirm you're not a bot` / format errors: first `pip install -U yt-dlp`. If still blocked, the site is refusing this network; tell the user rather than trying to evade it.
- Behind the environment proxy, yt-dlp honours `HTTPS_PROXY`; don't disable TLS verification.
- Pipe-friendly: `--print filename` after a download tells you the exact output path to hand to the `ffmpeg` or `whisper` skill.
