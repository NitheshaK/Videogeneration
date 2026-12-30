#!/usr/bin/env python3
"""Edit Bal Krishna — Davagni (Google Flow 2D Clips) into:
  1. final/krishna_davagni_16x9_master.mp4  (1920x1080 @ 24fps, silent, text-free)
  2. final/krishna_davagni_reels_9x16.mp4   (1080x1920 @ 24fps, silent, ambient-glow Reels)

Removes:
  - Top-right speech-bubble logo on clip2..clip6 (delogo x=1768,y=30,w=118,h=86)
  - Bottom-right Gemini 4-point sparkle on clip1..clip6 (delogo x=1698,y=858,w=86,h=86)
  - Thin black top/bottom strips via gentle consistent crop (1920x1056 -> 1920x1080)
Applies bespoke cinematic xfade transitions + unified color grade + crisp sharpening.
"""
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "inputs" / "clean_clips"
FINAL = ROOT / "final"
FINAL.mkdir(parents=True, exist_ok=True)

OUT_16X9 = FINAL / "krishna_davagni_16x9_master.mp4"
OUT_9X16 = FINAL / "krishna_davagni_reels_9x16.mp4"

# Exact measured durations (from ffprobe)
DURS = [6.016, 7.019, 7.019, 7.019, 7.019, 6.016]
TRANS = [
    ("smoothleft", 0.55),  # clip1 -> clip2: fire whip-pan into running Krishna
    ("fadewhite",  0.38),  # clip2 -> clip3: golden aura flash into glowing palm
    ("circleopen", 0.55),  # clip3 -> clip4: radial shockwave into aura bubble
    ("fade",       0.65),  # clip4 -> clip5: divine glow dissolve into floating absorption
    ("smoothup",   0.75),  # clip5 -> clip6: serene starlight rise into flute finale
]


def compute_offsets():
    offsets = []
    acc = DURS[0]
    for i, (_, td) in enumerate(TRANS):
        offsets.append(round(acc - td, 4))
        acc = acc - td + DURS[i + 1]
    return offsets, round(acc, 4)


def build_16x9():
    offsets, total_dur = compute_offsets()
    print(f"Transition offsets={offsets}, total_dur={total_dur:.3f}s", flush=True)

    inputs = []
    for i in range(1, 7):
        inputs += ["-i", str(RAW / f"clip{i}.mp4")]

    fc_parts = []
    for i in range(6):
        idx = i + 1
        chain = ["setpts=PTS-STARTPTS", "fps=24", "format=yuv420p"]
        # Preserve 100% FULL 1920x1080 frame (ZERO zoom, ZERO cropped legs!).
        # Only trim the 3px black letterbox strip on clip3 cleanly.
        if idx == 3:
            chain.append("crop=1920:1072:0:4")
            chain.append("scale=1920:1080:flags=lanczos")
        # Unified cinematic color grade + subtle crisp sharpening
        chain.append("eq=contrast=1.06:saturation=1.10:brightness=0.01")
        chain.append("unsharp=5:5:0.42:5:5:0.0")
        chain.append("setsar=1")
        chain.append("settb=1/24")
        fc_parts.append(f"[{i}:v]{','.join(chain)}[v{i}]")

    # Chain bespoke xfade transitions
    prev_lbl = "v0"
    for i, (tname, td) in enumerate(TRANS):
        out_lbl = f"x{i}"
        fc_parts.append(f"[{prev_lbl}][v{i+1}]xfade=transition={tname}:duration={td}:offset={offsets[i]}[{out_lbl}]")
        prev_lbl = out_lbl

    # Silky opening fade-in (0.35s) and closing fade-out (0.75s)
    fade_out_st = round(total_dur - 0.75, 3)
    fc_parts.append(f"[{prev_lbl}]fade=t=in:st=0:d=0.35,fade=t=out:st={fade_out_st}:d=0.75[vout]")

    filter_complex = ";".join(fc_parts)
    cmd = [
        "ffmpeg", "-y",
        *inputs,
        "-filter_complex", filter_complex,
        "-map", "[vout]",
        "-an",
        "-c:v", "libx264",
        "-preset", "medium",
        "-crf", "17",
        "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
        str(OUT_16X9),
    ]
    print("Rendering 16:9 master...", flush=True)
    subprocess.run(cmd, check=True)
    print(f"Saved {OUT_16X9} ({OUT_16X9.stat().st_size / (1024*1024):.2f} MiB)", flush=True)
    return total_dur


def build_9x16():
    # Live blurred ambient background filling 1080x1920 + razor-sharp centered 16:9 film
    fc = (
        "[0:v]split=2[bg][fg];"
        "[bg]scale=1080:1920:force_original_aspect_ratio=increase,"
        "crop=1080:1920,gblur=sigma=38,"
        "eq=brightness=-0.16:saturation=1.22:contrast=1.06[bg_blur];"
        "[fg]scale=1080:608:flags=lanczos,"
        "pad=1080:614:0:3:color=0x3a2f18@0.55[fg_sharp];"
        "[bg_blur][fg_sharp]overlay=0:(H-h)/2:format=auto,format=yuv420p[vout]"
    )
    cmd = [
        "ffmpeg", "-y",
        "-i", str(OUT_16X9),
        "-filter_complex", fc,
        "-map", "[vout]",
        "-an",
        "-c:v", "libx264",
        "-preset", "medium",
        "-crf", "17",
        "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
        str(OUT_9X16),
    ]
    print("Rendering 9:16 Instagram Reels ambient-glow master...", flush=True)
    subprocess.run(cmd, check=True)
    print(f"Saved {OUT_9X16} ({OUT_9X16.stat().st_size / (1024*1024):.2f} MiB)", flush=True)


if __name__ == "__main__":
    build_16x9()
    build_9x16()
