---
name: voiceover-audio-sync
description: Places the English voice-over, music, and sound effects on the MarsWalk timeline, with ducking and the target loudness. Use when adding or mixing any audio.
---

# Voice-over and audio sync

## When to use
Adding the voice, the music, or sound effects, or checking the mix.

## Source
- Timings: `06_AUDIO/AUDIO_TIMELINE.md`.
- Mix targets and sound design: `06_AUDIO/AUDIO_DIRECTION.md`.
- Voice delivery: `04_SCRIPT/VOICE_DIRECTION.md`.

## Steps
1. Place each voice line with `<Audio>` at its start frame.
2. Place music as one track, with volume set by frame (see the energy levels in the timeline).
3. Apply ducking: music volume drops 8 to 10 dB during each voice line, 0.3 s attack, 0.5 s release.
4. Place sound effects at their listed frames only.
5. Master to -16 LUFS integrated, true peak -1.0 dBTP.

## Checks
- The voice never sounds louder or more excited than the music in the honesty scene.
- No sound effect plays during a voice line.
- Music ends with a fade in the last second.
