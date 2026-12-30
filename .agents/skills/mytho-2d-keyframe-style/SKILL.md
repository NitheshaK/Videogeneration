---
name: mytho-2d-keyframe-style
description: Generate consistent stylized 2D feature-film cel-animated keyframes and matching Google Flow (Veo 3.1) silent motion prompts for mythological stories (especially Bal Krishna and Indian epics). Locks the exact cute expressive 2D character proportions, fine dark ink outlines, painterly teal-indigo vs. warm golden-orange lighting, sparkling aura VFX, and zero-crop post-processing workflow proven in projects/krishna-davagni-aura/. Use whenever the user asks for 2D animated keyframes, prompt packs, or new episodes in the same Bal Krishna / Davagni 2D style.
---

# Mytho 2D Feature-Film Keyframe Style

Use this skill to generate **consistent 2D animated keyframes** and **Google Flow (Veo 3.1) motion prompts** matching the locked visual style of `projects/krishna-davagni-aura/`.

## 1. Locked Visual Style DNA
- **Medium:** Stylized 2D feature-film cel animation (hand-drawn theatrical look — **never** 3D CGI, clay, photorealism, or thick vector sticker outlines).
- **Linework & Shading:** Clean, fine, organic dark ink outlines with soft cel shading and delicate painterly gradients.
- **Backgrounds:** Wide, layered, painterly environments (slate-teal-indigo storm clouds, misty rolling hills, ancient banyan/kadamba forests, reflective shallow puddles, distant thatched huts).
- **Lighting & Color Contrast:** High-contrast warm-vs-cool cinema palette — cool deep indigo/teal atmosphere clashing against radiant **saffron-gold, electric sapphire-blue, and molten orange-amber** light sources.
- **Signature VFX:** Sparkling golden magic dust particles, swirling translucent aura ribbons, glowing water puddle ripples, diagonal rain/ember streaks, and volumetric sun/moon shafts.

## 2. Character Identity Lock (Default: Bal Krishna)
Keep these exact visual anchors identical across every shot (and attach 1–2 hero frames as **Ingredients / Reference Image** inside Google Flow):
- **Proportions & Face:** Cute, expressive child proportions (~8 years old), large luminous warm brown eyes, soft rosy cheek blush, gentle serene or brave smile.
- **Skin & Markings:** Smooth gentle slate-blue skin tone, crisp white U-shaped Vaishnava tilak on the forehead.
- **Hair & Crown:** Flowing windblown black curly hair, small ornate golden tiara/crown band with a tall vibrant teal peacock feather.
- **Jewelry & Attire:** Golden earrings, beaded/gold necklace, armbands, wrist bangles, anklets, and a bright glowing **saffron-yellow silk dhoti with a long flowing scarf** trailing dynamically in the wind.

> When adapting to another mythological character (e.g., young Hanuman, Rama, Arjuna, Subrahmanya, Ganesha), lock **age, skin tone, eye shape, hair, signature headgear, weapon/prop, and 2-color costume palette** with the same level of specificity before drafting Shot 1.

## 3. Master Style Suffixes (Append Verbatim to Every Keyframe Prompt)

**Default — `16:9` Widescreen (`1920×1080`):**
```text
2D stylized feature-film cel animation, clean fine dark ink outlines, cute expressive child proportions, wide painterly landscape background, volumetric lighting, sparkling golden magic dust particles, horizontal 16:9 widescreen composition, no text, no watermark, no corner logo, no 3D CGI.
```

**Vertical Alternative — `9:16` (`1080×1920`):**
```text
2D stylized feature-film cel animation, clean fine dark ink outlines, cute expressive child proportions, painterly layered background, volumetric lighting, sparkling golden magic dust particles, vertical 9:16 composition, no text, no watermark, no corner logo, no 3D CGI.
```

## 4. Standard 6-Shot `40s` Silent Visual Story Arc
For silent, text-free, music-ready Reels (`6 shots × 6–7s` raw → `~37s` edited with transitions):

