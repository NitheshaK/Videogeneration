#!/usr/bin/env python3
"""Build mastered stereo audio mix for Kukke Sri Subrahmanya (76.199s)
+ representative preview excerpt (16.10s - 26.50s).
Preserves inputs/voiceover.mp3 untouched (content, speed, length) and layers:
- Subtle Western Ghats monsoon rain bed
- Soft Kumaradhara stream shimmer (boosted during water scenes)
- Warm sacred D-minor/major tanpura drone
- Synced SFX: soft temple bell, distant thunder rumble, eagle wing whoosh, Vel water shimmer
"""
from pathlib import Path
import numpy as np
from scipy import signal
import subprocess
import wave

ROOT = Path(__file__).resolve().parent.parent
VO_PATH = ROOT / "inputs" / "voiceover.mp3"
OUT_FULL = ROOT / "source" / "mix_full.wav"
OUT_PREV = ROOT / "source" / "mix_preview_16.10s_26.50s.wav"

SR = 44100


def load_vo_mono(path: Path) -> np.ndarray:
    tmp = ROOT / "source" / "_vo_tmp.wav"
    subprocess.run(
        ["ffmpeg", "-y", "-i", str(path), "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", str(tmp)],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    with wave.open(str(tmp), "rb") as wf:
        raw = wf.readframes(wf.getnframes())
    tmp.unlink(missing_ok=True)
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0


def save_stereo_wav(path: Path, left: np.ndarray, right: np.ndarray):
    stereo = np.stack([np.clip(left, -0.98, 0.98), np.clip(right, -0.98, 0.98)], axis=-1)
    pcm = (stereo * 32767.0).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


def butter_band(x, lo, hi, order=3):
    sos = signal.butter(order, [lo / (SR / 2), hi / (SR / 2)], btype="bandpass", output="sos")
    return signal.sosfilt(sos, x)


def butter_low(x, hi, order=3):
    sos = signal.butter(order, hi / (SR / 2), btype="lowpass", output="sos")
    return signal.sosfilt(sos, x)


def temple_bell(dur=4.5, base=293.66):
    # Warm D4 bronze bell partials
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    sig = (
        0.55 * np.sin(2 * np.pi * base * t) * np.exp(-t * 1.1)
        + 0.25 * np.sin(2 * np.pi * (base * 2.0) * t) * np.exp(-t * 1.8)
        + 0.14 * np.sin(2 * np.pi * (base * 2.756) * t) * np.exp(-t * 2.4)
        + 0.08 * np.sin(2 * np.pi * (base * 4.07) * t) * np.exp(-t * 3.5)
    )
    return sig * (1.0 - np.exp(-t * 180.0))


def wing_whoosh(dur=1.4):
    rng = np.random.default_rng(42)
    n = int(SR * dur)
    noise = rng.standard_normal(n).astype(np.float32)
    filt = butter_band(noise, 140, 1200, order=2)
    env = np.sin(np.linspace(0, np.pi, n)) ** 1.6
    return filt * env * 0.45


def thunder_roll(dur=3.8, seed=7):
    rng = np.random.default_rng(seed)
    n = int(SR * dur)
    noise = rng.standard_normal(n).astype(np.float32)
    rumble = butter_low(noise, 130, order=3)
    t = np.linspace(0, 1, n)
    env = np.exp(-((t - 0.18) ** 2) / 0.025) * 0.65 + np.exp(-((t - 0.55) ** 2) / 0.07) * 0.35
    return rumble * env * 2.2


def add_at(buf, clip, start_s, gain=1.0):
    i0 = int(start_s * SR)
    if i0 >= len(buf) or i0 < 0:
        return
    i1 = min(len(buf), i0 + len(clip))
    buf[i0:i1] += clip[: i1 - i0] * gain


def main():
    vo = load_vo_mono(VO_PATH)
    n = len(vo)
    dur = n / SR
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(2026)

    # 1. Sacred subtle tanpura / temple drone (D2 + A2 + D3 gentle breathing)
    lfo = 0.85 + 0.15 * np.sin(2 * np.pi * 0.09 * t)
    drone = (
        0.50 * np.sin(2 * np.pi * 73.42 * t)
        + 0.32 * np.sin(2 * np.pi * 110.00 * t + 0.4)
        + 0.18 * np.sin(2 * np.pi * 146.83 * t + 1.1)
    ) * lfo
    drone_l = drone * 0.055
    drone_r = (
        0.50 * np.sin(2 * np.pi * 73.42 * t + 0.25)
        + 0.32 * np.sin(2 * np.pi * 110.22 * t + 0.9)
        + 0.18 * np.sin(2 * np.pi * 146.83 * t + 1.6)
    ) * lfo * 0.055

    # 2. Gentle Western Ghats monsoon rain bed (stereo decorrelated)
    rain_l = butter_band(rng.standard_normal(n).astype(np.float32), 650, 4800, order=2)
    rain_r = butter_band(rng.standard_normal(n).astype(np.float32), 650, 4800, order=2)
    rain_env = np.full(n, 0.032, dtype=np.float32)
    # Boost rain gently in chase & cave exterior
    rain_env[(t >= 16.0) & (t < 24.8)] = 0.068
    rain_env[(t >= 60.0) & (t < 67.4)] = 0.045
    rain_l *= rain_env
    rain_r *= rain_env

    # 3. Kumaradhara river water shimmer (41.7s - 60.0s)
    water_l = butter_band(rng.standard_normal(n).astype(np.float32), 280, 2600, order=2)
    water_r = butter_band(rng.standard_normal(n).astype(np.float32), 280, 2600, order=2)
    w_env = np.zeros(n, dtype=np.float32)
    mask_w = (t >= 41.2) & (t <= 60.5)
    w_env[mask_w] = 0.075 * np.sin(np.pi * (t[mask_w] - 41.2) / (60.5 - 41.2)) ** 0.4
    water_l *= w_env
    water_r *= w_env

    # 4. Synced SFX
    sfx_l = np.zeros(n, dtype=np.float32)
    sfx_r = np.zeros(n, dtype=np.float32)
    bell = temple_bell(4.8, 293.66)
    bell_hi = temple_bell(4.2, 440.00)
    whoosh = wing_whoosh(1.35)
    thund = thunder_roll(3.6, seed=11)

    add_at(sfx_l, bell, 0.15, 0.13)
    add_at(sfx_r, bell, 0.17, 0.12)
    add_at(sfx_l, thund, 9.75, 0.22)
    add_at(sfx_r, thund, 9.80, 0.20)
    add_at(sfx_l, whoosh, 16.55, 0.24)
    add_at(sfx_r, whoosh, 16.65, 0.26)
    add_at(sfx_l, thund, 17.80, 0.16)
    add_at(sfx_r, thund, 17.88, 0.18)
    add_at(sfx_l, whoosh, 21.10, 0.20)
    add_at(sfx_r, whoosh, 21.02, 0.22)
    add_at(sfx_l, bell_hi, 33.15, 0.11)
    add_at(sfx_r, bell_hi, 33.18, 0.10)
    add_at(sfx_l, bell, 48.70, 0.12)
    add_at(sfx_r, bell, 48.73, 0.12)
    add_at(sfx_l, bell_hi, 53.75, 0.13)
    add_at(sfx_r, bell_hi, 53.78, 0.13)
    add_at(sfx_l, bell, 72.10, 0.14)
    add_at(sfx_r, bell, 72.14, 0.14)

    # Voice-priority ducking envelope on bed
    vo_env = butter_low(np.abs(vo), 4.0, order=2)
    duck = np.clip(1.0 - vo_env * 2.2, 0.35, 1.0)

    bed_l = (drone_l + rain_l + water_l) * duck + sfx_l
    bed_r = (drone_r + rain_r + water_r) * duck + sfx_r

    # Clean voice presence (slight high-pass + gentle normalize)
    vo_clean = vo / max(np.max(np.abs(vo)), 1e-4) * 0.88
    mix_l = vo_clean + bed_l
    mix_r = vo_clean + bed_r

    # Gentle fade out last 0.6s on bed only
    fade = np.ones(n, dtype=np.float32)
    fn = int(0.6 * SR)
    fade[-fn:] = np.linspace(1.0, 0.0, fn)
    mix_l = vo_clean + bed_l * fade
    mix_r = vo_clean + bed_r * fade

    peak = max(np.max(np.abs(mix_l)), np.max(np.abs(mix_r)), 1e-4)
    if peak > 0.94:
        gain = 0.94 / peak
        mix_l *= gain
        mix_r *= gain

    save_stereo_wav(OUT_FULL, mix_l, mix_r)
    print(f"Wrote {OUT_FULL.name}: {dur:.3f}s stereo @ {SR}Hz")

    # Preview excerpt: 16.10s -> 26.50s (10.40s)
    i0, i1 = int(16.10 * SR), int(26.50 * SR)
    save_stereo_wav(OUT_PREV, mix_l[i0:i1], mix_r[i0:i1])
    print(f"Wrote {OUT_PREV.name}: {(i1 - i0) / SR:.3f}s")


if __name__ == "__main__":
    main()
