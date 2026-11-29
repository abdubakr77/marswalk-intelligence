---
name: remotion-architecture
description: Sets up and organises the MarsWalk Remotion project: composition, scene sequencing, reusable components, theme. Use when creating or restructuring the video project.
---

# Remotion architecture

## When to use
Starting the project, adding a scene, or refactoring components.

## Steps
1. Scaffold with `npx create-video@latest` (blank, TypeScript).
2. Register one composition `MarsWalk60` (1920x1080, 30 FPS, 1800 frames) in `Root.tsx`.
3. Build `MarsWalk60.tsx` as a list of `<Sequence>` blocks, one per scene, using the frame ranges in `05_STORYBOARD/ANIMATION_PLAN.md`.
4. Put reusable pieces in `src/components/`: Counter, HudPanel, WeatherStrip, RoutePath, KineticLine, HonestyCard, LogoIcon, LockupFinal, DustLayer.
5. Put colours, fonts and motion tokens in `src/theme/`. No hard-coded colours in scenes.

## Rules
- A scene component never reads the clock directly. It receives its local frame from its Sequence.
- Components take props, not global state.
- Data (route points, counter values) lives in `src/data/`, not inside scenes.

## Checks
- `npx remotion studio` opens and the timeline has 7 scenes.
- No scene exceeds its frame range.
