// Number count-up (ease.counter: expo out, 45 frames) that stops exactly on the value.
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {COLORS} from '../theme/colors';
import {FONTS} from '../theme/fonts';
import {ease, uiSpring} from '../theme/motion';
import {Tag} from './HudPanel';

export const counterValue = (frame: number, start: number, value: number, decimals: number) => {
  const p = interpolate(frame, [start, start + ease.counterFrames], [0, 1], {
    easing: ease.counter,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const v = p >= 1 ? value : value * p;
  return v.toFixed(decimals);
};

export const Counter: React.FC<{
  at: number;
  label: string;
  value: number;
  decimals: number;
  unit: string;
  provenance: string;
}> = ({at, label, value, decimals, unit, provenance}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const s = uiSpring(frame, at);
  const done = frame >= at + ease.counterFrames;
  return (
    <div style={{opacity: Math.min(1, s), transform: `translateX(${(1 - s) * 18}px)`, padding: '14px 0', borderTop: `1px solid ${COLORS.stroke}`}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 18}}>
        <span style={{fontFamily: FONTS.mono, fontSize: 19, letterSpacing: 2, textTransform: 'uppercase', color: COLORS.muted}}>{label}</span>
        <Tag color={done ? COLORS.orange : COLORS.muted}>{provenance}</Tag>
      </div>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 12, marginTop: 6}}>
        <span style={{fontFamily: FONTS.mono, fontWeight: 700, fontSize: 72, color: COLORS.offWhite, fontVariantNumeric: 'tabular-nums', lineHeight: 1}}>
          {counterValue(frame, at, value, decimals)}
        </span>
        <span style={{fontFamily: FONTS.mono, fontSize: 30, color: COLORS.offWhite}}>{unit}</span>
      </div>
    </div>
  );
};
