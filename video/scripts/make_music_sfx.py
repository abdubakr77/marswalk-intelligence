"""Original music and sound effects for MarsWalk60, synthesised in code
(no samples, no third-party audio). Deterministic (seeded).

Run:  python video/scripts/make_music_sfx.py      (needs numpy, scipy, soundfile, pyloudnorm)

Music follows 06_AUDIO/AUDIO_TIMELINE.md (times in seconds):
  0  pad fades in, low            4  pulse begins, low
  8  motif enters, low            16 pulse on the beat, rising
  22 brief lift                   28 pulse reduces to a light rhythm
  38 full mix (peak)              38-40 speed-ramp swell
  48 drop to near-silence         55 motif returns, resolve
  59 fade out over the last second
120 BPM (one bar = 2 s), so every timeline event lands on a bar line.
Key: D minor; final chord D5(add9) with an F# in the motif (warm resolve).
The music is written unducked; ducking under the voice is done in Remotion.

Sound effects (AUDIO_DIRECTION.md): dust hiss (S01-S03), one soft tick per
weather cell (S04), a clean tone when each counter stops (S05), room tone (S06).
"""
from __future__ import annotations

import json
from pathlib import Path

import numpy as np
import pyloudnorm as pyln
import soundfile as sf
from scipy.signal import butter, fftconvolve, sosfilt

REPO = Path(__file__).resolve().parents[2]
OUT = REPO / "video/public/assets/audio"
SR = 48000
DUR = 60.0
N = int(SR * DUR)
T = np.arange(N) / SR
BEAT = 0.5
rng = np.random.default_rng(20261129)


def hz(note: str) -> float:
    names = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}
    name, octave = note[:-1], int(note[-1])
    return 440.0 * 2 ** ((names[name] + 12 * (octave + 1) - 69) / 12)


def env_curve(points):
    """Piecewise-linear curve over the whole timeline: [(t, value), ...]."""
    ts, vs = zip(*points)
    return np.interp(T, ts, vs)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, "low", fs=SR, output="sos"), x, axis=0)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, "high", fs=SR, output="sos"), x, axis=0)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], "band", fs=SR, output="sos"), x, axis=0)


def saw(freq, t, phase=0.0):
    return 2.0 * ((freq * t + phase) % 1.0) - 1.0


def reverb_ir(seconds=3.2, decay=2.6):
    n = int(seconds * SR)
    t = np.arange(n) / SR
    ir = rng.standard_normal((n, 2)) * np.exp(-decay * t)[:, None]
    ir = lp(ir, 5200)
    ir[: int(0.012 * SR)] *= np.linspace(0, 1, int(0.012 * SR))[:, None]
    return ir / np.sqrt((ir ** 2).sum(axis=0))


IR = reverb_ir()


def add_reverb(x, wet):
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    w = np.stack([fftconvolve(x[:, c], IR[:, c])[: len(x)] for c in range(2)], axis=1)
    return x + wet * w


# ---------------------------------------------------------------- pad
CHORDS = [  # (start s, notes) - two bars (4 s) per chord
    (0, ["D3", "A3", "E4", "F4", "C5"]),   # Dm9
    (4, ["Bb2", "F3", "A3", "D4", "F4"]),  # Bbmaj7
    (8, ["G2", "D3", "Bb3", "F4", "A4"]),  # Gm9
    (12, ["A2", "E3", "A3", "D4", "E4"]),  # Asus4
    (16, ["D3", "A3", "E4", "F4", "C5"]),
    (20, ["Bb2", "F3", "A3", "D4", "F4"]),
    (24, ["G2", "D3", "Bb3", "F4", "A4"]),
    (28, ["A2", "E3", "A3", "C#4", "E4"]),  # A major (dominant) under the weather beat
    (32, ["D3", "A3", "E4", "F4", "C5"]),
    (36, ["Bb2", "F3", "A3", "D4", "F4"]),
    (40, ["G2", "D3", "Bb3", "F4", "A4"]),
    (44, ["A2", "E3", "A3", "C#4", "E4"]),
    (48, ["D2", "A2"]),                     # near-silence drone (honesty)
    (55, ["D3", "A3", "E4", "A4", "D5"]),   # D5(add9): resolve
]


def pad():
    out = np.zeros((N, 2))
    for i, (start, notes) in enumerate(CHORDS):
        end = CHORDS[i + 1][0] if i + 1 < len(CHORDS) else DUR
        a, b = int(start * SR), int(min(DUR, end + 1.2) * SR)  # 1.2 s overlap for smooth changes
        t = T[a:b] - start
        seg = np.zeros((b - a, 2))
        for n in notes:
            f = hz(n)
            for c, det in enumerate((-0.0035, 0.0035)):
                v = saw(f * (1 + det), t, 0.13 * c) + 0.6 * saw(f * (1 - det * 0.5), t, 0.41) + 0.3 * np.sin(2 * np.pi * f * t)
                seg[:, c] += v
        att = np.clip(t / 1.4, 0, 1)
        rel = np.clip((end + 1.2 - start - t) / 1.2, 0, 1)
        seg *= (att * rel)[:, None] / len(notes)
        out[a:b] += seg
    return out


