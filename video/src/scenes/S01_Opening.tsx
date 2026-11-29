// S01 Opening (frames 0-239): Mars from orbit, slow dolly-in to the limb
// (0-180), cut to the real Jezero surface; team icon top-left from frame 60.
import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {DustLayer} from '../components/DustLayer';
import {LogoIcon} from '../components/LogoIcon';
import {PlanetOrbit} from '../three/PlanetOrbit';
import {cameraProgress, fade} from '../theme/motion';

const CUT = 180;
const P0 = new THREE.Vector3(0, 0.06, 5.8);
const T0 = new THREE.Vector3(0, 0, 0);
const P1 = new THREE.Vector3(0.62, 0.17, 1.6);
const T1 = new THREE.Vector3(1.02, 0.12, 0.08);

export const S01_Opening: React.FC = () => {
  const frame = useCurrentFrame();
  const p = cameraProgress(frame, 0, CUT);
  const position = P0.clone().lerp(P1, p);
  const target = T0.clone().lerp(T1, p);
  const zoom = interpolate(frame, [CUT, 240], [1.12, 1.2], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#07090D'}}>
      {frame < CUT ? (
        <AbsoluteFill style={{opacity: fade(frame, 0, 24)}}>
          <PlanetOrbit position={position} target={target} fov={30 + 4 * p} rotation={frame * 0.0012} />
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{overflow: 'hidden'}}>
          {/* Real surface: CTX orthomosaic of the Jezero AOI, warm grade */}
          <Img
            src={staticFile('assets/data/jezero-ctx-2048.jpg')}
            style={{position: 'absolute', left: 0, top: -420, width: 1920, height: 1920, transform: `scale(${zoom})`, transformOrigin: '38% 52%'}}
          />
          <AbsoluteFill style={{background: '#E9C2A4', mixBlendMode: 'multiply'}} />
          <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 40%, rgba(7,9,13,0.75) 100%)'}} />
          <AbsoluteFill style={{background: '#07090D', opacity: fade(frame, 228, 240)}} />
        </AbsoluteFill>
      )}
      <DustLayer opacity={0.55} seed="s01" />
      <div style={{position: 'absolute', left: 56, top: 44, opacity: Math.min(fade(frame, 60, 84), fade(frame, 222, 238, 1, 0))}}>
        <LogoIcon width={150} />
      </div>
    </AbsoluteFill>
  );
};
