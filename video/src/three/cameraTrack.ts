// Camera, light and route state of the terrain stage for every frame of
// S02-S06. Pure function of the global frame (deterministic, no clocks).
import {Easing, interpolate} from 'remotion';
import * as THREE from 'three';
import {COLORS} from '../theme/colors';
import {cameraProgress} from '../theme/motion';
import {SCENES} from '../timeline';
import type {StageState} from './TerrainStage';
import {railAt, routeAt} from './world';

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const lerpV = (a: THREE.Vector3, b: THREE.Vector3, t: number) => a.clone().lerp(b, t);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

// ---- Light presets -------------------------------------------------------
// The sun stays in the west, matching the illumination baked into the CTX
// image, so the added shading never contradicts the imagery.
const DAWN = {
  sun: {dir: [-1, 0.16, 0.55] as [number, number, number], color: '#FFB27A', intensity: 2.7, ambient: 0.32, ambientColor: '#8E9CB5'},
  sky: ['#141922', '#8A5A42'] as [string, string],
  fogColor: '#8A5A42',
};
const DAY = {
  sun: {dir: [-0.85, 0.8, 0.35] as [number, number, number], color: '#FFEBDD', intensity: 1.45, ambient: 0.6, ambientColor: '#E2CDBE'},
  sky: [COLORS.nightDeep, '#6E5040'] as [string, string],
  fogColor: '#7A5A48',
};

// ---- S02: low oblique view of the delta front, slow lateral drift ---------
const S02_A = v(-250, 230, 1350);
const S02_T = v(-2300, 30, -900);
const S02_DRIFT = v(0.74, 0, -0.67).multiplyScalar(520);

// ---- S03: chase camera along the route ------------------------------------
const CHASE_BACK = 950;
const CHASE_SIDE = 520; // to the right of the direction of travel (3/4 view)
const CHASE_UP = 820;
const S03_DRAW_END = 320; // local frame where the route is complete (480 -> 800)

const chaseCamera = (t: number) => {
  const here = railAt(t);
  const ahead = railAt(Math.min(1, t + 0.03));
  const behind = railAt(Math.max(0, t - 0.03));
  const fwd = ahead.clone().sub(behind).setY(0).normalize();
  const right = v(-fwd.z, 0, fwd.x);
  const position = here
    .clone()
    .sub(fwd.clone().multiplyScalar(CHASE_BACK))
    .add(right.multiplyScalar(CHASE_SIDE))
    .add(v(0, CHASE_UP, 0));
  const target = routeAt(Math.min(1, t + 0.035)).add(v(0, 20, 0));
  return {position, target};
};

// ---- S04: elevated view of the whole route, slight push --------------------
const S04_P = v(-300, 5000, 6400);
const S04_T = v(-300, 0, -300);

// ---- S05: speed ramp, then pull back to the whole AOI ----------------------
const S05_Q1 = v(1800, 6400, 7400);
const S05_Q1T = v(0, 0, -300);
const S05_Q2 = v(0, 9000, 10200);
const S05_Q2T = v(0, 0, 700);
const RAMP = Easing.bezier(0.8, 0, 0.2, 1); // the only speed ramp in the film

export const stageStateAt = (frame: number): StageState => {
  // S02 -------------------------------------------------------------------
  if (frame < SCENES.S03.from) {
    const local = frame - SCENES.S02.from;
    const t = interpolate(local, [0, SCENES.S02.duration], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    const offset = S02_DRIFT.clone().multiplyScalar(t);
    return {
      camera: {position: S02_A.clone().add(offset), target: S02_T.clone().add(offset), fov: 38},
      sun: DAWN.sun,
      fog: {color: DAWN.fogColor, near: 2600, far: 9500},
      routeProgress: 0,
      head: 0,
      markers: 0,
      sky: DAWN.sky,
    };
  }
  // S03 -------------------------------------------------------------------
  if (frame < SCENES.S04.from) {
    const local = frame - SCENES.S03.from;
    const p = cameraProgress(local, 0, S03_DRAW_END);
    const {position, target} = chaseCamera(p);
    return {
      camera: {position, target, fov: 44},
      sun: DAY.sun,
      fog: {color: DAY.fogColor, near: 2200, far: 8500},
      routeProgress: p,
      head: interpolate(local, [S03_DRAW_END, S03_DRAW_END + 15], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
      markers: interpolate(local, [0, 15], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
      sky: DAY.sky,
    };
  }
  // S04 -------------------------------------------------------------------
  if (frame < SCENES.S05.from) {
    const local = frame - SCENES.S04.from;
    const t = interpolate(local, [0, SCENES.S04.duration], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    const position = lerpV(S04_P, S04_T, 0.05 * t); // slight push (5 %)
    return {
      camera: {position, target: S04_T.clone(), fov: 42},
      sun: DAY.sun,
      fog: {color: DAY.fogColor, near: 5000, far: 16000},
      routeProgress: 1,
      head: 0,
      markers: 1,
      sky: DAY.sky,
    };
  }
  // S05 / S06 ---------------------------------------------------------------
  const local = frame - SCENES.S05.from;
  const ramp = clamp01(RAMP(clamp01(local / 60)));
  const pull = cameraProgress(local, 60, SCENES.S05.duration);
  const p04 = lerpV(S04_P, S04_T, 0.05);
  let position = lerpV(p04, S05_Q1, ramp);
  let target = lerpV(S04_T, S05_Q1T, ramp);
  if (local >= 60) {
    position = lerpV(S05_Q1, S05_Q2, pull);
    target = lerpV(S05_Q1T, S05_Q2T, pull);
  }
  // S06 holds the final frame of S05 (still).
  const dist = position.distanceTo(target);
  return {
    camera: {position, target, fov: 42},
    sun: DAY.sun,
    fog: {color: DAY.fogColor, near: dist * 0.75, far: dist * 2.6},
    routeProgress: 1,
    head: 0,
    markers: 1,
    sky: DAY.sky,
  };
};
