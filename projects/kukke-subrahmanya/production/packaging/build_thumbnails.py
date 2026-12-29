#!/usr/bin/env python3
"""Render cinema-poster Instagram Reels covers for Kukke Sri Subrahmanya:
  1. thumbnail_shorts_9x16.png       (1080x1920) — Full Reels / Shorts vertical cover
  2. thumbnail_reels_grid_4x5.png    (1080x1350) — Instagram Feed / Reels grid crop cover
  3. thumbnail_youtube_16x9.png      (1280x720)  — Widescreen YouTube thumbnail
  4. thumbnail_cover_clean.png       (1080x1920) — Clean text-free poster

Design principles for Instagram Reels:
  - Seamless feathered blend: Garuda/Vasuki epic hero sky melts through monsoon mist
    into the 2D anime Kukke Sri Subrahmanya Rajagopuram below (NO boxy inset collage!).
  - Center-weighted typography guaranteed 100% legible inside the 1:1 profile grid crop
    (y = 420..1500 in 1080x1920).
  - High-contrast ivory + metallic gold gradient display type + thin hairline gold accents.
"""
import functools
import http.server
import socketserver
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

PKG = Path(__file__).resolve().parent
HERO_BG = "../source/assets/bg/bg_vasuki_garuda_combo.jpg"
TEMPLE_2D = "./kukke_temple_front_2d.jpg"

