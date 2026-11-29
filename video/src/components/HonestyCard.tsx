// The honesty line, on screen as a clear, quiet card (CREATIVE_BIBLE principle 4).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS} from '../theme/colors';
import {FONTS} from '../theme/fonts';
import {fade} from '../theme/motion';

export const HONESTY_LINES = ['Experimental prototype.', 'Not flight-certified.', 'Not validated against astronaut data.'];

export const HonestyCard: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const frame = useCurrentFrame();
  const o = Math.min(fade(frame, 0, 20), fade(frame, durationInFrames - 20, durationInFrames, 1, 0));
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: o, paddingBottom: 120}}>
      <div style={{width: 120, height: 1, background: COLORS.orange, marginBottom: 46}} />
      {HONESTY_LINES.map((l) => (
        <div key={l} style={{fontFamily: FONTS.display, fontSize: 46, lineHeight: 1.75, color: COLORS.offWhite, letterSpacing: 1}}>
          {l}
        </div>
      ))}
      <div style={{width: 120, height: 1, background: COLORS.orange, marginTop: 46}} />
    </AbsoluteFill>
  );
};
