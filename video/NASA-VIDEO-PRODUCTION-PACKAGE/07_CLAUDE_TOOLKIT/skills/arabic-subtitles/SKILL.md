---
name: arabic-subtitles
description: Places Arabic subtitles correctly in the MarsWalk video: right-to-left text, timing from the subtitle file, legible font, and an exported SRT file. Use when adding or changing subtitles.
---

# Arabic subtitles

## When to use
Adding Arabic subtitles to the video or exporting an SRT.

## Source
Use `04_SCRIPT/SUBTITLES_AR.md` only. Do not edit the translation. If a translation problem is found, report it.

## Steps
1. Parse the subtitle table into timed entries (start, end, text).
2. Render each subtitle in a container with `dir="rtl"`, using an Arabic font (Noto Sans Arabic, OFL).
3. Position the subtitle at the bottom centre, 80 px from the bottom edge, with a dark 70% panel behind it for legibility.
4. Max two lines, max 42 characters per line.
5. Export `out/marswalk-intelligence-60s.ar.srt` in standard SRT format, with UTF-8 encoding.

## Checks
- Every subtitle appears and disappears at the times in the source table.
- The honesty subtitle (line 6) is visible and not covered by any element.
- Numbers and English words (for example "GO", "MarsWalk Intelligence") render correctly inside RTL text.
