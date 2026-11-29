"""Generate the English voice-over for MarsWalk60 (Kokoro-82M TTS, voice af_heart).

Licences: Kokoro-82M weights Apache-2.0 (model_quantized.onnx, redistributed
unchanged by the npm package kokoro-q8-shards@1.0.0; sha256 of the joined file
fbae9257e1e05ffc727e951ef9b9c98418e6d79f1c9b6b13bd59f5c9028a1478); voice
embeddings from the npm package kokoro-js@1.2.1 (Apache-2.0); runtime
kokoro-onnx (PyPI, MIT) + onnxruntime (MIT).

Setup (outside the repo):
    npm install --onnxruntime-node-install-cuda=skip kokoro-js@1.2.1 kokoro-q8-shards@1.0.0
    cat node_modules/kokoro-q8-shards/kokoro-q8.part{0..5}.bin > kokoro-q8.onnx
    pip install kokoro-onnx soundfile scipy pyloudnorm
Run:
    python video/scripts/make_voiceover.py <kokoro-q8.onnx> <kokoro-js voices dir>

Each line of 04_SCRIPT/SCRIPT_EN.md is spoken phrase by phrase (text is not
changed); the phrase start times are written to src/data/voiceover.json so
on-screen labels appear exactly when the voice names them.
"""
from __future__ import annotations

import glob
import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import pyloudnorm as pyln
import soundfile as sf
from scipy.signal import resample_poly

REPO = Path(__file__).resolve().parents[2]
OUT_AUDIO = REPO / "video/public/assets/audio"
OUT_JSON = REPO / "video/src/data/voiceover.json"
VOICE = "af_heart"  # female, US English, one voice for the whole film
SR_TTS = 24000
SR_OUT = 48000
TARGET_LUFS = -16.0

# Pronunciation (VOICE_DIRECTION.md): "Jezero" JEZ-eh-roh; "MarsWalk" one word,
# stress on "Walk"; EVA and CRISM are not spoken in this script.
PHONEME_FIXES = [
    ("dʒɛzˈɪɹoʊ", "dʒˈɛzəɹoʊ"),
    ("mˈɑːɹz wˈɔːk", "mɑːɹzwˈɔːk"),
]

# (line id, start second from AUDIO_TIMELINE.md, latest end second, speed,
#  [(phrase, pause after in s)])
LINES = [
    (1, 0.5, 7.7, 0.80, [("Mars.", 0.6), ("Dust, craters, and a horizon no human has walked yet.", 0.0)]),
    (2, 8.0, 15.7, 0.62, [("How do you plan a human journey", 0.18), ("across a world we barely know?", 0.0)]),
    (3, 16.0, 27.7, 1.02, [
        ("MarsWalk Intelligence reads the terrain of Jezero Crater,", 0.25),
        ("from orbital imagery down to a twenty-metre grid,", 0.25),
        ("and finds a walkable route.", 0.0)]),
    (4, 28.0, 37.7, 0.77, [
        ("Then it reads the weather hour by hour,", 0.25),
        ("and finds the window where the walk is safe:", 0.3),
        ("GO,", 0.14), ("CAUTION,", 0.14), ("or NO-GO.", 0.0)]),
    (5, 38.0, 47.7, 0.96, [
        ("It estimates the walking time,", 0.2),
        ("the suit time,", 0.2),
        ("and the oxygen the walk will cost,", 0.25),
        ("before anyone steps outside.", 0.0)]),
    (6, 48.0, 54.7, 1.04, [
        ("This is an experimental prototype.", 0.24),
        ("It is not flight-certified,", 0.1),
        ("and it is not validated against astronaut data.", 0.0)]),
    (7, 55.0, 59.65, 1.15, [
        ("MarsWalk Intelligence.", 0.14), ("Red Horizon Pioneers.", 0.18),
        ("Plan the route.", 0.1), ("Find the window.", 0.0)]),
]


def load_kokoro(model, voices_dir):
    from kokoro_onnx import Kokoro
    npz = Path(model).with_name("voices-kokoro-js.npz")
    if not npz.exists():
        voices = {os.path.basename(f)[:-4]: np.fromfile(f, "<f4").reshape(-1, 1, 256)
                  for f in sorted(glob.glob(os.path.join(voices_dir, "*.bin")))}
        np.savez(npz, **voices)
    return Kokoro(model, str(npz))


