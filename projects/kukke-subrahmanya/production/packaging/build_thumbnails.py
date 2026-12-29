#!/usr/bin/env python3
"""Render Kukke Sri Subrahmanya YouTube Shorts (9:16), YouTube (16:9), and clean cover
thumbnails using headless Chromium for razor-sharp Noto Sans Kannada shaping.
Features BOTH the real front Rajagopuram photo AND real overhead satellite aerial view.
"""
import functools
import http.server
import socketserver
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

PKG = Path(__file__).resolve().parent
HERO_BG = "../source/assets/bg/bg_vasuki_garuda_combo.jpg"
AERIAL = "./kukke_temple_aerial_real.jpg"
FRONT = "./kukke_temple_front_2d.jpg"

HTML_SHORTS = f"""<!DOCTYPE html><html lang="kn"><head><meta charset="utf-8"><style>
*{{box-sizing:border-box;margin:0;padding:0}}
body{{width:1080px;height:1920px;overflow:hidden;font-family:"Noto Sans Kannada","Noto Sans",sans-serif;background:#070b12}}
.wrap{{position:relative;width:1080px;height:1920px;overflow:hidden}}
.bg{{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:contrast(1.06) saturate(1.12)}}
.shade-top{{position:absolute;inset:0 0 auto 0;height:360px;background:linear-gradient(180deg,rgba(4,8,14,0.82) 0%,rgba(4,8,14,0) 100%)}}
.shade-mid{{position:absolute;top:50%;left:0;right:0;height:520px;transform:translateY(-50%);background:radial-gradient(ellipse at 50% 50%,rgba(4,8,14,0.72) 0%,rgba(4,8,14,0.42) 52%,rgba(4,8,14,0) 82%)}}
.shade-bot{{position:absolute;inset:auto 0 0 0;height:660px;background:linear-gradient(0deg,rgba(4,8,14,0.95) 0%,rgba(4,8,14,0.62) 60%,rgba(4,8,14,0) 100%)}}
.badge{{position:absolute;top:92px;left:50%;transform:translateX(-50%);padding:14px 38px;border-radius:999px;background:linear-gradient(135deg,#2a1808,#5c3608);border:2.5px solid #ffd56b;color:#ffe699;font-size:38px;font-weight:800;white-space:nowrap;box-shadow:0 12px 34px rgba(0,0,0,0.65);text-shadow:0 3px 10px rgba(0,0,0,0.8);z-index:2}}
.title-box{{position:absolute;top:52%;left:40px;right:40px;transform:translateY(-50%);text-align:center;z-index:3}}
.t-main{{color:#ffe169;font-size:70px;font-weight:900;line-height:1.2;white-space:nowrap;text-shadow:-5px -5px 0 #0a0c12,5px -5px 0 #0a0c12,-5px 5px 0 #0a0c12,5px 5px 0 #0a0c12,0 10px 30px rgba(0,0,0,0.96)}}
.t-sub{{margin-top:18px;display:inline-block;padding:12px 32px;border-radius:14px;background:rgba(155,22,22,0.94);border:2.5px solid #ffd56b;color:#fff7e0;font-size:42px;font-weight:800;text-shadow:0 3px 10px rgba(0,0,0,0.75);box-shadow:0 10px 28px rgba(0,0,0,0.65)}}
.cards-row{{position:absolute;bottom:136px;left:52px;right:52px;display:flex;justify-content:space-between;gap:28px;z-index:2}}
.photo-card{{flex:1;border-radius:22px;overflow:hidden;border:4px solid #ffd56b;background:#0b1018;box-shadow:0 22px 54px rgba(0,0,0,0.88)}}
.img-wrap{{position:relative;width:100%;height:365px;overflow:hidden}}
.img-wrap img{{width:100%;height:100%;object-fit:cover}}
.img-front{{object-position:50% 34%;filter:contrast(1.06) saturate(1.08)}}
.img-aerial{{object-position:52% 45%}}
.pin{{position:absolute;left:52.5%;top:44.7%;width:24px;height:24px;margin:-12px 0 0 -12px;border-radius:50%;background:#ffdf63;border:3.5px solid #fff;box-shadow:0 0 0 8px rgba(255,213,90,0.36),0 0 28px rgba(255,200,50,0.95)}}
.card-foot{{padding:13px 12px;text-align:center;color:#ffe699;font-size:22px;font-weight:800;white-space:nowrap;background:linear-gradient(180deg,#141b26,#0b0f17)}}
</style></head><body><div class="wrap">
  <img class="bg" src="{HERO_BG}" />
  <div class="shade-top"></div>
  <div class="shade-mid"></div>
  <div class="shade-bot"></div>
  <div class="badge">ಕುಕ್ಕೆ ಶ್ರೀ ಸುಬ್ರಹ್ಮಣ್ಯ</div>
  <div class="title-box">
    <div class="t-main">ಬೆಳ್ಳಿಯ ಗರುಡ ಸ್ತಂಭದ ರಹಸ್ಯ!</div>
    <div class="t-sub">ವಾಸುಕಿಯನ್ನು ಕಾಪಾಡಿದ ಸುಬ್ರಹ್ಮಣ್ಯ</div>
  </div>
  <div class="cards-row">
    <div class="photo-card">
      <div class="img-wrap">
        <img class="img-front" src="{FRONT}" />
      </div>
      <div class="card-foot">ಶ್ರೀ ಕ್ಷೇತ್ರದ ಮುಂಭಾಗದ ನೋಟ</div>
    </div>
    <div class="photo-card">
      <div class="img-wrap">
        <img class="img-aerial" src="{AERIAL}" />
        <div class="pin"></div>
      </div>
      <div class="card-foot">ನೈಜ ಏರಿಯಲ್ ನೋಟ &bull; ಕುಕ್ಕೆ</div>
    </div>
  </div>
</div></body></html>"""