# ---------------------------------------------------------------- pulse / kick
def pulse():
    """Eighth-note bass pulse on the chord root."""
    out = np.zeros(N)
    roots = {0: "D2", 4: "Bb1", 8: "G1", 12: "A1"}
    for k in range(int(DUR / (BEAT / 2))):
        t0 = k * BEAT / 2
        if t0 >= 48:
            break
        block = int(t0 // 4) % 4 * 4
        f = hz(roots[block])
        a = int(t0 * SR)
        n = int(0.22 * SR)
        t = np.arange(n) / SR
        e = np.exp(-t * 16) * np.clip(t / 0.004, 0, 1)
        out[a:a + n] += (np.sign(np.sin(2 * np.pi * f * t)) * 0.5 + saw(f, t)) * e
    return lp(out, 520, 2)


def kick():
    out = np.zeros(N)
    for k in range(int(DUR / BEAT)):
        t0 = k * BEAT
        if not (16 <= t0 < 28 or 38 <= t0 < 48):
            continue
        a = int(t0 * SR)
        n = int(0.35 * SR)
        t = np.arange(n) / SR
        f = 42 + 70 * np.exp(-t * 30)
        out[a:a + n] += np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)
    return out


def arp():
    """Sixteenth-note arpeggio, only at the peak (S05)."""
    out = np.zeros(N)
    seq = {40: ["G4", "Bb4", "D5", "F5"], 44: ["A4", "C#5", "E5", "A5"]}
    for k in range(int(DUR / (BEAT / 4))):
        t0 = k * BEAT / 4
        if not (40 <= t0 < 48):
            continue
        notes = seq[40 if t0 < 44 else 44]
        f = hz(notes[k % 4])
        a, n = int(t0 * SR), int(0.18 * SR)
        t = np.arange(n) / SR
        out[a:a + n] += (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 22)
    return out


