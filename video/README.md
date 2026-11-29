# MarsWalk Intelligence: 60-second video (Remotion)

The 60 s cinematic video for MarsWalk Intelligence (Red Horizon Pioneers), built
in Remotion + React from the production package in
`NASA-VIDEO-PRODUCTION-PACKAGE/` and the real Jezero data in this repository.

- Composition: `MarsWalk60`, 1920 x 1080, 30 FPS, 1800 frames
- Output: `out/marswalk-intelligence-60s.mp4` (H.264 High, yuv420p, CRF 18, AAC-LC 320 kbps 48 kHz stereo, fast-start)
- Arabic subtitles: burned in, and `out/marswalk-intelligence-60s.ar.srt` (UTF-8)
- Production report (plan, claims check, items for human review): [`PRODUCTION_REPORT.md`](PRODUCTION_REPORT.md)

## Layout

```
video/
  NASA-VIDEO-PRODUCTION-PACKAGE/   the brief, script, storyboard, audio plan, licences (+ team logos in 08_.../assets/brand)
  src/
    Root.tsx                       registers MarsWalk60
    MarsWalk60.tsx                 7 scene Sequences + terrain layer + subtitles + soundtrack
    timeline.ts                    frame map of the 7 scenes
    theme/                         colours, fonts, motion tokens (ease.camera / ui / reveal / counter / sweep)
    scenes/                        S01_Opening ... S07_Logo
    components/                    Counter, HudPanel, Label, WeatherStrip, KineticLine, HonestyCard, DustLayer, LogoIcon, RouteEnd, Subtitles, DimOverlay
    three/                         TerrainStage (DEM + CTX + route), cameraTrack (camera per frame), PlanetOrbit (S01), world (coordinates)
    audio/Soundtrack.tsx           voice lines, music with ducking, sound effects
    data/                          route.json, weather.json, voiceover.json, subtitles.json, facts.ts, cues.ts
  public/assets/                   brand/, data/ (DEM + CTX texture), audio/, fonts/ (OFL), subtitles/
  scripts/                         data / audio / subtitle generators, stills.mjs, check_output.sh
  out/                             final render + SRT
```

## Preview and render

Requires Node.js LTS (tested with Node 22) and ffmpeg for the checks.

```bash
cd video
npm install
npx remotion studio
```

```bash
npx remotion render MarsWalk60 out/marswalk-intelligence-60s.mp4 --codec=h264 --crf=18
```

`remotion.config.ts` already sets H.264, CRF 18, yuv420p, AAC 320 kbps and JPEG frames.
Then check the file:

```bash
bash scripts/check_output.sh
```

On a machine without a GPU (for example a cloud container) use SwiftShader for the
WebGL terrain, and optionally an already installed Chrome Headless Shell:

```bash
MARSWALK_GL=swangle MARSWALK_BROWSER=/path/to/chrome-headless-shell npx remotion render MarsWalk60 out/marswalk-intelligence-60s.mp4
```

## Where the data comes from

| File | Made by | From |
|---|---|---|
| `src/data/route.json` | `scripts/export_route.py` | Repo backend A* (`backend/app/services/route_service.py`) on the processed DEM; reproduces the reference route exactly (7.81 km, 292 points, terrain 306.12, optimisation 8436.82; Fastest 7.71 km, Conservative 8.02 km) |
| `public/assets/data/jezero-dem-500.f32`, `jezero-ctx-2048.jpg` | `scripts/build_terrain_assets.py` | `data/processed/jezero/terrain/jezero_aoi_ctx_dem_20m.tif` and the CTX ortho tiles (z7) |
| `src/data/weather.json` | read from the app screenshot | 48 h EVA weather window: 24 h GO, 0 h CAUTION, 24 h NO-GO; window Sol 241 09:00-13:00 |
| `src/data/facts.ts` | by hand | `01_PROJECT_INTELLIGENCE/PROJECT_BRIEF.md` section 5 |
| `public/assets/audio/vo-line-*.wav`, `src/data/voiceover.json` | `scripts/make_voiceover.py` | `04_SCRIPT/SCRIPT_EN.md` (Kokoro-82M TTS, see LICENSES.md) |
| `public/assets/audio/music.wav`, `sfx-*.wav` | `scripts/make_music_sfx.py` | Synthesised in code, per `06_AUDIO/` |
| `src/data/subtitles.json`, `out/*.ar.srt` | `scripts/make_subtitles.py` | `04_SCRIPT/SUBTITLES_AR.md` (text verified verbatim) |

The Python scripts need `numpy rasterio pillow scipy soundfile pyloudnorm` (and
`kokoro-onnx` for the voice); run them from the repository root.
