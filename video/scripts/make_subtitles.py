"""Build the Arabic subtitle cues (burned-in) and the SRT from one source.

Source text: NASA-VIDEO-PRODUCTION-PACKAGE/04_SCRIPT/SUBTITLES_AR.md (unchanged).
Rules (arabic-subtitles skill): max 2 lines, max 42 Arabic characters per line.
Cues 3, 5, 7 are shown in two consecutive parts, split at a clause boundary and
timed to the voice phrase (src/data/voiceover.json): 3 and 5 do not fit two
lines of 42 characters; 7 would otherwise break "Red Horizon Pioneers" across
two lines. Each table row still starts and ends at its own table times.

Writes: src/data/subtitles.json, public/assets/subtitles/<name>.ar.srt,
        out/<name>.ar.srt (UTF-8)
Run:    python video/scripts/make_subtitles.py
"""
from __future__ import annotations

import json
import re
import unicodedata
from pathlib import Path

VIDEO = Path(__file__).resolve().parents[1]
SRC = VIDEO / "NASA-VIDEO-PRODUCTION-PACKAGE/04_SCRIPT/SUBTITLES_AR.md"
VO = VIDEO / "src/data/voiceover.json"
NAME = "marswalk-intelligence-60s.ar.srt"
FPS = 30
MAX_CHARS, MAX_LINES = 42, 2

# Layout per table row: list of parts; each part = (lines, start, end).
# Start / end: ("table", which) or ("vo", line, phrase index).
LAYOUT = {
    1: [(["المريخ. غبار، وفوهات،", "وأفق لم يمشِ عليه إنسان بعد."], None, None)],
    2: [(["كيف تخطط لرحلة بشرية عبر", "عالم لا نعرفه إلا قليلاً؟"], None, None)],
    3: [(["تقرأ MarsWalk Intelligence", "تضاريس فوهة جيزيرو،"], None, ("vo", 3, 1)),
        (["من الصور المدارية حتى شبكة بحجم", "عشرين متراً، وتجد مساراً قابلاً للمشي."], ("vo", 3, 1), None)],
    4: [(["ثم تقرأ الطقس ساعة بساعة، وتجد النافذة", "الآمنة للمشي: مناسب، أو حذر، أو غير مناسب."], None, None)],
    5: [(["تقدّر زمن المشي، وزمن بدلة الفضاء،"], None, ("vo", 5, 2)),
        (["والأكسجين الذي سيستهلكه المشي،", "قبل أن يخرج أحد."], ("vo", 5, 2), None)],
    6: [(["هذا نموذج تجريبي. ليس معتمداً للطيران،", "ولم يتم التحقق منه ببيانات رواد الفضاء."], None, None)],
    7: [(["MarsWalk Intelligence.", "فريق Red Horizon Pioneers."], None, ("vo", 7, 2)),
        (["خطط للمسار، واعثر على النافذة."], ("vo", 7, 2), None)],
}


def visible_len(s: str) -> int:
    return sum(1 for ch in s if unicodedata.category(ch) != "Mn")


def srt_time(frame: int) -> str:
    ms = round(frame * 1000 / FPS)
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def main():
    rows = {}
    for line in SRC.read_text(encoding="utf-8").splitlines():
        if re.match(r"^\| \d", line):
            n, a, b, text = [c.strip() for c in line.strip().strip("|").split("|")]
            rows[int(n)] = (float(a.split()[0]), float(b.split()[0]), text)
    assert sorted(rows) == list(range(1, 8)), rows.keys()
    vo = {l["id"]: l for l in json.loads(VO.read_text(encoding="utf-8"))["lines"]}

    def vo_frame(line, cue):
        l = vo[line]
        return round((l["start_s"] + l["cues"][cue]["start_s"]) * FPS)

    cues = []
    for n in range(1, 8):
        t0, t1, text = rows[n]
        parts = LAYOUT[n]
        joined = " ".join(" ".join(lines) for lines, _, _ in parts)
        assert joined == text, f"row {n}: subtitle text differs from SUBTITLES_AR.md\n{joined}\n{text}"
        for k, (lines, a, b) in enumerate(parts):
            assert 1 <= len(lines) <= MAX_LINES, (n, lines)
            for l in lines:
                assert visible_len(l) <= MAX_CHARS, (n, l, visible_len(l))
            start = round(t0 * FPS) if a is None else vo_frame(a[1], a[2])
            end = round(t1 * FPS) if b is None else vo_frame(b[1], b[2])
            assert end > start
            cues.append({"id": f"{n}{'ab'[k] if len(parts) > 1 else ''}", "source": n, "start": start, "end": end, "lines": lines})
    for prev, cur in zip(cues, cues[1:]):
        assert prev["end"] <= cur["start"], (prev["id"], cur["id"])
    (VIDEO / "src/data/subtitles.json").write_text(json.dumps(cues, ensure_ascii=False, indent=1), encoding="utf-8")
    srt = "\n".join(
        f"{i}\n{srt_time(c['start'])} --> {srt_time(c['end'])}\n" + "\n".join(c["lines"]) + "\n" for i, c in enumerate(cues, 1)
    )
    for out in (VIDEO / "public/assets/subtitles" / NAME, VIDEO / "out" / NAME):
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(srt, encoding="utf-8")
    for c in cues:
        print(c["id"], srt_time(c["start"]), "->", srt_time(c["end"]), [visible_len(l) for l in c["lines"]])


if __name__ == "__main__":
    main()