HTML_REELS_9x16 = f"""<!DOCTYPE html><html lang="kn"><head><meta charset="utf-8"><style>
*{{box-sizing:border-box;margin:0;padding:0}}
body{{width:1080px;height:1920px;overflow:hidden;font-family:"Noto Sans Kannada","Noto Sans",sans-serif;background:#070b12}}
.wrap{{position:relative;width:1080px;height:1920px;overflow:hidden}}

/* Seamless vertical movie-poster double exposure */
.hero{{
  position:absolute;left:0;top:0;width:1080px;height:1260px;
  object-fit:cover;object-position:50% 34%;
  filter:contrast(1.10) saturate(1.16) brightness(0.96);
  -webkit-mask-image:linear-gradient(180deg, #000 0%, #000 72%, transparent 100%);
  mask-image:linear-gradient(180deg, #000 0%, #000 72%, transparent 100%);
}}
.temple{{
  position:absolute;left:0;bottom:0;width:1080px;height:940px;
  object-fit:cover;object-position:50% 24%;
  filter:contrast(1.08) saturate(1.10) brightness(0.92);
  -webkit-mask-image:linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.45) 18%, #000 38%, #000 100%);
  mask-image:linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.45) 18%, #000 38%, #000 100%);
}}

/* Atmospheric mist seam + warm divine glow behind headline */
.mist-seam{{
  position:absolute;left:0;right:0;top:690px;height:520px;
  background:radial-gradient(ellipse 95% 58% at 50% 50%,
    rgba(6,10,18,0.88) 0%,
    rgba(8,14,24,0.68) 44%,
    rgba(8,14,24,0.18) 76%,
    rgba(8,14,24,0) 100%);
}}
.gold-aura{{
  position:absolute;left:50%;top:960px;width:960px;height:360px;
  transform:translate(-50%,-50%);
  background:radial-gradient(ellipse at 50% 50%,
    rgba(255,198,84,0.22) 0%,
    rgba(255,168,54,0.08) 52%,
    rgba(255,168,54,0) 80%);
}}
.vig{{
  position:absolute;inset:0;
  background:
    linear-gradient(180deg,rgba(4,7,13,0.42) 0%,rgba(4,7,13,0) 16%,rgba(4,7,13,0) 78%,rgba(4,7,13,0.68) 100%),
    radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 48%, rgba(3,6,12,0.52) 100%);
}}

/* Thin editorial poster frame inside 4:5/9:16 margins */
.poster-border{{
  position:absolute;left:36px;right:36px;top:36px;bottom:36px;
  border:1.5px solid rgba(255,214,112,0.28);
  border-radius:26px;
  pointer-events:none;
}}

/* Center-locked Typography (100% safe inside Instagram 1:1 grid crop y=420..1500!) */
.text-lockup{{
  position:absolute;left:46px;right:46px;top:955px;
  transform:translateY(-50%);
  display:flex;flex-direction:column;align-items:center;text-align:center;
  z-index:4;
}}
.kicker{{
  display:inline-flex;align-items:center;gap:12px;
  padding:10px 30px;margin-bottom:24px;
  border-radius:999px;
  background:rgba(8,12,20,0.78);
  border:1.8px solid rgba(255,214,112,0.82);
  color:#ffe9a6;
  font-size:31px;font-weight:700;letter-spacing:0.6px;white-space:nowrap;
  box-shadow:0 8px 28px rgba(0,0,0,0.72);
}}
.kicker-dot{{
  width:10px;height:10px;border-radius:50%;
  background:#ffd463;
  box-shadow:0 0 12px rgba(255,212,99,0.95);
}}
.line1{{
  color:#fffaf0;
  font-size:74px;font-weight:800;line-height:1.18;white-space:nowrap;
  text-shadow:
    -4px -4px 0 #070a10,
     4px -4px 0 #070a10,
    -4px  4px 0 #070a10,
     4px  4px 0 #070a10,
     0px  10px 32px rgba(0,0,0,0.98);
}}
.line2{{
  margin-top:2px;
  color:#ffd95a;
  font-size:112px;font-weight:900;line-height:1.12;white-space:nowrap;
  text-shadow:
    -5px -5px 0 #070a10,
     5px -5px 0 #070a10,
    -5px  5px 0 #070a10,
     5px  5px 0 #070a10,
     0px  0px 38px rgba(255,190,60,0.58),
     0px  12px 36px rgba(0,0,0,0.98);
}}
.rule-wrap{{
  display:flex;align-items:center;justify-content:center;gap:18px;
  width:680px;margin:20px 0 14px 0;
}}
.rule{{flex:1;height:2px;background:linear-gradient(90deg,rgba(255,214,112,0),rgba(255,214,112,0.88),rgba(255,214,112,0))}}
.diamond{{width:12px;height:12px;background:#ffd463;transform:rotate(45deg);box-shadow:0 0 14px rgba(255,212,99,0.9)}}
.sub{{
  color:#f8e8c4;
  font-size:36px;font-weight:700;white-space:nowrap;
  letter-spacing:0.3px;
  text-shadow:0 3px 16px rgba(0,0,0,0.96),0 1px 4px rgba(0,0,0,0.98);
}}
.bottom-tag{{
  position:absolute;left:50%;bottom:68px;transform:translateX(-50%);
  padding:8px 26px;border-radius:999px;
  background:rgba(6,10,16,0.72);
  border:1px solid rgba(255,214,112,0.45);
  color:#ffe39e;font-size:24px;font-weight:700;white-space:nowrap;
  z-index:4;
}}
</style></head><body><div class="wrap">
  <img class="hero" src="{HERO_BG}" />
  <img class="temple" src="{TEMPLE_2D}" />
  <div class="mist-seam"></div>
  <div class="gold-aura"></div>
  <div class="vig"></div>
  <div class="poster-border"></div>

  <div class="text-lockup">
    <div class="kicker"><span class="kicker-dot"></span>ಕುಕ್ಕೆ ಶ್ರೀ ಸುಬ್ರಹ್ಮಣ್ಯ &bull; ದಕ್ಷಿಣ ಕನ್ನಡ</div>
    <div class="line1">ಬೆಳ್ಳಿಯ ಗರುಡ ಸ್ತಂಭದ</div>
    <div class="line2">ರಹಸ್ಯ!</div>
    <div class="rule-wrap"><span class="rule"></span><span class="diamond"></span><span class="rule"></span></div>
    <div class="sub">ವಾಸುಕಿಯನ್ನು ಕಾಪಾಡಿದ ಶ್ರೀ ಸುಬ್ರಹ್ಮಣ್ಯ</div>
  </div>

  <div class="bottom-tag">ದಕ್ಷಿಣ ಕನ್ನಡದ ಪವಿತ್ರ ಪುರಾಣ ಕಥೆ</div>
</div></body></html>"""

