# PROJECT_BRIEF.md (v0.3)

## 1. Project identity
- **Name:** MarsWalk Intelligence
- **Team:** Red Horizon Pioneers
- **Event:** NASA Space Apps Challenge 2026
- **Official repository:** github.com/Hozaifa-777/marswalk-intelligence
- **Live demo:** https://marswalk-intelligence-three.vercel.app/
- **Status:** Planning prototype, not an operational tool.
- **One-line pitch:** A terrain-aware and weather-aware EVA route planner for Jezero Crater, Mars.

## 2. Video decisions (confirmed)
| Decision | Answer |
|---|---|
| Target audience | General public |
| Length | 60 seconds |
| Language | English voice-over with Arabic subtitles |
| Visual states | Show both NO-GO and GO, to keep the video honest |
| Weather status | Working on the deployed demo (confirmed by the project owner) |

## 3. Problem statement
Astronauts walking on Mars need a route that is physically walkable, a time window where conditions are safe, and an estimate of what the walk costs in time, energy and oxygen.

## 4. What the product does (verified from README and screenshots)
| Feature | Verified detail |
|---|---|
| Route planning | 8-direction A* on a 500 x 500 DEM at 20 m (10 x 10 km). Slopes above 20 degrees are blocked. |
| Strategies | Fastest (terrain weight 0.2), Balanced (1), Conservative (2) |
| Weather window | 1 to 7 sol hourly forecast, classified GO / CAUTION / NO-GO |
| EVA estimate | Duration, suit time, O2 and energy per route segment |
| Science context | 295 CRISM candidates. Candidates, not confirmed minerals. |
| 3D terrain | Same DEM and CTX imagery, with the route draped on the surface |

## 5. Reference route (from screenshots)
- Start: X 4352341.66, Y 1092064.22
- Goal: X 4357303.71, Y 1097726.79
- Balanced: 7.81 km, 292 route points
- Fastest: 7.71 km. Conservative: 8.02 km.
- EVA window: Sol 241, 09:00 to 13:00 (3.1 h)
- EVA estimate: 3.09 h duration, 36.4% suit time used, 322 L O2, 1,565 kcal
- Capture moment: Sol 240, 22:36 LTST, **No-Go** (sun below daylight limit). Useful for the NO-GO scene.

## 6. Strongest points for the video
1. **Real data:** actual CTX imagery and DEM of Jezero, not a generic Mars texture.
2. **Clear decision:** the route is fitted into a GO window. This is the core story.
3. **Honesty as a feature:** every number is labelled measured, calculated, modelled or assumed.
4. **Visual payoff:** the 2D route over CTX, then the 3D terrain view.

## 7. Claims the video must NOT make
- That the tool is validated against EVA or rover data.
- That weather changes energy or oxygen cost (the weather energy term is 0 W).
- That CRISM hits are confirmed minerals or biosignatures.
- That the tool is operational for real missions.
- That the 500 kcal/h metabolic figure is a fixed result (it was clamped from 505.8 kcal/h).

## 8. Open items
1. **Route with science targets:** the reference route has no science targets within 500 m. The video needs a second route that passes near targets to show that feature. This is done by choosing different start and goal points.
2. **Strategy numbers:** Conservative has the lowest terrain cost but the longest distance. For a general audience, show distance and the GO window, not the terrain number.
3. **Dataset version:** the app shows "Not provided". Present it as a limitation, not a claim.

## 9. Status
Approved by project owner. Next file: `01_PROJECT_INTELLIGENCE/TECHNICAL_ANALYSIS.md`.
