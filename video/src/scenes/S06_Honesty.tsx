// S06 Honesty (frames 1440-1649): plain dark card, terrain faintly behind, still.
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {DimOverlay} from '../components/DimOverlay';
import {HonestyCard} from '../components/HonestyCard';
import {SCENES} from '../timeline';

export const S06_Honesty: React.FC = () => {
  const frame = useCurrentFrame();
  const dim = interpolate(frame, [0, 20], [0.12, 0.86], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      <DimOverlay opacity={dim} />
      <HonestyCard durationInFrames={SCENES.S06.duration} />
    </AbsoluteFill>
  );
};