HTML_GRID_4x5 = f"""<!DOCTYPE html><html lang="kn"><head><meta charset="utf-8"><style>
*{{box-sizing:border-box;margin:0;padding:0}}
body{{width:1080px;height:1350px;overflow:hidden;font-family:"Noto Sans Kannada","Noto Sans",sans-serif;background:#070b12}}
.wrap{{position:relative;width:1080px;height:1350px;overflow:hidden}}
.hero{{
  position:absolute;left:0;top:0;width:1080px;height:860px;
  object-fit:cover;object-position:50% 34%;
  filter:contrast(1.10) saturate(1.16) brightness(0.96);
  -webkit-mask-image:linear-gradient(180deg, #000 0%, #000 72%, transparent 100%);
  mask-image:linear-gradient(180deg, #000 0%, #000 72%, transparent 100%);
}}
.temple{{
  position:absolute;left:0;bottom:0;width:1080px;height:720px;
  object-fit:cover;object-position:50% 22%;
  filter:contrast(1.08) saturate(1.10) brightness(0.92);
  -webkit-mask-image:linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.45) 18%, #000 38%, #000 100%);
  mask-image:linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.45) 18%, #000 38%, #000 100%);
}}
.mist-seam{{
  position:absolute;left:0;right:0;top:430px;height:490px;
  background:radial-gradient(ellipse 96% 60% at 50% 50%,
    rgba(6,10,18,0.88) 0%,
    rgba(8,14,24,0.66) 46%,
    rgba(8,14,24,0.16) 76%,
    rgba(8,14,24,0) 100%);
}}
.gold-aura{{
  position:absolute;left:50%;top:675px;width:920px;height:320px;
  transform:translate(-50%,-50%);
  background:radial-gradient(ellipse at 50% 50%,rgba(255,198,84,0.22) 0%,rgba(255,168,54,0) 78%);
}}
.vig{{
  position:absolute;inset:0;
  background:radial-gradient(ellipse at 50% 50%,rgba(0,0,0,0) 48%,rgba(3,6,12,0.52) 100%);
}}
.poster-border{{
  position:absolute;left:30px;right:30px;top:30px;bottom:30px;
  border:1.5px solid rgba(255,214,112,0.30);border-radius:22px;pointer-events:none;
}}
.text-lockup{{
  position:absolute;left:42px;right:42px;top:675px;transform:translateY(-50%);
  display:flex;flex-direction:column;align-items:center;text-align:center;z-index:4;
}}
.kicker{{
  display:inline-flex;align-items:center;gap:11px;
  padding:9px 28px;margin-bottom:20px;border-radius:999px;
  background:rgba(8,12,20,0.78);border:1.8px solid rgba(255,214,112,0.82);
  color:#ffe9a6;font-size:29px;font-weight:700;white-space:nowrap;
  box-shadow:0 8px 26px rgba(0,0,0,0.72);
}}
.kicker-dot{{width:9px;height:9px;border-radius:50%;background:#ffd463;box-shadow:0 0 10px rgba(255,212,99,0.95)}}
.line1{{
  color:#fffaf0;font-size:70px;font-weight:800;line-height:1.18;white-space:nowrap;
  text-shadow:-4px -4px 0 #070a10,4px -4px 0 #070a10,-4px 4px 0 #070a10,4px 4px 0 #070a10,0 10px 30px rgba(0,0,0,0.98);
}}
.line2{{
  color:#ffd95a;font-size:106px;font-weight:900;line-height:1.12;white-space:nowrap;
  text-shadow:-5px -5px 0 #070a10,5px -5px 0 #070a10,-5px 5px 0 #070a10,5px 5px 0 #070a10,0 0 36px rgba(255,190,60,0.58),0 12px 34px rgba(0,0,0,0.98);
}}
.rule-wrap{{display:flex;align-items:center;justify-content:center;gap:16px;width:620px;margin:18px 0 12px 0}}
.rule{{flex:1;height:2px;background:linear-gradient(90deg,rgba(255,214,112,0),rgba(255,214,112,0.88),rgba(255,214,112,0))}}
.diamond{{width:11px;height:11px;background:#ffd463;transform:rotate(45deg);box-shadow:0 0 12px rgba(255,212,99,0.9)}}
.sub{{color:#f8e8c4;font-size:34px;font-weight:700;white-space:nowrap;text-shadow:0 3px 16px rgba(0,0,0,0.96)}}
</style></head><body><div class="wrap">
  <img class="hero" src="{HERO_BG}" />
  <img class="temple" src="{TEMPLE_2D}" />
  <div class="mist-seam"></div>
  <div class="gold-aura"></div>
  <div class="vig"></div>
  <div class="poster-border"></div>
  <div class="text-lockup">
    <div class="kicker"><span class="kicker-dot"></span>ಕುಕ್ಕೆ ಶ್ರೀ ಸುಬ್ರಹ್ಮಣ್ಯ &bull; ದಕ್ಷಿಣ ಕನ್ನಡ</div>
    <div class="line1">ಬೆಳ್ಳಿಯ ಗರುಡ ಸ್ತಂಭದ</div>
    <div class="line2">ರಹಸ್ಯ!</div>
    <div class="rule-wrap"><span class="rule"></span><span class="diamond"></span><span class="rule"></span></div>
    <div class="sub">ವಾಸುಕಿಯನ್ನು ಕಾಪಾಡಿದ ಶ್ರೀ ಸುಬ್ರಹ್ಮಣ್ಯ</div>
  </div>
</div></body></html>"""