# ---------------------------------------------------------------- motif (bell)
def bell(f, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    mod = 1.4 * np.exp(-t * 3.5) * np.sin(2 * np.pi * f * 2.0 * t)
    return np.sin(2 * np.pi * f * t + mod) * np.exp(-t * 2.2) * np.clip(t / 0.006, 0, 1)


MOTIF = [(0.0, "A4", 1.2), (0.5, "D5", 1.2), (1.0, "E5", 1.2), (1.5, "F5", 2.2), (2.5, "E5", 2.6)]
MOTIF_RESOLVE = [(0.0, "A4", 1.2), (0.5, "D5", 1.2), (1.0, "E5", 1.2), (1.5, "F#5", 3.2)]


def motif(start, notes, gain):
    out = np.zeros(N)
    for off, note, d in notes:
        a = int((start + off) * SR)
        b = bell(hz(note), d)
        out[a:a + len(b)] += gain * b[: max(0, N - a)]
    return out


# ---------------------------------------------------------------- swells
def noise_swell(t_start, t_peak, t_end, lo=300, hi=6000):
    n = rng.standard_normal(N)
    shaped = bp(n, lo, hi)
    e = np.zeros(N)
    up = (T >= t_start) & (T < t_peak)
    e[up] = ((T[up] - t_start) / (t_peak - t_start)) ** 2.2
    dn = (T >= t_peak) & (T < t_end)
    e[dn] = 1 - (T[dn] - t_peak) / (t_end - t_peak)
    return shaped * e


def build_music():
    p = pad()
    dark, bright = lp(p, 650), lp(p, 3200)
    brightness = env_curve([(0, 0), (16, 0.15), (21, 0.35), (22.5, 0.7), (24, 0.35), (28, 0.2), (38, 0.5), (40, 0.95), (48, 0.9), (48.5, 0), (55, 0.25), (60, 0.25)])[:, None]
    padmix = dark * (1 - brightness) + bright * brightness
    pad_gain = env_curve([(0, 0), (3, 0.55), (16, 0.7), (28, 0.6), (38, 0.8), (48, 0.85), (48.6, 0.05), (55, 0.05), (56, 0.7), (59, 0.7), (60, 0)])
    puls = pulse() * env_curve([(0, 0), (4, 0), (4.5, 0.25), (16, 0.3), (16.2, 0.6), (22, 0.75), (28, 0.75), (28.3, 0.35), (38, 0.35), (38.2, 0.9), (48, 0.9), (48.2, 0), (60, 0)])
    kik = kick() * env_curve([(0, 0.6), (22, 0.7), (28, 0.7), (38, 0.9), (48, 0.9), (60, 0)])
    arps = arp() * 0.35
    mot = motif(8.0, MOTIF, 0.22) + motif(40.0, MOTIF, 0.5) + motif(55.0, MOTIF_RESOLVE, 0.42)
    swell = 0.10 * noise_swell(20.6, 22.0, 22.6) + 0.16 * noise_swell(38.0, 40.0, 40.4, 200, 8000)
    mono = puls * 0.55 + kik * 0.8 + arps + mot + swell
    music = padmix * pad_gain[:, None] * 0.9 + np.stack([mono, mono], axis=1)
    music = add_reverb(music, 0.35)
    # Section balance (energy curve of CREATIVE_BIBLE): quiet S01, building S02,
    # energetic S03, steady S04, peak S05, near-silence S06, resolve S07.
    section = env_curve([(0, 1.0), (7.5, 1.0), (8.5, 1.32), (15.5, 1.32), (16.2, 1.75), (27.5, 1.75), (28.3, 1.55),
                         (37.5, 1.55), (38.5, 1.0), (59.0, 1.0), (60, 0)])
    music *= section[:, None]
    return music


# ---------------------------------------------------------------- sfx
def sfx_dust():
    n = rng.standard_normal((int(29 * SR), 2))
    x = bp(n, 900, 7000) * 0.5 + lp(n, 400) * 0.6
    t = np.arange(len(x)) / SR
    wobble = 0.75 + 0.25 * np.sin(2 * np.pi * 0.07 * t + 1.3) * np.sin(2 * np.pi * 0.023 * t)
    fade = np.clip(t / 1.5, 0, 1) * np.clip((28.6 - t) / 2.0, 0, 1)
    return x * (wobble * fade)[:, None]


def sfx_tick():
    n = int(0.06 * SR)
    t = np.arange(n) / SR
    click = bp(rng.standard_normal(n), 1800, 6000) * np.exp(-t * 260)
    ping = np.sin(2 * np.pi * 2350 * t) * np.exp(-t * 90) * 0.35
    return lp(click + ping, 9000)


def sfx_tone():
    n = int(0.9 * SR)
    t = np.arange(n) / SR
    f = hz("A5")
    x = (np.sin(2 * np.pi * f * t) + 0.18 * np.sin(2 * np.pi * 2 * f * t)) * np.exp(-t * 5.5) * np.clip(t / 0.004, 0, 1)
    return add_reverb(np.concatenate([x, np.zeros(int(0.6 * SR))]), 0.25)[: n]


def sfx_room():
    n = int(7.5 * SR)
    x = lp(rng.standard_normal((n, 2)), 260) + 0.15 * bp(rng.standard_normal((n, 2)), 400, 2500)
    t = np.arange(n) / SR
    return x * (np.clip(t / 0.8, 0, 1) * np.clip((7.5 - t) / 0.8, 0, 1))[:, None]


def normalize(x, lufs, meter, window=None):
    ref = x if window is None else x[int(window[0] * SR): int(window[1] * SR)]
    g = 10 ** ((lufs - meter.integrated_loudness(ref)) / 20)
    return x * g


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    meter = pyln.Meter(SR)
    music = build_music()
    # Peak section (S05, 40-48 s, unducked) at -14 LUFS (AUDIO_DIRECTION mix target).
    music = normalize(music, -14.0, meter, window=(40, 48))
    peak = np.abs(music).max()
    if peak > 0.84:
        music *= 0.84 / peak
    sf.write(OUT / "music.wav", music.astype(np.float32), SR, subtype="PCM_24")
    m = pyln.Meter(SR, block_size=3.0)
    report = {"music_peak_dbfs": round(20 * np.log10(np.abs(music).max()), 2)}
    for name, (a, b) in {"S01": (0, 8), "S02": (8, 16), "S03": (16, 28), "S04": (28, 38), "S05": (38, 48), "S06": (48.5, 55), "S07": (55, 59)}.items():
        report[f"music_{name}_lufs"] = round(m.integrated_loudness(music[int(a * SR): int(b * SR)]), 1)
    # SFX at their targets: hiss very low, tick / tone around -24 LUFS short-term.
    dust = normalize(sfx_dust(), -33.0, meter)
    sf.write(OUT / "sfx-dust.wav", dust.astype(np.float32), SR, subtype="PCM_16")
    tick = sfx_tick()
    ticks48 = np.zeros(int(5 * SR))
    for i in range(48):
        a = int(i * 0.104 * SR)
        ticks48[a:a + len(tick)] += tick
    g = 10 ** ((-26.0 - meter.integrated_loudness(ticks48)) / 20)
    sf.write(OUT / "sfx-tick.wav", (tick * g).astype(np.float32), SR, subtype="PCM_24")
    tone = sfx_tone()  # stereo
    tone_ctx = np.concatenate([tone, np.zeros((SR, 2))])  # measure with 1 s of silence after
    g = 10 ** ((-24.0 - meter.integrated_loudness(tone_ctx)) / 20)
    sf.write(OUT / "sfx-tone.wav", (tone * g).astype(np.float32), SR, subtype="PCM_24")
    room = normalize(sfx_room(), -45.0, meter)
    sf.write(OUT / "sfx-room.wav", room.astype(np.float32), SR, subtype="PCM_16")
    print(json.dumps(report, indent=1))


if __name__ == "__main__":
    main()
