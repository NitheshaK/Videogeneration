# QA Report — Uppinangady Sri Sahasralingeshwara (Style 11: Zelva)

**Status:** G0–G3 **PASS** | G4 **pending user approval of preview MP4**  
**Preview file:** `previews/preview_35.6s_45.8s.mp4` (`35.60s – 45.80s` of `74.109s`)  
**Format:** `1080×1920 @ 30fps` (vertical 9:16), H.264 High Profile (`yuv420p`) + AAC stereo (`44100 Hz`)  
**Narration / Captions:** Kannada (`Noto Sans Kannada` Bold, `paint-order: stroke fill`, `60px`, `#f6c93b` with `14px` `#14100d` outline)

---

## Gate Summary

| Gate | Status | Evidence & Notes |
| --- | --- | --- |
| **G0 — Intake & Assets** | **PASS** | User-supplied voiceover extracted intact to `inputs/voiceover.mp3` (`74.109s`, SHA-256 `72823de06eb84c4657f1223ac079a66dd9317eb9534c24da4fa835ac68cd25e4`). Script verified word-for-word against audio and aligned into 37 Kannada cues (`transcript.json`). All 6 overscanned backgrounds (`1280×2276` RGB) and 5 transparent RGBA sprites inspected on `qa/asset_sprites_check.png` — crisp ink edges, zero green chroma halos, consistent character identity across poses. |
| **G1 — Style Proof** | **PASS** | All 11 key frames (`qa/g1_s01_rear_forest.png` through `qa/g1_s08_underwater.png`) visually inspected. Hand-inked graphic novel cel-ink aesthetic cohesive across backgrounds, character sprites, procedural Shivalinga, rain/lamp FX, and Kannada caption typography (`ottaksharas` intact, zero tofu). |
| **G2 — Rear-Tracking & Motion Proof** | **PASS** | All 9 motion proof frames (`qa/g2_rear_s01_start.png`–`end.png`, `qa/g2_closeup_s02_face.png`–`hair.png`, `qa/g2_motion_s06_chase1.png`–`worship.png`) verified. S01 demonstrates genuine 100% rear-view Bhima receding deeper into the misty forest with foreground fern parallax. S02 showcases delicate glowing golden hair strands curling out of Bhima's palm. S06 shows unmistakable chase progression, seamless forest scroll, golden hair drop arc, ground-erupting Shivalinga with shockwaves, and Purusha Mruga kneeling in devotion while Bhima recedes down the trail. |
| **G3 — Representative Preview MP4** | **PASS** | Rendered `previews/preview_35.6s_45.8s.mp4` (306 frames, `12 MB`, zero console/page errors). Validated via `media_check.py` and decoded spot-check PNGs (`t=2.5s` hair drop, `t=8.5s` worship). |
| **G4 — Full Video** | **pending** | Blocked on explicit user approval (`Approve / Modify / Regenerate`). |

---

## Visual Defects Found & Resolved During QA

1. **S05 Purusha Mruga glowing eyes alignment (`g1_s05_purusha.png`):** Initial glow offset landed near the temple/hairline. Measured exact eye pupil pixels on `purusha_mruga_hero.png` via coordinate grid (`dx=-205, dy=-617` and `dx=-166, dy=-621`) and reduced bloom radius so amber fire sits cleanly inside both irises.
2. **S06 seamless forest scrolling (`g2_motion_s06_chase1.png`, `g2_motion_s06_hairdrop.png`):**
   - Pass 1 mirrored `bg_ghats_forest`, creating a Rorschach branch symmetry seam. Switched to an alternating `bg_ghats_forest` + `bg_hanuman_glade` strip.
   - Pass 2 had a negative source `ox` modulo typo producing a blank backdrop. Corrected to positive offset.
   - Pass 3 revealed a wrap seam at `period` where un-feathered `imgA[0]` met `imgB`'s tail and two `destination-in` fills cleared alpha. Upgraded to a single full-width smoothstep `destination-in` gradient (`overlap=380px`) and wrapped strictly across `[overlap, overlap + period)`. Re-verified zero seam across `g2_motion_s06_chase1.png`, `g1_s06_chase.png`, and `g2_motion_s06_hairdrop.png`.
3. **Shivalinga material integration (`g2_motion_s06_linga.png`, `g2_motion_s06_worship.png`):** Upgraded `drawInkedShivalinga` from flat vector tones to mottled granite watercolor texture, moss flecks, fine cracks, softer `#1a1410` charcoal ink outlines, bilva leaves, marigold blossom/petals, and grounded dirt/grass tufts.
4. **S06 receding Bhima (`g2_motion_s06_worship.png`):** Replaced the procedural distant silhouette with the actual `bhima_rear_run` sprite scaled small (`0.165 → 0.095`) inside the sunlit trail gap between the Shivalinga (`x=275`) and kneeling Purusha Mruga (`x=765`).
5. **S07 1,000 Shivalingas sandbank mask (`g1_s07_1000lingas.png`):** Measured exact dry sandbank coordinates on `bg_uppinangady_river.png` and constrained all 1,000 lingas inside the shoreline (`yNorm: 0.45–0.755`), clear of the river water and Kannada captions, with atmospheric depth alpha.
6. **S02 / S03 / S04 polish:** Refined S02 golden palm strands into sinuous thin S-curves; lowered S03 Bhima stride `+26px` onto the Mahendragiri cliff edge; tightened S04 Hanuman-to-Bhima golden hair arc palm-to-palm.
7. **S08 Sangama & underwater closing reveal (`g1_s08_sangama.png`, `g1_s08_underwater.png`):** Locked right stone lantern flame glow to `(0.764, 0.660)`, increased underwater wave sampling resolution (`x += 20px`) for smooth curves, added warm sandy bottom gradient, and softened volumetric light shafts (`alpha=0.11`).

---

## `media_check.py` Results (`previews/preview_35.6s_45.8s.mp4`)

- **`passed`:** `true`
- **`errors`:** `[]`
- **`duration`:** `10.200000s` (target `10.2s ± 0.15s`)
- **Video stream:** `h264` High Profile, `1080×1920`, `yuv420p`, `30/1 fps`, `306` frames, `9,182,861 bps`
- **Audio stream:** `aac` LC, `44100 Hz`, stereo (`2` ch), `10.200000s`, `195,320 bps`
- **Decoded frame spot-checks:** `t=2.5s` (hair drop) and `t=8.5s` (worship) extracted from the encoded MP4 and visually inspected — zero banding, crisp Kannada stroke contours, intact ink detail.
- **Abandoned scratch cleanup:** Removed `/tmp/pm_head_grid.png`, `/tmp/preview_check_*.png`, and `transcript_raw.json`.