HTML_YT = f"""<!DOCTYPE html><html lang="kn"><head><meta charset="utf-8"><style>
*{{box-sizing:border-box;margin:0;padding:0}}
body{{width:1280px;height:720px;overflow:hidden;font-family:"Noto Sans Kannada","Noto Sans",sans-serif;background:#070b12}}
.wrap{{position:relative;width:1280px;height:720px;overflow:hidden}}
.hero{{position:absolute;left:0;top:0;width:820px;height:720px;object-fit:cover;object-position:50% 34%;filter:contrast(1.09) saturate(1.14);-webkit-mask-image:linear-gradient(90deg,#000 0%,#000 72%,transparent 100%);mask-image:linear-gradient(90deg,#000 0%,#000 72%,transparent 100%)}}
.temple{{
  position:absolute;right:0;top:0;width:620px;height:720px;object-fit:cover;object-position:50% 24%;
  filter:contrast(1.08) saturate(1.10);
  -webkit-mask-image:linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.45) 16%, #000 34%, #000 100%);
  mask-image:linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.45) 16%, #000 34%, #000 100%);
}}
.scrim{{position:absolute;inset:0;background:radial-gradient(ellipse 68% 66% at 50% 50%,rgba(6,10,18,0.82) 0%,rgba(6,10,18,0.42) 60%,rgba(6,10,18,0.62) 100%)}}
.poster-border{{position:absolute;left:22px;right:22px;top:22px;bottom:22px;border:1.5px solid rgba(255,214,112,0.34);border-radius:18px;pointer-events:none}}
.text-lockup{{
  position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;z-index:4;padding:0 60px;
}}
.kicker{{
  display:inline-flex;align-items:center;gap:10px;
  padding:8px 26px;margin-bottom:16px;border-radius:999px;
  background:rgba(8,12,20,0.82);border:1.8px solid rgba(255,214,112,0.85);
  color:#ffe9a6;font-size:26px;font-weight:700;white-space:nowrap;
}}
.kicker-dot{{width:8px;height:8px;border-radius:50%;background:#ffd463;box-shadow:0 0 10px rgba(255,212,99,0.95)}}
.line1{{color:#fffaf0;font-size:66px;font-weight:800;line-height:1.18;white-space:nowrap;text-shadow:-4px -4px 0 #070a10,4px -4px 0 #070a10,-4px 4px 0 #070a10,4px 4px 0 #070a10,0 10px 28px rgba(0,0,0,0.98)}}
.line2{{color:#ffd95a;font-size:96px;font-weight:900;line-height:1.10;white-space:nowrap;text-shadow:-5px -5px 0 #070a10,5px -5px 0 #070a10,-5px 5px 0 #070a10,5px 5px 0 #070a10,0 0 34px rgba(255,190,60,0.58),0 12px 32px rgba(0,0,0,0.98)}}
.rule-wrap{{display:flex;align-items:center;justify-content:center;gap:14px;width:540px;margin:14px 0 10px 0}}
.rule{{flex:1;height:2px;background:linear-gradient(90deg,rgba(255,214,112,0),rgba(255,214,112,0.88),rgba(255,214,112,0))}}
.diamond{{width:10px;height:10px;background:#ffd463;transform:rotate(45deg)}}
.sub{{color:#f8e8c4;font-size:30px;font-weight:700;white-space:nowrap;text-shadow:0 3px 16px rgba(0,0,0,0.98)}}
</style></head><body><div class="wrap">
  <img class="hero" src="{HERO_BG}" />
  <img class="temple" src="{TEMPLE_2D}" />
  <div class="scrim"></div>
  <div class="poster-border"></div>
  <div class="text-lockup">
    <div class="kicker"><span class="kicker-dot"></span>ಕುಕ್ಕೆ ಶ್ರೀ ಸುಬ್ರಹ್ಮಣ್ಯ &bull; ದಕ್ಷಿಣ ಕನ್ನಡ</div>
    <div class="line1">ಬೆಳ್ಳಿಯ ಗರುಡ ಸ್ತಂಭದ</div>
    <div class="line2">ರಹಸ್ಯ!</div>
    <div class="rule-wrap"><span class="rule"></span><span class="diamond"></span><span class="rule"></span></div>
    <div class="sub">ವಾಸುಕಿಯನ್ನು ಕಾಪಾಡಿದ ಶ್ರೀ ಸುಬ್ರಹ್ಮಣ್ಯ</div>
  </div>
</div></body></html>"""

