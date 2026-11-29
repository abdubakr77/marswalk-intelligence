// S02 Question (frames 240-479): dawn light across the delta front (terrain
// layer, slow lateral drift); the question appears word by word with the voice.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CUES} from '../data/cues';
import {DustLayer} from '../components/DustLayer';
import {KineticLine, TimedWord} from '../components/KineticLine';
import {fade} from '../theme/motion';
import {SCENES} from '../timeline';

// rough syllable count, to place each word inside its spoken phrase
const syllables = (w: string) => Math.max(1, (w.toLowerCase().replace(/[^a-z]/g, '').match(/[aeiouy]+/g) || []).length - (/e$/.test(w) ? 0 : 0));

const timed = (): TimedWord[][] =>
  CUES.question.map(({from, to, words}) => {
    const total = words.reduce((s, w) => s + syllables(w), 0);
    let acc = 0;
    return words.map((word) => {
      const at = Math.round(from + ((to - from) * acc) / total) - SCENES.S02.from;
      acc += syllables(word);
      return {word, at};
    });
  });

export const S02_Question: React.FC = () => {
  const frame = useCurrentFrame();
  const lines = timed();
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: '#07090D', opacity: fade(frame, 0, 14, 1, 0)}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 46%, rgba(16,21,29,0.55) 0%, rgba(16,21,29,0) 62%)'}} />
      <DustLayer opacity={0.35} seed="s02" count={45} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: 160, opacity: fade(frame, 222, 239, 1, 0)}}>
        <KineticLine lines={lines} fontSize={58} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