HTML_YT = f"""<!DOCTYPE html><html lang="kn"><head><meta charset="utf-8"><style>
*{{box-sizing:border-box;margin:0;padding:0}}
body{{width:1280px;height:720px;overflow:hidden;font-family:"Noto Sans Kannada","Noto Sans",sans-serif;background:#070b12}}
.wrap{{position:relative;width:1280px;height:720px;display:flex;overflow:hidden}}
.left{{position:relative;flex:1.18;overflow:hidden}}
.left img{{width:100%;height:100%;object-fit:cover;object-position:50% 42%;filter:contrast(1.07) saturate(1.12)}}
.fade{{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,rgba(4,8,14,0.68) 0%,rgba(4,8,14,0.38) 65%,rgba(4,8,14,0.82) 100%)}}
.right{{position:relative;width:430px;padding:24px 24px;display:flex;flex-direction:column;justify-content:center;gap:18px;background:#0a0f18;border-left:4px solid #ffd56b}}
.photo-card{{border-radius:16px;overflow:hidden;border:3px solid #ffd56b;box-shadow:0 12px 32px rgba(0,0,0,0.82);background:#0b1018}}
.img-wrap{{position:relative;width:100%;height:268px;overflow:hidden}}
.img-wrap img{{width:100%;height:100%;object-fit:cover}}
.img-front{{object-position:50% 34%;filter:contrast(1.06) saturate(1.08)}}
.img-aerial{{object-position:52% 45%}}
.pin{{position:absolute;left:52.5%;top:44.7%;width:20px;height:20px;margin:-10px 0 0 -10px;border-radius:50%;background:#ffdf63;border:3px solid #fff;box-shadow:0 0 0 6px rgba(255,213,90,0.36),0 0 22px rgba(255,200,50,0.95)}}
.card-foot{{padding:8px 10px;text-align:center;color:#ffe699;font-size:17px;font-weight:800;white-space:nowrap;background:linear-gradient(180deg,#141b26,#0b0f17)}}
.overlay-text{{position:absolute;left:0;top:0;bottom:0;width:850px;padding:40px 44px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:18px;z-index:2}}
.badge{{padding:10px 28px;border-radius:999px;background:linear-gradient(135deg,#2a1808,#5c3608);border:2px solid #ffd56b;color:#ffe699;font-size:28px;font-weight:800;white-space:nowrap}}
.t-main{{color:#ffe169;font-size:66px;font-weight:900;line-height:1.18;text-shadow:-4px -4px 0 #090b10,4px -4px 0 #090b10,-4px 4px 0 #090b10,4px 4px 0 #090b10,0 8px 24px rgba(0,0,0,0.95)}}
.t-sub{{padding:10px 24px;border-radius:12px;background:rgba(155,22,22,0.92);border:2px solid #ffd56b;color:#fff7e0;font-size:32px;font-weight:800;white-space:nowrap}}
</style></head><body><div class="wrap">
  <div class="left">
    <img src="{HERO_BG}" />
    <div class="fade"></div>
  </div>
  <div class="overlay-text">
    <div class="badge">ಕುಕ್ಕೆ ಶ್ರೀ ಸುಬ್ರಹ್ಮಣ್ಯ &bull; ದಕ್ಷಿಣ ಕನ್ನಡ</div>
    <div class="t-main">ಬೆಳ್ಳಿಯ ಗರುಡ<br/>ಸ್ತಂಭದ ರಹಸ್ಯ!</div>
    <div class="t-sub">ವಾಸುಕಿಯನ್ನು ಕಾಪಾಡಿದ ಸುಬ್ರಹ್ಮಣ್ಯ</div>
  </div>
  <div class="right">
    <div class="photo-card">
      <div class="img-wrap">
        <img class="img-front" src="{FRONT}" />
      </div>
      <div class="card-foot">ಶ್ರೀ ಕ್ಷೇತ್ರದ ಮುಂಭಾಗದ ನೋಟ</div>
    </div>
    <div class="photo-card">
      <div class="img-wrap">
        <img class="img-aerial" src="{AERIAL}" />
        <div class="pin"></div>
      </div>
      <div class="card-foot">ನೈಜ ಏರಿಯಲ್ ನೋಟ &bull; ಕುಕ್ಕೆ ದೇಗುಲ</div>
    </div>
  </div>
</div></body></html>"""

