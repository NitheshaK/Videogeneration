#!/usr/bin/env python3
"""Extract crisp transparent RGBA sprites from pure-white generated plates.
Uses border-connected flood-fill so interior ivory/white highlights remain solid,
with soft feathering and white-edge decontamination for clean WebGL blending.
"""
from collections import deque
from pathlib import Path
import numpy as np
from PIL import Image

ART_DIR = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/"
    "jetski_remote_agents_3p_devbox/802b9241-4713-40f2-8879-1be5030d4033"
)
OUT_DIR = Path(__file__).resolve().parent / "assets" / "sprites"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def extract_white_bg(src_path: Path, dst_path: Path, thresh: int = 238, soft: int = 24):
    img = Image.open(src_path).convert("RGBA")
    arr = np.array(img, dtype=np.float32)
    h, w, _ = arr.shape
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]

    # Candidate near-white low-saturation background pixels
    lum = 0.299 * r + 0.587 * g + 0.114 * b
    sat = np.maximum(np.maximum(r, g), b) - np.minimum(np.minimum(r, g), b)
    is_bg_cand = (lum >= (thresh - soft)) & (sat <= 32)

    # Flood-fill from all 4 image edges to find connected exterior background
    visited = np.zeros((h, w), dtype=bool)
    q = deque()
    for x in range(w):
        if is_bg_cand[0, x]:
            visited[0, x] = True
            q.append((0, x))
        if is_bg_cand[h - 1, x]:
            visited[h - 1, x] = True
            q.append((h - 1, x))
    for y in range(h):
        if is_bg_cand[y, 0] and not visited[y, 0]:
            visited[y, 0] = True
            q.append((y, 0))
        if is_bg_cand[y, w - 1] and not visited[y, w - 1]:
            visited[y, w - 1] = True
            q.append((y, w - 1))

    while q:
        cy, cx = q.popleft()
        for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and is_bg_cand[ny, nx]:
                visited[ny, nx] = True
                q.append((ny, nx))

    alpha = np.ones((h, w), dtype=np.float32)
    # Hard remove solid white connected bg; soft ramp near threshold
    hard_bg = visited & (lum >= thresh) & (sat <= 22)
    soft_bg = visited & ~hard_bg
    alpha[hard_bg] = 0.0
    if np.any(soft_bg):
        t = np.clip((thresh - lum[soft_bg]) / float(soft), 0.0, 1.0)
        alpha[soft_bg] = t * t

    # Decontaminate white fringe on semi-transparent edge pixels
    edge = (alpha > 0.0) & (alpha < 0.99)
    if np.any(edge):
        a = alpha[edge][:, None]
        rgb = arr[edge, :3]
        decontam = np.clip((rgb - (1.0 - a) * 255.0) / np.maximum(a, 0.12), 0.0, 255.0)
        arr[edge, :3] = decontam

    arr[:, :, 3] = np.clip(alpha * 255.0, 0.0, 255.0)

    # Also handle any pure-white pockets *inside* Garuda wing gaps or Vasuki coil loop
    if "garuda" in dst_path.name or "vasuki" in dst_path.name:
        pocket = (~visited) & (lum >= 242) & (sat <= 16)
        arr[pocket, 3] = 0.0

    # Trim to tight bounding box with small padding
    out = Image.fromarray(arr.astype(np.uint8), mode="RGBA")
    bbox = out.getbbox()
    if bbox:
        pad = 16
        x0 = max(0, bbox[0] - pad)
        y0 = max(0, bbox[1] - pad)
        x1 = min(w, bbox[2] + pad)
        y1 = min(h, bbox[3] + pad)
        out = out.crop((x0, y0, x1, y1))

    out.save(dst_path, "PNG")
    ow, oh = out.size
    a_arr = np.array(out)[:, :, 3]
    cov = float((a_arr > 20).mean()) * 100.0
    print(f"Saved {dst_path.name}: {ow}x{oh}px, opaque coverage={cov:.1f}%")


if __name__ == "__main__":
    extract_white_bg(ART_DIR / "kukke_sprite_garuda_1798527327893.jpg", OUT_DIR / "sprite_garuda.png")
    extract_white_bg(ART_DIR / "kukke_sprite_vasuki_1798527383285.jpg", OUT_DIR / "sprite_vasuki.png")
