// Jezero terrain stage: CTX orthomosaic draped on the 20 m DEM, the A* route
// drawn along the surface, and a camera driven by props (frame-deterministic).
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import React, {useLayoutEffect, useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {COLORS} from '../theme/colors';
import {useTerrainAssets} from './useTerrainAssets';
import {
  CameraState,
  CELL_M,
  elevToY,
  GOAL_POINT,
  GRID,
  HALF,
  MIN_ELEV,
  ROUTE_POINTS,
  routeAt,
  START_POINT,
} from './world';

export type StageState = {
  camera: CameraState;
  sun: {dir: [number, number, number]; color: string; intensity: number; ambient: number; ambientColor: string};
  fog: {color: string; near: number; far: number};
  /** Fraction of the route drawn (0..1). */
  routeProgress: number;
  /** Bright head at the end of the drawn route (0..1 opacity). */
  head: number;
  /** Start / goal markers (0..1 opacity). */
  markers: number;
  /** Background gradient (top, horizon). */
  sky: [string, string];
};

const WIDTH = 1920;
const HEIGHT = 1080;
const ROUTE_LIFT = 7; // metres above the surface, so the line is not buried
const ROUTE_RADIUS = 9;
const RADIAL = 8;

/** Terrain surface, built once from the DEM (vertices at cell centres). */
const TerrainDEM: React.FC<{dem: Float32Array; ctx: THREE.Texture}> = ({dem, ctx}) => {
  const geometry = useMemo(() => {
    const n = GRID * GRID;
    const pos = new Float32Array(n * 3);
    const uv = new Float32Array(n * 2);
    for (let r = 0; r < GRID; r++) {
      for (let c = 0; c < GRID; c++) {
        const i = r * GRID + c;
        pos[i * 3] = -HALF + CELL_M * c + CELL_M / 2;
        pos[i * 3 + 1] = elevToY(dem[i]);
        pos[i * 3 + 2] = -HALF + CELL_M * r + CELL_M / 2;
        uv[i * 2] = (c + 0.5) / GRID;
        uv[i * 2 + 1] = 1 - (r + 0.5) / GRID;
      }
    }
    const idx = new Uint32Array((GRID - 1) * (GRID - 1) * 6);
    let k = 0;
    for (let r = 0; r < GRID - 1; r++) {
      for (let c = 0; c < GRID - 1; c++) {
        const a = r * GRID + c;
        const b = a + 1;
        const d = a + GRID;
        const e = d + 1;
        idx[k++] = a; idx[k++] = d; idx[k++] = b;
        idx[k++] = b; idx[k++] = d; idx[k++] = e;
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.computeVertexNormals();
    return g;
  }, [dem]);

  // Side walls so the 10 x 10 km AOI reads as a block when seen from afar.
  const walls = useMemo(() => {
    const base = -260;
    const verts: number[] = [];
    const edge = (cells: Array<[number, number]>) => {
      for (let i = 0; i < cells.length - 1; i++) {
        const [r0, c0] = cells[i];
        const [r1, c1] = cells[i + 1];
        const x0 = -HALF + CELL_M * c0 + CELL_M / 2;
        const z0 = -HALF + CELL_M * r0 + CELL_M / 2;
        const x1 = -HALF + CELL_M * c1 + CELL_M / 2;
        const z1 = -HALF + CELL_M * r1 + CELL_M / 2;
        const y0 = elevToY(dem[r0 * GRID + c0]);
        const y1 = elevToY(dem[r1 * GRID + c1]);
        verts.push(x0, y0, z0, x0, base, z0, x1, y1, z1, x1, y1, z1, x0, base, z0, x1, base, z1);
      }
    };
    const N = Array.from({length: GRID}, (_, c) => [0, c] as [number, number]);
    const S = Array.from({length: GRID}, (_, c) => [GRID - 1, c] as [number, number]);
    const W = Array.from({length: GRID}, (_, r) => [r, 0] as [number, number]);
    const E = Array.from({length: GRID}, (_, r) => [r, GRID - 1] as [number, number]);
    [N, S, W, E].forEach(edge);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(verts), 3));
    return g;
  }, [dem]);

  return (
    <group>
      <mesh geometry={geometry}>
        {/* CTX is greyscale; the colour is a warm, desaturated grade (not data). */}
        <meshStandardMaterial map={ctx} color={'#E9C2A4'} roughness={1} metalness={0} />
      </mesh>
      <mesh geometry={walls}>
        <meshBasicMaterial color={'#241A17'} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

/** Route material: the tube is built with radius 1 and inflated in the
 * vertex shader, so the line keeps a readable width from close-ups to the
 * whole-AOI view without rebuilding geometry. */
const makeRouteMaterial = (color: string, opacity: number, side: THREE.Side = THREE.FrontSide) =>
  new THREE.ShaderMaterial({
    uniforms: {uRadius: {value: ROUTE_RADIUS}, uColor: {value: new THREE.Color(color)}, uOpacity: {value: opacity}},
    vertexShader: `
      uniform float uRadius;
      void main() {
        vec3 p = position + normal * (uRadius - 1.0);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      void main() {
        gl_FragColor = vec4(uColor, uOpacity);
        #include <colorspace_fragment>
      }`,
    transparent: opacity < 1,
    depthWrite: opacity >= 1,
    side,
  });

/** The A* route as a tube on the surface; drawRange reveals it progressively. */
const RoutePath: React.FC<{progress: number; head: number; radius: number}> = ({progress, head, radius}) => {
  const {tube, segments, curve} = useMemo(() => {
    const lifted = ROUTE_POINTS.map((p) => p.clone().add(new THREE.Vector3(0, ROUTE_LIFT, 0)));
    const c = new THREE.CatmullRomCurve3(lifted, false, 'centripetal');
    const segs = (lifted.length - 1) * 6;
    return {tube: new THREE.TubeGeometry(c, segs, 1, RADIAL, false), segments: segs, curve: c};
  }, []);
  // Back faces only: a dark outline around the orange core, never over it.
  const casing = useMemo(() => makeRouteMaterial(COLORS.nightDeep, 0.6, THREE.BackSide), []);
  const core = useMemo(() => makeRouteMaterial(COLORS.orange, 1), []);
  casing.uniforms.uRadius.value = radius * 1.7;
  core.uniforms.uRadius.value = radius;
  const count = Math.floor(Math.min(1, Math.max(0, progress)) * segments) * RADIAL * 6;
  tube.setDrawRange(0, count);
  const headPos = progress > 0 ? curve.getPointAt(Math.min(1, progress)) : ROUTE_POINTS[0];
  return (
    <group>
      <mesh geometry={tube} material={casing} renderOrder={2} />
      <mesh geometry={tube} material={core} renderOrder={3} />
      {head > 0.001 ? (
        <mesh position={headPos} renderOrder={4} scale={radius * 2.3}>
          <sphereGeometry args={[1, 20, 14]} />
          <meshBasicMaterial color={COLORS.offWhite} transparent opacity={head} toneMapped={false} fog={false} />
        </mesh>
      ) : null}
    </group>
  );
};

/** Start and goal markers: a thin pole and a ground ring. */
const Marker: React.FC<{at: THREE.Vector3; color: string; opacity: number; scale: number}> = ({at, color, opacity, scale}) => (
  <group position={at} scale={scale}>
    <mesh position={[0, 60, 0]}>
      <cylinderGeometry args={[3, 3, 120, 8]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} toneMapped={false} fog={false} />
    </mesh>
    <mesh position={[0, 4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[30, 40, 40]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} toneMapped={false} fog={false} side={THREE.DoubleSide} />
    </mesh>
  </group>
);

const CameraRig: React.FC<{cam: CameraState}> = ({cam}) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.fov = cam.fov;
    camera.near = 5;
    camera.far = 60000;
    camera.position.copy(cam.position);
    camera.lookAt(cam.target);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }, [camera, cam.fov, cam.position.x, cam.position.y, cam.position.z, cam.target.x, cam.target.y, cam.target.z]);
  return null;
};

const SceneFog: React.FC<{fog: StageState['fog']}> = ({fog}) => {
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    scene.fog = new THREE.Fog(fog.color, fog.near, fog.far);
  }, [scene, fog.color, fog.near, fog.far]);
  return null;
};

