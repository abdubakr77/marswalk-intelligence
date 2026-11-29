---
name: remotion-animation-rules
description: Defines and enforces timing, easing, and motion limits for the MarsWalk video so animations are deterministic, cinematic, and not overdone. Use when writing or reviewing any animation.
---

# Remotion animation rules

## When to use
Writing any motion, or reviewing a scene's animation.

## Rules
1. **Frames only.** Timings are frame numbers from `ANIMATION_PLAN.md`.
2. **Use the motion tokens** in `src/theme/motion.ts`: `ease.camera`, `ease.ui`, `ease.reveal`, `ease.counter`, `ease.sweep`. Do not write new curves inline.
3. **Deterministic.** No `Math.random()` in a frame, no timers, no `setInterval`. Use seeded values if you need randomness (for dust).
4. **Cinematic camera.** Splines with ease-in-out. No handheld shake unless the storyboard asks for it.
5. **Cool-factor limits:** one speed ramp total, one light effect total (S01), no more than two moving layers in front of the data.
6. **Every motion must answer one of:** reveal a fact, follow the story, or create the intended feeling. If not, cut it.

## Checks before accepting an animation
- It starts and ends on a stable frame.
- It matches the energy level of the scene (see `VOICE_DIRECTION.md`).
- It does not cover a number or a label that the viewer must read.
