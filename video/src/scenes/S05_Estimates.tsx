// S05 Estimates (frames 1140-1439), the peak: one speed ramp (1140-1200), then
// a pull-back to the whole 10 x 10 km system; three counters, each when named.
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {CUES} from '../data/cues';
import {FACTS} from '../data/facts';
import {Counter} from '../components/Counter';
import {DimOverlay} from '../components/DimOverlay';
import {HudPanel} from '../components/HudPanel';
import {COLORS} from '../theme/colors';
import {FONTS} from '../theme/fonts';
import {SCENES} from '../timeline';
import {S04_DIM} from './S04_Weather';

const S = SCENES.S05.from;

const Row: React.FC<{k: string; v: string}> = ({k, v}) => (
  <div style={{display: 'flex', justifyContent: 'space-between', gap: 26, fontFamily: FONTS.mono, fontSize: 19, lineHeight: 1.75}}>
    <span style={{color: COLORS.muted}}>{k}</span>
    <span style={{color: COLORS.offWhite}}>{v}</span>
  </div>
);

export const S05_Estimates: React.FC = () => {
  const frame = useCurrentFrame();
  const dim = interpolate(frame, [0, 40], [S04_DIM, 0.12], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      <DimOverlay opacity={dim} />
      {/* system panels (left): the route and the window found in S03 / S04 */}
      <HudPanel appearAt={62} title="Route · Balanced" style={{left: 72, top: 150, width: 400}}>
        <div style={{fontFamily: FONTS.mono, fontWeight: 700, fontSize: 46, color: COLORS.offWhite}}>
          {FACTS.route.distanceKm.toFixed(2)} <span style={{fontSize: 24, fontWeight: 400}}>km</span>
        </div>
        <div style={{marginTop: 10}}>
          <Row k="Route points" v={`${FACTS.route.points}`} />
          <Row k="Grid" v={`${FACTS.route.gridM} m`} />
          <Row k="Blocked slopes" v={`> ${FACTS.route.maxSlopeDeg}°`} />
        </div>
      </HudPanel>
      <HudPanel appearAt={74} title="EVA window" style={{left: 72, top: 450, width: 400}}>
        <div style={{fontFamily: FONTS.mono, fontWeight: 700, fontSize: 26, color: COLORS.offWhite, whiteSpace: 'nowrap'}}>
          SOL {FACTS.window.sol} · {FACTS.window.start} → {FACTS.window.end}
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 12, marginTop: 12}}>
          <span style={{width: 14, height: 14, background: COLORS.goGreen, borderRadius: 2}} />
          <span style={{fontFamily: FONTS.mono, fontSize: 19, color: COLORS.offWhite}}>GO · route needs {FACTS.window.hours} h</span>
        </div>
      </HudPanel>
      {/* estimates (right): appear as the voice names them */}
      <HudPanel appearAt={CUES.walkingTime - S - 4} title="EVA estimate" tag="Model estimate" style={{right: 72, top: 150, width: 520}}>
        <Counter at={CUES.walkingTime - S} label="Walking time" value={FACTS.eva.durationH} decimals={2} unit="h" provenance="Modelled" />
        <Counter at={CUES.suitTime - S} label="Suit time used" value={FACTS.eva.suitTimePct} decimals={1} unit="%" provenance="Calculated" />
        <Counter at={CUES.oxygen - S} label="Oxygen" value={FACTS.eva.oxygenL} decimals={0} unit="L" provenance="Calculated" />
      </HudPanel>
    </AbsoluteFill>
  );
};