export const TerrainStage: React.FC<{state: StageState}> = ({state}) => {
  const assets = useTerrainAssets();
  const markerScale = Math.max(1, state.camera.position.distanceTo(state.camera.target) / 2600);
  const sunPos = useMemo(() => new THREE.Vector3(...state.sun.dir).normalize().multiplyScalar(20000), [state.sun.dir]);
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${state.sky[0]} 0%, ${state.sky[1]} 100%)`}}>
      {assets ? (
        <ThreeCanvas width={WIDTH} height={HEIGHT} flat gl={{antialias: true, alpha: true, preserveDrawingBuffer: true}}>
          <CameraRig cam={state.camera} />
          <SceneFog fog={state.fog} />
          <ambientLight intensity={state.sun.ambient} color={state.sun.ambientColor} />
          <directionalLight position={sunPos} intensity={state.sun.intensity} color={state.sun.color} />
          <TerrainDEM dem={assets.dem} ctx={assets.ctx} />
          <RoutePath
            progress={state.routeProgress}
            head={state.head}
            radius={Math.max(ROUTE_RADIUS, state.camera.position.distanceTo(state.camera.target) * 0.0021)}
          />
          {state.markers > 0.001 ? (
            <>
              <Marker at={START_POINT} color={COLORS.offWhite} opacity={state.markers} scale={markerScale} />
              <Marker at={GOAL_POINT} color={COLORS.offWhite} opacity={state.markers} scale={markerScale} />
            </>
          ) : null}
        </ThreeCanvas>
      ) : null}
    </AbsoluteFill>
  );
};

export {routeAt, MIN_ELEV};
