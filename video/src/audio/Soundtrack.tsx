// Audio placement (06_AUDIO/AUDIO_TIMELINE.md): voice lines at their start
// frames, one music track ducked 9 dB under every voice line (0.3 s attack,
// 0.5 s release), sound effects at their listed frames only.
import React from 'react';
import {Html5Audio, Sequence, staticFile} from 'remotion';
import {CUES, VO_LINES, VOICE_WINDOWS} from '../data/cues';
import {cellFillFrame, CELL_COUNT} from '../components/WeatherStrip';
import {ease} from '../theme/motion';
import {SCENES} from '../timeline';
import {S04_SWEEP_FROM} from '../scenes/S04_Weather';

export const MASTER_GAIN = 0.966; // -0.3 dB: rendered mix measured -15.7 LUFS at 1.0 (target -16 LUFS)
const DUCK_DB = -9;
const ATTACK = 9; // frames (0.3 s)
const RELEASE = 15; // frames (0.5 s)

const dbToGain = (db: number) => Math.pow(10, db / 20);

/** Music gain at a global frame: 0 dB, or -9 dB under a voice line. */
export const duckGain = (frame: number) => {
  let db = 0;
  for (const [a, b] of VOICE_WINDOWS) {
    let d = 0;
    if (frame >= a - ATTACK && frame < a) d = (DUCK_DB * (frame - (a - ATTACK))) / ATTACK;
    else if (frame >= a && frame <= b) d = DUCK_DB;
    else if (frame > b && frame < b + RELEASE) d = DUCK_DB * (1 - (frame - b) / RELEASE);
    db = Math.min(db, d);
  }
  return dbToGain(db);
};

export const TICK_FRAMES = Array.from({length: CELL_COUNT}, (_, i) => SCENES.S04.from + cellFillFrame(i, S04_SWEEP_FROM));
export const TONE_FRAMES = [CUES.walkingTime, CUES.suitTime, CUES.oxygen].map((f) => f + ease.counterFrames);

export const Soundtrack: React.FC = () => (
  <>
    <Html5Audio name="Music" src={staticFile('assets/audio/music.wav')} volume={(f) => MASTER_GAIN * duckGain(f)} />
    {VO_LINES.map((l) => (
      <Sequence key={l.id} name={`Voice line ${l.id}`} from={l.from} durationInFrames={l.durationInFrames + 2} layout="none">
        <Html5Audio src={staticFile(l.file)} volume={MASTER_GAIN} />
      </Sequence>
    ))}
    <Sequence name="SFX dust hiss (S01-S03)" from={0} durationInFrames={SCENES.S04.from} layout="none">
      <Html5Audio src={staticFile('assets/audio/sfx-dust.wav')} volume={MASTER_GAIN} />
    </Sequence>
    {TICK_FRAMES.map((f, i) => (
      <Sequence key={`tick-${i}`} name={i === 0 ? 'SFX weather ticks (48)' : undefined} from={f} durationInFrames={3} layout="none" showInTimeline={i === 0}>
        <Html5Audio src={staticFile('assets/audio/sfx-tick.wav')} volume={MASTER_GAIN} />
      </Sequence>
    ))}
    {TONE_FRAMES.map((f, i) => (
      <Sequence key={`tone-${i}`} name={`SFX counter stop ${i + 1}`} from={f} durationInFrames={27} layout="none">
        <Html5Audio src={staticFile('assets/audio/sfx-tone.wav')} volume={MASTER_GAIN} />
      </Sequence>
    ))}
    <Sequence name="SFX room tone (S06)" from={SCENES.S06.from} durationInFrames={SCENES.S06.duration + 15} layout="none">
      <Html5Audio src={staticFile('assets/audio/sfx-room.wav')} volume={MASTER_GAIN} />
    </Sequence>
  </>
);
