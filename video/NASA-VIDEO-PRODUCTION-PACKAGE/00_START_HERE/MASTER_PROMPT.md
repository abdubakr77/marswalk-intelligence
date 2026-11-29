# MASTER PROMPT (paste this into Claude Code)

You are building a 60-second cinematic video for MarsWalk Intelligence using Remotion and React in this folder.

Before writing any code, read in this order:
1. `01_PROJECT_INTELLIGENCE/PROJECT_BRIEF.md`
2. `01_PROJECT_INTELLIGENCE/TECHNICAL_ANALYSIS.md`
3. `03_CREATIVE_DIRECTION/CREATIVE_BIBLE.md`
4. `04_SCRIPT/SCRIPT_EN.md`, `04_SCRIPT/SUBTITLES_AR.md`, `04_SCRIPT/VOICE_DIRECTION.md`
5. `05_STORYBOARD/STORYBOARD.md`, `05_STORYBOARD/ANIMATION_PLAN.md`
6. `06_AUDIO/AUDIO_DIRECTION.md`, `06_AUDIO/AUDIO_TIMELINE.md`
7. `07_CLAUDE_TOOLKIT/CLAUDE_INSTRUCTIONS.md` and all files in `07_CLAUDE_TOOLKIT/skills/`
8. `08_ASSETS_AND_DELIVERY/EXPORT_SETTINGS.md` and `LICENSES.md`

## Hard rules
- Do not invent project facts. If a fact is not in `01_PROJECT_INTELLIGENCE/`, stop and ask.
- Do not use any NASA logo. Use only the Red Horizon Pioneers logo from `08_ASSETS_AND_DELIVERY/assets/brand/`.
- Do not claim the tool is validated, certified, operational, or that weather changes energy or oxygen.
- Do not present CRISM targets as mineral confirmations.
- Every scene must follow the storyboard timings in frames at 30 FPS. The total is 1800 frames.
- Use only assets and audio listed in `LICENSES.md` as usable.

## Deliverables
1. Remotion project with one composition named `MarsWalk60`, 1920x1080, 30 FPS, 1800 frames.
2. Scene components as described in `STORYBOARD.md`.
3. Voice-over and music tracks placed by the timeline in `AUDIO_TIMELINE.md`.
4. Arabic subtitles as an SRT file and as burned-in text (only if the design allows).
5. Final render: `out/marswalk-intelligence-60s.mp4` (H.264, AAC), per `EXPORT_SETTINGS.md`.

## Working method
- Show a short plan first: scene list, asset list, and any missing item.
- Build scene by scene. Preview each scene before moving on.
- At the end, report: what rendered, what was skipped, and any claim that needs human review.
