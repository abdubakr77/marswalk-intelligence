// Frame map of the film (ANIMATION_PLAN.md / STORYBOARD.md). 30 FPS, 1800 frames.
export const FPS = 30;
export const DURATION = 1800;
export const WIDTH = 1920;
export const HEIGHT = 1080;

const scene = (from: number, to: number) => ({from, to, duration: to - from + 1});

export const SCENES = {
  S01: scene(0, 239), // Opening
  S02: scene(240, 479), // Question
  S03: scene(480, 839), // Terrain
  S04: scene(840, 1139), // Weather
  S05: scene(1140, 1439), // Estimates
  S06: scene(1440, 1649), // Honesty
  S07: scene(1650, 1799), // Logo
} as const;

/** The terrain stage runs continuously under S02-S06. */
export const TERRAIN = {from: SCENES.S02.from, to: SCENES.S06.to, duration: SCENES.S06.to - SCENES.S02.from + 1};