HTML_CLEAN = f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>
*{{box-sizing:border-box;margin:0;padding:0}}
body{{width:1080px;height:1920px;overflow:hidden;background:#070b12}}
.wrap{{position:relative;width:1080px;height:1920px;overflow:hidden}}
img{{width:100%;height:100%;object-fit:cover;filter:contrast(1.07) saturate(1.12)}}
.vig{{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,transparent 48%,rgba(5,9,15,0.42) 100%)}}
</style></head><body><div class="wrap"><img src="{HERO_BG}" /><div class="vig"></div></div></body></html>"""


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def main():
    root = PKG.parent
    handler = functools.partial(QuietHandler, directory=str(root))
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()

    pages = [
        ("_tmp_shorts.html", HTML_SHORTS, 1080, 1920, "thumbnail_shorts_9x16.png"),
        ("_tmp_yt.html", HTML_YT, 1280, 720, "thumbnail_youtube_16x9.png"),
        ("_tmp_clean.html", HTML_CLEAN, 1080, 1920, "thumbnail_cover_clean.png"),
    ]
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True, args=["--no-sandbox"])
            for tmp_name, html, w, h, out_name in pages:
                tmp_path = PKG / tmp_name
                tmp_path.write_text(html, encoding="utf-8")
                page = browser.new_page(viewport={"width": w, "height": h}, device_scale_factor=1)
                page.goto(f"http://127.0.0.1:{port}/packaging/{tmp_name}", wait_until="load")
                page.evaluate("() => document.fonts.ready")
                out_path = PKG / out_name
                page.screenshot(path=str(out_path), type="png")
                page.close()
                tmp_path.unlink(missing_ok=True)
                print(f"Saved {out_name}: {w}x{h} ({out_path.stat().st_size // 1024} KB)")
            browser.close()
    finally:
        httpd.shutdown()


if __name__ == "__main__":
    main()
