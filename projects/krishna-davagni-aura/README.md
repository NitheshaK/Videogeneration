# Bal Krishna — Davagni (Swallowing the Forest Fire)
## Reusable Production Reference: 2D Feature-Film Animated Mythological Reels (Google Flow + Zero-Crop Finishing)

This folder serves as the **master template** for creating future silent, text-free, watermark-free **2D animated mythological videos** in this exact style.

---

### Style Signature (Locked Formula)
- **Visual Aesthetic:** Stylized **2D feature-film cel animation** — cute expressive child proportions, large warm brown eyes, soft rosy cheek blush, slate-blue skin, white U-shaped tilak, fine clean dark ink outlines, windblown black hair, golden tiara + tall teal peacock feather, bright saffron-yellow silk dhoti & flowing scarf.
- **Atmosphere:** Painterly teal-slate-indigo storm clouds, misty layered forests, warm-vs-cool contrast (fiery orange-gold vs. deep indigo/teal), diagonal rain/ember streaks, and sparkling golden magic dust particles.
- **Master Style Suffix (append to every Google Flow prompt):**
  > `2D stylized feature-film cel animation, clean fine dark ink outlines, cute expressive child proportions, wide painterly landscape background, volumetric lighting, sparkling golden magic dust particles, horizontal 16:9 widescreen composition, no text, no watermark, no corner logo, no 3D CGI.`

---

### Repeatable 4-Step Workflow for Future Episodes
1. **Generate `16:9` Keyframes & Clips in Google Flow (Veo 3.1):**
   - See [google-flow-2d-prompts.md](google-flow-2d-prompts.md) for the exact 6-shot prompt structure (`6–7s` per clip, `~40s` raw total).
   - Reuse 1–2 hero character frames as **Ingredients / Reference Image** so face and costume stay consistent.
   - Zip outputs as `clips.zip` (`clip1.mp4` .. `clip6.mp4`) and place in `inputs/raw_clips/`.
2. **Zero-Crop Watermark Removal (Preserves 100% Full `1920×1080` Frame — No Zoom):**
   ```bash
   python3 source/clean_clips_inpaint.py
   ```
   - Uses [source/assets/sparkle_alpha_exact.npy](source/assets/sparkle_alpha_exact.npy) to mathematically invert the semi-transparent bottom-right Gemini 4-point sparkle alpha blend (preserving real art underneath).
   - Uses fast boundary-weighted multi-pass smooth inpainting on the top-right corner speech-bubble logo (`clip2`–`clip6`).
3. **Cinematic Transitions, Color Grade & Dual Export (`16:9` + `9:16` Reels):**
   ```bash
   python3 source/edit_reel.py
   ```
   - **Transitions:** `smoothleft` (`0.55s`) → `fadewhite` (`0.38s`, main beat drop) → `circleopen` (`0.55s`) → `fade` (`0.65s`) → `smoothup` (`0.75s`) + `0.35s` fade-in / `0.75s` fade-out.
   - **Finishing:** Unified color grade (`contrast=1.06`, `saturation=1.10`, `brightness=0.01`) + subtle `unsharp` sharpening, **`CRF 17`**, **`+faststart`**, **100% silent (`-an`)**, **100% text-free**.
   - **Instagram Reels `9:16`:** Crisp uncropped `16:9` cinema frame centered over a live Gaussian-blurred ambient glow backdrop.

---

### Final Verified Masters (`media_check.py` PASS)
| File | Resolution | Duration | Size | SHA-256 |
| :--- | :---: | :---: | :---: | :--- |
| `final/krishna_davagni_16x9_master.mp4` | `1920×1080` (`16:9`, `24fps`) | `37.21s` (`893f`) | `56 MiB` | `849f5fa761a82394304def8096d4c4339a159288264ba0482faeb6be5001f9f9` |
| `final/krishna_davagni_reels_9x16.mp4` | `1080×1920` (`9:16`, `24fps`) | `37.21s` (`893f`) | `36 MiB` | `fb41d393b9010bd1b784f26c9b090292135a6fd9b5ca3fbba5becf73c622055f` |

- **Audio:** None (ready for trending Krishna flute / epic BGM inside Instagram Reels).
- **Best Beat-Drop Sync Point:** `00:12.1` (`clip2 → clip3` golden aura flash), calm flute drop at `00:31.2` (`clip5 → clip6`).
