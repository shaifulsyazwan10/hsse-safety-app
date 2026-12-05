---
name: ffmpeg
description: Convert, cut, compress, merge, resize and inspect audio/video/images with FFmpeg and ffprobe. Use when the user asks to convert a video format, shrink a video for WhatsApp/email, trim or join clips, extract audio or frames, make a GIF or thumbnail, burn subtitles, add a logo/watermark, change speed, fix rotation, or check a media file's duration/codec/resolution.
---

# FFmpeg — media swiss army knife

## Install / check

```bash
ffmpeg -version | head -1          # Ubuntu: apt-get install -y ffmpeg ; macOS: brew install ffmpeg
```

## Inspect first

```bash
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height,r_frame_rate -of json in.mp4
```

## Common recipes

```bash
# Convert to widely compatible MP4 (H.264 + AAC, plays on every phone)
ffmpeg -i in.mov -c:v libx264 -crf 23 -preset medium -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart out.mp4

# Compress for sharing (lower quality = higher CRF; also cap at 720p)
ffmpeg -i in.mp4 -vf "scale=-2:'min(720,ih)'" -c:v libx264 -crf 28 -preset slow -c:a aac -b:a 96k small.mp4

# Trim without re-encoding (fast; cuts on keyframes)
ffmpeg -ss 00:01:05 -to 00:02:30 -i in.mp4 -c copy clip.mp4
# Frame-accurate trim (re-encode)
ffmpeg -ss 65 -i in.mp4 -t 85 -c:v libx264 -crf 20 -c:a aac clip.mp4

# Join clips with same codec/size
printf "file '%s'\n" a.mp4 b.mp4 c.mp4 > list.txt
ffmpeg -f concat -safe 0 -i list.txt -c copy joined.mp4

# Extract audio / make 16 kHz mono WAV for Whisper
ffmpeg -i in.mp4 -vn -c:a libmp3lame -q:a 2 audio.mp3
ffmpeg -i in.mp4 -vn -ac 1 -ar 16000 speech.wav

# Thumbnail at 5 s, and one frame every 2 s
ffmpeg -ss 5 -i in.mp4 -frames:v 1 -q:v 2 thumb.jpg
ffmpeg -i in.mp4 -vf fps=0.5 frames/%04d.jpg

# Good-looking GIF
ffmpeg -i in.mp4 -vf "fps=12,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse" out.gif

# Burn subtitles (from Whisper .srt)
ffmpeg -i in.mp4 -vf "subtitles=in.srt:force_style='FontSize=22,Outline=2'" -c:a copy subbed.mp4

# Logo watermark, top-right, 20 px margin
ffmpeg -i in.mp4 -i logo.png -filter_complex "[1]scale=160:-1[l];[0][l]overlay=W-w-20:20" -c:a copy branded.mp4

# Speed up 2x (video + audio)
ffmpeg -i in.mp4 -filter_complex "[0:v]setpts=0.5*PTS[v];[0:a]atempo=2.0[a]" -map "[v]" -map "[a]" fast.mp4

# Rotate phone video 90° clockwise
ffmpeg -i in.mp4 -vf "transpose=1" -c:a copy rotated.mp4

# Images to slideshow video (3 s each)
ffmpeg -framerate 1/3 -pattern_type glob -i 'photos/*.jpg' -vf "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2,format=yuv420p" -r 30 slides.mp4

# Normalise loudness
ffmpeg -i in.mp4 -af loudnorm=I=-16:TP=-1.5:LRA=11 -c:v copy norm.mp4
```

## Rules of thumb

- Put `-ss` **before** `-i` for fast seeking; after `-i` for exact frames.
- `-c copy` = no quality loss and instant, but only when you're not changing codec/size/filters.
- Always add `-pix_fmt yuv420p` and `-movflags +faststart` for MP4s meant for phones/web.
- Never overwrite the source: write to a new filename (`-n` refuses to overwrite).
- Run `ffprobe` on the result and report duration, size (`ls -lh`) and resolution back to the user.
