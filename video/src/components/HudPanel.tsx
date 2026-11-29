// HUD panel: night at 70 %, thin 1 px stroke, no glow (VISUAL_IDENTITY: HUD style).
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {COLORS} from '../theme/colors';
import {FONTS} from '../theme/fonts';
import {uiSpring} from '../theme/motion';

export const HudPanel: React.FC<{
  appearAt: number;
  title?: string;
  tag?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
  exitAt?: number;
}> = ({appearAt, title, tag, style, children, exitAt}) => {
  const frame = useCurrentFrame();
  const s = uiSpring(frame, appearAt);
  const out = exitAt === undefined ? 1 : interpolate(frame, [exitAt, exitAt + 12], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (frame < appearAt) return null;
  return (
    <div
      style={{
        position: 'absolute',
        background: COLORS.panel,
        border: `1px solid ${COLORS.stroke}`,
        borderRadius: 4,
        padding: '18px 22px',
        color: COLORS.offWhite,
        opacity: Math.min(1, s) * out,
        transform: `translateY(${(1 - s) * 14}px)`,
        ...style,
      }}
    >
      {title ? (
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, marginBottom: 12}}>
          <div style={{fontFamily: FONTS.mono, fontSize: 17, letterSpacing: 2.5, textTransform: 'uppercase', color: COLORS.muted}}>{title}</div>
          {tag ? <Tag>{tag}</Tag> : null}
        </div>
      ) : null}
      {children}
    </div>
  );
};

/** Small provenance tag: measured / calculated / modelled / assumed. */
export const Tag: React.FC<{children: React.ReactNode; color?: string}> = ({children, color = COLORS.orange}) => (
  <span
    style={{
      fontFamily: FONTS.mono,
      fontSize: 14,
      letterSpacing: 1.5,
      textTransform: 'uppercase',
      color,
      border: `1px solid ${color}`,
      borderRadius: 3,
      padding: '2px 8px',
      whiteSpace: 'nowrap',
    }}
  >
    {children}
  </span>
);