HTML_CLEAN = f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>
*{{box-sizing:border-box;margin:0;padding:0}}
body{{width:1080px;height:1920px;overflow:hidden;background:#070b12}}
.wrap{{position:relative;width:1080px;height:1920px;overflow:hidden}}
.hero{{position:absolute;left:0;top:0;width:1080px;height:1260px;object-fit:cover;object-position:50% 34%;filter:contrast(1.08) saturate(1.14)}}
.temple{{position:absolute;left:0;bottom:0;width:1080px;height:940px;object-fit:cover;object-position:50% 24%;filter:contrast(1.06) saturate(1.08);-webkit-mask-image:linear-gradient(180deg,transparent 0%,#000 36%,#000 100%);mask-image:linear-gradient(180deg,transparent 0%,#000 36%,#000 100%)}}
.vig{{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 48%,transparent 48%,rgba(5,9,15,0.44) 100%)}}
</style></head><body><div class="wrap"><img class="hero" src="{HERO_BG}" /><img class="temple" src="{TEMPLE_2D}" /><div class="vig"></div></div></body></html>"""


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
        ("_tmp_shorts.html", HTML_REELS_9x16, 1080, 1920, "thumbnail_shorts_9x16.png"),
        ("_tmp_grid.html", HTML_GRID_4x5, 1080, 1350, "thumbnail_reels_grid_4x5.png"),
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
