import React from 'react';
import {Composition} from 'remotion';
import {MarsWalk60} from './MarsWalk60';
import {DURATION, FPS, HEIGHT, WIDTH} from './timeline';

export const RemotionRoot: React.FC = () => (
  <Composition id="MarsWalk60" component={MarsWalk60} durationInFrames={DURATION} fps={FPS} width={WIDTH} height={HEIGHT} />
);
