// MarsWalk60: the 7 scenes sequenced by frame (ANIMATION_PLAN.md), the
// continuous terrain layer under S02-S06, burned-in Arabic subtitles, audio.
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {Soundtrack} from './audio/Soundtrack';
import {Subtitles} from './components/Subtitles';
import {S01_Opening} from './scenes/S01_Opening';
import {S02_Question} from './scenes/S02_Question';
import {S03_Terrain} from './scenes/S03_Terrain';
import {S04_Weather} from './scenes/S04_Weather';
import {S05_Estimates} from './scenes/S05_Estimates';
import {S06_Honesty} from './scenes/S06_Honesty';
import {S07_Logo} from './scenes/S07_Logo';
import {stageStateAt} from './three/cameraTrack';
import {TerrainStage} from './three/TerrainStage';
import {COLORS} from './theme/colors';
import {loadFonts} from './theme/fonts';
import {SCENES, TERRAIN} from './timeline';

loadFonts();

const TerrainLayer: React.FC = () => {
  const local = useCurrentFrame();
  return <TerrainStage state={stageStateAt(TERRAIN.from + local)} />;
};

const scene = (id: keyof typeof SCENES, name: string, C: React.FC) => (
  <Sequence key={id} name={`${id} ${name}`} from={SCENES[id].from} durationInFrames={SCENES[id].duration}>
    <C />
  </Sequence>
);

export const MarsWalk60: React.FC = () => (
  <AbsoluteFill style={{background: COLORS.night}}>
    <Sequence name="Terrain layer (S02-S06)" from={TERRAIN.from} durationInFrames={TERRAIN.duration}>
      <TerrainLayer />
    </Sequence>
    {scene('S01', 'Opening', S01_Opening)}
    {scene('S02', 'Question', S02_Question)}
    {scene('S03', 'Terrain', S03_Terrain)}
    {scene('S04', 'Weather', S04_Weather)}
    {scene('S05', 'Estimates', S05_Estimates)}
    {scene('S06', 'Honesty', S06_Honesty)}
    {scene('S07', 'Logo', S07_Logo)}
    <Sequence name="Arabic subtitles" from={0}>
      <Subtitles />
    </Sequence>
    <Soundtrack />
  </AbsoluteFill>
);
