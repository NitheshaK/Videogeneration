#!/usr/bin/env python3
"""Parallel deterministic headless Chrome WebGL 2.5D full-video renderer.
Splits 2,286 frames (76.199s @ 30fps) across worker processes with safe PNG resume.
"""
import argparse
import functools
import http.server
import multiprocessing as mp
import socketserver
import subprocess
import threading
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

SOURCE_DIR = Path(__file__).resolve().parent
PROD_DIR = SOURCE_DIR.parent
FRAMES_DIR = PROD_DIR / "qa" / "full_frames"
FPS = 30
WIDTH = 1080
HEIGHT = 1920
FULL_DUR = 76.199
TOTAL_FRAMES = int(round(FULL_DUR * FPS))  # 2286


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


def worker(worker_id: int, indices: list[int], port: int):
    url = f"http://127.0.0.1:{port}/index.html"
    t0 = time.time()
    done = 0
    with sync_playwright() as p:
        browser = p.chromium.launch(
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
        page = browser.new_page(viewport={"width": WIDTH, "height": HEIGHT}, device_scale_factor=1)
        page.on("pageerror", lambda err: print(f"[W{worker_id} PAGEERROR] {err}", flush=True))
        page.goto(url, wait_until="load", timeout=60000)
        page.wait_for_function("() => window.__SCENE_READY__ === true", timeout=60000)

        for idx in indices:
            out_png = FRAMES_DIR / f"frame_{idx:05d}.png"
            if out_png.exists() and out_png.stat().st_size > 15000:
                done += 1
                continue
            ts = idx / FPS
            page.evaluate(f"window.renderAt({ts:.6f})")
            page.screenshot(path=str(out_png), type="png")
            done += 1
            if done % 60 == 0 or done == len(indices):
                elapsed = time.time() - t0
                rate = done / max(elapsed, 0.01)
                print(f"[W{worker_id}] {done}/{len(indices)} | {ts:.2f}s | {rate:.2f} fps", flush=True)
        browser.close()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--workers", type=int, default=2)
    ap.add_argument("--start-frame", type=int, default=0)
    ap.add_argument("--end-frame", type=int, default=TOTAL_FRAMES)
    ap.add_argument("--encode", action="store_true")
    ap.add_argument("--crf", type=int, default=19)
    args = ap.parse_args()

    FRAMES_DIR.mkdir(parents=True, exist_ok=True)
    todo = [
        i for i in range(args.start_frame, min(args.end_frame, TOTAL_FRAMES))
        if not ((FRAMES_DIR / f"frame_{i:05d}.png").exists() and (FRAMES_DIR / f"frame_{i:05d}.png").stat().st_size > 15000)
    ]
    print(f"Total frames={TOTAL_FRAMES}, range=[{args.start_frame}, {args.end_frame}), remaining={len(todo)}, workers={args.workers}", flush=True)

    if todo:
        httpd, port = start_server(SOURCE_DIR)
        try:
            chunks = [todo[w::args.workers] for w in range(args.workers)]
            procs = []
            for w, ch in enumerate(chunks):
                if not ch:
                    continue
                pr = mp.Process(target=worker, args=(w, ch, port))
                pr.start()
                procs.append(pr)
            for pr in procs:
                pr.join()
                if pr.exitcode != 0:
                    raise SystemExit(f"Worker exited with code {pr.exitcode}")
        finally:
            httpd.shutdown()

    present = sum(1 for i in range(TOTAL_FRAMES) if (FRAMES_DIR / f"frame_{i:05d}.png").exists())
    print(f"Frames present on disk: {present}/{TOTAL_FRAMES}", flush=True)

    if args.encode and present == TOTAL_FRAMES:
        out_mp4 = PROD_DIR / "final" / "kukke_subrahmanya_kannada.mp4"
        out_mp4.parent.mkdir(parents=True, exist_ok=True)
        audio = SOURCE_DIR / "mix_full.wav"
        cmd = [
            "ffmpeg", "-y",
            "-framerate", str(FPS),
            "-i", str(FRAMES_DIR / "frame_%05d.png"),
            "-i", str(audio),
            "-c:v", "libx264",
            "-preset", "medium",
            "-crf", str(args.crf),
            "-pix_fmt", "yuv420p",
            "-movflags", "+faststart",
            "-c:a", "aac",
            "-b:a", "192k",
            "-ar", "44100",
            "-ac", "2",
            "-t", f"{FULL_DUR:.3f}",
            str(out_mp4),
        ]
        subprocess.run(cmd, check=True)
        sz = out_mp4.stat().st_size / (1024 * 1024)
        print(f"ENCODED FINAL: {out_mp4} ({sz:.2f} MiB)", flush=True)


if __name__ == "__main__":
    main()
