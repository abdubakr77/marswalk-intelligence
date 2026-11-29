// S07: the route line (as last seen on the terrain) retracts into its end
// point, and the point becomes the team icon.
import React, {useMemo} from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {stageStateAt} from '../three/cameraTrack';
import {projectToScreen, ROUTE_POINTS} from '../three/world';
import {COLORS} from '../theme/colors';
import {ease} from '../theme/motion';
import {SCENES} from '../timeline';

export const RouteEnd: React.FC<{retractFrom: number; retractTo: number; dotTo: {x: number; y: number}; dotFrom: number; dotUntil: number}> = ({
  retractFrom,
  retractTo,
  dotTo,
  dotFrom,
  dotUntil,
}) => {
  const frame = useCurrentFrame();
  const pts = useMemo(() => {
    const cam = stageStateAt(SCENES.S06.to).camera;
    return ROUTE_POINTS.map((p) => projectToScreen(p, cam));
  }, []);
  const tail = interpolate(frame, [retractFrom, retractTo], [0, 1], {easing: ease.camera, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const startIdx = Math.min(pts.length - 1, Math.floor(tail * (pts.length - 1)));
  const visible = pts.slice(startIdx);
  const goal = pts[pts.length - 1];
  const move = interpolate(frame, [dotFrom, dotUntil], [0, 1], {easing: ease.camera, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const dx = goal.x + (dotTo.x - goal.x) * move;
  const dy = goal.y + (dotTo.y - goal.y) * move;
  const dotOpacity = interpolate(frame, [dotUntil - 6, dotUntil + 4], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const d = visible.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      {visible.length > 1 && tail < 1 ? <path d={d} stroke={COLORS.orange} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
      <circle cx={dx} cy={dy} r={9 + 6 * move} fill={COLORS.offWhite} opacity={dotOpacity} />
      <circle cx={dx} cy={dy} r={22 + 10 * move} fill="none" stroke={COLORS.orange} strokeWidth={2} opacity={dotOpacity * 0.8} />
    </svg>
  );
};
