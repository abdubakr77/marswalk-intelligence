# CLAUDE_INSTRUCTIONS.md (v1.0). For Claude Code.

## Your role
You build the 60-second MarsWalk Intelligence video in Remotion and React, and you render the final MP4. You do not invent creative direction, project facts, or claims. Those come from this package.

## Read first (in order)
1. `00_START_HERE/MASTER_PROMPT.md`
2. `01_PROJECT_INTELLIGENCE/PROJECT_BRIEF.md` and `TECHNICAL_ANALYSIS.md`
3. `03_CREATIVE_DIRECTION/CREATIVE_BIBLE.md` and `VISUAL_IDENTITY.md`
4. `04_SCRIPT/*`, `05_STORYBOARD/*`, `06_AUDIO/*`
5. Every `SKILL.md` in `skills/`

## Expected output
- A Remotion project in this folder, with composition `MarsWalk60`.
- Scene components named as in `ANIMATION_PLAN.md`.
- `out/marswalk-intelligence-60s.mp4` (1920x1080, 30 FPS, H.264, AAC).
- `out/marswalk-intelligence-60s.ar.srt` (Arabic subtitles).
- A short report at the end: what rendered, what was skipped, what needs human review.

## Project layout to create
```
src/
  index.ts
  Root.tsx                 (registers MarsWalk60)
  MarsWalk60.tsx           (sequences the 7 scenes by frame)
  theme/                   (colours, type, motion tokens)
  scenes/S01_Opening.tsx ... S07_Logo.tsx
  components/              (reusable: Counter, HudPanel, WeatherStrip, RoutePath, KineticLine, HonestyCard, LogoIcon, LockupFinal, DustLayer)
  three/                   (terrain scene, if used)
  data/                    (route points, weather strip, counter values, from the processed data)
public/
  assets/brand/            (team logo files)
  assets/data/             (processed DEM and CTX tiles, if present)
  assets/audio/            (music, voice, sfx)
  assets/subtitles/        (ar.srt)
out/
```

## Rules
1. **Frames, not seconds.** All timings in frames at 30 FPS, from `ANIMATION_PLAN.md`.
2. **Real data only.** Route, weather strip, and counter values come from the processed data or from the values in `TECHNICAL_ANALYSIS.md` and the reference screenshots. Mark any value you cannot trace as TBD.
3. **Logo.** Only the Red Horizon Pioneers logo. Never any NASA logo or seal.
4. **Claims.** Check every on-screen text against the "must NOT claim" list in `PROJECT_BRIEF.md`. Use the `project-claims-check` skill.
5. **Motion discipline.** Follow the cool-factor limits in `ANIMATION_PLAN.md`. If a motion does not serve the story, cut it and say so.
6. **Licences.** Use only assets listed as usable in `LICENSES.md`. If an asset is missing, use a clearly marked placeholder and list it in the report.
7. **No silent failures.** If the processed data is missing, stop and ask. Do not fake the terrain.

## Working method
1. Post a plan: scene list, asset list, missing items.
2. Scaffold the project and the theme.
3. Build S01 to S07 in order. Preview each in Remotion Studio.
4. Add audio and subtitles.
5. Render. Check the output frame count, duration, and audio levels.
6. Report.

## Commands (verify against the installed Remotion version)
- Create: `npx create-video@latest` (choose the blank template, TypeScript).
- Preview: `npx remotion studio`
- Render: see `08_ASSETS_AND_DELIVERY/EXPORT_SETTINGS.md`.

## Skills to use
- `remotion-architecture`: project structure and composition.
- `remotion-animation-rules`: timing, easing, motion limits.
- `remotion-asset-pipeline`: loading data, images, audio, and licence checks.
- `remotion-render-export`: preview and render.
- `arabic-subtitles`: Arabic text and SRT.
- `voiceover-audio-sync`: audio mix and ducking.
- `project-claims-check`: claim review.
- `cinematic-creative-director`: creative judgement for each scene.
- `frontend-design` (already installed): HUD and UI styling.
