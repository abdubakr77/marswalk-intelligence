# ANIMATION_PLAN.md (v1.0). Remotion implementation plan.

## Timing system
- FPS: 30. Total: 1800 frames. Composition id: `MarsWalk60`.
- All timings are frame numbers, not seconds in code.
- Use `interpolate` for linear ramps and `spring` for UI elements. Spring configs are defined once in `src/theme/motion.ts`.

## Easing and motion tokens
| Token | Use | Definition |
|---|---|---|
| ease.camera | Camera moves | Cubic in-out, duration set per scene |
| ease.ui | HUD panels appear | Spring damping 18, stiffness 140 |
| ease.reveal | Text masks | Expo out, 12 frames |
| ease.counter | Number count-up | Expo out, 45 frames, snaps to exact value |
| ease.sweep | Weather strip | Linear, one pass per 150 frames |

## Scene animation table
| Scene | Frames | Key animations | Components |
|---|---|---|---|
| S01 | 0 to 239 | Planet push-in (0 to 180); dust drift all scene; logo icon fade-in at 60 | `PlanetOrbit`, `DustLayer`, `LogoIcon` |
| S02 | 240 to 479 | Word-by-word mask reveal, 8 frames per word; surface slow drift | `KineticLine`, `SurfaceDrift` |
| S03 | 480 to 839 | Spline camera along route (480 to 800); route draw progress tied to camera; label pop at voice cue | `TerrainDEM`, `RoutePath`, `CameraSpline`, `Label` |
| S04 | 840 to 1139 | Strip cell colours fill in 2 frames each; sweep across 48 hours; terrain dim 0 to 40% | `WeatherStrip`, `DimOverlay` |
| S05 | 1140 to 1439 | Three counters count to values; speed ramp frames 1140 to 1200; pull-back camera 1200 to 1439 | `Counter`, `HudPanel`, `CameraPullback` |
| S06 | 1440 to 1649 | Text fade in 20 frames; hold; fade out 20 frames | `HonestyCard` |
| S07 | 1650 to 1799 | Route ends at point (1650 to 1700); icon morph; lockup fade 1700 to 1740; hold to end | `RouteEnd`, `LockupFinal` |

## Terrain rendering
- Preferred: `@remotion/three` with react-three-fiber. CTX texture on a displaced plane from the DEM (vertical exaggeration set in config, default 1.5x).
- Fallback if render time is too high: pre-render terrain frames from three.js into PNG sequences, then play them in Remotion as image sequences.
- Do not load the full raw rasters. Use the processed DEM and CTX tiles.

## Performance rules
- Keep every scene under 300 MB of memory at render.
- Use `OffthreadVideo` for any video, `Img` with `delayRender` for images.
- Preview each scene with `npx remotion studio` before the full render.

## Cool-factor controls (limits)
- Maximum one speed ramp in the film (S05 start).
- Maximum one lens-flare-like light effect, and only on the planet in S01.
- No more than two moving layers in front of the data at any time.
