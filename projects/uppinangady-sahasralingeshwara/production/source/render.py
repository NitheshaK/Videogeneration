#!/usr/bin/env python3
"""Deterministic headless Playwright frame capture & FFmpeg encoder for Uppinangady Sahasralingeshwara (Style 11 Zelva)."""
import argparse
import functools
import http.server
import socketserver
import subprocess
import threading
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

PROJ = Path("/home/antigravity/NitheshaK/Videogeneration/projects/uppinangady-sahasralingeshwara/production")
SOURCE_DIR = PROJ / "source"
QA_DIR = PROJ / "qa"
PREVIEW_DIR = PROJ / "previews"
FINAL_DIR = PROJ / "final"

FPS = 30
WIDTH = 1080
HEIGHT = 1920


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def start_server(directory: Path):
    handler = functools.partial(QuietHandler, directory=str(directory))
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd, port


def launch_page(p, url: str):
    browser = p.chromium.launch(
        executable_path="/usr/bin/google-chrome",
        headless=True,
        args=[
            "--no-sandbox",
            "--disable-dev-shm-usage",
            "--disable-gpu-sandbox",
            "--ignore-gpu-blocklist",
        ],
    )
    page = browser.new_page(viewport={"width": WIDTH, "height": HEIGHT}, device_scale_factor=1)
    page.on("pageerror", lambda err: print("PAGE_ERROR:", err, flush=True))
    page.on("console", lambda msg: print("CONSOLE_ERR:", msg.text, flush=True) if msg.type == "error" else None)
    page.goto(url, wait_until="networkidle", timeout=60000)
    page.wait_for_function("() => window.__SCENE_READY__ === true", timeout=60000)
    return browser, page


def snap(page, t: float, out_path: Path):
    out_path.parent.mkdir(parents=True, exist_ok=True)
    page.evaluate(f"() => window.renderAt({t:.6f})")
    page.screenshot(path=str(out_path), type="png")
    print(f"Captured t={t:.2f}s -> {out_path.name}", flush=True)


def render_sequence(page, start_s: float, end_s: float, frames_dir: Path, audio_path: Path, out_mp4: Path):
    frames_dir.mkdir(parents=True, exist_ok=True)
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    total_frames = int(round((end_s - start_s) * FPS))
    t0 = time.time()
    for i in range(total_frames):
        t = start_s + i / FPS
        page.evaluate(f"() => window.renderAt({t:.6f})")
        frame_path = frames_dir / f"{i:06d}.png"
        page.screenshot(path=str(frame_path), type="png")
        if (i + 1) % 30 == 0 or i == 0 or i == total_frames - 1:
            elapsed = time.time() - t0
            print(f"Frame {i+1}/{total_frames} (t={t:.2f}s) elapsed={elapsed:.1f}s", flush=True)

    subprocess.run([
        "ffmpeg", "-y", "-v", "error",
        "-framerate", str(FPS),
        "-i", str(frames_dir / "%06d.png"),
        "-i", str(audio_path),
        "-c:v", "libx264",
        "-preset", "medium",
        "-crf", "19",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-b:a", "192k",
        "-t", f"{end_s - start_s:.6f}",
        "-movflags", "+faststart",
        str(out_mp4),
    ], check=True)
    print(f"Encoded MP4: {out_mp4}", flush=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--qa-g1", action="store_true")
    parser.add_argument("--qa-g2", action="store_true")
    parser.add_argument("--preview", action="store_true")
    parser.add_argument("--full", action="store_true")
    args = parser.parse_args()

    httpd, port = start_server(SOURCE_DIR)
    url = f"http://127.0.0.1:{port}/index.html"
    try:
        with sync_playwright() as p:
            browser, page = launch_page(p, url)
            if args.qa_g1:
                g1_shots = [
                    (2.50, "g1_s01_rear_forest.png"),
                    (12.80, "g1_s02_closeup_hair.png"),
                    (16.80, "g1_s03_mahendragiri.png"),
                    (22.20, "g1_s04_hanuman.png"),
                    (30.50, "g1_s05_purusha.png"),
                    (37.50, "g1_s06_chase.png"),
                    (40.50, "g1_s06_linga.png"),
                    (44.20, "g1_s06_worship.png"),
                    (54.80, "g1_s07_1000lingas.png"),
                    (63.80, "g1_s08_sangama.png"),
                    (72.20, "g1_s08_underwater.png"),
                ]
                for ts, fn in g1_shots:
                    snap(page, ts, QA_DIR / fn)

            if args.qa_g2:
                g2_shots = [
                    (1.20, "g2_rear_s01_start.png"),
                    (4.50, "g2_rear_s01_mid.png"),
                    (7.60, "g2_rear_s01_end.png"),
                    (9.60, "g2_closeup_s02_face.png"),
                    (13.00, "g2_closeup_s02_hair.png"),
                    (36.20, "g2_motion_s06_chase1.png"),
                    (38.10, "g2_motion_s06_hairdrop.png"),
                    (40.50, "g2_motion_s06_linga.png"),
                    (44.00, "g2_motion_s06_worship.png"),
                ]
                for ts, fn in g2_shots:
                    snap(page, ts, QA_DIR / fn)

            if args.preview:
                render_sequence(
                    page,
                    35.60,
                    45.80,
                    PREVIEW_DIR / "frames_35.6s_45.8s",
                    SOURCE_DIR / "mix_preview_35.6s_45.8s.wav",
                    PREVIEW_DIR / "preview_35.6s_45.8s.mp4",
                )

            if args.full:
                render_sequence(
                    page,
                    0.0,
                    74.109388,
                    FINAL_DIR / "frames_full",
                    SOURCE_DIR / "mix_full.wav",
                    FINAL_DIR / "uppinangady_sahasralingeshwara_kannada.mp4",
                )

            browser.close()
    finally:
        httpd.shutdown()


if __name__ == "__main__":
    main()
