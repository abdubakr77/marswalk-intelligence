# EXPORT_SETTINGS.md (v1.0)

## Video
- Resolution: 1920 x 1080 (16:9)
- Frame rate: 30 FPS
- Duration: 60 s (1800 frames)
- Codec: H.264 (AVC), High profile, yuv420p
- Quality: CRF 18 (visually lossless target)
- Container: MP4, fast-start enabled
- Target bitrate: 12 to 16 Mbps

## Audio
- Codec: AAC-LC
- Sample rate: 48 kHz
- Channels: stereo
- Bitrate: 320 kbps
- Loudness: -16 LUFS integrated, true peak -1.0 dBTP

## Subtitles
- Arabic SRT: `out/marswalk-intelligence-60s.ar.srt`, UTF-8
- Burned-in Arabic only if the design allows and it does not cover data

## Render commands (verify against the installed Remotion version)
```bash
npx remotion render MarsWalk60 out/marswalk-intelligence-60s.mp4 --codec=h264 --crf=18
```
Test range: `--frames=0-239`

## Check after render
```bash
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,pix_fmt -show_entries format=duration out/marswalk-intelligence-60s.mp4
```
Expected: h264, 1920, 1080, 30/1, yuv420p, duration 60.0.

## Output file names
- `out/marswalk-intelligence-60s.mp4`
- `out/marswalk-intelligence-60s.ar.srt`
