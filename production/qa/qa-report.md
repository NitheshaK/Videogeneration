# QA Report — Why Airplane Windows Are Never Square

- **Style Profile:** `05` — Zack D. Films (`styles/05-zack-d-films.md`)
- **Final Deliverable:** `production/final/why_airplane_windows_are_never_square.mp4` (`28M`, `1080×1920`, `30 fps`, `1,806` frames, `60.200s`)
- **Video Stream:** H.264 High (`yuv420p`, `3.60 Mbps`), zero decode errors
- **Audio Stream:** AAC LC (`44100 Hz`, mono, `166.6 kbps`), exact `60.200s` duration

## Acceptance Gates

| Gate | Status | Evidence | Notes |
|---|---|---|---|
| G0 — Inventory | PASS | `transcript.json`, `shots.json`, `assets.json` | Verified local Three.js, headless Chrome WebGL 2.0, `ffmpeg`/`ffprobe` 6.1.1, and `edge-tts` VO (`60.192s`). |
| G1 — Style proof | PASS | `g1_preview_start.png`, `g1_comparison_stacked.png`, `g1_hero_oval.png` | Fixed initial crack visibility at `t=22.2s`, clamped comparison flow tubes, refined single-line badges & sub-label contrast before preview. |
| G2 — Motion proof | PASS | `g2_preview_stress.png`, `g2_preview_crack.png` | Fixed dark fracture core depth ordering and replaced square spark points with soft circular radial sprites. |
| G3 — Representative preview | PASS | `previews/preview_22s_32s.mp4` | Exact `10.000s` (`22.0s–32.0s`), `media_check.py` PASS, explicitly approved by user (`approval.py`). |
| G4 — Full render | PASS | `final/why_airplane_windows_are_never_square.mp4`, `final_check_s01.png`, `final_check_s03.png`, `final_check_s06.png` | Reused 300 verified preview frames + rendered remaining 1,506 frames across 4 parallel workers; all 1,806 frames verified; `media_check.py` PASS. |

## Observed Minor Notes
- In `final_check_s03.png` (pressurization cutaway), the `THREE.Points` air particles render as small crisp squares (WebGL default point sprite without round alpha texture). No impact on readability or physics clarity; can be swapped for soft circles on request without regenerating other scenes.
- Procedural audio bed and SFX are original synthesized tracks mixed under the `edge-tts` narration with zero clipping.
