# LICENSES.md (v1.1). Verify each entry before final export.

v1.1 (2026-11-29): TBD rows filled in for the first render (music, voice-over, typefaces, Remotion) and rows added for every other tool or asset used. Items marked **Human review** need a decision by the team before publishing.

| Asset | Source | Licence / terms | Usable | Notes |
|---|---|---|---|---|
| Processed Jezero data (DEM, CTX, CRISM) | Kaggle, marswalk-processed-jezero | CC0-1.0 | Yes | Derived from NASA/USGS/PDS data |
| CTX orthomosaic and DEM (original) | USGS Astrogeology | Public domain (NASA-funded); check the product page | Yes, with source credit as text | No NASA logo |
| CRISM product frt000047a3 | NASA PDS | Public domain (NASA-funded); check PDS terms | Yes, with credit as text | Candidates only |
| MEDA data | NASA PDS | Public domain (NASA-funded); check PDS terms | Yes, with credit as text | Used by the app |
| Team logo (Red Horizon Pioneers) | Team | Owned by team | Yes | Only logo permitted |
| NASA logo or seal | NASA | Restricted | **No** | Not permitted in this video |
| Music | Original score synthesised in code for this video (`video/scripts/make_music_sfx.py`): pad, pulse, 5-note motif; no samples, no third-party audio | Team-owned (made for this project) | Yes | **Human review:** placeholder-quality synthesised score. Replace with a licensed royalty-free or commissioned track if wanted; `public/assets/audio/music.wav` is one file, timing per AUDIO_TIMELINE |
| Voice-over | Text-to-speech: Kokoro-82M, voice `af_heart` (female, US English). Weights: `model_quantized.onnx` redistributed unchanged by npm `kokoro-q8-shards@1.0.0` (sha256 fbae9257…1478); voice embeddings from npm `kokoro-js@1.2.1`; runtime `kokoro-onnx` 0.6.1 (MIT) + onnxruntime (MIT); phonemes by espeak-ng via `phonemizer` (GPL-3.0, used as a tool only, not distributed) | Kokoro-82M model and voices: Apache-2.0 | Yes | **Human review:** synthetic voice. Pronunciation overrides: Jezero = JEZ-eh-roh, MarsWalk = one word. Replace with a recorded voice actor if wanted (`video/scripts/make_voiceover.py`) |
| Typefaces (display, mono, Arabic) | Michroma (display), JetBrains Mono (data), Noto Sans Arabic (subtitles), via npm `@fontsource/*` 5.3.0 | SIL Open Font License 1.1 (licence files in `video/public/assets/fonts/`) | Yes | Michroma chosen as the closest free wide geometric face to the wordmark |
| Remotion 4.0.544 | remotion.dev | Remotion License (in `node_modules/remotion/LICENSE.md`): free for individuals, for-profit organisations with up to 3 employees, and non-profits; company licence otherwise | Yes (checked 2026-11-29) | **Human review:** confirm the team qualifies for the Free License before any commercial use |
| NASA SVS reference videos | NASA SVS | Reference only | **No** (not in the final video) | Research only |
| Sound effects (dust hiss, weather ticks, counter tone, room tone) | Synthesised in code (`video/scripts/make_music_sfx.py`) | Team-owned | Yes | Levels per AUDIO_DIRECTION |
| S01 planet globe | Generated in code (procedural shader, `video/src/three/PlanetOrbit.tsx`) | Team-owned | Yes | **Human review:** stylised globe, not a map. No public-domain global Mars mosaic could be downloaded in the production environment; a USGS Viking MDIM 2.1 colour mosaic (public domain) can replace it |
| CTX texture and DEM used in the film | Built from the repo's processed Jezero data (`data/processed/jezero/`) by `video/scripts/build_terrain_assets.py`: AOI crop of the CTX ortho tiles (z7, 5 m) resampled to 2048 px with a linear display stretch; DEM 500 x 500 float32 | Same as the processed data (CC0-1.0, derived from USGS / NASA) | Yes | Credited as text in the end card |
| Reference screenshots (app) | Team | Owned by team | Data source only | Used to read the 48 h weather strip and the reference numbers; not shown in the video |
| three.js 0.187, @react-three/fiber 9.8.2, @remotion/three, React 19 | npm | MIT | Yes | |

## Rule
Any "Not yet" or "TBD" item blocks the final render until it is filled in.
