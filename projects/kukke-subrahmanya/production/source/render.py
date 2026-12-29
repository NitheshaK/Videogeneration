#!/usr/bin/env python3
"""Deterministic headless Chrome WebGL 2.5D frame renderer + FFmpeg encoder.
Supports:
  --mode proof   : renders G1/G2 proof PNG frames across key shots
  --mode preview : renders representative 16.10s -> 26.50s preview MP4
  --mode full    : renders complete 76.199s MP4 with resume support
"""
import argparse
import functools
import http.server
import os
import socketserver
import subprocess
import threading
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

SOURCE_DIR = Path(__file__).resolve().parent
PROD_DIR = SOURCE_DIR.parent
FPS = 30
WIDTH = 1080
HEIGHT = 1920
FULL_DUR = 76.199


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def start_server(directory: Path):
    handler = functools.partial(QuietHandler, directory=str(directory))
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, port


def launch_browser(p):
    return p.chromium.launch(
        headless=True,
        args=[
            "--use-gl=angle",
            "--use-angle=swiftshader",
            "--enable-unsafe-swiftshader",
            "--ignore-gpu-blocklist",
            "--disable-dev-shm-usage",
            "--no-sandbox",
        ],
    )


def open_ready_page(browser, url: str):
    page = browser.new_page(viewport={"width": WIDTH, "height": HEIGHT}, device_scale_factor=1)
    page.on("pageerror", lambda err: print(f"[PAGEERROR] {err}", flush=True))
    page.on("console", lambda msg: print(f"[CONSOLE {msg.type}] {msg.text}", flush=True) if msg.type in ("error", "warning") else None)
    page.goto(url, wait_until="load", timeout=60000)
    page.wait_for_function("() => window.__SCENE_READY__ === true", timeout=60000)
    return page


def render_range(url: str, start_s: float, end_s: float, frames_dir: Path, label: str):
    frames_dir.mkdir(parents=True, exist_ok=True)
    total = int(round((end_s - start_s) * FPS))
    t0 = time.time()
    with sync_playwright() as p:
        browser = launch_browser(p)
        page = open_ready_page(browser, url)
        for i in range(total):
            out_png = frames_dir / f"frame_{i:05d}.png"
            if out_png.exists() and out_png.stat().st_size > 10000:
                continue
            ts = start_s + i / FPS
            page.evaluate(f"window.renderAt({ts:.6f})")
            page.screenshot(path=str(out_png), type="png")
            if (i + 1) % 30 == 0 or i == total - 1:
                elapsed = time.time() - t0
                fps_eff = (i + 1) / max(elapsed, 0.01)
                print(f"[{label}] {i + 1}/{total} ({ts:.2f}s) | {elapsed:.1f}s | {fps_eff:.2f} fps", flush=True)
        browser.close()
    return total


def encode_mp4(frames_dir: Path, audio_wav: Path, out_mp4: Path, crf: int = 19, max_dur: float = None):
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        "ffmpeg", "-y",
        "-framerate", str(FPS),
        "-i", str(frames_dir / "frame_%05d.png"),
        "-i", str(audio_wav),
        "-c:v", "libx264",
        "-preset", "medium",
        "-crf", str(crf),
        "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
        "-c:a", "aac",
        "-b:a", "192k",
        "-ar", "44100",
        "-ac", "2",
    ]
    if max_dur is not None:
        cmd += ["-t", f"{max_dur:.3f}"]
    else:
        cmd += ["-shortest"]
    cmd.append(str(out_mp4))
    subprocess.run(cmd, check=True)
    sz = out_mp4.stat().st_size / (1024 * 1024)
    print(f"Encoded {out_mp4} ({sz:.2f} MiB)", flush=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--mode", choices=["proof", "preview", "full"], required=True)
    ap.add_argument("--start", type=float, default=16.10)
    ap.add_argument("--end", type=float, default=26.50)
    ap.add_argument("--crf", type=int, default=19)
    args = ap.parse_args()

    httpd, port = start_server(SOURCE_DIR)
    url = f"http://127.0.0.1:{port}/index.html"
    try:
        if args.mode == "proof":
            proof_dir = PROD_DIR / "qa" / "proof_frames"
            proof_dir.mkdir(parents=True, exist_ok=True)
            stamps = [1.5, 11.5, 17.5, 20.0, 22.8, 27.5, 36.5, 44.5, 54.5, 63.5, 71.5]
            with sync_playwright() as p:
                browser = launch_browser(p)
                page = open_ready_page(browser, url)
                for ts in stamps:
                    page.evaluate(f"window.renderAt({ts:.4f})")
                    out = proof_dir / f"proof_{ts:05.2f}s.png"
                    page.screenshot(path=str(out), type="png")
                    print(f"[PROOF] Saved {out.name}", flush=True)
                browser.close()
        elif args.mode == "preview":
            frames_dir = PROD_DIR / "qa" / "preview_frames"
            render_range(url, args.start, args.end, frames_dir, "PREVIEW")
            out_mp4 = PROD_DIR / "previews" / "preview_16.10s_26.50s.mp4"
            audio = SOURCE_DIR / "mix_preview_16.10s_26.50s.wav"
            encode_mp4(frames_dir, audio, out_mp4, crf=args.crf, max_dur=(args.end - args.start))
        elif args.mode == "full":
            frames_dir = PROD_DIR / "qa" / "full_frames"
            render_range(url, 0.0, FULL_DUR, frames_dir, "FULL")
            out_mp4 = PROD_DIR / "final" / "kukke_subrahmanya_kannada.mp4"
            audio = SOURCE_DIR / "mix_full.wav"
            encode_mp4(frames_dir, audio, out_mp4, crf=args.crf, max_dur=FULL_DUR)
    finally:
        httpd.shutdown()


if __name__ == "__main__":
    main()
