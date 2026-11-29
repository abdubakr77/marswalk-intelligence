// Slow, low-density dust drift (seeded: identical on every render).
import React, {useMemo} from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';

export const DustLayer: React.FC<{count?: number; opacity?: number; seed?: string}> = ({count = 70, opacity = 0.5, seed = 'dust'}) => {
  const frame = useCurrentFrame();
  const motes = useMemo(
    () =>
      Array.from({length: count}, (_, i) => ({
        x: random(`${seed}-x-${i}`) * 1920,
        y: random(`${seed}-y-${i}`) * 1080,
        r: 1.2 + random(`${seed}-r-${i}`) * 3.2,
        vx: 0.25 + random(`${seed}-vx-${i}`) * 0.55,
        vy: -0.05 + random(`${seed}-vy-${i}`) * 0.12,
        a: 0.15 + random(`${seed}-a-${i}`) * 0.45,
        ph: random(`${seed}-p-${i}`) * Math.PI * 2,
      })),
    [count, seed],
  );
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity}}>
      <svg width={1920} height={1080}>
        <defs>
          <radialGradient id={`${seed}-g`}>
            <stop offset="0%" stopColor="#E7C3A6" stopOpacity={1} />
            <stop offset="100%" stopColor="#E7C3A6" stopOpacity={0} />
          </radialGradient>
        </defs>
        {motes.map((m, i) => {
          const x = (m.x + frame * m.vx) % 1980 - 30;
          const y = m.y + frame * m.vy + Math.sin(frame / 50 + m.ph) * 6;
          return <circle key={i} cx={x} cy={y} r={m.r * 2.2} fill={`url(#${seed}-g)`} opacity={m.a} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};
