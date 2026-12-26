#!/usr/bin/env python3
"""Build full 74.109s audio mix and 10.20s preview slice preserving original Kannada VO untouched."""
import subprocess
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

PROJ = Path("/home/antigravity/NitheshaK/Videogeneration/projects/uppinangady-sahasralingeshwara/production")
VO_PATH = PROJ / "inputs" / "voiceover.mp3"
FULL_WAV = PROJ / "source" / "mix_full.wav"
PREV_WAV = PROJ / "source" / "mix_preview_35.6s_45.8s.wav"

SR = 44100


def decode_vo(path: Path) -> np.ndarray:
    raw = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", str(path),
        "-f", "f32le", "-ac", "1", "-ar", str(SR), "pipe:1"
    ])
    return np.frombuffer(raw, dtype=np.float32).copy()


def bandpass(x: np.ndarray, low: float, high: float, order: int = 3) -> np.ndarray:
    sos = butter(order, [low / (SR / 2), high / (SR / 2)], btype="bandpass", output="sos")
    return sosfilt(sos, x)


def lowpass(x: np.ndarray, cutoff: float, order: int = 3) -> np.ndarray:
    sos = butter(order, cutoff / (SR / 2), btype="lowpass", output="sos")
    return sosfilt(sos, x)


def add_stereo(buf: np.ndarray, start_s: float, sig: np.ndarray, pan: float = 0.0, gain: float = 1.0):
    i0 = int(round(start_s * SR))
    if i0 >= buf.shape[0] or i0 + len(sig) <= 0:
        return
    src_start = max(0, -i0)
    dst_start = max(0, i0)
    n = min(len(sig) - src_start, buf.shape[0] - dst_start)
    if n <= 0:
        return
    l_gain = gain * np.cos((pan + 1.0) * np.pi / 4.0)
    r_gain = gain * np.sin((pan + 1.0) * np.pi / 4.0)
    seg = sig[src_start:src_start + n]
    buf[dst_start:dst_start + n, 0] += seg * l_gain
    buf[dst_start:dst_start + n, 1] += seg * r_gain


def bell_hit(dur: float = 3.2, base_freq: float = 293.66) -> np.ndarray:
    t = np.arange(int(dur * SR)) / SR
    partials = [
        (1.0, 0.50, 1.35),
        (2.01, 0.25, 2.0),
        (2.98, 0.14, 2.7),
        (4.12, 0.08, 3.8),
        (5.43, 0.05, 5.0),
    ]
    y = np.zeros_like(t)
    for ratio, amp, decay in partials:
        y += amp * np.sin(2 * np.pi * base_freq * ratio * t) * np.exp(-decay * t)
    attack = np.minimum(1.0, t / 0.008)
    return (y * attack).astype(np.float32)


def shimmer_sfx(dur: float = 1.9, base_freq: float = 880.0) -> np.ndarray:
    t = np.arange(int(dur * SR)) / SR
    freqs = [base_freq, base_freq * 1.25, base_freq * 1.5, base_freq * 2.0, base_freq * 2.5]
    y = np.zeros_like(t)
    for idx, f in enumerate(freqs):
        env = np.exp(-2.3 * np.maximum(0.0, t - idx * 0.08)) * (t >= idx * 0.08)
        mod = 1.0 + 0.15 * np.sin(2 * np.pi * (6.0 + idx) * t)
        y += 0.22 * np.sin(2 * np.pi * f * t) * env * mod
    return y.astype(np.float32)


def footstep_sfx(rng: np.random.Generator, intensity: float = 1.0) -> np.ndarray:
    dur = 0.16
    t = np.arange(int(dur * SR)) / SR
    thump = np.sin(2 * np.pi * (95.0 - 45.0 * t / dur) * t) * np.exp(-28.0 * t)
    gravel = bandpass(rng.standard_normal(len(t)), 550.0, 2600.0, 2) * np.exp(-34.0 * t)
    return (intensity * (0.65 * thump + 0.35 * gravel)).astype(np.float32)


def rumble_swell(dur: float, f0: float = 48.0, f1: float = 68.0) -> np.ndarray:
    t = np.arange(int(dur * SR)) / SR
    env = np.sin(np.pi * np.clip(t / dur, 0.0, 1.0)) ** 1.4
    phase = 2 * np.pi * (f0 * t + 0.5 * (f1 - f0) * t * t / dur)
    sub = 0.65 * np.sin(phase) + 0.35 * np.sin(phase * 1.5)
    return (sub * env).astype(np.float32)


