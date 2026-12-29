# Kukke Sri Subrahmanya — QA Report (G0–G4)

- **Project:** `kukke-subrahmanya`
- **Engine:** Option 2 — Three.js WebGL 2.0 (2.5D Mesh-Rigged Shader Engine)
- **Style:** Semi-Realistic 2D Anime (Indian Epic / Painterly Cel)
- **Final Output:** `final/kukke_subrahmanya_kannada.mp4` (`1080×1920`, `30fps`, `2,286 frames`, `76.200s`, `54.79 MiB`, `CRF 19`)
- **SHA-256:** `3c7d6453ff7a046ff5820b82c6d125833aa065d42e6a2d45398cb40161898402`

| Gate | Status | Evidence | Notes |
| :--- | :---: | :--- | :--- |
| G0 — Inventory | PASS | `inputs/voiceover.mp3`, `planning/transcript.json`, `planning/shot-plan.json` | 76.199s mono Kannada VO aligned directly with ffmpeg silencedetect; Three.js r158 local vendor bundle; SwiftShader Vulkan WebGL 2.0 verified. |
| G1 — Style Proof | PASS | `qa/proof_frames/proof_01.50s.png`, `proof_11.50s.png`, `proof_27.50s.png`, `proof_44.50s.png`, `proof_71.50s.png` | All 9 semi-realistic 2D anime backgrounds coherent in style; Kannada Noto Sans captions crisp and readable. |
| G2 — Motion Proof | PASS | `qa/proof_frames/proof_17.50s.png`, `proof_20.00s.png`, `proof_22.80s.png` | Verified Garuda split-wing flapping shader & Vasuki traveling S-wave spine deformation. Fixed 3 defects before preview: Garuda Z-depth clipping behind background, enclosed white loop pocket in `sprite_vasuki.png`, and S06 Vel shaft warp above water shader mask. |
| G3 — Preview | PASS | `previews/preview_16.10s_26.50s.mp4` (`bee43c71...1253`) | `media_check.py` PASS (`1080×1920`, `10.40s`, `312 frames`, audio present). Explicitly approved by user ("Approved"). |
| G4 — Full Render | PASS | `final/kukke_subrahmanya_kannada.mp4` (`3c7d6453...8402`) | All 2,286 frames rendered deterministically across 2 parallel Chromium WebGL workers (312 approved preview frames reused). `media_check.py` PASS, zero errors, H.264 High `yuv420p` + AAC stereo `44.1kHz`. |
