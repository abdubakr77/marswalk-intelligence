// HUD label that snaps in with a short mask reveal (ease.reveal) when named.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS} from '../theme/colors';
import {FONTS} from '../theme/fonts';
import {fade, revealProgress} from '../theme/motion';

export const Label: React.FC<{
  at: number;
  x: number;
  y: number;
  title: string;
  detail?: string;
  exitAt?: number;
  align?: 'left' | 'right';
  accent?: string;
}> = ({at, x, y, title, detail, exitAt, align = 'left', accent = COLORS.orange}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const p = revealProgress(frame, at);
  const o = exitAt === undefined ? 1 : fade(frame, exitAt, exitAt + 10, 1, 0);
  return (
    <div
      style={{
        position: 'absolute',
        left: align === 'left' ? x : undefined,
        right: align === 'right' ? 1920 - x : undefined,
        top: y,
        opacity: o,
        clipPath: align === 'left' ? `inset(0 ${(1 - p) * 100}% 0 0)` : `inset(0 0 0 ${(1 - p) * 100}%)`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: align === 'left' ? 'flex-start' : 'flex-end',
        gap: 6,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          background: COLORS.panel,
          border: `1px solid ${COLORS.stroke}`,
          borderLeft: align === 'left' ? `3px solid ${accent}` : `1px solid ${COLORS.stroke}`,
          borderRight: align === 'right' ? `3px solid ${accent}` : `1px solid ${COLORS.stroke}`,
          padding: '9px 16px',
          borderRadius: 3,
        }}
      >
        <span style={{fontFamily: FONTS.display, fontSize: 21, letterSpacing: 2, color: COLORS.offWhite, whiteSpace: 'nowrap'}}>{title}</span>
      </div>
      {detail ? (
        <span style={{fontFamily: FONTS.mono, fontSize: 17, letterSpacing: 1.2, color: COLORS.muted, whiteSpace: 'nowrap', paddingLeft: 4, paddingRight: 4}}>
          {detail}
        </span>
      ) : null}
    </div>
  );
};
