---
name: project-claims-check
description: Reviews every on-screen text, subtitle and voice-over line in the MarsWalk video against the project's verified facts and the forbidden-claims list. Use before any render and before final approval.
---

# Project claims check

## When to use
Before a test render, before the final render, and whenever a line of text changes.

## Source of truth
- `01_PROJECT_INTELLIGENCE/PROJECT_BRIEF.md`, section 7 ("Claims the video must NOT make").
- `01_PROJECT_INTELLIGENCE/TECHNICAL_ANALYSIS.md`.
- `01_PROJECT_INTELLIGENCE/SCIENTIFIC_SOURCES.md`.

## Steps
1. Extract every text claim from the scenes, the script, and the subtitles.
2. For each claim, mark: VERIFIED (matches the source), PROTOTYPE-LABELLED (true with the prototype caveat on screen), or BLOCKED (not supported).
3. Block any claim that says: certified, validated, operational, mission-ready, weather changes energy or oxygen, mineral discovery, or signs of life.
4. Check numbers against the reference values: 7.81 km, 3.09 h, 36.4%, 322 L, 20 m grid, 20 degree slope limit, 295 CRISM targets.
5. Report the table. Do not change the script yourself. Report the problem and the line number.

## Output
A table: claim, location, status, note. Plus a final line: PASS or FAIL.
