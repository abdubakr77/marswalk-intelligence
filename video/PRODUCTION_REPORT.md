# MarsWalk60: production report

Built from `NASA-VIDEO-PRODUCTION-PACKAGE/00_START_HERE/MASTER_PROMPT.md`, following
`07_CLAUDE_TOOLKIT/CLAUDE_INSTRUCTIONS.md` and its skills.

## 1. Plan

### Workspace (adapted to the cloud session)
The handoff asks for the package and the repo side by side in one folder (for example
`C:\marswalk\`). This session works on the GitHub repo directly, so the same layout lives
inside the repo: `video/` holds the unzipped package and the Remotion project next to it,
and reads the processed Jezero data from the repo (`../data/processed/jezero/`).

- `venv/`: there is no `venv/` folder in the repository (not tracked now, and never committed
  in its git history), so nothing had to be deleted.
- Logos: `logo-icon.png` and `logo-lockup.png` are in
  `NASA-VIDEO-PRODUCTION-PACKAGE/08_ASSETS_AND_DELIVERY/assets/brand/` (lossless PNG of the
  supplied files, transparent background) and copied to `public/assets/brand/`.
- Node.js 22 LTS and Claude Code: already present in this environment.

### Scenes (frames at 30 FPS, 1800 in total)
| Scene | Frames | Built as |
|---|---|---|
| S01 Opening | 0-239 | Stylised Mars globe, dolly-in to the lit limb (0-180), cut to the real CTX surface of the AOI; dust drift; team icon top-left from frame 60 |
| S02 Question | 240-479 | Real terrain at low "dawn" light, slow lateral drift over the delta front; the question revealed word by word, each word timed to the voice |
| S03 Terrain | 480-839 | CTX orthomosaic draped on the 20 m DEM (relief x1.5, shown on screen); chase camera on a smoothed rail of the route; route drawn in orange ahead of the camera (480-800); labels when named: Jezero Crater, 20 m grid, Balanced route 7.81 km (slopes above 20 degrees blocked in this prototype) |
| S04 Weather | 840-1139 | Terrain dims 0 to 40 %; 48 h strip sweeps in one linear 150-frame pass (2-frame cell fills); NOW Sol 240 22:36 NO-GO marker; EVA window Sol 241 09:00-13:00 bracketed; GO / CAUTION / NO-GO chips (with Arabic) when the voice says each word |
| S05 Estimates | 1140-1439 | The film's only speed ramp (1140-1200), then pull-back to the whole 10 x 10 km AOI (1200-1439); route and window panels; three counters (3.09 h, 36.4 %, 322 L) each when named, labelled Modelled / Calculated and "Model estimate" |
| S06 Honesty | 1440-1649 | Still: terrain faint behind a night card; text fades in 20 frames, holds, fades out 20 frames |
| S07 Logo | 1650-1799 | The route (as last seen on the terrain) retracts into its end point (1650-1700), the point becomes the icon, the lockup fades in (1700-1740), tagline and text credits; hold to the end |

### Assets
| Asset | Status |
|---|---|
| Team logo (icon + lockup) | Supplied files used; tagline "PATHFINDING MISSION" set in Michroma because the supplied lockup does not include it |
| Processed DEM + CTX | From the repo (`data/processed/jezero/`); converted once to `public/assets/data/` |
| Route | Repo backend A*, reproduces the reference route exactly (see section 3) |
| Weather strip | Read per cell from the reference screenshot; counts match the app (24 / 0 / 24 h) |
| Voice-over | Kokoro-82M TTS (Apache-2.0), voice af_heart, phrase by phrase; mastered to -16 LUFS |
| Music + SFX | Synthesised in code for this film (team-owned) |
| Fonts | Michroma, JetBrains Mono, Noto Sans Arabic (OFL) |
| Global Mars map for S01 | **Missing**: no public-domain mosaic could be downloaded here (network limited to package registries); stylised globe used instead |

## 2. What rendered

`out/marswalk-intelligence-60s.mp4` (24.5 MB) and `out/marswalk-intelligence-60s.ar.srt` (10 cues, UTF-8).
Rendered with `npx remotion render MarsWalk60 out/marswalk-intelligence-60s.mp4 --codec=h264 --crf=18`
(settings in `remotion.config.ts`) in 9 min on 4 CPU cores with software WebGL (SwiftShader).
Checked with `scripts/check_output.sh`:

| Check | Expected (EXPORT_SETTINGS) | Result |
|---|---|---|
| Video | H.264 High, 1920 x 1080, 30/1, yuv420p | H.264 High, 1920 x 1080, 30/1, yuv420p, BT.709 limited range |
| Frames / duration | 1800 / 60.0 s (plus or minus 1 frame) | 1800 frames; container 60.011 s (the extra 11 ms is AAC priming) |
| Audio | AAC-LC, 48 kHz, stereo, 320 kbps | AAC-LC, 48 kHz, stereo, 317 kbps |
| Fast-start | enabled | moov before mdat: OK |
| Loudness | -16 LUFS integrated, true peak -1.0 dBTP | -16.0 LUFS, true peak -3.0 dBTP, LRA 2.2 LU |
| Voice | -16 LUFS | voice track -16.0 LUFS (sample peak -1.5 dBFS) |
| Music under voice | about -22 LUFS, peak -14 in S05 | -23 to -27 LUFS under lines 2-5 and 7 (-46 in the honesty scene); about -15.5 LUFS in the S05 gap |
| Bitrate | 12-16 Mbps target | 2.9 Mbps average video at CRF 18. The frames are smooth and mostly dark, so CRF 18 (the quality setting the package specifies) needs far less than the target. Add `--video-bitrate=14M` only if a platform requires that bitrate |

Every scene was also reviewed in the rendered file (one frame per second): timings, labels,
counters (stop exactly on 3.09 h / 36.4 % / 322 L), subtitles and the logo morph.

Fixes made during review: the route shader skipped the sRGB conversion and showed dark red
(red is reserved for NO-GO), now brand orange; the S04 view showed the AOI block's corner like a
mountain peak, now viewed from due south so the far edge reads as a horizon; overlapping hour /
sol labels and NOW / window notes in the strip; oversized 3D markers; ghosting in the icon to
lockup morph (now aligned on the planet); a detached halo ring on the S01 globe; "relief x1.5"
added to the terrain label; full-range yuvj420p output changed to BT.709 yuv420p.

## 3. Data provenance checks
- **Route**: `scripts/export_route.py` runs the repo's `route_service.calculate_route`. The
  weather file `weather_intensity.parquet` is not in the repo, so W_t was fitted: with
  beta 0.5 (backend default) and W_t = 0.31893 the backend returns exactly the reference
  numbers: Balanced 7.81 km, 292 points, terrain 306.12 (mean 1.048), optimisation 8436.82
  (mean 1.081); Fastest 7.71 km (1.059); Conservative 8.02 km (1.034). With weather off
  the Balanced route would be 7.71 km / 284 points, so the fitted value matters.
  The script asserts these values.
- **CTX texture**: AOI crop of the z7 tiles; correlation 0.98 with the repo's own
  `ctx_texture.png` at zero shift (alignment check). A linear display stretch is applied
  (greyscale as in CTX; the warm tint in the film is a grade, not data).
- **Weather strip**: 48 cells read from the screenshot pixels: `RRRRRRRRRGGGGGGGGGGGGRRRRRRRRRRRRGGGGGGGGGGGGRRR`
  (Sol 240 22:00 to Sol 242 21:00), GO 07:00-18:00 each sol, window 09:00-13:00 inside GO.

## 4. Claims check (project-claims-check)

| Claim | Where | Status | Note |
|---|---|---|---|
| "Mars. Dust, craters, and a horizon no human has walked yet." | VO 1, subtitle 1 | VERIFIED | Script text |
| "How do you plan a human journey across a world we barely know?" | VO 2, S02 text, subtitle 2 | VERIFIED | Question, no claim |
| "MarsWalk Intelligence reads the terrain of Jezero Crater, from orbital imagery down to a twenty-metre grid, and finds a walkable route." | VO 3, subtitles 3a/3b | PROTOTYPE-LABELLED | "Walkable" in the model sense; the on-screen label says slopes above 20 degrees are blocked in this prototype |
| JEZERO CRATER · MARS; CTX orthomosaic on the CTX DEM · 10 x 10 km · relief x1.5 | S03 label | VERIFIED | PROJECT_BRIEF section 4; relief exaggeration disclosed |
| 20 m GRID · 500 x 500 cells | S03 label | VERIFIED | TECHNICAL_ANALYSIS section 2 |
| BALANCED ROUTE · 7.81 km; slopes above 20 degrees are blocked in this prototype | S03 label, S05 panel | VERIFIED | Reference value; wording from TECHNICAL_ANALYSIS section 8 |
| Route points 292 · Grid 20 m · Blocked slopes > 20 degrees | S05 panel | VERIFIED | Reference values |
| "Then it reads the weather hour by hour, and finds the window where the walk is safe: GO, CAUTION, or NO-GO." | VO 4, subtitle 4 | VERIFIED | Does not say weather changes energy or oxygen |
| EVA WEATHER WINDOW · Sol 240 22:00 to Sol 242 21:00 · 48 h · hourly forecast · MODEL ESTIMATE | S04 panel | VERIFIED | Screenshot; forecast labelled as model estimate |
| NOW · Sol 240 22:36 · NO-GO · Sun below the daylight limit | S04 | VERIFIED | PROJECT_BRIEF section 5 (shows the NO-GO state) |
| EVA WINDOW · Sol 241 · 09:00 to 13:00 · GO · route needs 3.1 h · 4 hourly slots | S04, S05 | VERIFIED | PROJECT_BRIEF section 5 and screenshot |
| GO 24 h / CAUTION 0 h / NO-GO 24 h (with مناسب / حذر / غير مناسب) | S04 chips | VERIFIED | Screenshot counters; Arabic terms from SUBTITLES_AR notes |
| "It estimates the walking time, the suit time, and the oxygen the walk will cost, before anyone steps outside." | VO 5, subtitles 5a/5b | PROTOTYPE-LABELLED | Values shown as "Model estimate"; honesty line follows |
| Walking time 3.09 h (Modelled), Suit time used 36.4 % (Calculated), Oxygen 322 L (Calculated) | S05 counters | VERIFIED | Reference values; provenance tags as in the app |
| "This is an experimental prototype. It is not flight-certified, and it is not validated against astronaut data." | VO 6, S06 card, subtitle 6 | PROTOTYPE-LABELLED | The honesty line; card: "Experimental prototype. Not flight-certified. Not validated against astronaut data." |
| MarsWalk Intelligence · Red Horizon Pioneers · Pathfinding Mission · "Plan the route. Find the window." | S07, VO 7, subtitles 7a/7b | VERIFIED | Brand board tagline |
| Credits: USGS Astrogeology CTX DEM (20 m) and orthomosaic (5 m) · NASA PDS Mars 2020 MEDA · Pandolf, Givoni & Goldman (1977) | S07 | VERIFIED | SCIENTIFIC_SOURCES S1, S2, S4, S5; text only, no logo |

Blocked terms (certified, validated, operational, mission-ready, mineral, signs of life,
weather changes energy / oxygen) appear only in the negated honesty line.
Not shown: CRISM targets (hidden in S03 per the storyboard), the 500 kcal/h figure, energy,
terrain cost numbers. No NASA logo or seal anywhere. `scripts/claims_scan.py`: **PASS**.

## 5. Needs human review
1. **Voice**: synthetic TTS (Kokoro af_heart). Approve, or record a voice actor and rerun the timing.
2. **Pace versus the voice direction**: the storyboard slots are shorter than the directed pace allows.
   Line 6 (honesty) is 18 words in a 7 s slot, so it runs at about 156 wpm (direction: 110-120);
   line 7 runs at about 142 wpm (direction: 120) to end by 59.65 s; line 5 at about 169 wpm (155-165).
   Shortening the honesty line or lengthening S06 would fix it; both are script / storyboard changes.
3. **Music**: original score synthesised in code. Approve, or replace `public/assets/audio/music.wav` with a licensed track.
4. **S01 globe**: stylised and generated in code, not a map. A USGS Viking MDIM 2.1 colour mosaic (public domain) can replace it.
5. **Arabic subtitles**: cues 3, 5 and 7 are shown in two consecutive parts (split at a clause, timed to the voice);
   the text is verbatim and each table row keeps its start and end time. Needed for the 2 x 42 character rule (3, 5)
   and to keep "Red Horizon Pioneers" on one line (7). The SRT has the same 10 cues.
   In RTL lines, a line made only of Latin text shows its full stop on the left ("MarsWalk Intelligence." in 7a), which is
   correct RTL order but may look unusual to English readers.
6. **Sound effects during voice lines**: AUDIO_TIMELINE puts the weather ticks (28-38 s) and the counter tones (40-48 s)
   inside voice lines, while the voiceover-audio-sync skill says no effect should play during a voice line.
   The timeline was followed, at low level (ticks about -26 LUFS, tones about -24 LUFS).
7. **Route W_t**: the route uses a fitted W_t (0.31893) because the weather file is not in the repo; it reproduces every
   reference number exactly, but the team can confirm with the original request.
8. **Remotion licence**: confirm the team qualifies for the Free License (individuals, up to 3 employees, or non-profit).
9. **Lighting**: the sun is kept in the west in every terrain shot so it matches the shading already in the CTX image;
   S02's "dawn" is a mood grade (no clock is shown there).

## 6. Skipped or not applicable
- Second route through science targets (PROJECT_BRIEF open item 1): not needed; the storyboard hides science markers.
- `frontend-design` skill: not installed in this environment; HUD styling follows VISUAL_IDENTITY directly.
- Remotion Studio: run headless here; each scene was checked with rendered stills (`scripts/stills.mjs`) instead of the Studio UI.
