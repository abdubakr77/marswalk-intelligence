// Motion tokens (ANIMATION_PLAN.md). Scenes do not define new curves inline.
import {Easing, interpolate, spring, SpringConfig} from 'remotion';

export const FPS = 30;

export const ease = {
  /** Camera moves: cubic in-out, duration set per scene. */
  camera: Easing.inOut(Easing.cubic),
  /** HUD panels appear: spring damping 18, stiffness 140. */
  ui: {damping: 18, stiffness: 140, mass: 1} as Partial<SpringConfig>,
  /** Text masks: expo out, 12 frames. */
  reveal: Easing.out(Easing.exp),
  revealFrames: 12,
  /** Number count-up: expo out, 45 frames, snaps to the exact value. */
  counter: Easing.out(Easing.exp),
  counterFrames: 45,
  /** Weather strip: linear, one pass per 150 frames. */
  sweep: Easing.linear,
  sweepFrames: 150,
} as const;

/** 0..1 progress of a camera move between two local frames. */
export const cameraProgress = (frame: number, from: number, to: number) =>
  interpolate(frame, [from, to], [0, 1], {
    easing: ease.camera,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

/** 0..1 progress of a text mask reveal starting at `start`. */
export const revealProgress = (frame: number, start: number) =>
  interpolate(frame, [start, start + ease.revealFrames], [0, 1], {
    easing: ease.reveal,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

/** HUD panel entrance (0..1, may overshoot slightly) starting at `start`. */
export const uiSpring = (frame: number, start: number) =>
  spring({frame: frame - start, fps: FPS, config: ease.ui});

/** Linear fade helper. */
export const fade = (frame: number, from: number, to: number, a = 0, b = 1) =>
  interpolate(frame, [from, to], [a, b], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
