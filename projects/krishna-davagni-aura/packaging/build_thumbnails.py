#!/usr/bin/env python3
"""Render viral cinema-poster thumbnails for Bal Krishna — Davagni:
  1. thumbnail_reels_9x16.png     (1080x1920) — Full Instagram Reels / Shorts cover
  2. thumbnail_reels_grid_4x5.png (1080x1350) — Instagram Feed / Profile grid cover
  3. thumbnail_youtube_16x9.png   (1280x720)  — Widescreen YouTube thumbnail
"""
import functools
import http.server
import socketserver
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

PKG = Path(__file__).resolve().parent
HERO_FLOAT = "../qa/thumb_sources/s5_float.png"
HERO_DOME = "../qa/thumb_sources/s1_fire.png"
HERO_FLUTE = "../qa/thumb_sources/s6_flute.png"

HTML_REELS_9x16 = f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><style>
*{{box-sizing:border-box;margin:0;padding:0}}
body{{width:1080px;height:1920px;overflow:hidden;font-family:"Noto Sans","Liberation Sans",sans-serif;background:#050b12}}
.wrap{{position:relative;width:1080px;height:1920px;overflow:hidden}}

/* Live ambient base: fiery dome below + starry flute sky at top */
.bg-top{{
  position:absolute;left:0;top:0;width:1080px;height:960px;
  object-fit:cover;object-position:50% 45%;
  filter:blur(18px) brightness(0.46) saturate(1.22);
  transform:scale(1.08);
}}
.bg-bot{{
  position:absolute;left:0;bottom:0;width:1080px;height:1120px;
  object-fit:cover;object-position:50% 60%;
  filter:contrast(1.08) saturate(1.16) brightness(0.58);
  -webkit-mask-image:linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.45) 26%, #000 54%, #000 100%);
  mask-image:linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.45) 26%, #000 54%, #000 100%);
}}

