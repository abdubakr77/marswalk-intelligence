// Red Horizon Pioneers icon (team logo, the only logo used in the film).
import React from 'react';
import {Img, staticFile} from 'remotion';

export const LogoIcon: React.FC<{width: number; style?: React.CSSProperties}> = ({width, style}) => (
  <Img src={staticFile('assets/brand/logo-icon.png')} style={{width, height: (width * 1024) / 1536, ...style}} />
);