def trim(x, thresh=0.004):
    idx = np.where(np.abs(x) > thresh)[0]
    if len(idx) == 0:
        return x
    a = max(0, idx[0] - int(0.015 * SR_TTS))
    b = min(len(x), idx[-1] + int(0.05 * SR_TTS))
    return x[a:b]


def main(model, voices_dir):
    k = load_kokoro(model, voices_dir)
    OUT_AUDIO.mkdir(parents=True, exist_ok=True)
    meter = pyln.Meter(SR_OUT)
    lines_out = []
    rendered = []
    for line_id, start, latest_end, speed, phrases in LINES:
        chunks, cues, t = [], [], 0.0
        for text, pause in phrases:
            ph = k.tokenizer.phonemize(text, "en-us")
            for a, b in PHONEME_FIXES:
                ph = ph.replace(a, b)
            audio, sr = k.create(ph, voice=VOICE, speed=speed, is_phonemes=True)
            assert sr == SR_TTS
            audio = trim(audio.astype(np.float32))
            cues.append({"text": text, "phonemes": ph, "start_s": round(t, 3), "end_s": round(t + len(audio) / SR_TTS, 3)})
            chunks.append(audio)
            t += len(audio) / SR_TTS
            if pause > 0:
                chunks.append(np.zeros(int(pause * SR_TTS), np.float32))
                t += pause
        y = resample_poly(np.concatenate(chunks), SR_OUT, SR_TTS).astype(np.float32)
        dur = len(y) / SR_OUT
        assert start + dur <= latest_end + 1e-6, f"line {line_id} too long: {dur:.2f}s from {start}s"
        rendered.append((line_id, y))
        lines_out.append({"id": line_id, "start_s": start, "duration_s": round(dur, 3), "speed": speed,
                          "words": sum(len(p[0].split()) for p in phrases),
                          "wpm": round(sum(len(p[0].split()) for p in phrases) / dur * 60, 1), "cues": cues})
        print(f"line {line_id}: {dur:.2f}s from {start}s -> ends {start + dur:.2f}s, {lines_out[-1]['wpm']} wpm")
    # Voice processing on the whole 60 s voice timeline (one chain for every
    # line): gentle compression, peak limiter, then two-pass loudnorm to
    # -16 LUFS integrated / -1.5 dBTP (VOICE_DIRECTION: mastered to -16 LUFS).
    timeline = np.zeros(int(60 * SR_OUT), np.float32)
    for (line_id, y), info in zip(rendered, lines_out):
        a = int(round(info["start_s"] * SR_OUT))
        timeline[a:a + len(y)] += y
    with tempfile.TemporaryDirectory() as td:
        raw, out = os.path.join(td, "raw.wav"), os.path.join(td, "out.wav")
        sf.write(raw, timeline, SR_OUT, subtype="FLOAT")
        chain = "acompressor=threshold=-22dB:ratio=3:attack=5:release=80:makeup=2,alimiter=limit=0.5:attack=3:release=60:level=false"
        meas = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", raw, "-af",
                               chain + ",loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
                              capture_output=True, text=True).stderr
        js = json.loads(meas[meas.rindex("{"):meas.rindex("}") + 1])
        ln = (f"loudnorm=I=-16:TP=-1.5:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:"
              f"measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true")
        subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", raw, "-af",
                        chain + "," + ln + ",aresample=48000", "-ar", "48000", "-c:a", "pcm_f32le", out], check=True)
        processed, sr = sf.read(out, dtype="float32")
        assert sr == SR_OUT
    lufs = meter.integrated_loudness(processed)
    peak = float(np.abs(processed).max())
    print(f"voice timeline: {lufs:.2f} LUFS, sample peak {20 * np.log10(peak):.2f} dBFS")
    assert abs(lufs - TARGET_LUFS) < 0.6 and peak < 0.89
    for info in lines_out:
        a = int(round(info["start_s"] * SR_OUT))
        b = a + int(round(info["duration_s"] * SR_OUT))
        sf.write(OUT_AUDIO / f"vo-line-{info['id']}.wav", processed[a:b], SR_OUT, subtype="PCM_24")
    OUT_JSON.write_text(json.dumps({"voice": VOICE, "engine": "Kokoro-82M (q8 ONNX) via kokoro-onnx",
                                    "loudness_lufs": round(lufs, 2), "lines": lines_out}, indent=1, ensure_ascii=False))
    print("wrote", OUT_JSON)

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
