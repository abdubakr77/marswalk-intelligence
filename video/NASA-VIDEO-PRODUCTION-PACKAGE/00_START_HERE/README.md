# NASA-VIDEO-PRODUCTION-PACKAGE — START HERE

**Project:** MarsWalk Intelligence (Red Horizon Pioneers, NASA Space Apps Challenge 2026)
**Deliverable:** A 60-second cinematic MP4, 1920x1080, 30 FPS, English voice-over, Arabic subtitles.
**Production:** Remotion + React, driven by Claude Code on a local machine.

## How to use this package
1. Read `MASTER_PROMPT.md` first. It is the instruction you paste into Claude Code.
2. Claude Code reads `07_CLAUDE_TOOLKIT/CLAUDE_INSTRUCTIONS.md` and the skills in `07_CLAUDE_TOOLKIT/skills/`.
3. Build order follows the folder numbers 01 to 08.
4. Output is `out/marswalk-intelligence-60s.mp4` plus `out/marswalk-intelligence-60s.ar.srt`.

## First 10 minutes (for the person running this)
1. Install Node.js (LTS), then check: `node -v`.
2. Put the Red Horizon Pioneers logo files in `08_ASSETS_AND_DELIVERY/assets/brand/`.
3. Open this folder in Claude Code: `claude` inside the folder.
4. Paste the contents of `MASTER_PROMPT.md`.
5. Approve the plan Claude Code proposes, then let it build.
6. Preview with `npx remotion studio`, then render with the command in `EXPORT_SETTINGS.md`.

## What this package does NOT include
- The processed data (DEM, CTX tiles, CRISM) and the weather file. Download the processed dataset (Kaggle `marswalk-processed-jezero`) and place it under `08_ASSETS_AND_DELIVERY/assets/data/`.
- Music and voice files. Licensed files go in `08_ASSETS_AND_DELIVERY/assets/audio/`.

## Folder map
- `01_PROJECT_INTELLIGENCE`: facts, verified against the repo.
- `02_REFERENCE_LIBRARY`: visual references.
- `03_CREATIVE_DIRECTION`: concept, palette, motion rules.
- `04_SCRIPT`: English script, Arabic subtitles, voice direction.
- `05_STORYBOARD`: scenes and animation frames.
- `06_AUDIO`: music, sound, and the audio timeline.
- `07_CLAUDE_TOOLKIT`: instructions and skills for Claude Code.
- `08_ASSETS_AND_DELIVERY`: assets, licences, export settings.
