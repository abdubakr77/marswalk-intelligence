// World frame for the terrain scenes.
// 1 world unit = 1 metre. x = east, z = south, y = up.
// The 10 x 10 km AOI is centred on the origin; DEM row 0 is north (z = -5000).
import * as THREE from 'three';
import routeData from '../data/route.json';
import demMeta from '../../public/assets/data/jezero-dem-meta.json';

export const GRID = 500;
export const CELL_M = 20;
export const HALF = (GRID * CELL_M) / 2; // 5000 m
export const MIN_ELEV = demMeta.min_elevation_m;
export const MAX_ELEV = demMeta.max_elevation_m;
/** Vertical exaggeration (ANIMATION_PLAN: default 1.5x). */
export const EXAGGERATION = 1.5;

export const cellX = (col: number) => -HALF + CELL_M * col + CELL_M / 2;
export const cellZ = (row: number) => -HALF + CELL_M * row + CELL_M / 2;
export const elevToY = (elev: number) => (elev - MIN_ELEV) * EXAGGERATION;

/** Route cell centres in world space (on the surface). */
export const ROUTE_POINTS: THREE.Vector3[] = (routeData.cells as number[][]).map(
  ([r, c], i) => new THREE.Vector3(cellX(c), elevToY(routeData.elevation_m[i]), cellZ(r)),
);

export const START_POINT = ROUTE_POINTS[0];
export const GOAL_POINT = ROUTE_POINTS[ROUTE_POINTS.length - 1];

/** Cumulative arc length along the route, normalised to 0..1 per point. */
const cumulative: number[] = [0];
for (let i = 1; i < ROUTE_POINTS.length; i++) {
  cumulative.push(cumulative[i - 1] + ROUTE_POINTS[i].distanceTo(ROUTE_POINTS[i - 1]));
}
export const ROUTE_LENGTH = cumulative[cumulative.length - 1];
export const ROUTE_T = cumulative.map((d) => d / ROUTE_LENGTH);

/** Point on the exact route polyline at arc-length fraction t (0..1). */
export const routeAt = (t: number, points = ROUTE_POINTS, ts = ROUTE_T): THREE.Vector3 => {
  const tt = Math.min(1, Math.max(0, t));
  let i = 1;
  while (i < ts.length - 1 && ts[i] < tt) i++;
  const a = ts[i - 1];
  const b = ts[i];
  const k = b > a ? (tt - a) / (b - a) : 0;
  return points[i - 1].clone().lerp(points[i], k);
};

/** Heavily smoothed copy of the route, used only for camera motion. */
const smoothPolyline = (pts: THREE.Vector3[], radius: number) =>
  pts.map((_, i) => {
    const acc = new THREE.Vector3();
    let n = 0;
    for (let j = Math.max(0, i - radius); j <= Math.min(pts.length - 1, i + radius); j++) {
      acc.add(pts[j]);
      n++;
    }
    return acc.multiplyScalar(1 / n);
  });
export const CAMERA_RAIL = smoothPolyline(ROUTE_POINTS, 18);
const railCum: number[] = [0];
for (let i = 1; i < CAMERA_RAIL.length; i++) railCum.push(railCum[i - 1] + CAMERA_RAIL[i].distanceTo(CAMERA_RAIL[i - 1]));
export const RAIL_T = railCum.map((d) => d / railCum[railCum.length - 1]);
export const railAt = (t: number) => routeAt(t, CAMERA_RAIL, RAIL_T);

export type CameraState = {
  position: THREE.Vector3;
  target: THREE.Vector3;
  fov: number;
};

/** Project a world point to pixel coordinates for a 1920x1080 frame. */
export const projectToScreen = (point: THREE.Vector3, cam: CameraState, width = 1920, height = 1080) => {
  const camera = new THREE.PerspectiveCamera(cam.fov, width / height, 5, 60000);
  camera.position.copy(cam.position);
  camera.lookAt(cam.target);
  camera.updateMatrixWorld();
  camera.updateProjectionMatrix();
  const p = point.clone().project(camera);
  return {x: ((p.x + 1) / 2) * width, y: ((1 - p.y) / 2) * height, visible: p.z < 1 && p.z > -1};
};
