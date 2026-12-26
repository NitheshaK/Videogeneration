#!/usr/bin/env python3
"""Chroma-key extract character sprites (#00FF00) and prepare overscanned backgrounds."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

PROJ = Path("/home/antigravity/NitheshaK/Videogeneration/projects/uppinangady-sahasralingeshwara/production")
RAW_DIR = PROJ / "source" / "assets" / "raw"
SPRITES_DIR = PROJ / "source" / "assets" / "sprites"
BG_DIR = PROJ / "source" / "assets" / "bg"
QA_DIR = PROJ / "qa"

SPRITES = [
    "bhima_rear_run",
    "bhima_profile_stride",
    "hanuman_blessing",
    "purusha_mruga_hero",
    "purusha_mruga_worship",
]

BACKGROUNDS = [
    "bhima_closeup_hero",
    "bg_ghats_forest",
    "bg_hanuman_glade",
    "bg_mountain_ridge",
    "bg_uppinangady_river",
    "bg_temple_sangama",
]

BG_W, BG_H = 1280, 2276  # ~1.185x overscan of 1080x1920


def rgb_to_hsv_np(rgb: np.ndarray):
    arr = rgb.astype(np.float32) / 255.0
    r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]
    cmax = np.maximum(np.maximum(r, g), b)
    cmin = np.minimum(np.minimum(r, g), b)
    delta = cmax - cmin

    h = np.zeros_like(cmax)
    mask = delta > 1e-6
    g_max = mask & (cmax == g)
    r_max = mask & (cmax == r) & ~g_max
    b_max = mask & (cmax == b) & ~g_max & ~r_max

    h[r_max] = ((g[r_max] - b[r_max]) / delta[r_max]) % 6.0
    h[g_max] = ((b[g_max] - r[g_max]) / delta[g_max]) + 2.0
    h[b_max] = ((r[b_max] - g[b_max]) / delta[b_max]) + 4.0
    h = (h * 60.0) % 360.0

    s = np.where(cmax > 1e-6, delta / np.maximum(cmax, 1e-6), 0.0)
    v = cmax
    return h, s, v


def extract_chroma_sprite(src: Path, dst: Path):
    img = Image.open(src).convert("RGBA")
    arr = np.array(img, dtype=np.uint8)
    rgb = arr[..., :3].copy()
    r = rgb[..., 0].astype(np.float32)
    g = rgb[..., 1].astype(np.float32)
    b = rgb[..., 2].astype(np.float32)

    h, s, v = rgb_to_hsv_np(rgb)

    # Strong green screen candidate mask (includes anti-aliased bright-green fringes)
    green_dom = g - np.maximum(r, b)
    is_green = ((h >= 82.0) & (h <= 158.0) & (s >= 0.30) & (v >= 0.25) & (green_dom > 24.0))

    # Flood-fill connected green background starting from image borders
    labeled, _ = ndimage.label(is_green)
    border_labels = set()
    border_labels.update(np.unique(labeled[0, :]).tolist())
    border_labels.update(np.unique(labeled[-1, :]).tolist())
    border_labels.update(np.unique(labeled[:, 0]).tolist())
    border_labels.update(np.unique(labeled[:, -1]).tolist())
    border_labels.discard(0)

    ext_bg = np.isin(labeled, list(border_labels))

    # Also remove enclosed bright pure-green pockets (e.g., between arms/legs/tail/looped beads)
    pure_pocket = ((h >= 95.0) & (h <= 145.0) & (s >= 0.62) & (v >= 0.50) & (green_dom > 75.0))
    bg_mask = ext_bg | pure_pocket

    # Expand edge band slightly to remove antialiased green fringe cleanly
    dist_from_bg = ndimage.distance_transform_edt(~bg_mask)
    soft_alpha = np.clip((dist_from_bg - 0.6) / 1.4, 0.0, 1.0)
    # Tightly punch out pixels within 2.5px of bg that still lean green
    edge_green = (dist_from_bg <= 3.0) & (green_dom > 18.0) & (h >= 75.0) & (h <= 165.0)
    alpha = np.where(edge_green, np.clip(soft_alpha * (1.0 - np.clip((green_dom - 18.0) / 55.0, 0.0, 1.0)), 0.0, 1.0), soft_alpha)
    alpha = np.where(bg_mask, 0.0, alpha)

    # Neutralize green spill along exterior border ring (up to 6px inside silhouette)
    spill_zone = (dist_from_bg > 0.0) & (dist_from_bg <= 6.0) & (green_dom > 0.0)
    max_rb = np.maximum(r, b)
    # Also suppress mild green reflections on dark ink outlines
    new_g = np.where(spill_zone, np.minimum(g, max_rb + 6.0), g)
    # Slightly darken very bright green-contaminated fringe pixels
    fringe = (dist_from_bg > 0.0) & (dist_from_bg <= 2.2) & (green_dom > 15.0)
    rgb[..., 0] = np.clip(np.where(fringe, r * 0.72, r), 0, 255).astype(np.uint8)
    rgb[..., 1] = np.clip(np.where(fringe, new_g * 0.72, new_g), 0, 255).astype(np.uint8)
    rgb[..., 2] = np.clip(np.where(fringe, b * 0.72, b), 0, 255).astype(np.uint8)

    out = np.dstack([rgb, np.clip(alpha * 255.0, 0, 255).astype(np.uint8)])
    ys, xs = np.where(out[..., 3] > 20)
    if len(xs) == 0:
        raise RuntimeError(f"Empty sprite after matting: {src}")
    pad = 24
    y0 = max(0, int(ys.min()) - pad)
    y1 = min(out.shape[0], int(ys.max()) + pad + 1)
    x0 = max(0, int(xs.min()) - pad)
    x1 = min(out.shape[1], int(xs.max()) + pad + 1)
    cropped = out[y0:y1, x0:x1]
    Image.fromarray(cropped, mode="RGBA").save(dst, "PNG")
    print(f"Sprite {dst.name}: {cropped.shape[1]}x{cropped.shape[0]} (opaque px={(cropped[...,3]>200).sum()})")


def prepare_bg(src: Path, dst: Path):
    img = Image.open(src).convert("RGB")
    sw, sh = img.size
    target_ratio = BG_W / BG_H
    src_ratio = sw / sh
    if src_ratio > target_ratio:
        new_w = int(round(sh * target_ratio))
        left = (sw - new_w) // 2
        img = img.crop((left, 0, left + new_w, sh))
    else:
        new_h = int(round(sw / target_ratio))
        top = (sh - new_h) // 2
        img = img.crop((0, top, sw, top + new_h))
    img = img.resize((BG_W, BG_H), Image.Resampling.LANCZOS)
    img.save(dst, "PNG")
    print(f"Background {dst.name}: {img.size[0]}x{img.size[1]}")


def make_checker(w: int, h: int, sq: int = 24) -> Image.Image:
    yy, xx = np.indices((h, w))
    grid = ((xx // sq) + (yy // sq)) % 2
    c1 = np.array([28, 36, 44, 255], dtype=np.uint8)
    c2 = np.array([44, 55, 66, 255], dtype=np.uint8)
    arr = np.where(grid[..., None] == 0, c1, c2)
    return Image.fromarray(arr, mode="RGBA")


def build_qa_sheet():
    cell_w, cell_h = 520, 660
    cols = 3
    rows = 2
    sheet = make_checker(cell_w * cols, cell_h * rows)
    draw = ImageDraw.Draw(sheet)
    for idx, name in enumerate(SPRITES):
        p = SPRITES_DIR / f"{name}.png"
        sp = Image.open(p).convert("RGBA")
        sp.thumbnail((cell_w - 40, cell_h - 80), Image.Resampling.LANCZOS)
        r = idx // cols
        c = idx % cols
        ox = c * cell_w + (cell_w - sp.width) // 2
        oy = r * cell_h + 44 + (cell_h - 60 - sp.height) // 2
        sheet.alpha_composite(sp, (ox, oy))
        draw.rectangle([c * cell_w + 8, r * cell_h + 8, c * cell_w + cell_w - 8, r * cell_h + 40], fill=(12, 16, 20, 220))
        draw.text((c * cell_w + 18, r * cell_h + 16), name, fill=(246, 201, 59, 255))
    out_path = QA_DIR / "asset_sprites_check.png"
    sheet.convert("RGB").save(out_path, "PNG")
    print(f"QA sheet saved: {out_path}")


def main():
    SPRITES_DIR.mkdir(parents=True, exist_ok=True)
    BG_DIR.mkdir(parents=True, exist_ok=True)
    QA_DIR.mkdir(parents=True, exist_ok=True)
    for name in SPRITES:
        src = RAW_DIR / f"{name}.png"
        if not src.exists():
            src = RAW_DIR / f"{name}.jpg"
        extract_chroma_sprite(src, SPRITES_DIR / f"{name}.png")
    for name in BACKGROUNDS:
        src = RAW_DIR / f"{name}.png"
        if not src.exists():
            src = RAW_DIR / f"{name}.jpg"
        prepare_bg(src, BG_DIR / f"{name}.png")
    build_qa_sheet()


if __name__ == "__main__":
    main()
