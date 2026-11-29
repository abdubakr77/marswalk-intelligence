// 48-hour weather strip from the app's EVA weather window (reference
// screenshot): hourly cells fill with GO / CAUTION / NO-GO in one linear sweep.
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import weather from '../data/weather.json';
import {COLORS, STATUS_COLORS} from '../theme/colors';
import {FONTS} from '../theme/fonts';
import {ease, fade, revealProgress, uiSpring} from '../theme/motion';
import {Tag} from './HudPanel';

const CELLS = weather.cells.split('') as Array<'G' | 'C' | 'R'>;
const STRIP_W = 1500;
const GAP = 3;
const CELL_W = (STRIP_W - GAP * (CELLS.length - 1)) / CELLS.length;
const CELL_H = 66;
const cellX = (i: number) => i * (CELL_W + GAP);
const hourOf = (i: number) => (weather.startHour + i) % 24;
const solOf = (i: number) => weather.startSol + Math.floor((weather.startHour + i) / 24);

/** Local frame at which cell i is filled by the sweep. */
export const cellFillFrame = (i: number, sweepFrom: number) =>
  sweepFrom + Math.round(((i + 0.5) / CELLS.length) * ease.sweepFrames);

export const CELL_COUNT = CELLS.length;

const Chip: React.FC<{at: number; color: string; en: string; ar: string; hours: number}> = ({at, color, en, ar, hours}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const s = uiSpring(frame, at);
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        padding: '10px 18px',
        border: `1px solid ${COLORS.stroke}`,
        borderRadius: 4,
        background: 'rgba(16,21,29,0.6)',
        opacity: Math.min(1, s),
        transform: `scale(${0.92 + 0.08 * s})`,
      }}
    >
      <span style={{width: 18, height: 18, background: color, borderRadius: 2}} />
      <span style={{fontFamily: FONTS.display, fontSize: 24, color: COLORS.offWhite, letterSpacing: 1.5}}>{en}</span>
      <span dir="rtl" lang="ar" style={{fontFamily: FONTS.arabic, fontWeight: 600, fontSize: 26, color: COLORS.offWhite}}>
        {ar}
      </span>
      <span style={{fontFamily: FONTS.mono, fontSize: 20, color: COLORS.muted}}>{hours} h</span>
    </div>
  );
};

