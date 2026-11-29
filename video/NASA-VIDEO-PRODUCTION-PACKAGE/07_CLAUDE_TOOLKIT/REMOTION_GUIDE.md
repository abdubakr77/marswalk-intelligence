# REMOTION_GUIDE.md (v1.0)

## What Remotion is
A React framework for making videos. Each frame is a React render, so animation is code, and timing is by frame number.

## Core concepts used in this project
- **Composition:** a video definition (id, width, height, fps, duration). We use one: `MarsWalk60`.
- **Sequence:** places a scene at a frame offset.
- **useCurrentFrame()** and **interpolate()**: frame-based animation.
- **spring()**: physics-based motion for UI elements.
- **Audio** and **Html5Audio**: audio tracks with volume by frame.
- **OffthreadVideo / Img + delayRender**: for media that must be ready before a frame renders.

## Packages expected
- `remotion`, `@remotion/cli`
- `@remotion/three`, `three`, `@react-three/fiber` (for the terrain scene, if used)
- `@remotion/media-utils` (for audio analysis, if used)
- Use exact versions pinned in `package.json`.

## Licence reminder
Remotion is free for individuals and small teams under its published terms, and paid for larger companies. Check the current terms at remotion.dev before commercial use. Record the outcome in `LICENSES.md`.

## Typical structure (summary)
```tsx
// Root.tsx
<Composition id="MarsWalk60" component={MarsWalk60}
  durationInFrames={1800} fps={30} width={1920} height={1080} />

// MarsWalk60.tsx
<Sequence from={0} durationInFrames={240}><S01_Opening /></Sequence>
<Sequence from={240} durationInFrames={240}><S02_Question /></Sequence>
// ...as per ANIMATION_PLAN.md
```

## Common problems
- **Flicker in renders:** an image or video loaded late. Use `delayRender` and `continueRender`.
- **Slow render:** the 3D scene is heavy. Switch to the pre-rendered terrain sequence fallback.
- **Audio out of sync:** check the sequence offset, not the audio file length.
- **Arabic text wrong direction:** set `dir="rtl"` on the container, and use an Arabic font.
