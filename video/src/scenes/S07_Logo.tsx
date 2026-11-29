// S07 Logo (frames 1650-1799): the route ends at a point (0-50), the point
// becomes the icon, the lockup and tagline fade in (50-90), hold to the end.
import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {CUES} from '../data/cues';
import {LogoIcon} from '../components/LogoIcon';
import {RouteEnd} from '../components/RouteEnd';
import {COLORS} from '../theme/colors';
import {FONTS} from '../theme/fonts';
import {fade, uiSpring} from '../theme/motion';
import {SCENES} from '../timeline';

const S = SCENES.S07.from;
const LOCKUP_W = 1000;
const LOCKUP_H = (LOCKUP_W * 667) / 2000;
const LOCKUP_TOP = 300;
const LOCKUP_LEFT = (1920 - LOCKUP_W) / 2;
// Align the standalone icon on the planet of the lockup (measured in the
// artwork: lockup planet centre 490.5, 378.5, diameter 457 of 2000 x 667 px;
// icon planet centre 868.5, 566.5, diameter 801 of 1536 x 1024 px).
const LOCKUP_SCALE = LOCKUP_W / 2000;
const ICON_CX = LOCKUP_LEFT + 490.5 * LOCKUP_SCALE;
const ICON_CY = LOCKUP_TOP + 378.5 * LOCKUP_SCALE;
const ICON_SCALE = (457 / 801) * LOCKUP_SCALE;
const ICON_W = 1536 * ICON_SCALE;

export const CREDITS =
  'Data: USGS Astrogeology, Mars 2020 CTX DEM (20 m) and CTX orthomosaic (5 m) · NASA PDS, Mars 2020 MEDA · EVA model: Pandolf, Givoni & Goldman (1977)';

export const S07_Logo: React.FC = () => {
  const frame = useCurrentFrame();
  const iconIn = uiSpring(frame, 44);
  const lockup = fade(frame, 50, 90);
  const iconOpacity = Math.min(fade(frame, 44, 54), fade(frame, 58, 76, 1, 0));
  const fadeAll = interpolate(frame, [0, 6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: COLORS.night}}>
      <AbsoluteFill style={{opacity: fadeAll}}>
        <RouteEnd retractFrom={0} retractTo={48} dotFrom={22} dotUntil={56} dotTo={{x: ICON_CX, y: ICON_CY}} />
      </AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: ICON_CX - 868.5 * ICON_SCALE,
          top: ICON_CY - 566.5 * ICON_SCALE,
          opacity: iconOpacity,
          transformOrigin: `${868.5 * ICON_SCALE}px ${566.5 * ICON_SCALE}px`,
          transform: `scale(${0.2 + 0.8 * Math.min(1, iconIn)})`,
        }}
      >
        <LogoIcon width={ICON_W} />
      </div>
      <Img src={staticFile('assets/brand/logo-lockup.png')} style={{position: 'absolute', left: LOCKUP_LEFT, top: LOCKUP_TOP, width: LOCKUP_W, height: LOCKUP_H, opacity: lockup}} />
      <div
        style={{
          position: 'absolute',
          top: 200,
          width: '100%',
          textAlign: 'center',
          fontFamily: FONTS.display,
          fontSize: 34,
          letterSpacing: 9,
          color: COLORS.offWhite,
          opacity: fade(frame, CUES.title - S, CUES.title - S + 14),
        }}
      >
        MARSWALK INTELLIGENCE
      </div>
      <div style={{position: 'absolute', top: LOCKUP_TOP + LOCKUP_H + 22, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 26, opacity: fade(frame, 70, 96)}}>
        <span style={{width: 90, height: 2, background: COLORS.orange}} />
        <span style={{fontFamily: FONTS.display, fontSize: 24, letterSpacing: 12, color: COLORS.orange}}>PATHFINDING MISSION</span>
        <span style={{width: 90, height: 2, background: COLORS.orange}} />
      </div>
      <div
        style={{
          position: 'absolute',
          top: 792,
          width: '100%',
          textAlign: 'center',
          fontFamily: FONTS.mono,
          fontSize: 16,
          letterSpacing: 0.5,
          color: COLORS.muted,
          opacity: fade(frame, 84, 104),
        }}
      >
        {CREDITS}
      </div>
    </AbsoluteFill>
  );
};
