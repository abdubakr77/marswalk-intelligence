# AUDIO_TIMELINE.md (v1.0). Times in seconds, frames at 30 FPS.

| Time | Frame | Track | Event |
|---|---|---|---|
| 0.0 | 0 | Music | Pad fades in, low volume |
| 0.0 | 0 | SFX | Dust hiss starts |
| 0.5 | 15 | Voice | Line 1 starts ("Mars. Dust, craters...") |
| 4.0 | 120 | Music | Pulse begins, low |
| 8.0 | 240 | Voice | Line 2 starts ("How do you plan...") |
| 8.0 | 240 | Music | Motif entry at low volume |
| 16.0 | 480 | Voice | Line 3 starts (energetic) |
| 16.0 | 480 | Music | Pulse on the beat, rising |
| 22.0 | 660 | Music | Brief lift before route ends |
| 28.0 | 840 | Voice | Line 4 starts (steady) |
| 28.0 | 840 | Music | Pulse reduces to light rhythm |
| 28.0 to 38.0 | 840 to 1140 | SFX | One soft tick per weather cell |
| 38.0 | 1140 | Voice | Line 5 starts (peak) |
| 38.0 | 1140 | Music | Full mix, peak |
| 38.0 to 40.0 | 1140 to 1200 | Music | Speed-ramp swell |
| 40.0 to 48.0 | 1200 to 1440 | SFX | Clean tone on each counter stop |
| 48.0 | 1440 | Voice | Line 6 starts (honesty) |
| 48.0 | 1440 | Music | Drops to near-silence, room tone only |
| 55.0 | 1650 | Voice | Line 7 starts (close) |
| 55.0 | 1650 | Music | Motif returns, resolve |
| 59.0 | 1770 | Music | Fade out over the last second |
| 60.0 | 1800 | All | End |

## Ducking
- Music ducks 8 to 10 dB for every voice line, with a 0.3 s attack and a 0.5 s release.

## Subtitle timing
- Arabic subtitles follow the voice-line times in `04_SCRIPT/SUBTITLES_AR.md`. Exported as `marswalk-intelligence-60s.ar.srt`.
