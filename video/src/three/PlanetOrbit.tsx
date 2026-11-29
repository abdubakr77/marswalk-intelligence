// S01 planet: a stylised Mars globe generated in code (procedural albedo, one
// key light, thin dust limb). It is mood, not a map: no named features are
// drawn. The real Jezero data appears from the cut at the end of S01 onward.
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import React, {useLayoutEffect, useMemo} from 'react';
import {AbsoluteFill, random} from 'remotion';
import * as THREE from 'three';

const NOISE = `
  vec3 hash3(vec3 p){ p = vec3(dot(p,vec3(127.1,311.7,74.7)), dot(p,vec3(269.5,183.3,246.1)), dot(p,vec3(113.5,271.9,124.6)));
    return -1.0 + 2.0*fract(sin(p)*43758.5453123); }
  float noise(vec3 p){ vec3 i=floor(p); vec3 f=fract(p); vec3 u=f*f*(3.0-2.0*f);
    return mix(mix(mix(dot(hash3(i+vec3(0,0,0)),f-vec3(0,0,0)),dot(hash3(i+vec3(1,0,0)),f-vec3(1,0,0)),u.x),
                   mix(dot(hash3(i+vec3(0,1,0)),f-vec3(0,1,0)),dot(hash3(i+vec3(1,1,0)),f-vec3(1,1,0)),u.x),u.y),
               mix(mix(dot(hash3(i+vec3(0,0,1)),f-vec3(0,0,1)),dot(hash3(i+vec3(1,0,1)),f-vec3(1,0,1)),u.x),
                   mix(dot(hash3(i+vec3(0,1,1)),f-vec3(0,1,1)),dot(hash3(i+vec3(1,1,1)),f-vec3(1,1,1)),u.x),u.y),u.z); }
  float fbm(vec3 p){ float a=0.5, s=0.0; for(int i=0;i<6;i++){ s+=a*noise(p); p*=2.03; a*=0.5; } return s; }
`;

const planetMaterial = () =>
  new THREE.ShaderMaterial({
    uniforms: {uSun: {value: new THREE.Vector3(1, 0.22, 0.42).normalize()}, uRot: {value: 0}},
    vertexShader: `
      uniform float uRot;
      varying vec3 vN; varying vec3 vP; varying vec3 vW;
      void main(){
        float c=cos(uRot), s=sin(uRot);
        vP = vec3(c*position.x + s*position.z, position.y, -s*position.x + c*position.z);
        vN = normalize(normalMatrix * normal);
        vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: `
      uniform vec3 uSun;
      varying vec3 vN; varying vec3 vP; varying vec3 vW;
      ${NOISE}
      void main(){
        vec3 N = normalize(vW);
        vec3 V = normalize(cameraPosition - vW);
        float n = fbm(vP*1.6) + 0.35*fbm(vP*7.0);
        float m = fbm(vP*24.0)*0.18;
        vec3 dark = vec3(0.30,0.12,0.07), mid = vec3(0.66,0.30,0.16), light = vec3(0.86,0.52,0.32);
        vec3 alb = mix(dark, mid, smoothstep(-0.25,0.15,n));
        alb = mix(alb, light, smoothstep(0.18,0.55,n));
        alb *= 0.9 + m;
        float ndl = dot(N, uSun);
        float lit = smoothstep(-0.08, 0.55, ndl);
        float fres = pow(1.0 - max(dot(N,V),0.0), 2.6);
        vec3 col = alb * (0.025 + 1.05*lit);
        col += vec3(0.95,0.55,0.35) * fres * smoothstep(-0.25,0.6,ndl) * 0.55;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });

const haloMaterial = () =>
  new THREE.ShaderMaterial({
    uniforms: {uSun: {value: new THREE.Vector3(1, 0.22, 0.42).normalize()}},
    vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vW=w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `
      uniform vec3 uSun; varying vec3 vW;
      void main(){
        vec3 N = normalize(vW); vec3 V = normalize(cameraPosition - vW);
        // Back faces of a slightly larger sphere: -dot(N,V) is ~0.29 where the
        // view ray grazes the planet limb and 0 at the halo's outer edge.
        float g = pow(smoothstep(0.0, 0.29, -dot(N,V)), 2.2);
        float sun = smoothstep(-0.3, 0.7, dot(N,uSun));
        gl_FragColor = vec4(vec3(0.98,0.62,0.40) * g * sun * 0.75, 1.0);
      }`,
    side: THREE.BackSide,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

const Stars: React.FC = () => {
  const geom = useMemo(() => {
    const n = 900;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = random(`star-u-${i}`) * 2 - 1;
      const t = random(`star-t-${i}`) * Math.PI * 2;
      const r = Math.sqrt(1 - u * u);
      pos.set([60 * r * Math.cos(t), 60 * u, 60 * r * Math.sin(t)], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);
  return (
    <points geometry={geom}>
      <pointsMaterial color={'#CFD8E0'} size={1.4} sizeAttenuation={false} transparent opacity={0.55} />
    </points>
  );
};

const Rig: React.FC<{position: THREE.Vector3; target: THREE.Vector3; fov: number}> = ({position, target, fov}) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.fov = fov;
    camera.near = 0.01;
    camera.far = 200;
    camera.position.copy(position);
    camera.lookAt(target);
    camera.updateProjectionMatrix();
  }, [camera, fov, position.x, position.y, position.z, target.x, target.y, target.z]);
  return null;
};

export const PlanetOrbit: React.FC<{position: THREE.Vector3; target: THREE.Vector3; fov: number; rotation: number}> = ({
  position,
  target,
  fov,
  rotation,
}) => {
  const planet = useMemo(planetMaterial, []);
  const halo = useMemo(haloMaterial, []);
  planet.uniforms.uRot.value = rotation;
  return (
    <AbsoluteFill style={{background: '#07090D'}}>
      <ThreeCanvas width={1920} height={1080} flat gl={{antialias: true, preserveDrawingBuffer: true}}>
        <Rig position={position} target={target} fov={fov} />
        <Stars />
        <mesh material={planet}>
          <sphereGeometry args={[1, 160, 120]} />
        </mesh>
        <mesh material={halo} scale={1.045}>
          <sphereGeometry args={[1, 96, 72]} />
        </mesh>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