/* Hero centerpiece: floating Krishna absorbing golden firelight (face & peacock feather 100% clear!) */
.hero{{
  position:absolute;left:0;top:270px;width:1080px;height:860px;
  object-fit:cover;object-position:50% 42%;
  filter:contrast(1.08) saturate(1.14);
  -webkit-mask-image:linear-gradient(180deg, transparent 0%, #000 16%, #000 78%, transparent 100%);
  mask-image:linear-gradient(180deg, transparent 0%, #000 16%, #000 78%, transparent 100%);
}}

.gold-aura{{
  position:absolute;left:50%;top:1165px;width:960px;height:360px;
  transform:translate(-50%,-50%);
  background:radial-gradient(ellipse at 50% 50%, rgba(255,196,74,0.22) 0%, rgba(255,140,36,0.08) 54%, rgba(255,140,36,0) 80%);
}}
.scrim-text{{
  position:absolute;left:0;right:0;top:980px;height:560px;
  background:linear-gradient(180deg, rgba(4,9,15,0) 0%, rgba(4,9,15,0.72) 32%, rgba(4,9,15,0.78) 68%, rgba(4,9,15,0) 100%);
}}
.poster-border{{
  position:absolute;left:36px;right:36px;top:36px;bottom:36px;
  border:1.5px solid rgba(255,214,112,0.28);
  border-radius:26px;pointer-events:none;
}}

/* Typography lockup inside 1:1 safe band (y=420..1500) WITHOUT covering Krishna's face! */
.lockup{{
  position:absolute;left:48px;right:48px;top:1195px;transform:translateY(-50%);
  display:flex;flex-direction:column;align-items:center;text-align:center;z-index:4;
}}
.kicker{{
  display:inline-flex;align-items:center;gap:10px;
  padding:9px 28px;margin-bottom:18px;border-radius:999px;
  background:rgba(6,12,20,0.82);border:1.6px solid rgba(255,214,112,0.82);
  color:#ffe9a6;font-size:24px;font-weight:700;letter-spacing:3px;white-space:nowrap;
  box-shadow:0 8px 26px rgba(0,0,0,0.75);
}}
.dot{{width:8px;height:8px;border-radius:50%;background:#ffd463;box-shadow:0 0 10px #ffd463}}
.line1{{
  color:#fffaf0;font-size:66px;font-weight:800;line-height:1.10;letter-spacing:1.5px;white-space:nowrap;
  text-shadow:-4px -4px 0 #070a10,4px -4px 0 #070a10,-4px 4px 0 #070a10,4px 4px 0 #070a10,0 10px 30px rgba(0,0,0,0.98);
}}
.line2{{
  margin-top:4px;color:#ffd95a;font-size:84px;font-weight:900;line-height:1.06;letter-spacing:1.5px;white-space:nowrap;
  text-shadow:-5px -5px 0 #070a10,5px -5px 0 #070a10,-5px 5px 0 #070a10,5px 5px 0 #070a10,0 0 38px rgba(255,186,48,0.62),0 12px 34px rgba(0,0,0,0.98);
}}
.rule-wrap{{display:flex;align-items:center;justify-content:center;gap:14px;width:540px;margin:20px 0 12px 0}}
.rule{{flex:1;height:2px;background:linear-gradient(90deg,rgba(255,214,112,0),rgba(255,214,112,0.88),rgba(255,214,112,0))}}
.diamond{{width:10px;height:10px;background:#ffd463;transform:rotate(45deg);box-shadow:0 0 12px rgba(255,212,99,0.9)}}
.sub{{
  color:#f8e8c4;font-size:28px;font-weight:600;letter-spacing:1.2px;white-space:nowrap;
  text-shadow:0 3px 16px rgba(0,0,0,0.98);
}}
</style></head><body><div class="wrap">
  <img class="bg-top" src="{HERO_FLUTE}" />
  <img class="bg-bot" src="{HERO_DOME}" />
  <img class="hero" src="{HERO_FLOAT}" />
  <div class="scrim-text"></div>
  <div class="gold-aura"></div>
  <div class="poster-border"></div>
  <div class="lockup">
    <div class="kicker"><span class="dot"></span>BAL KRISHNA &bull; DAVAGNI</div>
    <div class="line1">HE SWALLOWED</div>
    <div class="line2">THE FOREST FIRE</div>
    <div class="rule-wrap"><span class="rule"></span><span class="diamond"></span><span class="rule"></span></div>
    <div class="sub">When Fear Meets Divine Aura</div>
  </div>
</div></body></html>"""

HTML_GRID_4x5 = f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><style>
*{{box-sizing:border-box;margin:0;padding:0}}
body{{width:1080px;height:1350px;overflow:hidden;font-family:"Noto Sans","Liberation Sans",sans-serif;background:#050b12}}
.wrap{{position:relative;width:1080px;height:1350px;overflow:hidden}}
.bg-bot{{
  position:absolute;left:0;bottom:0;width:1080px;height:780px;
  object-fit:cover;object-position:50% 62%;
  filter:contrast(1.08) saturate(1.16) brightness(0.56);
  -webkit-mask-image:linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.5) 28%, #000 56%, #000 100%);
  mask-image:linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.5) 28%, #000 56%, #000 100%);
}}
.hero{{
  position:absolute;left:0;top:0;width:1080px;height:820px;
  object-fit:cover;object-position:50% 38%;
  filter:contrast(1.08) saturate(1.14);
  -webkit-mask-image:linear-gradient(180deg, #000 0%, #000 72%, transparent 100%);
  mask-image:linear-gradient(180deg, #000 0%, #000 72%, transparent 100%);
}}
.scrim-text{{
  position:absolute;left:0;right:0;top:690px;height:520px;
  background:linear-gradient(180deg, rgba(4,9,15,0) 0%, rgba(4,9,15,0.74) 36%, rgba(4,9,15,0.82) 72%, rgba(4,9,15,0.28) 100%);
}}
.poster-border{{position:absolute;left:28px;right:28px;top:28px;bottom:28px;border:1.5px solid rgba(255,214,112,0.30);border-radius:22px;pointer-events:none}}
.lockup{{
  position:absolute;left:44px;right:44px;top:965px;transform:translateY(-50%);
  display:flex;flex-direction:column;align-items:center;text-align:center;z-index:4;
}}
.kicker{{
  display:inline-flex;align-items:center;gap:10px;
  padding:8px 26px;margin-bottom:16px;border-radius:999px;
  background:rgba(6,12,20,0.82);border:1.6px solid rgba(255,214,112,0.82);
  color:#ffe9a6;font-size:22px;font-weight:700;letter-spacing:2.8px;white-space:nowrap;
}}
.dot{{width:8px;height:8px;border-radius:50%;background:#ffd463;box-shadow:0 0 10px #ffd463}}
.line1{{color:#fffaf0;font-size:62px;font-weight:800;line-height:1.10;letter-spacing:1.2px;white-space:nowrap;text-shadow:-4px -4px 0 #070a10,4px -4px 0 #070a10,-4px 4px 0 #070a10,4px 4px 0 #070a10,0 10px 30px rgba(0,0,0,0.98)}}
.line2{{margin-top:4px;color:#ffd95a;font-size:80px;font-weight:900;line-height:1.06;letter-spacing:1.2px;white-space:nowrap;text-shadow:-5px -5px 0 #070a10,5px -5px 0 #070a10,-5px 5px 0 #070a10,5px 5px 0 #070a10,0 0 36px rgba(255,186,48,0.62),0 12px 34px rgba(0,0,0,0.98)}}
.rule-wrap{{display:flex;align-items:center;justify-content:center;gap:14px;width:500px;margin:16px 0 10px 0}}
.rule{{flex:1;height:2px;background:linear-gradient(90deg,rgba(255,214,112,0),rgba(255,214,112,0.88),rgba(255,214,112,0))}}
.diamond{{width:10px;height:10px;background:#ffd463;transform:rotate(45deg)}}
.sub{{color:#f8e8c4;font-size:26px;font-weight:600;letter-spacing:1.2px;white-space:nowrap;text-shadow:0 3px 16px rgba(0,0,0,0.98)}}
</style></head><body><div class="wrap">
  <img class="bg-bot" src="{HERO_DOME}" />
  <img class="hero" src="{HERO_FLOAT}" />
  <div class="scrim-text"></div>
  <div class="poster-border"></div>
  <div class="lockup">
    <div class="kicker"><span class="dot"></span>BAL KRISHNA &bull; DAVAGNI</div>
    <div class="line1">HE SWALLOWED</div>
    <div class="line2">THE FOREST FIRE</div>
    <div class="rule-wrap"><span class="rule"></span><span class="diamond"></span><span class="rule"></span></div>
    <div class="sub">When Fear Meets Divine Aura</div>
  </div>
</div></body></html>"""

HTML_YT_16x9 = f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><style>
*{{box-sizing:border-box;margin:0;padding:0}}
body{{width:1280px;height:720px;overflow:hidden;font-family:"Noto Sans","Liberation Sans",sans-serif;background:#050b12}}
.wrap{{position:relative;width:1280px;height:720px;overflow:hidden}}
.hero{{position:absolute;inset:0;width:1280px;height:720px;object-fit:cover;object-position:50% 42%;filter:contrast(1.09) saturate(1.15)}}
.scrim{{position:absolute;inset:0;background:linear-gradient(0deg, rgba(4,9,15,0.88) 0%, rgba(4,9,15,0.42) 38%, rgba(4,9,15,0.0) 64%)}}
.poster-border{{position:absolute;left:20px;right:20px;top:20px;bottom:20px;border:1.5px solid rgba(255,214,112,0.34);border-radius:18px;pointer-events:none}}
.lockup{{
  position:absolute;left:48px;right:48px;bottom:42px;
  display:flex;flex-direction:column;align-items:center;text-align:center;z-index:4;
}}
.kicker{{
  display:inline-flex;align-items:center;gap:8px;
  padding:6px 20px;margin-bottom:10px;border-radius:999px;
  background:rgba(6,12,20,0.80);border:1.5px solid rgba(255,214,112,0.85);
  color:#ffe9a6;font-size:18px;font-weight:700;letter-spacing:2.4px;white-space:nowrap;
}}
.dot{{width:7px;height:7px;border-radius:50%;background:#ffd463}}
.title-row{{display:flex;align-items:baseline;gap:16px;white-space:nowrap}}
.line1{{color:#fffaf0;font-size:52px;font-weight:800;letter-spacing:1px;text-shadow:-3px -3px 0 #070a10,3px -3px 0 #070a10,-3px 3px 0 #070a10,3px 3px 0 #070a10,0 8px 24px rgba(0,0,0,0.98)}}
.line2{{color:#ffd95a;font-size:60px;font-weight:900;letter-spacing:1px;text-shadow:-4px -4px 0 #070a10,4px -4px 0 #070a10,-4px 4px 0 #070a10,4px 4px 0 #070a10,0 0 28px rgba(255,186,48,0.62),0 8px 24px rgba(0,0,0,0.98)}}
</style></head><body><div class="wrap">
  <img class="hero" src="{HERO_FLOAT}" />
  <div class="scrim"></div>
  <div class="poster-border"></div>
  <div class="lockup">
    <div class="kicker"><span class="dot"></span>BAL KRISHNA &bull; DAVAGNI</div>
    <div class="title-row">
      <span class="line1">HE SWALLOWED</span>
      <span class="line2">THE FOREST FIRE</span>
    </div>
  </div>
</div></body></html>"""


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
        ("_tmp_reels_9x16.html", HTML_REELS_9x16, 1080, 1920, "thumbnail_reels_9x16.png"),
        ("_tmp_grid_4x5.html", HTML_GRID_4x5, 1080, 1350, "thumbnail_reels_grid_4x5.png"),
        ("_tmp_yt_16x9.html", HTML_YT_16x9, 1280, 720, "thumbnail_youtube_16x9.png"),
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
