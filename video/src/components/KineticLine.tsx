// Word-by-word mask reveal (ease.reveal), each word timed to the voice.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS} from '../theme/colors';
import {FONTS} from '../theme/fonts';
import {revealProgress} from '../theme/motion';

export type TimedWord = {word: string; at: number};

export const KineticLine: React.FC<{lines: TimedWord[][]; fontSize?: number}> = ({lines, fontSize = 60}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: fontSize * 0.42}}>
      {lines.map((ws, li) => (
        <div key={li} style={{display: 'flex', gap: fontSize * 0.42}}>
          {ws.map(({word, at}, i) => {
            const p = revealProgress(frame, at);
            return (
              <span key={i} style={{display: 'inline-block', overflow: 'hidden', lineHeight: 1.25, paddingBottom: 4}}>
                <span
                  style={{
                    display: 'inline-block',
                    fontFamily: FONTS.display,
                    fontSize,
                    color: COLORS.offWhite,
                    transform: `translateY(${(1 - p) * 105}%)`,
                    opacity: frame < at ? 0 : 1,
                    textShadow: '0 2px 18px rgba(16,21,29,0.55)',
                  }}
                >
                  {word}
                </span>
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};