def main():
    rng = np.random.default_rng(108)
    vo = decode_vo(VO_PATH)
    n_samples = len(vo)
    dur_s = n_samples / SR
    t = np.arange(n_samples) / SR
    print(f"VO decoded: {n_samples} samples ({dur_s:.6f}s)")

    # Preserve untouched VO slightly boosted to ~ -18 dB RMS while staying headroom-safe
    vo_gain = 1.25  # max_volume was -4.1 dB -> ~ -2.1 dB peak before limiter
    mix = np.zeros((n_samples, 2), dtype=np.float32)
    mix[:, 0] += vo * vo_gain
    mix[:, 1] += vo * vo_gain

    # Subtle ambient tanpura/mystic drone bed (D2 / A2 / D3 with slow breathing)
    bed = np.zeros((n_samples, 2), dtype=np.float32)
    lfo1 = 0.55 + 0.45 * np.sin(2 * np.pi * 0.07 * t)
    lfo2 = 0.55 + 0.45 * np.sin(2 * np.pi * 0.09 * t + 1.4)
    drone_l = (
        0.48 * np.sin(2 * np.pi * 73.42 * t)
        + 0.30 * np.sin(2 * np.pi * 110.00 * t) * lfo1
        + 0.16 * np.sin(2 * np.pi * 146.83 * t) * lfo2
        + 0.06 * np.sin(2 * np.pi * 220.00 * t) * lfo1
    )
    drone_r = (
        0.48 * np.sin(2 * np.pi * 73.62 * t)
        + 0.30 * np.sin(2 * np.pi * 110.18 * t) * lfo2
        + 0.16 * np.sin(2 * np.pi * 146.65 * t) * lfo1
        + 0.06 * np.sin(2 * np.pi * 219.65 * t) * lfo2
    )
    # Fade in/out & slight ducking when VO speaks
    fade = np.minimum(1.0, t / 1.5) * np.minimum(1.0, (dur_s - t) / 2.2)
    vo_env = lowpass(np.abs(vo), 3.0, 2)
    duck = 1.0 - 0.38 * np.clip(vo_env * 6.0, 0.0, 1.0)
    bed[:, 0] += drone_l * fade * duck * 0.042
    bed[:, 1] += drone_r * fade * duck * 0.042

    # Subtle Western Ghats forest wind (0-58s)
    wind_raw = bandpass(rng.standard_normal(n_samples), 180.0, 680.0, 2)
    wind_env = np.clip(1.0 - np.maximum(0.0, t - 55.0) / 6.0, 0.0, 1.0) * (0.65 + 0.35 * np.sin(2 * np.pi * 0.19 * t))
    bed[:, 0] += wind_raw * wind_env * 0.015
    bed[:, 1] += np.roll(wind_raw, 400) * wind_env * 0.015

    # Monsoon rain + river rush (S08: 58.6s - end)
    rain_raw = bandpass(rng.standard_normal(n_samples), 900.0, 5200.0, 2)
    river_raw = lowpass(rng.standard_normal(n_samples), 420.0, 2)
    monsoon_in = np.clip((t - 58.4) / 2.4, 0.0, 1.0) * np.minimum(1.0, (dur_s - t) / 1.8)
    bed[:, 0] += (rain_raw * 0.022 + river_raw * 0.035) * monsoon_in
    bed[:, 1] += (np.roll(rain_raw, 700) * 0.022 + np.roll(river_raw, 1200) * 0.035) * monsoon_in

    mix += bed

    # SFX timeline cues
    # S01 sprinting footsteps (0.4 - 8.2s)
    for idx, ts in enumerate(np.arange(0.45, 8.2, 0.34)):
        add_stereo(mix, ts, footstep_sfx(rng, 0.85), pan=-0.15 if idx % 2 == 0 else 0.15, gain=0.11)

    # S02 glowing hair shimmer (12.35s)
    add_stereo(mix, 12.25, shimmer_sfx(2.2, 783.99), pan=0.0, gain=0.16)

    # S03 trekking footsteps
    for idx, ts in enumerate(np.arange(14.6, 19.0, 0.52)):
        add_stereo(mix, ts, footstep_sfx(rng, 0.55), pan=-0.1 if idx % 2 == 0 else 0.1, gain=0.07)

    # S04 Hanuman blessing hair gift
    add_stereo(mix, 21.40, shimmer_sfx(2.4, 659.25), pan=-0.15, gain=0.16)
    add_stereo(mix, 22.80, bell_hit(3.0, 587.33), pan=0.0, gain=0.06)

    # S05 Purusha Mruga threat bass swell
    add_stereo(mix, 25.15, rumble_swell(4.6, 44.0, 62.0), pan=0.0, gain=0.22)
    add_stereo(mix, 29.00, rumble_swell(4.8, 50.0, 74.0), pan=0.0, gain=0.24)

    # S06 Chase + single hair drop + Shivalinga rise + devotion (Preview lives at 35.60 - 45.80!)
    for idx, ts in enumerate(np.arange(34.15, 39.15, 0.27)):
        add_stereo(mix, ts, footstep_sfx(rng, 1.0), pan=-0.22 if idx % 2 == 0 else 0.22, gain=0.14)
    # Urgent low heartbeat/drum pulse underneath chase
    for ts in np.arange(35.60, 39.20, 0.48):
        add_stereo(mix, ts, rumble_swell(0.32, 65.0, 42.0), pan=0.0, gain=0.22)
    # Hair strand sparkle drop
    add_stereo(mix, 37.35, shimmer_sfx(2.0, 880.0), pan=0.15, gain=0.21)
    # Shivalinga eruption — warm bass impact + sacred temple bell
    add_stereo(mix, 39.38, rumble_swell(1.6, 78.0, 38.0), pan=0.0, gain=0.28)
    add_stereo(mix, 39.42, bell_hit(3.8, 293.66), pan=0.0, gain=0.17)
    add_stereo(mix, 39.60, shimmer_sfx(2.3, 587.33), pan=-0.1, gain=0.14)
    # Devotional soft harmonic bell as Purusha Mruga kneels
    add_stereo(mix, 42.15, bell_hit(3.6, 440.0), pan=-0.18, gain=0.10)

    # S07 Ambush + 1,000 Shivalingas climax
    add_stereo(mix, 46.10, rumble_swell(3.2, 46.0, 72.0), pan=0.0, gain=0.25)
    add_stereo(mix, 49.70, shimmer_sfx(2.8, 740.0), pan=0.0, gain=0.22)
    add_stereo(mix, 50.30, shimmer_sfx(2.8, 987.77), pan=0.25, gain=0.18)
    add_stereo(mix, 52.95, rumble_swell(2.6, 80.0, 40.0), pan=0.0, gain=0.26)
    add_stereo(mix, 53.00, bell_hit(4.4, 220.0), pan=-0.2, gain=0.17)
    add_stereo(mix, 53.25, bell_hit(4.0, 329.63), pan=0.2, gain=0.14)
    add_stereo(mix, 53.60, bell_hit(3.6, 440.0), pan=0.0, gain=0.11)

    # S08 Temple bells in monsoon
    add_stereo(mix, 61.90, bell_hit(4.2, 293.66), pan=0.15, gain=0.12)
    add_stereo(mix, 69.80, bell_hit(4.2, 392.00), pan=-0.15, gain=0.12)

    # Gentle soft-knee safety limiter (keeps max < -0.8 dB)
    peak = float(np.max(np.abs(mix)))
    if peak > 0.89:
        mix = np.tanh(mix / peak * 1.15) / np.tanh(1.15) * 0.89

    int16 = np.clip(mix * 32767.0, -32768, 32767).astype(np.int16)
    FULL_WAV.parent.mkdir(parents=True, exist_ok=True)
    wavfile.write(str(FULL_WAV), SR, int16)
    print(f"Wrote {FULL_WAV} | peak={np.max(np.abs(mix)):.3f} ({20*np.log10(max(np.max(np.abs(mix)),1e-9)):.2f} dB)")

    # Preview slice: exact 35.60s to 45.80s (10.20s)
    i_start = int(round(35.60 * SR))
    i_end = int(round(45.80 * SR))
    prev = int16[i_start:i_end]
    wavfile.write(str(PREV_WAV), SR, prev)
    print(f"Wrote {PREV_WAV} | dur={len(prev)/SR:.3f}s")


if __name__ == "__main__":
    main()
