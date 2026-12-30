#!/usr/bin/env python3
"""Zero-crop watermark cleaner for all 6 Google Flow clips (full 1920x1080 preserved!).
- Bottom-right Gemini 4-point sparkle (clip1..clip6): exact mathematical alpha-blend
  inversion using the clean star alpha map + subtle 2px rim heal.
- Top-right speech-bubble logo (clip2..clip6): fast boundary-weighted multi-pass
  smooth inpainting inside tight bubble silhouette mask.
Writes clean intermediate MP4s into inputs/clean_clips/ at CRF 15.
"""
import subprocess
import time
from pathlib import Path
import numpy as np
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT / "inputs" / "raw_clips"
CLEAN_DIR = ROOT / "inputs" / "clean_clips"
CLEAN_DIR.mkdir(parents=True, exist_ok=True)
ASSETS_DIR = ROOT / "source" / "assets"

W, H = 1920, 1080
FRAME_BYTES = W * H * 3

# Load exact sparkle alpha map (100x100 at y=850..950, x=1690..1790)
A_SPARKLE = np.load(ASSETS_DIR / "sparkle_alpha_exact.npy").astype(np.float32)
STAR_BIN = A_SPARKLE > 0.05
# Mask out tiny dark leaf tip captured outside the symmetric diamond
_yy, _xx = np.mgrid[0:100, 0:100]
_sym_ok = ((np.abs(_xx - 49.5) / 38.0) ** 0.56 + (np.abs(_yy - 49.5) / 38.0) ** 0.56) <= 1.05
STAR_BIN = STAR_BIN & _sym_ok
A_SPARKLE = np.where(STAR_BIN, A_SPARKLE, 0.0)
A_3 = A_SPARKLE[:, :, None]
RIM_MASK = ndimage.binary_dilation(STAR_BIN, iterations=2) & ~ndimage.binary_erosion(STAR_BIN, iterations=1)
RIM_SOFT = np.clip(ndimage.gaussian_filter(RIM_MASK.astype(np.float32), sigma=0.8), 0.0, 1.0)[:, :, None]

# Fixed tight top-right bubble mask (110x140 at y=20..130, x=1755..1895)
BUBBLE_MASK = np.zeros((110, 140), dtype=bool)
BUBBLE_MASK[6:96, 12:132] = True
BUBBLE_MASK[88:106, 18:56] = True
BUBBLE_SOFT = np.clip(ndimage.gaussian_filter(BUBBLE_MASK.astype(np.float32), sigma=1.1), 0.0, 1.0)[:, :, None]
_, BUBBLE_INDS = ndimage.distance_transform_edt(BUBBLE_MASK, return_indices=True)
_, RIM_INDS = ndimage.distance_transform_edt(RIM_MASK, return_indices=True)


def fast_inpaint(patch: np.ndarray, mask: np.ndarray, inds, soft: np.ndarray, iters: int = 18) -> np.ndarray:
    orig = patch.astype(np.float32)
    res = orig.copy()
    for c in range(3):
        ch = res[:, :, c]
        ch[mask] = orig[inds[0][mask], inds[1][mask], c]
    for _ in range(iters):
        for c in range(3):
            sm = ndimage.gaussian_filter(res[:, :, c], sigma=2.0, mode="nearest")
            res[:, :, c][mask] = sm[mask]
    return np.clip(orig * (1.0 - soft) + res * soft, 0, 255).astype(np.uint8)


def clean_clip(clip_idx: int):
    src = RAW_DIR / f"clip{clip_idx}.mp4"
    dst = CLEAN_DIR / f"clip{clip_idx}.mp4"
    t0 = time.time()

    dec = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-i", str(src), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
        stdout=subprocess.PIPE,
    )
    enc = subprocess.Popen(
        [
            "ffmpeg", "-y", "-v", "error",
            "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", "24", "-i", "-",
            "-an", "-c:v", "libx264", "-preset", "fast", "-crf", "15", "-pix_fmt", "yuv420p",
            str(dst),
        ],
        stdin=subprocess.PIPE,
    )

    n = 0
    while True:
        buf = dec.stdout.read(FRAME_BYTES)
        if len(buf) < FRAME_BYTES:
            break
        frame = np.frombuffer(buf, dtype=np.uint8).reshape((H, W, 3)).copy()

        # 1. Remove bottom-right Gemini sparkle (exact alpha inversion + rim heal)
        p_br = frame[850:950, 1690:1790].astype(np.float32)
        inv = np.clip((p_br - A_3 * 255.0) / np.maximum(1.0 - A_3, 0.30), 0.0, 255.0)
        frame[850:950, 1690:1790] = fast_inpaint(inv, RIM_MASK, RIM_INDS, RIM_SOFT, iters=6)

        # 2. Remove top-right speech-bubble logo on clip2..clip6
        if clip_idx >= 2:
            p_tr = frame[20:130, 1755:1895]
            frame[20:130, 1755:1895] = fast_inpaint(p_tr, BUBBLE_MASK, BUBBLE_INDS, BUBBLE_SOFT, iters=22)

        enc.stdin.write(frame.tobytes())
        n += 1

    enc.stdin.close()
    dec.stdout.close()
    dec.wait()
    enc.wait()
    if dec.returncode != 0 or enc.returncode != 0:
        raise RuntimeError(f"FFmpeg failed on clip{clip_idx}: dec={dec.returncode}, enc={enc.returncode}")
    sz = dst.stat().st_size / (1024 * 1024)
    print(f"[CLEAN] clip{clip_idx}.mp4: {n} frames in {time.time() - t0:.1f}s ({sz:.2f} MiB)", flush=True)


if __name__ == "__main__":
    for idx in range(1, 7):
        clean_clip(idx)
