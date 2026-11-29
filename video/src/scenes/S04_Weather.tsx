// S04 Weather (frames 840-1139): the 48 h strip sweeps GO / CAUTION / NO-GO;
// the terrain behind dims (0 -> 40 %); the EVA window is bracketed.
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {CUES} from '../data/cues';
import {DimOverlay} from '../components/DimOverlay';
import {WeatherStrip} from '../components/WeatherStrip';
import {ease} from '../theme/motion';
import {SCENES} from '../timeline';

const S = SCENES.S04.from;
export const S04_SWEEP_FROM = 12; // local frame
export const S04_DIM = 0.4;

export const S04_Weather: React.FC = () => {
  const frame = useCurrentFrame();
  const dim = interpolate(frame, [0, 30], [0, S04_DIM], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const windowAt = Math.max(CUES.window - S, S04_SWEEP_FROM + ease.sweepFrames + 4);
  return (
    <AbsoluteFill>
      <DimOverlay opacity={dim} />
      <WeatherStrip
        appearAt={Math.max(0, CUES.weather - S)}
        sweepFrom={S04_SWEEP_FROM}
        windowAt={windowAt}
        chips={{go: CUES.go - S, caution: CUES.caution - S, nogo: CUES.nogo - S}}
      />
    </AbsoluteFill>
  );
};
