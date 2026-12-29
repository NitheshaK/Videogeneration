#!/usr/bin/env python3
"""Render Kukke Sri Subrahmanya YouTube Shorts (9:16), YouTube (16:9), and clean cover
thumbnails using headless Chromium for razor-sharp Noto Sans Kannada shaping.
"""
import functools
import http.server
import socketserver
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

PKG = Path(__file__).resolve().parent
SRC = PKG.parent / "source"
HERO_BG = "../source/assets/bg/bg_vasuki_garuda_combo.jpg"
AERIAL = "./kukke_temple_aerial_real.jpg"

HTML_SHORTS = f"""<!DOCTYPE html><html lang="kn"><head><meta charset="utf-8"><style>
*{{box-sizing:border-box;margin:0;padding:0}}
body{{width:1080px;height:1920px;overflow:hidden;font-family:"Noto Sans Kannada","Noto Sans",sans-serif;background:#070b12}}
.wrap{{position:relative;width:1080px;height:1920px;overflow:hidden}}
.bg{{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:contrast(1.06) saturate(1.12)}}
.shade-top{{position:absolute;inset:0 0 auto 0;height:620px;background:linear-gradient(180deg,rgba(4,8,14,0.88) 0%,rgba(4,8,14,0.48) 58%,rgba(4,8,14,0) 100%)}}
.shade-bot{{position:absolute;inset:auto 0 0 0;height:620px;background:linear-gradient(0deg,rgba(4,8,14,0.92) 0%,rgba(4,8,14,0.52) 60%,rgba(4,8,14,0) 100%)}}
.badge{{position:absolute;top:92px;left:50%;transform:translateX(-50%);padding:14px 38px;border-radius:999px;background:linear-gradient(135deg,#2a1808,#5c3608);border:2.5px solid #ffd56b;color:#ffe699;font-size:38px;font-weight:800;white-space:nowrap;box-shadow:0 12px 34px rgba(0,0,0,0.65);text-shadow:0 3px 10px rgba(0,0,0,0.8)}}
.title-box{{position:absolute;top:198px;left:54px;right:54px;text-align:center}}
.t-main{{color:#ffe169;font-size:74px;font-weight:900;line-height:1.22;text-shadow:-5px -5px 0 #0a0c12,5px -5px 0 #0a0c12,-5px 5px 0 #0a0c12,5px 5px 0 #0a0c12,0 10px 28px rgba(0,0,0,0.92)}}
.t-sub{{margin-top:16px;display:inline-block;padding:10px 28px;border-radius:14px;background:rgba(155,22,22,0.90);border:2px solid #ffd56b;color:#fff7e0;font-size:40px;font-weight:800;text-shadow:0 3px 10px rgba(0,0,0,0.75);box-shadow:0 8px 26px rgba(0,0,0,0.55)}}
.aerial-card{{position:absolute;bottom:140px;right:56px;width:410px;border-radius:22px;overflow:hidden;border:4px solid #ffd56b;background:#0b1018;box-shadow:0 22px 54px rgba(0,0,0,0.85)}}
.aerial-img-wrap{{position:relative;width:410px;height:330px;overflow:hidden}}
.aerial-img{{width:100%;height:100%;object-fit:cover;object-position:52% 45%}}
.pin{{position:absolute;left:52.5%;top:44.7%;width:24px;height:24px;margin:-12px 0 0 -12px;border-radius:50%;background:#ffdf63;border:3.5px solid #fff;box-shadow:0 0 0 8px rgba(255,213,90,0.36),0 0 28px rgba(255,200,50,0.95)}}
.aerial-foot{{padding:12px 14px;text-align:center;color:#ffe699;font-size:21px;font-weight:800;white-space:nowrap;background:linear-gradient(180deg,#141b26,#0b0f17)}}
.cta-pill{{position:absolute;bottom:248px;left:56px;padding:16px 30px;border-radius:18px;background:rgba(9,13,20,0.86);border:2.5px solid rgba(255,213,107,0.75);color:#fff2cc;font-size:34px;font-weight:800;line-height:1.35;text-shadow:0 3px 10px rgba(0,0,0,0.9)}}
.cta-pill span{{color:#ffdf63}}
</style></head><body><div class="wrap">
  <img class="bg" src="{HERO_BG}" />
  <div class="shade-top"></div>
  <div class="shade-bot"></div>
  <div class="badge">ಕುಕ್ಕೆ ಶ್ರೀ ಸುಬ್ರಹ್ಮಣ್ಯ</div>
  <div class="title-box">
    <div class="t-main">ಬೆಳ್ಳಿಯ ಗರುಡ ಸ್ತಂಭದ ರಹಸ್ಯ!</div>
    <div class="t-sub">ವಾಸುಕಿಯನ್ನು ಕಾಪಾಡಿದ ಸುಬ್ರಹ್ಮಣ್ಯ</div>
  </div>
  <div class="cta-pill">ಪವಿತ್ರ ಕಥೆ &bull;<br/><span>ದಕ್ಷಿಣ ಕನ್ನಡ</span></div>
  <div class="aerial-card">
    <div class="aerial-img-wrap">
      <img class="aerial-img" src="{AERIAL}" />
      <div class="pin"></div>
    </div>
    <div class="aerial-foot">ನೈಜ ಏರಿಯಲ್ ನೋಟ &bull; ಕುಕ್ಕೆ ದೇಗುಲ</div>
  </div>
</div></body></html>"""

