import math
import random
import struct
import subprocess
import wave
from pathlib import Path

ROOT = Path("/home/antigravity/NitheshaK/Videogeneration")
VO_PATH = ROOT / "production" / "inputs" / "voiceover.mp3"
SFX_WAV = ROOT / "production" / "source" / "sfx_bgm.wav"
FULL_MIX = ROOT / "production" / "source" / "audio_mix_full.wav"
PREVIEW_MIX = ROOT / "production" / "source" / "audio_mix_preview.wav"

SR = 44100
DUR = 60.2
N = int(SR * DUR)

def clamp(x):
    return max(-1.0, min(1.0, x))

def main():
    rng = random.Random(42)
    buf = [0.0] * N

    # Subtle ambient dark-studio synth bed (very gentle, narration-led)
    for i in range(N):
        t = i / SR
        fade = min(1.0, t / 1.5) * min(1.0, (DUR - t) / 2.0)
        # Warm low fifth drone (D2 + A2) with gentle slow breathing modulation
        mod = 0.72 + 0.28 * math.sin(2.0 * math.pi * 0.14 * t)
        drone = (
            0.032 * math.sin(2.0 * math.pi * 73.42 * t) +
            0.022 * math.sin(2.0 * math.pi * 110.0 * t) +
            0.010 * math.sin(2.0 * math.pi * 146.83 * t)
        ) * mod * fade
        buf[i] += drone

    def add_tone_burst(t_start, dur, f0, f1, amp):
        s0 = max(0, int(t_start * SR))
        s1 = min(N, int((t_start + dur) * SR))
        phase = 0.0
        for i in range(s0, s1):
            p = (i - s0) / max(1, s1 - s0)
            freq = f0 + (f1 - f0) * p
            phase += 2.0 * math.pi * freq / SR
            env = math.sin(math.pi * p) ** 1.4
            buf[i] += math.sin(phase) * env * amp

    def add_crack_snap(t_start, dur, amp):
        s0 = max(0, int(t_start * SR))
        s1 = min(N, int((t_start + dur) * SR))
        last = 0.0
        for i in range(s0, s1):
            p = (i - s0) / max(1, s1 - s0)
            env = math.exp(-p * 11.0) * (1.0 - math.exp(-p * 120.0))
            noise = rng.uniform(-1.0, 1.0)
            # High-pass metallic snap
            hp = noise - last * 0.78
            last = noise
            ring = math.sin(2.0 * math.pi * (1450.0 - 600.0 * p) * p) * 0.45
            buf[i] += (hp * 0.8 + ring) * env * amp

    # S01 Hook boom + subtle stress crack
    add_tone_burst(0.05, 1.1, 110.0, 38.0, 0.24)
    add_crack_snap(2.15, 0.38, 0.19)
    add_crack_snap(3.45, 0.28, 0.14)

    # S02 Altitude climb subtle swell
    add_tone_burst(4.35, 3.8, 130.0, 220.0, 0.045)

    # S03 Pressurization swell
    add_tone_burst(9.2, 4.2, 65.0, 145.0, 0.08)

    # S04 Flight cycle pulses
    for k in range(3):
        add_tone_burst(15.0 + k * 2.1, 1.1, 70.0, 115.0, 0.065)

    # S05 Preview window (22.0 - 32.0s): Tension riser + stress ping + sharp crack snaps!
    add_tone_burst(22.2, 6.2, 62.0, 185.0, 0.095)
    add_tone_burst(25.4, 0.45, 880.0, 660.0, 0.06)
    add_tone_burst(27.1, 0.45, 980.0, 720.0, 0.07)
    add_crack_snap(28.35, 0.42, 0.24)
    add_crack_snap(29.45, 0.32, 0.18)
    add_crack_snap(30.80, 0.28, 0.15)

    # S06 Comet forensic low pulse + fracture
    add_tone_burst(33.0, 2.2, 92.0, 46.0, 0.14)
    add_crack_snap(38.2, 0.48, 0.20)
    add_crack_snap(40.1, 0.35, 0.16)

    # S07 Rounded resolve chime
    add_tone_burst(43.2, 1.6, 440.0, 523.25, 0.06)
    add_tone_burst(44.2, 1.8, 523.25, 659.25, 0.05)

    # S08 Payoff warm harmonic chord
    add_tone_burst(52.5, 4.8, 220.0, 220.0, 0.04)
    add_tone_burst(52.5, 4.8, 329.63, 329.63, 0.03)
    add_tone_burst(52.5, 4.8, 440.0, 440.0, 0.025)

    with wave.open(str(SFX_WAV), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        frames = bytearray()
        for sample in buf:
            val = int(clamp(sample) * 32767.0)
            frames.extend(struct.pack("<h", val))
        wf.writeframes(bytes(frames))

    # Mix voiceover (foreground) + procedural SFX/BGM (subtle bed) into full WAV
    subprocess.run([
        "ffmpeg", "-y", "-v", "error",
        "-i", str(VO_PATH),
        "-i", str(SFX_WAV),
        "-filter_complex",
        "[0:a]aresample=44100,volume=1.0[vo];[1:a]volume=0.85[sfx];[vo][sfx]amix=inputs=2:duration=longest:dropout_transition=0,alimiter=limit=0.95[out]",
        "-map", "[out]",
        "-t", f"{DUR:.3f}",
        "-c:a", "pcm_s16le",
        str(FULL_MIX),
    ], check=True)

    # Extract exact 10.0s preview segment (22.0 - 32.0s)
    subprocess.run([
        "ffmpeg", "-y", "-v", "error",
        "-ss", "22.0",
        "-t", "10.0",
        "-i", str(FULL_MIX),
        "-c:a", "pcm_s16le",
        str(PREVIEW_MIX),
    ], check=True)

    print(f"Created {FULL_MIX} and {PREVIEW_MIX}")

if __name__ == "__main__":
    main()
