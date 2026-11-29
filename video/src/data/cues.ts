// Frame cues derived from the generated voice-over (src/data/voiceover.json).
// On-screen elements appear when the voice names them (VISUAL_IDENTITY / HUD).
import vo from './voiceover.json';
import {FPS} from '../timeline';

type Cue = {text: string; start_s: number; end_s: number};
type Line = {id: number; start_s: number; duration_s: number; cues: Cue[]};
const LINES = vo.lines as Line[];

export const VO_LINES = LINES.map((l) => ({
  id: l.id,
  from: Math.round(l.start_s * FPS),
  durationInFrames: Math.ceil(l.duration_s * FPS),
  file: `assets/audio/vo-line-${l.id}.wav`,
}));

/** Global frame where phrase `cue` (0-based) of voice line `line` starts. */
export const cueFrame = (line: number, cue: number, fraction = 0) => {
  const l = LINES.find((x) => x.id === line)!;
  const c = l.cues[cue];
  return Math.round((l.start_s + c.start_s + fraction * (c.end_s - c.start_s)) * FPS);
};

/** Voice activity windows in global frames (for music ducking). */
export const VOICE_WINDOWS = VO_LINES.map((l) => [l.from, l.from + l.durationInFrames] as const);

// Named moments (global frames). Word positions inside a phrase are estimated
// by syllable share of the phrase duration.
export const CUES = {
  // S02 question: phrase starts (word reveals are spread across each phrase)
  question: [
    {from: cueFrame(2, 0), to: cueFrame(2, 0, 1), words: ['How', 'do', 'you', 'plan', 'a', 'human', 'journey']},
    {from: cueFrame(2, 1), to: cueFrame(2, 1, 1), words: ['across', 'a', 'world', 'we', 'barely', 'know?']},
  ],
  // S03
  jezero: cueFrame(3, 0, 0.62), // "...the terrain of Jezero Crater"
  grid: cueFrame(3, 1, 0.68), // "...a twenty-metre grid" (11 of 16 syllables in)
  walkableRoute: cueFrame(3, 2, 0.35), // "and finds a walkable route"
  // S04
  weather: cueFrame(4, 0), // "Then it reads the weather hour by hour"
  window: cueFrame(4, 1, 0.3), // "and finds the window where the walk is safe"
  go: cueFrame(4, 2),
  caution: cueFrame(4, 3),
  nogo: cueFrame(4, 4),
  // S05
  walkingTime: cueFrame(5, 0, 0.55), // "It estimates the walking time"
  suitTime: cueFrame(5, 1, 0.2), // "the suit time"
  oxygen: cueFrame(5, 2, 0.2), // "and the oxygen the walk will cost"
  // S07
  title: cueFrame(7, 0),
  team: cueFrame(7, 1),
} as const;
