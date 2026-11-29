// S03 Terrain (frames 480-839), the hero shot: CTX on the 20 m DEM, camera
// follows the A* route while it draws; labels pop when the voice names them.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CUES} from '../data/cues';
import {FACTS} from '../data/facts';
import {Label} from '../components/Label';
import {stageStateAt} from '../three/cameraTrack';
import {EXAGGERATION, GOAL_POINT, projectToScreen, START_POINT} from '../three/world';
import {COLORS} from '../theme/colors';
import {FONTS} from '../theme/fonts';
import {fade} from '../theme/motion';
import {SCENES} from '../timeline';

const S = SCENES.S03.from;
const ROUTE_DONE = 320; // local frame where the route is complete

const PinTag: React.FC<{x: number; y: number; text: string; opacity: number}> = ({x, y, text, opacity}) => (
  <div
    style={{
      position: 'absolute',
      left: x + 14,
      top: y - 70,
      fontFamily: FONTS.mono,
      fontSize: 18,
      letterSpacing: 2,
      color: COLORS.offWhite,
      background: COLORS.panel,
      border: `1px solid ${COLORS.stroke}`,
      padding: '4px 10px',
      borderRadius: 3,
      opacity,
    }}
  >
    {text}
  </div>
);

export const S03_Terrain: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = stageStateAt(S + frame).camera;
  const start = projectToScreen(START_POINT.clone().setY(START_POINT.y + 180), cam);
  const goal = projectToScreen(GOAL_POINT.clone().setY(GOAL_POINT.y + 180), cam);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(16,21,29,0.55) 0%, rgba(16,21,29,0) 30%, rgba(16,21,29,0) 70%, rgba(16,21,29,0.45) 100%)'}} />
      {start.visible ? <PinTag x={start.x} y={start.y} text="START" opacity={fade(frame, 6, 18) * fade(frame, 150, 170, 1, 0)} /> : null}
      {goal.visible && frame >= ROUTE_DONE - 4 ? <PinTag x={goal.x} y={goal.y} text="GOAL" opacity={fade(frame, ROUTE_DONE - 4, ROUTE_DONE + 8)} /> : null}
      <Label at={CUES.jezero - S} x={80} y={72} title="JEZERO CRATER · MARS" detail={`CTX orthomosaic on the CTX DEM · 10 × 10 km · relief ×${EXAGGERATION}`} />
      <Label at={CUES.grid - S} x={80} y={176} title={`${FACTS.route.gridM} m GRID`} detail="500 × 500 cells" />
      <Label
        at={ROUTE_DONE}
        x={80}
        y={280}
        title={`${FACTS.route.strategy.toUpperCase()} ROUTE · ${FACTS.route.distanceKm.toFixed(2)} km`}
        detail={`Slopes above ${FACTS.route.maxSlopeDeg}° are blocked in this prototype`}
      />
    </AbsoluteFill>
  );
};