export const WeatherStrip: React.FC<{
  appearAt: number;
  sweepFrom: number;
  windowAt: number;
  chips: {go: number; caution: number; nogo: number};
}> = ({appearAt, sweepFrom, windowAt, chips}) => {
  const frame = useCurrentFrame();
  if (frame < appearAt) return null;
  const s = uiSpring(frame, appearAt);
  const sweep = interpolate(frame, [sweepFrom, sweepFrom + ease.sweepFrames], [0, 1], {
    easing: ease.sweep,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const sweepVisible = frame >= sweepFrom && frame <= sweepFrom + ease.sweepFrames + 6;
  const nowX = cellX(0) + (36 / 60) * CELL_W; // Sol 240 22:36 inside the 22:00 cell
  const nowAt = sweepFrom + 4;
  const w = weather.window;
  const winX = cellX(w.startIndex);
  const winW = cellX(w.endIndex - 1) + CELL_W - winX;
  const winP = revealProgress(frame, windowAt);

  return (
    <div
      style={{
        position: 'absolute',
        left: (1920 - STRIP_W - 80) / 2,
        top: 228,
        width: STRIP_W + 80,
        padding: '30px 40px 34px',
        background: COLORS.panel,
        border: `1px solid ${COLORS.stroke}`,
        borderRadius: 6,
        opacity: Math.min(1, s),
        transform: `translateY(${(1 - s) * 16}px)`,
      }}
    >
      {/* header */}
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <div style={{display: 'flex', alignItems: 'baseline', gap: 22}}>
          <span style={{fontFamily: FONTS.display, fontSize: 30, color: COLORS.offWhite, letterSpacing: 2}}>EVA WEATHER WINDOW</span>
          <span style={{fontFamily: FONTS.mono, fontSize: 19, color: COLORS.muted, letterSpacing: 1}}>
            SOL 240 22:00 → SOL 242 21:00 · 48 h · hourly forecast
          </span>
        </div>
        <Tag>Model estimate</Tag>
      </div>

      {/* sol + hour scale */}
      <div style={{position: 'relative', height: 64, marginTop: 26}}>
        {CELLS.map((_, i) => {
          const h = hourOf(i);
          const newSol = h === 0;
          const tick = h % 6 === 0;
          if (i === 0 || (!newSol && !tick)) return null;
          return (
            <div key={i} style={{position: 'absolute', left: cellX(i), bottom: 0}}>
              {newSol ? (
                <div style={{fontFamily: FONTS.mono, fontSize: 18, color: COLORS.offWhite, letterSpacing: 1, marginBottom: 6, whiteSpace: 'nowrap'}}>
                  SOL {solOf(i)}
                </div>
              ) : null}
              <div style={{fontFamily: FONTS.mono, fontSize: 16, color: COLORS.muted, whiteSpace: 'nowrap'}}>
                {String(h).padStart(2, '0')}:00
              </div>
            </div>
          );
        })}
      </div>

      {/* strip */}
      <div style={{position: 'relative', height: CELL_H, marginTop: 10}}>
        {CELLS.map((c, i) => {
          const f = cellFillFrame(i, sweepFrom);
          const p = interpolate(frame, [f, f + 2], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: cellX(i),
                top: 0,
                width: CELL_W,
                height: CELL_H,
                borderRadius: 2,
                background: 'rgba(232,240,245,0.07)',
                border: `1px solid ${COLORS.stroke}`,
                overflow: 'hidden',
              }}
            >
              <div style={{position: 'absolute', inset: 0, background: STATUS_COLORS[c], opacity: p * 0.92}} />
            </div>
          );
        })}
        {/* sweep head */}
        {sweepVisible ? (
          <div
            style={{
              position: 'absolute',
              left: sweep * STRIP_W - 1,
              top: -10,
              width: 2,
              height: CELL_H + 20,
              background: COLORS.offWhite,
              opacity: fade(frame, sweepFrom + ease.sweepFrames, sweepFrom + ease.sweepFrames + 6, 1, 0),
            }}
          />
        ) : null}
        {/* now marker (NO-GO at capture time) */}
        {frame >= nowAt ? (
          <div style={{position: 'absolute', left: nowX - 1, top: -16, width: 2, height: CELL_H + 32, background: COLORS.offWhite, opacity: fade(frame, nowAt, nowAt + 8)}} />
        ) : null}
        {/* EVA window bracket */}
        {frame >= windowAt ? (
          <div
            style={{
              position: 'absolute',
              left: winX - 6,
              top: -8,
              width: (winW + 12) * winP,
              height: CELL_H + 16,
              border: `3px solid ${COLORS.offWhite}`,
              borderRadius: 4,
            }}
          />
        ) : null}
      </div>

      {/* annotations under the strip */}
      <div style={{position: 'relative', height: 92, marginTop: 14}}>
        {frame >= nowAt ? (
          <div style={{position: 'absolute', left: 0, top: 0, opacity: fade(frame, nowAt, nowAt + 10)}}>
            <div style={{fontFamily: FONTS.mono, fontSize: 18, color: COLORS.offWhite, whiteSpace: 'nowrap'}}>
              NOW · SOL 240 22:36 · <span style={{color: '#E0574B', fontWeight: 700}}>NO-GO</span>
            </div>
            <div style={{fontFamily: FONTS.mono, fontSize: 17, color: COLORS.muted, marginTop: 6}}>Sun below the daylight limit</div>
          </div>
        ) : null}
        {frame >= windowAt ? (
          <div style={{position: 'absolute', left: winX + winW + 22, top: 0, opacity: fade(frame, windowAt, windowAt + 10)}}>
            <div style={{fontFamily: FONTS.mono, fontSize: 18, color: COLORS.offWhite, whiteSpace: 'nowrap'}}>
              ← EVA WINDOW · SOL 241 · 09:00 → 13:00 · <span style={{color: COLORS.goGreen, fontWeight: 700}}>GO</span>
            </div>
            <div style={{fontFamily: FONTS.mono, fontSize: 17, color: COLORS.muted, marginTop: 6, whiteSpace: 'nowrap'}}>
              Route needs 3.1 h · 4 hourly slots
            </div>
          </div>
        ) : null}
      </div>

      {/* legend chips, each when the voice names it */}
      <div style={{display: 'flex', gap: 18, marginTop: 8, height: 52}}>
        <Chip at={chips.go} color={STATUS_COLORS.G} en="GO" ar="مناسب" hours={weather.counts.GO} />
        <Chip at={chips.caution} color={STATUS_COLORS.C} en="CAUTION" ar="حذر" hours={weather.counts.CAUTION} />
        <Chip at={chips.nogo} color={STATUS_COLORS.R} en="NO-GO" ar="غير مناسب" hours={weather.counts['NO-GO']} />
      </div>
    </div>
  );
};
