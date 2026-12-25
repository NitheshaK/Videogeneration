import argparse
import functools
import http.server
import multiprocessing
import shutil
import socketserver
import subprocess
import threading
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path("/home/antigravity/NitheshaK/Videogeneration")
SOURCE_DIR = ROOT / "production" / "source"
PREVIEW_FRAMES = ROOT / "production" / "previews" / "frames_22_32"
FINAL_DIR = ROOT / "production" / "final"
FRAMES_DIR = FINAL_DIR / "frames_full"
AUDIO_FULL = SOURCE_DIR / "audio_mix_full.wav"
OUT_MP4 = FINAL_DIR / "why_airplane_windows_are_never_square.mp4"

FPS = 30
WIDTH = 1080
HEIGHT = 1920
DURATION = 60.2
TOTAL_FRAMES = int(round(DURATION * FPS))  # 1806 frames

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

def render_chunk(args):
    worker_id, frame_indices, port = args
    if not frame_indices:
        return 0
    time.sleep(worker_id * 2.0)
    url = f"http://127.0.0.1:{port}/index.html"
    t0 = time.time()
    rendered = 0
    with sync_playwright() as p:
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
        page.goto(url, wait_until="networkidle", timeout=90000)
        page.wait_for_function("() => window.__SCENE_READY__ === true", timeout=90000)

        for idx in frame_indices:
            frame_path = FRAMES_DIR / f"{idx:06d}.png"
            if frame_path.exists():
                continue
            t = idx / FPS
            page.evaluate(f"() => window.renderAt({t:.6f})")
            page.screenshot(path=str(frame_path), type="png")
            rendered += 1
            if rendered % 25 == 0 or idx == frame_indices[-1]:
                elapsed = time.time() - t0
                print(f"[W{worker_id}] {rendered}/{len(frame_indices)} frames (last idx={idx}, t={t:.2f}s) elapsed={elapsed:.1f}s", flush=True)

        browser.close()
    return rendered

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--max-frames", type=int, default=0, help="Render at most N remaining frames this run (0 = all)")
    args = parser.parse_args()

    FINAL_DIR.mkdir(parents=True, exist_ok=True)
    FRAMES_DIR.mkdir(parents=True, exist_ok=True)

    # Reuse exact already-verified preview frames (22.0s - 32.0s -> indices 660..959)
    reused = 0
    if PREVIEW_FRAMES.exists():
        for i in range(300):
            src = PREVIEW_FRAMES / f"{i:06d}.png"
            dst = FRAMES_DIR / f"{660 + i:06d}.png"
            if src.exists() and not dst.exists():
                shutil.copy2(src, dst)
                reused += 1
    if reused:
        print(f"Reused {reused} verified preview frames (indices 660..959).", flush=True)

    # Collect remaining frames
    all_todo = [i for i in range(TOTAL_FRAMES) if not (FRAMES_DIR / f"{i:06d}.png").exists()]
    todo = all_todo[:args.max_frames] if args.max_frames > 0 else all_todo
    print(f"Total remaining: {len(all_todo)} / {TOTAL_FRAMES}; rendering this batch: {len(todo)}", flush=True)

    if todo:
        httpd, port = start_server(SOURCE_DIR)
        try:
            num_workers = min(4, len(todo))
            buckets = [todo[k::num_workers] for k in range(num_workers)]
            tasks = [(k, b, port) for k, b in enumerate(buckets)]
            t_start = time.time()
            with multiprocessing.Pool(processes=num_workers) as pool:
                results = pool.map(render_chunk, tasks)
            print(f"Batch finished. Rendered {sum(results)} frames in {time.time() - t_start:.1f}s", flush=True)
        finally:
            httpd.shutdown()

    remaining_after = [i for i in range(TOTAL_FRAMES) if not (FRAMES_DIR / f"{i:06d}.png").exists()]
    if remaining_after:
        print(f"Still remaining after batch: {len(remaining_after)} frames. Run again to continue.", flush=True)
        return

    # Verify zero missing frames
    missing = [i for i in range(TOTAL_FRAMES) if not (FRAMES_DIR / f"{i:06d}.png").exists()]
    if missing:
        raise RuntimeError(f"Missing {len(missing)} frames! First few: {missing[:10]}")
    print(f"Verified all {TOTAL_FRAMES} sequential PNG frames exist.", flush=True)

    # Encode final MP4
    subprocess.run([
        "ffmpeg", "-y", "-v", "error",
        "-framerate", str(FPS),
        "-i", str(FRAMES_DIR / "%06d.png"),
        "-i", str(AUDIO_FULL),
        "-c:v", "libx264",
        "-preset", "medium",
        "-crf", "20",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-b:a", "192k",
        "-shortest",
        "-movflags", "+faststart",
        str(OUT_MP4),
    ], check=True)
    print(f"Encoded final MP4: {OUT_MP4}", flush=True)

if __name__ == "__main__":
    main()
