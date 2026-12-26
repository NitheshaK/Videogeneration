import argparse
import functools
import http.server
import socketserver
import subprocess
import threading
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path("/home/antigravity/NitheshaK/Videogeneration/projects/mangalore-huli-vesha/production")
SOURCE_DIR = ROOT / "source"
QA_DIR = ROOT / "qa"
PREVIEW_DIR = ROOT / "previews"
FINAL_DIR = ROOT / "final"

FPS = 30
WIDTH = 1080
HEIGHT = 1920

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass

def start_server(directory: Path):
    handler = functools.partial(QuietHandler, directory=str(directory))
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
            "--use-gl=angle",
            "--use-angle=swiftshader",
            "--enable-unsafe-swiftshader",
            "--ignore-gpu-blocklist",
            "--no-sandbox",
            "--disable-dev-shm-usage",
        ],
    )
    page = browser.new_page(viewport={"width": WIDTH, "height": HEIGHT}, device_scale_factor=1)
    page.on("pageerror", lambda err: print("PAGE_ERROR:", err, flush=True))
    page.on("console", lambda msg: print("CONSOLE:", msg.text, flush=True) if msg.type == "error" else None)
    page.goto(url, wait_until="networkidle", timeout=90000)
    page.wait_for_function("() => window.__SCENE_READY__ === true", timeout=90000)
    return browser, page

def render_sequence(page, start_s: float, end_s: float, frames_dir: Path, audio_path: Path, out_mp4: Path):
    frames_dir.mkdir(parents=True, exist_ok=True)
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    total_frames = int(round((end_s - start_s) * FPS))
    t0 = time.time()
    for i in range(total_frames):
        t = start_s + i / FPS
        frame_path = frames_dir / f"{i:06d}.png"
        if frame_path.exists():
            continue
        page.evaluate(f"() => window.renderAt({t:.6f})")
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
        "-crf", "20",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-b:a", "192k",
        "-shortest",
        "-movflags", "+faststart",
        str(out_mp4),
    ], check=True)
    print(f"Encoded {out_mp4}", flush=True)

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--mode", choices=["proof", "preview"], required=True)
    args = parser.parse_args()

    httpd, port = start_server(SOURCE_DIR)
    url = f"http://127.0.0.1:{port}/index.html"
    try:
        with sync_playwright() as p:
            browser, page = launch_page(p, url)
            if args.mode == "proof":
                QA_DIR.mkdir(parents=True, exist_ok=True)
                times = [
                    (2.2, "g1_s01_roar.png"),
                    (18.5, "g1_s03_navaratri.png"),
                    (39.0, "g2_s05_paint.png"),
                    (44.2, "g2_s05_drums.png"),
                    (57.8, "g1_s07_finale.png"),
                ]
                for t, name in times:
                    page.evaluate(f"() => window.renderAt({t:.3f})")
                    out = QA_DIR / name
                    page.screenshot(path=str(out), type="png")
                    print(f"Saved proof frame: {out} (t={t:.2f}s)", flush=True)
            elif args.mode == "preview":
                render_sequence(
                    page,
                    37.0,
                    47.0,
                    PREVIEW_DIR / "frames_37_47",
                    SOURCE_DIR / "audio_mix_preview.wav",
                    PREVIEW_DIR / "preview_37s_47s.mp4",
                )
            browser.close()
    finally:
        httpd.shutdown()

if __name__ == "__main__":
    main()
