// Burned-in Arabic subtitles: RTL, Noto Sans Arabic, bottom centre 80 px from
// the bottom edge, dark 70 % panel behind (arabic-subtitles skill).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {SUBTITLES} from '../data/subtitles';
import {COLORS} from '../theme/colors';
import {FONTS} from '../theme/fonts';

export const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const cue = SUBTITLES.find((c) => frame >= c.start && frame < c.end);
  if (!cue) return null;
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 80, pointerEvents: 'none'}}>
      <div
        dir="rtl"
        lang="ar"
        style={{
          background: COLORS.panel,
          borderRadius: 6,
          padding: '10px 30px 14px',
          maxWidth: 1500,
          textAlign: 'center',
          fontFamily: FONTS.arabic,
          fontWeight: 600,
          fontSize: 40,
          lineHeight: 1.5,
          color: COLORS.offWhite,
          unicodeBidi: 'isolate',
        }}
      >
        {cue.lines.map((l, i) => (
          <div key={i} style={{whiteSpace: 'nowrap'}}>
            {l}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