HTML_YT = f"""<!DOCTYPE html><html lang="kn"><head><meta charset="utf-8"><style>
*{{box-sizing:border-box;margin:0;padding:0}}
body{{width:1280px;height:720px;overflow:hidden;font-family:"Noto Sans Kannada","Noto Sans",sans-serif;background:#070b12}}
.wrap{{position:relative;width:1280px;height:720px;display:flex;overflow:hidden}}
.left{{position:relative;flex:1.18;overflow:hidden}}
.left img{{width:100%;height:100%;object-fit:cover;object-position:50% 42%;filter:contrast(1.07) saturate(1.12)}}
.fade{{position:absolute;inset:0;background:linear-gradient(90deg,rgba(4,8,14,0.82) 0%,rgba(4,8,14,0.38) 58%,rgba(4,8,14,0.88) 100%)}}
.right{{position:relative;width:440px;padding:34px 28px;display:flex;flex-direction:column;justify-content:center;background:#0a0f18;border-left:4px solid #ffd56b}}
.aerial-card{{border-radius:18px;overflow:hidden;border:3.5px solid #ffd56b;box-shadow:0 16px 40px rgba(0,0,0,0.8)}}
.aerial-img-wrap{{position:relative;width:100%;height:340px;overflow:hidden}}
.aerial-img{{width:100%;height:100%;object-fit:cover;object-position:52% 45%}}
.pin{{position:absolute;left:52.5%;top:44.7%;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:#ffdf63;border:3px solid #fff;box-shadow:0 0 0 7px rgba(255,213,90,0.36),0 0 24px rgba(255,200,50,0.95)}}
.aerial-foot{{padding:10px 12px;text-align:center;color:#ffe699;font-size:17px;font-weight:800;white-space:nowrap;background:linear-gradient(180deg,#141b26,#0b0f17)}}
.overlay-text{{position:absolute;left:46px;top:46px;bottom:46px;width:740px;display:flex;flex-direction:column;justify-content:center;gap:18px;z-index:2}}
.badge{{align-self:flex-start;padding:10px 28px;border-radius:999px;background:linear-gradient(135deg,#2a1808,#5c3608);border:2px solid #ffd56b;color:#ffe699;font-size:28px;font-weight:800;white-space:nowrap}}
.t-main{{color:#ffe169;font-size:66px;font-weight:900;line-height:1.18;text-shadow:-4px -4px 0 #090b10,4px -4px 0 #090b10,-4px 4px 0 #090b10,4px 4px 0 #090b10,0 8px 24px rgba(0,0,0,0.95)}}
.t-sub{{align-self:flex-start;padding:10px 24px;border-radius:12px;background:rgba(155,22,22,0.92);border:2px solid #ffd56b;color:#fff7e0;font-size:32px;font-weight:800;white-space:nowrap}}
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
    <div class="aerial-card">
      <div class="aerial-img-wrap">
        <img class="aerial-img" src="{AERIAL}" />
        <div class="pin"></div>
      </div>
      <div class="aerial-foot">ನೈಜ ಏರಿಯಲ್ ನೋಟ &bull; ಕುಕ್ಕೆ ದೇಗುಲ</div>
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