| Shot | Time | Role | Framing & Motion Focus |
| :--- | :---: | :--- | :--- |
| **Shot 1** | `0–6s` | **Atmosphere Hook** | Wide establishing shot introducing the threat/environment (no hero yet). Slow push-in. |
| **Shot 2** | `6–13s` | **Hero Entry** | Wide side-tracking action shot (e.g., running/splashing/stepping forward, scarf trailing golden dust). |
| **Shot 3** | `13–20s` | **Aura / Power Close-Up** | Medium close-up — glowing hand, eyes, or calm smile radiating golden/blue aura waves. *(Best beat-drop cut!)* |
| **Shot 4** | `20–27s` | **Peak VFX Scale** | Wide heroic low-angle shot showcasing the massive supernatural/elemental clash (dome, vortex, storm, wave). |
| **Shot 5** | `27–34s` | **Transformation Climax** | Floating/central symmetrical climax where chaos converts into serene golden light ribbons. Smooth orbit/arc. |
| **Shot 6** | `34–40s` | **Peaceful Finale** | Wide calm starry/dawn meadow pull-back with hero smiling peacefully (flute/prop) and drifting fireflies. |

## 5. Keyframe & Motion Prompt Rules
1. **Image Prompt = Look & Composition; Motion Prompt = Camera + 1 Clear Action.** Never overload a 6–7s clip with 3 separate actions.
2. **Keep Corners Clean:** Place hero silhouettes, peacock feathers, hands, and feet away from the far top-right and far bottom-right corners so zero-crop watermark cleanup stays invisible.
3. **Never Bake Text or Reference Badges:** Always end prompts with `no text, no watermark, no corner logo, no 3D CGI`. If passing an uploaded reference image that contains a corner watermark, explicitly note: `ignore and omit any corner logos or watermarks`.
4. **Silent Visual Output:** End every Google Flow motion prompt with: `Fluid 2D theatrical animation, silent video, no speech, no text, no watermark.`

## 6. Generating Keyframes
- **Local generation (when image tool quota is available):** Generate all 6 keyframes in parallel batches using the Master Style Suffix and pass the approved hero frame as a visual reference (`ImagePaths`) for Shots 2–6 to lock character identity. Save outputs to `projects/<episode-slug>/keyframes/shot_01_*.jpg` .. `shot_06_*.jpg`.
- **Google Flow fallback (0 credits for images):** Save `projects/<episode-slug>/google-flow-2d-prompts.md` with step-by-step instructions (`Image → 16:9` with 1–2 character reference images → `Video → Frames → 16:9 → 6s/7s`), then assemble once the user uploads `clips.zip`.

## 7. Zero-Crop Post-Processing Workflow (Reusable Scripts)
Once raw Google Flow MP4 clips (`clip1.mp4` .. `clip6.mp4`) arrive in `projects/<episode-slug>/inputs/raw_clips/`, reuse the proven finishing pipeline from `projects/krishna-davagni-aura/`:
1. **Zero-crop watermark removal (keeps full `1920×1080` — zero zoom, zero cut-off feet/legs):**
   - `projects/krishna-davagni-aura/source/clean_clips_inpaint.py`
   - Uses `projects/krishna-davagni-aura/source/assets/sparkle_alpha_exact.npy` to mathematically invert the bottom-right Gemini sparkle alpha blend + smooth boundary-weighted inpainting on any top-right bubble logo.
2. **Cinematic transitions + dual silent export (`16:9` master + `9:16` ambient-glow Reels):**
   - `projects/krishna-davagni-aura/source/edit_reel.py`
   - Default transitions: `smoothleft` (`0.55s`) → `fadewhite` (`0.38s`) → `circleopen` (`0.55s`) → `fade` (`0.65s`) → `smoothup` (`0.75s`) + unified color grade + mild `unsharp` + `CRF 17` + `-an` (100% silent).
3. **Mandatory QA before delivery:** Run `media_check.py` on both final MP4s and visually inspect frames from `clip2`, `clip3`, and `clip6` (plus transitions) to confirm full uncropped limbs/edges, zero blur patches, and zero leftover watermarks.
