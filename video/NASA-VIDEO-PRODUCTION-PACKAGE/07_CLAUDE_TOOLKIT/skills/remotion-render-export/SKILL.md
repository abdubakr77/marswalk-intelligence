---
name: remotion-render-export
description: Previews and renders the MarsWalk video to a 1920x1080, 30 FPS H.264 MP4 with AAC audio, and checks the output. Use for preview, test renders, and the final render.
---

# Remotion render and export

## When to use
Previewing scenes, a test render, or the final render.

## Steps
1. Preview: `npx remotion studio`. Check each scene by frame before the full render.
2. Test render of a short range, to check speed and quality: `npx remotion render MarsWalk60 out/test.mp4 --frames=0-239`.
3. Final render: `npx remotion render MarsWalk60 out/marswalk-intelligence-60s.mp4 --codec=h264 --crf=18`.
4. Check the output with `ffprobe`: 1920x1080, 30 FPS, 1800 frames, 60 s, AAC audio.
5. Export the Arabic SRT to `out/marswalk-intelligence-60s.ar.srt`.

## Output checks
- Duration 60.0 s (plus or minus one frame).
- Audio peaks below -1.0 dBTP.
- No frame drops in S03 and S05 (the heavy scenes).

## Settings
See `08_ASSETS_AND_DELIVERY/EXPORT_SETTINGS.md`. Verify flag names against the installed Remotion version before rendering.
