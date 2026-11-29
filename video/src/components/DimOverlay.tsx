import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS} from '../theme/colors';

/** Night-coloured layer that dims the terrain so data reads clearly. */
export const DimOverlay: React.FC<{opacity: number}> = ({opacity}) => (
  <AbsoluteFill style={{background: COLORS.night, opacity}} />
);
