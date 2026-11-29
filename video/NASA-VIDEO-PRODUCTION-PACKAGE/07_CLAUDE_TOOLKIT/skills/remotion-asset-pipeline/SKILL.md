---
name: remotion-asset-pipeline
description: Loads and manages images, terrain data, audio and fonts for the MarsWalk Remotion project, and checks each asset's licence before use. Use when adding or changing any asset.
---

# Remotion asset pipeline

## When to use
Adding terrain data, brand files, images, fonts or audio.

## Folders
- `public/assets/brand/`: team logo files only.
- `public/assets/data/`: processed DEM and CTX tiles. Use the processed set, not raw rasters.
- `public/assets/audio/`: music, voice, sound effects.
- `public/assets/subtitles/`: Arabic SRT.

## Steps
1. Check the asset is listed as usable in `08_ASSETS_AND_DELIVERY/LICENSES.md`. If not, stop and report.
2. Put the file in the correct folder. Use lowercase names with hyphens.
3. Load in components with `staticFile()`.
4. For images and video, wrap the load with `delayRender` and `continueRender`.
5. For terrain, convert data once into small JSON or PNG files in `src/data/` or `public/assets/data/`. Do not parse large rasters at render time.

## Rules
- No NASA logo or seal, ever.
- No asset without a licence entry.
- If an asset is missing, use a placeholder marked `PLACEHOLDER` and list it in the final report.
