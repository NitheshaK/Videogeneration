import math
import random
import struct
import subprocess
import wave
from pathlib import Path

ROOT = Path("/home/antigravity/NitheshaK/Videogeneration/projects/mangalore-huli-vesha/production")
VO_PATH = ROOT / "inputs" / "voiceover.mp3"
SFX_WAV = ROOT / "source" / "sfx_bgm.wav"
FULL_MIX = ROOT / "source" / "audio_mix_full.wav"
PREVIEW_MIX = ROOT / "source" / "audio_mix_preview.wav"

SR = 44100
DUR = 60.2
N = int(SR * DUR)

def clamp(x):
    return max(-1.0, min(1.0, x))

def main():
    rng = random.Random(108)
    buf = [0.0] * N

    # Warm tanpura-inspired coastal temple ambient drone (C3 + G3 + C4)
    for i in range(N):
        t = i / SR
        fade = min(1.0, t / 1.2) * min(1.0, (DUR - t) / 1.8)
        mod = 0.72 + 0.28 * math.sin(2.0 * math.pi * 0.22 * t)
        drone = (
            0.026 * math.sin(2.0 * math.pi * 130.81 * t) +
            0.018 * math.sin(2.0 * math.pi * 196.00 * t) +
            0.010 * math.sin(2.0 * math.pi * 261.63 * t)
        ) * mod * fade
        buf[i] += drone

    def add_thase_hit(t_start, accent=1.0, is_high=False):
        dur = 0.26
        s0 = max(0, int(t_start * SR))
        s1 = min(N, int((t_start + dur) * SR))
        phase = 0.0
        for i in range(s0, s1):
            p = (i - s0) / max(1, s1 - s0)
            f0 = 215.0 if is_high else 135.0
            f1 = 82.0 if is_high else 56.0
            freq = f0 + (f1 - f0) * (p ** 0.55)
            phase += 2.0 * math.pi * freq / SR
            env = math.exp(-p * 9.5) * (1.0 - math.exp(-p * 140.0))
            slap = rng.uniform(-1.0, 1.0) * math.exp(-p * 32.0) * 0.22
            buf[i] += (math.sin(phase) * 0.78 + slap) * env * 0.145 * accent

    def add_bell_chime(t_start, amp=0.075):
        dur = 1.65
        s0 = max(0, int(t_start * SR))
        s1 = min(N, int((t_start + dur) * SR))
        for i in range(s0, s1):
            t_loc = (i - s0) / SR
            env = math.exp(-t_loc * 2.8)
            val = (
                0.65 * math.sin(2.0 * math.pi * 523.25 * t_loc) +
                0.35 * math.sin(2.0 * math.pi * 1046.5 * t_loc) +
                0.18 * math.sin(2.0 * math.pi * 1567.98 * t_loc)
            )
            buf[i] += val * env * amp

    # Synced 120 BPM festive thase drum groove (0.5s beat matches scene.js shockwave rings!)
    beat = 0.0
    idx = 0
    while beat < DUR - 0.3:
        # Slightly softer during intimate vow/legend shot (24-36.9s), bolder during S01, S02, S05, S06
        if 37.0 <= beat < 47.6:
            level = 1.15
        elif 24.2 <= beat < 36.9:
            level = 0.42
        elif beat < 14.1 or beat >= 47.6:
            level = 0.90
        else:
            level = 0.65

        accent = 1.0 if idx % 4 == 0 else 0.72
        add_thase_hit(beat, accent * level, is_high=(idx % 2 == 1))
        if idx % 2 == 1 and 37.0 <= beat < 47.6:
            add_thase_hit(beat + 0.25, 0.55 * level, is_high=True)
        beat += 0.5
        idx += 1

    # Temple bell accents on key narrative beats
    for bt in [0.1, 14.15, 24.2, 37.0, 56.0]:
        add_bell_chime(bt, 0.07)

    with wave.open(str(SFX_WAV), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        frames = bytearray()
        for sample in buf:
            val = int(clamp(sample) * 32767.0)
            frames.extend(struct.pack("<h", val))
        wf.writeframes(bytes(frames))

    subprocess.run([
        "ffmpeg", "-y", "-v", "error",
        "-i", str(VO_PATH),
        "-i", str(SFX_WAV),
        "-filter_complex",
        "[0:a]aresample=44100,volume=1.05[vo];[1:a]volume=0.72[sfx];[vo][sfx]amix=inputs=2:duration=longest:dropout_transition=0,alimiter=limit=0.95[out]",
        "-map", "[out]",
        "-t", f"{DUR:.3f}",
        "-c:a", "pcm_s16le",
        str(FULL_MIX),
    ], check=True)

    subprocess.run([
        "ffmpeg", "-y", "-v", "error",
        "-ss", "37.0",
        "-t", "10.0",
        "-i", str(FULL_MIX),
        "-c:a", "pcm_s16le",
        str(PREVIEW_MIX),
    ], check=True)

    print(f"Created {FULL_MIX} and {PREVIEW_MIX}")

if __name__ == "__main__":
    main()
