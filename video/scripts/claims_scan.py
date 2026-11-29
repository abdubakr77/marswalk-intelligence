"""project-claims-check helper: scans every on-screen string (src/), the voice
script (src/data/voiceover.json) and the subtitles for blocked claims and for
the reference numbers. Prints a report; exit code 1 if a blocked term is found.
Run: python3 video/scripts/claims_scan.py
"""
import json
import re
import sys
from pathlib import Path

V = Path(__file__).resolve().parents[1]
texts = []
for f in sorted((V / "src").rglob("*.tsx")) + sorted((V / "src").rglob("*.ts")):
    for i, line in enumerate(f.read_text(encoding="utf-8").splitlines(), 1):
        s = line.strip()
        if s.startswith("//") or s.startswith("*") or s.startswith("/*"):
            continue
        for m in re.findall(r"'([^']{3,})'|\"([^\"]{3,})\"|>([^<>{}]{3,})<|`([^`]{3,})`", s):
            t = next(x for x in m if x)
            if re.search(r"[A-Za-z]{3}", t) and not re.match(r"^[a-z]+[A-Z/.-]|^assets/|^#|^rgba|^\.\.?/|px|^\$\{", t):
                texts.append((f"{f.relative_to(V)}:{i}", t))
vo = json.loads((V / "src/data/voiceover.json").read_text(encoding="utf-8"))
for l in vo["lines"]:
    texts.append((f"voice line {l['id']}", " ".join(c["text"] for c in l["cues"])))
for c in json.loads((V / "src/data/subtitles.json").read_text(encoding="utf-8")):
    texts.append((f"subtitle {c['id']}", " ".join(c["lines"])))

BLOCKED = [r"\bcertified\b", r"\bvalidated\b", r"\boperational\b", r"mission[- ]ready", r"\bapproved\b",
           r"mineral", r"signs? of life", r"biosignature", r"weather (changes|affects) (energy|oxygen)", r"\bNASA logo"]
ALLOWED_NEGATION = re.compile(r"\bnot (flight-)?(certified|validated)|Not (flight-)?(certified|validated)", re.I)
fail = False
for loc, t in texts:
    for b in BLOCKED:
        if re.search(b, t, re.I) and not ALLOWED_NEGATION.search(t):
            print(f"BLOCKED  {loc}: {t!r} ({b})")
            fail = True
# Reference numbers (project-claims-check step 4) against src/data/facts.ts
facts = (V / "src/data/facts.ts").read_text(encoding="utf-8")
REF = {"distanceKm": "7.81", "points": "292", "gridM": "20", "maxSlopeDeg": "20", "durationH": "3.09",
       "suitTimePct": "36.4", "oxygenL": "322", "hours": "3.1", "sol": "24[01]"}
for k, v in REF.items():
    m = re.search(rf"{k}: ({v})\b", facts)
    print(f"facts.ts {k} = {m.group(1) if m else '??'} ({'OK' if m else 'MISMATCH'})")
    fail |= m is None
for k, v in {"start": "'09:00'", "end": "'13:00'", "time": "'22:36'"}.items():
    ok = f"{k}: {v}" in facts
    print(f"facts.ts {k} = {v} ({'OK' if ok else 'MISMATCH'})")
    fail |= not ok
print("FAIL" if fail else "PASS: no blocked claim found")
sys.exit(1 if fail else 0)
