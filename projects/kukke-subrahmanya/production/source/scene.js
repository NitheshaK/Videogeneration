/* Kukke Sri Subrahmanya — Option 2: 2.5D Mesh-Rigged WebGL + Three.js Scene Engine
 * Style: Semi-Realistic 2D Anime (Indian Epic / Painterly Cel)
 * Contract:
 *   window.__SCENE_READY__ = true when WebGL shaders, textures & Kannada fonts are ready
 *   window.renderAt(t) renders exact deterministic frame at timestamp t (seconds)
 */
(() => {
  "use strict";

  const W = 1080;
  const H = 1920;
  const ASPECT = W / H;
  const DURATION = 76.199;

  // Exact Kannada captions synced to planning/transcript.json & inputs/voiceover.mp3
  const CUES = [
    { start: 0.00, end: 1.85, text: "ದಕ್ಷಿಣ ಕನ್ನಡದ ಕುಕ್ಕೆ ಸುಬ್ರಹ್ಮಣ್ಯ" },
    { start: 1.85, end: 3.45, text: "ದೇವಸ್ಥಾನದ ಒಳಗೆ," },
    { start: 3.80, end: 5.95, text: "ಭಕ್ತರು ಮತ್ತು ಗರ್ಭಗುಡಿಯ ನಡುವೆ" },
    { start: 6.20, end: 8.15, text: "ಒಂದು ಬೆಳ್ಳಿಯ ಗರುಡ ಸ್ತಂಭವಿದೆ." },
    { start: 8.60, end: 9.40, text: "ಯಾಕೆ ಗೊತ್ತಾ?" },
    { start: 9.80, end: 11.95, text: "ಗರ್ಭಗುಡಿಯೊಳಗಿರುವ ನಾಗರಾಜ" },
    { start: 11.95, end: 13.75, text: "ವಾಸುಕಿಯ ವಿಷದ ಉಸಿರಿನಿಂದ" },
    { start: 13.95, end: 15.35, text: "ಭಕ್ತರನ್ನು ರಕ್ಷಿಸಲು." },
    { start: 16.10, end: 17.25, text: "ಪುರಾಣದ ಪ್ರಕಾರ," },
    { start: 17.45, end: 20.38, text: "ಮಹಾಬಲಿಷ್ಠ ಗರುಡನ ಕೋಪದಿಂದ ತಪ್ಪಿಸಿಕೊಳ್ಳಲು," },
    { start: 20.70, end: 22.45, text: "ನಾಗರಾಜ ವಾಸುಕಿ ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ" },
    { start: 22.45, end: 24.22, text: "ಕಾಡಿಗೆ ಓಡಿ ಬಂದನು." },
    { start: 24.72, end: 27.15, text: "ಜೀವ ಉಳಿಸಿಕೊಳ್ಳಲು ಕುಮಾರ ಪರ್ವತದ" },
    { start: 27.15, end: 29.52, text: "ತಪ್ಪಲಿನ ಬಿಲದ್ವಾರ ಗುಹೆಯಲ್ಲಿ ಅಡಗಿ," },
    { start: 29.88, end: 32.42, text: "ಶಿವನನ್ನು ಕುರಿತು ಘೋರ ತಪಸ್ಸು ಮಾಡಿದನು." },
    { start: 32.98, end: 34.08, text: "ಅದೇ ಸಮಯದಲ್ಲಿ," },
    { start: 34.32, end: 36.85, text: "ತಾರಕಾಸುರ ಮತ್ತು ಶೂರ ಪದ್ಮಾಸುರರನ್ನು" },
    { start: 36.85, end: 39.00, text: "ಸಂಹರಿಸಿದ ಶ್ರೀ ಸುಬ್ರಹ್ಮಣ್ಯ ಸ್ವಾಮಿ" },
    { start: 39.28, end: 41.15, text: "ಕುಮಾರ ಪರ್ವತಕ್ಕೆ ಆಗಮಿಸಿದನು." },
    { start: 41.70, end: 44.10, text: "ಯುದ್ಧದ ನಂತರ ತನ್ನ ಶಕ್ತಿ ಆಯುಧವನ್ನು" },
    { start: 44.10, end: 46.08, text: "ತೊಳೆದ ಆ ಪವಿತ್ರ ನದಿಯೇ —" },
    { start: 46.38, end: 47.78, text: "ಇಂದಿನ ಕುಮಾರಧಾರಾ." },
    { start: 48.58, end: 50.95, text: "ಶಿವನ ವರದಂತೆ ಬಿಲದ್ವಾರದಲ್ಲಿ" },
    { start: 50.95, end: 53.18, text: "ವಾಸುಕಿಗೆ ದರ್ಶನ ನೀಡಿದ ಸುಬ್ರಹ್ಮಣ್ಯ," },
    { start: 53.70, end: 55.12, text: "'ಇನ್ನು ಗರುಡನ ಭಯವಿಲ್ಲ." },
    { start: 55.58, end: 57.90, text: "ನಾನು ಸದಾ ನಿನ್ನೊಡನೆಯೇ ಇಲ್ಲಿ ನೆಲೆಸುತ್ತೇನೆ'" },
    { start: 57.90, end: 59.75, text: "ಎಂದು ಅಭಯ ನೀಡಿದನು." },
    { start: 60.32, end: 62.15, text: "ಇಂದಿಗೂ ದೇವಸ್ಥಾನದ ಹಿಂದೆ" },
    { start: 62.36, end: 64.55, text: "ಏಳು ಹೆಡೆಯ ನಾಗರಹಾವಿನಂತೆಯೇ" },
    { start: 64.76, end: 66.75, text: "ಶೇಷ ಪರ್ವತ ಕಾವಲು ಕಾಯುತ್ತಿದೆ." },
    { start: 67.38, end: 69.50, text: "ಆದಿ ಸುಬ್ರಹ್ಮಣ್ಯದಲ್ಲಿ ವಿಗ್ರಹವಲ್ಲ," },
    { start: 69.98, end: 72.08, text: "ಪವಿತ್ರ ಹುತ್ತಕ್ಕೆ ಪೂಜೆ ನಡೆಯುತ್ತದೆ." },
    { start: 72.58, end: 74.15, text: "ಅಲ್ಲಿನ ಮೂಲ ಮೃತ್ತಿಕೆಯೇ" },
    { start: 74.38, end: 76.19, text: "ಇಂದಿಗೂ ಮಹಾ ಪ್ರಸಾದ." }
  ];

  // Shot timeline synced precisely to silence boundaries
  const SHOTS = [
    { id: "S01", start: 0.00,  end: 9.80,  tex: "bg_temple_dusk" },
    { id: "S02", start: 9.80,  end: 16.10, tex: "bg_vasuki_sanctum" },
    { id: "S03", start: 16.10, end: 24.72, tex: "bg_ghats_sky_clean" },
    { id: "S04", start: 24.72, end: 32.98, tex: "bg_biladwara_inner" },
    { id: "S05", start: 32.98, end: 41.70, tex: "bg_subrahmanya_crest" },
    { id: "S06", start: 41.70, end: 48.58, tex: "bg_kumaradhara_vel" },
    { id: "S07", start: 48.58, end: 60.32, tex: "bg_biladwara_abhaya" },
    { id: "S08", start: 60.32, end: 67.38, tex: "bg_temple_dusk" },
    { id: "S09", start: 67.38, end: 76.25, tex: "bg_adi_valmika" }
  ];

  const TEXTURE_URLS = {
    bg_temple_dusk: "./assets/bg/bg_temple_dusk.jpg",
    bg_vasuki_sanctum: "./assets/bg/bg_vasuki_sanctum.jpg",
    bg_ghats_sky_clean: "./assets/bg/bg_ghats_sky_clean.jpg",
    bg_biladwara_inner: "./assets/bg/bg_biladwara_inner.jpg",
    bg_subrahmanya_crest: "./assets/bg/bg_subrahmanya_crest.jpg",
    bg_kumaradhara_vel: "./assets/bg/bg_kumaradhara_vel.jpg",
    bg_biladwara_abhaya: "./assets/bg/bg_biladwara_abhaya.jpg",
    bg_adi_valmika: "./assets/bg/bg_adi_valmika.jpg",
    sprite_garuda: "./assets/sprites/sprite_garuda.png",
    sprite_vasuki: "./assets/sprites/sprite_vasuki.png"
  };

  // Math helpers
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, p) => a + (b - a) * p;
  const smoothstep = (a, b, x) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const easeInOut = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
  const easeOut = (p) => 1 - Math.pow(1 - p, 3);

  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---- Deterministic particle pools ----
  const rng = mulberry32(20261229);
  const RAIN = Array.from({ length: 140 }, () => ({
    x: rng() * W,
    y: rng() * H,
    len: 36 + rng() * 68,
    speed: 980 + rng() * 760,
    alpha: 0.14 + rng() * 0.24,
    w: 1.0 + rng() * 1.4
  }));

  const MOTES = Array.from({ length: 75 }, () => ({
    x: rng() * W,
    y: rng() * H,
    r: 1.8 + rng() * 4.4,
    vx: -12 + rng() * 24,
    vy: -18 - rng() * 34,
    phase: rng() * Math.PI * 2,
    alpha: 0.25 + rng() * 0.55
  }));

  const WISPS = Array.from({ length: 24 }, (_, i) => ({
    seed: i * 17.3,
    ox: 0.15 + rng() * 0.7,
    speed: 0.08 + rng() * 0.09,
    scale: 120 + rng() * 150,
    phase: rng()
  }));

  const DROPS = Array.from({ length: 18 }, () => ({
    x: 0.12 * W + rng() * 0.76 * W,
    speed: 420 + rng() * 320,
    phase: rng() * 4.0,
    len: 20 + rng() * 28
  }));

  // ---- Three.js WebGL Setup ----
  const glCanvas = document.getElementById("webgl-stage");
  const fxCanvas = document.getElementById("fx-overlay");
  const fxCtx = fxCanvas.getContext("2d");
  const captionEl = document.getElementById("caption-text");
  const locationWrap = document.getElementById("location-wrap");
  const closingCard = document.getElementById("closing-card");

  const renderer = new THREE.WebGLRenderer({
    canvas: glCanvas,
    antialias: true,
    alpha: false,
    preserveDrawingBuffer: true,
    powerPreference: "high-performance"
  });
  renderer.setSize(W, H, false);
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x060a10);

  const camera = new THREE.PerspectiveCamera(42, ASPECT, 0.1, 100);
  camera.position.set(0, 0, 12);

  // Compute exact visible plane size at z = 0
  const VIS_H = 2 * 12 * Math.tan(THREE.MathUtils.degToRad(42 / 2)); // ~9.213
  const VIS_W = VIS_H * ASPECT; // ~5.182

  // Shared GLSL noise helper
  const GLSL_NOISE = `
    float hash21(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }
    float vnoise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      float a = hash21(i);
      float b = hash21(i + vec2(1.0, 0.0));
      float c = hash21(i + vec2(0.0, 1.0));
      float d = hash21(i + vec2(1.0, 1.0));
      return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
    }
    float fbm(vec2 p) {
      float v = 0.0;
      float amp = 0.5;
      for (int i = 0; i < 4; i++) {
        v += amp * vnoise(p);
        p *= 2.03;
        amp *= 0.5;
      }
      return v;
    }
  `;

  // ---- Shader 1: Living 2.5D Anime Background (Water, Cloth, Breath, God-rays, Mist) ----
  function makeLivingBgMaterial(tex) {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTex: { value: tex },
        uTime: { value: 0 },
        uOpacity: { value: 1 },
        uWaterTop: { value: 0.0 },
        uWaterAmp: { value: 0.0 },
        uClothBox: { value: new THREE.Vector4(0, 0, 0, 0) }, // x0, y0, x1, y1
        uClothAmp: { value: 0.0 },
        uBreathBox: { value: new THREE.Vector4(0.5, 0.5, 0.3, 0.3) }, // cx, cy, rx, ry
        uBreathAmp: { value: 0.0 },
        uGlowPos: { value: new THREE.Vector2(0.5, 0.5) },
        uGlowColor: { value: new THREE.Color(0xffd27a) },
        uGlowStrength: { value: 0.0 },
        uRayStrength: { value: 0.0 },
        uMistColor: { value: new THREE.Color(0xcfe0ee) },
        uMistAmount: { value: 0.0 },
        uMistBand: { value: 0.4 },
        uTint: { value: new THREE.Color(0xffffff) },
        uZoomOffset: { value: 0.0 }
      },
      vertexShader: `
        uniform float uTime;
        uniform vec4 uBreathBox;
        uniform float uBreathAmp;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 pos = position;
          // Gentle depth parallax bulge for living 2.5D camera perspective
          float d = length(uv - vec2(0.5, 0.5));
          pos.z += (1.0 - smoothstep(0.0, 0.85, d)) * 0.25;
          if (uBreathAmp > 0.0001) {
            vec2 bd = (uv - uBreathBox.xy) / max(uBreathBox.zw, vec2(0.05));
            float w = exp(-dot(bd, bd) * 1.4);
            pos.z += sin(uTime * 1.45) * uBreathAmp * w * 8.0;
          }
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uTex;
        uniform float uTime;
        uniform float uOpacity;
        uniform float uWaterTop;
        uniform float uWaterAmp;
        uniform vec4 uClothBox;
        uniform float uClothAmp;
        uniform vec4 uBreathBox;
        uniform float uBreathAmp;
        uniform vec2 uGlowPos;
        uniform vec3 uGlowColor;
        uniform float uGlowStrength;
        uniform float uRayStrength;
        uniform vec3 uMistColor;
        uniform float uMistAmount;
        uniform float uMistBand;
        uniform vec3 uTint;
        varying vec2 vUv;
        ${GLSL_NOISE}
        void main() {
          vec2 uv = vUv;

          // Subtle breathing deformation in localized character region (no global warping)
          if (uBreathAmp > 0.0001) {
            vec2 bd = (uv - uBreathBox.xy) / max(uBreathBox.zw, vec2(0.05));
            float w = exp(-dot(bd, bd) * 1.8);
            float b = sin(uTime * 1.65) * uBreathAmp * w;
            uv.x -= (uv.x - uBreathBox.x) * b * 0.9;
            uv.y -= (uv.y - uBreathBox.y) * b * 1.4;
          }

          // Flowing silk cloth / cape wave strictly inside uClothBox
          if (uClothAmp > 0.0001) {
            float wx = smoothstep(uClothBox.x, uClothBox.x + 0.06, uv.x) * (1.0 - smoothstep(uClothBox.z - 0.06, uClothBox.z, uv.x));
            float wy = smoothstep(uClothBox.y, uClothBox.y + 0.06, uv.y) * (1.0 - smoothstep(uClothBox.w - 0.06, uClothBox.w, uv.y));
            float mask = wx * wy;
            float wave = sin(uv.x * 22.0 - uTime * 3.8 + uv.y * 5.0) * 0.65
                       + sin(uv.x * 35.0 - uTime * 5.4 - uv.y * 8.0) * 0.35;
            uv.y += wave * uClothAmp * mask;
            uv.x += sin(uv.y * 16.0 - uTime * 2.9) * uClothAmp * 0.45 * mask;
          }

          // Animated water ripple & caustic foam below uWaterTop
          float foamHighlight = 0.0;
          if (uWaterAmp > 0.0001 && uv.y < uWaterTop) {
            float wMask = smoothstep(uWaterTop, max(0.0, uWaterTop - 0.09), uv.y);
            float n1 = sin(uv.x * 46.0 + uTime * 3.4 + uv.y * 28.0);
            float n2 = fbm(vec2(uv.x * 11.0 - uTime * 0.55, uv.y * 14.0 + uTime * 0.85));
            uv.x += (n1 * 0.45 + (n2 - 0.5) * 1.2) * uWaterAmp * wMask;
            uv.y += cos(uv.x * 32.0 - uTime * 2.8 + uv.y * 22.0) * uWaterAmp * 0.55 * wMask;
            foamHighlight = smoothstep(0.60, 0.90, n2) * wMask * 0.22;
          }

          vec2 suv = clamp(uv, 0.002, 0.998);
          vec3 col = texture2D(uTex, suv).rgb * uTint;

          // Subtle shimmering foam highlight on rapids/wet stone
          col += vec3(0.86, 0.95, 1.0) * foamHighlight;

          // Volumetric drifting mist band
          if (uMistAmount > 0.001) {
            float band = exp(-pow((vUv.y - uMistBand) / 0.26, 2.0));
            float m1 = fbm(vec2(vUv.x * 3.2 - uTime * 0.06, vUv.y * 4.5 + uTime * 0.015));
            float m2 = fbm(vec2(vUv.x * 5.0 + uTime * 0.04, vUv.y * 3.6 - uTime * 0.01));
            float mist = smoothstep(0.32, 0.78, m1 * 0.65 + m2 * 0.35) * band * uMistAmount;
            col = mix(col, uMistColor, mist);
          }

          // Diagonal animated god-ray sunbeam sweep
          if (uRayStrength > 0.001) {
            float diag = (vUv.x * 0.78 + vUv.y * 0.62);
            float ray = pow(max(0.0, sin(diag * 14.0 - uTime * 0.42)), 5.0);
            float ray2 = pow(max(0.0, sin(diag * 9.0 + 1.3 - uTime * 0.28)), 4.0);
            float topFade = smoothstep(0.18, 0.96, vUv.y);
            col += vec3(1.0, 0.88, 0.60) * (ray * 0.55 + ray2 * 0.45) * topFade * uRayStrength;
          }

          // Soft warm/divine localized light bloom (integrated in shader)
          if (uGlowStrength > 0.001) {
            vec2 gd = vUv - uGlowPos;
            gd.x *= 0.5625;
            float dist = length(gd);
            float flicker = 0.92 + 0.08 * sin(uTime * 5.2 + sin(uTime * 2.1));
            float halo = exp(-dist * dist * 16.0) * uGlowStrength * flicker;
            col += uGlowColor * halo;
          }

          gl_FragColor = vec4(col, uOpacity);
        }
      `
    });
  }

  // ---- Shader 2: Garuda Split-Wing Aerodynamic Flapping Mesh ----
  function makeGarudaMaterial(tex) {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uTex: { value: tex },
        uTime: { value: 0 },
        uOpacity: { value: 1 },
        uFlapPhase: { value: 0 }
      },
      vertexShader: `
        uniform float uTime;
        uniform float uFlapPhase;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 pos = position;

          // Distance from center torso spine (0 = torso, 1 = wingtip)
          float sideDist = abs(uv.x - 0.5) * 2.0; // 0..1
          float wingMask = smoothstep(0.14, 0.30, sideDist);
          float tipFactor = pow(max(0.0, sideDist - 0.14) / 0.86, 1.35);

          // Aerodynamic flap with trailing feather-tip phase lag
          float phase = uFlapPhase - sideDist * 0.72;
          float flap = sin(phase);
          float downStroke = cos(phase);

          // Bend wings vertically (up/down stroke) & sweep in Z for 3D depth!
          pos.y += flap * tipFactor * 0.72 * wingMask;
          pos.z += flap * tipFactor * 0.95 * wingMask;
          // Slight inward tuck during downstroke
          float dirX = sign(uv.x - 0.5);
          pos.x -= dirX * abs(flap) * tipFactor * 0.16 * wingMask;

          // Subtle trailing tail / ribbon flutter
          float tailMask = smoothstep(0.45, 0.05, uv.y) * (1.0 - wingMask);
          pos.y += sin(uTime * 8.0 + uv.x * 12.0) * 0.04 * tailMask;
          pos.z += downStroke * 0.05 * tailMask;

          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uTex;
        uniform float uTime;
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          vec4 texel = texture2D(uTex, vUv);
          if (texel.a < 0.02) discard;
          // Golden rim warmth from upper-left monsoon sun
          float rim = smoothstep(0.55, 0.95, vUv.y) * 0.14;
          vec3 col = texel.rgb + vec3(1.0, 0.85, 0.45) * rim;
          // Subtle sunlit glint sweeping across golden feathers
          float sheen = exp(-pow((vUv.x - fract(uTime * 0.18)) * 7.0, 2.0)) * 0.12;
          col += vec3(1.0, 0.92, 0.65) * sheen;
          gl_FragColor = vec4(col, texel.a * uOpacity);
        }
      `
    });
  }

  // ---- Shader 3: Vasuki Traveling S-Wave Serpent Spine Mesh ----
  function makeVasukiMaterial(tex) {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uTex: { value: tex },
        uTime: { value: 0 },
        uOpacity: { value: 1 }
      },
      vertexShader: `
        uniform float uTime;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 pos = position;

          // Traveling slithering wave from head (uv.x ~ 0.25) along body to tail (uv.x ~ 0.95)
          float tailFactor = smoothstep(0.18, 0.95, uv.x);
          float travelWave = sin(uv.x * 13.5 - uTime * 4.4);
          float microWave = sin(uv.x * 22.0 - uTime * 6.2 + uv.y * 4.0);

          // Undulate coils smoothly in Y and Z
          pos.y += (travelWave * 0.14 + microWave * 0.04) * tailFactor;
          pos.z += sin(uv.x * 10.0 - uTime * 3.6) * 0.28 * tailFactor;
          // Subtle fierce hood poise sway near head
          float headMask = smoothstep(0.55, 0.90, uv.y) * smoothstep(0.55, 0.15, uv.x);
          pos.x += sin(uTime * 2.2) * 0.055 * headMask;
          pos.y += cos(uTime * 2.6) * 0.035 * headMask;

          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uTex;
        uniform float uTime;
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          vec4 texel = texture2D(uTex, vUv);
          if (texel.a < 0.02) discard;
          // Shimmering emerald-gold scale sheen traveling down body
          float sheen = exp(-pow((vUv.x - (0.15 + fract(uTime * 0.30) * 0.85)) * 8.0, 2.0)) * 0.18;
          vec3 col = texel.rgb + vec3(0.45, 0.95, 0.72) * sheen;
          gl_FragColor = vec4(col, texel.a * uOpacity);
        }
      `
    });
  }

  // ---- Build Scene Planes ----
  const TEX = {};
  const bgGeo = new THREE.PlaneGeometry(VIS_W * 1.24, VIS_H * 1.24, 32, 48);
  const bgMeshes = [];
  const bgMats = [];
  for (let i = 0; i < 2; i++) {
    const mat = makeLivingBgMaterial(null);
    const mesh = new THREE.Mesh(bgGeo, mat);
    mesh.position.set(0, 0, i === 0 ? -0.4 : -0.2);
    mesh.visible = false;
    scene.add(mesh);
    bgMeshes.push(mesh);
    bgMats.push(mat);
  }

  // Hero 3D sprite planes for S03 chase
  const garudaGeo = new THREE.PlaneGeometry(3.55, 3.55 * (622 / 978), 48, 28);
  const garudaMat = makeGarudaMaterial(null);
  const garudaMesh = new THREE.Mesh(garudaGeo, garudaMat);
  garudaMesh.visible = false;
  scene.add(garudaMesh);

  const vasukiGeo = new THREE.PlaneGeometry(3.75, 3.75 * (715 / 909), 48, 40);
  const vasukiMat = makeVasukiMaterial(null);
  const vasukiMesh = new THREE.Mesh(vasukiGeo, vasukiMat);
  vasukiMesh.visible = false;
  scene.add(vasukiMesh);

  // Subtle dark depth-haze plane behind hero sprites to separate foreground from background
  const mistQuad = new THREE.Mesh(
    new THREE.PlaneGeometry(VIS_W * 1.6, VIS_H * 1.6),
    new THREE.MeshBasicMaterial({ color: 0x0b1724, transparent: true, opacity: 0.0, depthWrite: false })
  );
  mistQuad.position.set(0, 0, 0.25);
  mistQuad.visible = false;
  scene.add(mistQuad);

  // ---- Per-Shot Shader & Camera Configuration ----
  function configureBgLayer(mesh, mat, shotId, localT, dur, globalT, opacity) {
    const p = clamp(localT / Math.max(dur, 0.001));
    const pe = easeInOut(p);

    mat.uniforms.uTex.value = TEX[SHOTS.find((s) => s.id === shotId).tex];
    mat.uniforms.uTime.value = globalT;
    mat.uniforms.uOpacity.value = opacity;

    // Reset defaults
    mat.uniforms.uWaterTop.value = 0.0;
    mat.uniforms.uWaterAmp.value = 0.0;
    mat.uniforms.uClothAmp.value = 0.0;
    mat.uniforms.uBreathAmp.value = 0.0;
    mat.uniforms.uGlowStrength.value = 0.0;
    mat.uniforms.uRayStrength.value = 0.0;
    mat.uniforms.uMistAmount.value = 0.0;
    mat.uniforms.uTint.value.setRGB(1, 1, 1);

    let sx = 1.0, sy = 1.0, px = 0, py = 0, rx = 0, ry = 0;

    if (shotId === "S01") {
      // Temple dusk hook: wet courtyard shimmer + Garuda Stambha tilt-up
      sx = sy = lerp(1.06, 1.15, pe);
      py = lerp(0.55, -0.30, pe);
      px = Math.sin(globalT * 0.25) * 0.08;
      ry = lerp(-0.04, 0.03, pe);
      mat.uniforms.uWaterTop.value = 0.28;
      mat.uniforms.uWaterAmp.value = 0.0022;
      mat.uniforms.uGlowPos.value.set(0.76, 0.30);
      mat.uniforms.uGlowColor.value.setHex(0xffc966);
      mat.uniforms.uGlowStrength.value = 0.20;
      mat.uniforms.uMistAmount.value = 0.26;
      mat.uniforms.uMistBand.value = 0.68;
      mat.uniforms.uMistColor.value.setHex(0xd4e2f0);
      mat.uniforms.uRayStrength.value = 0.10;
    } else if (shotId === "S02") {
      // Vasuki sanctum mystery reveal: breathing multi-hood + emerald mist glow
      sx = sy = lerp(1.02, 1.16, easeOut(p));
      py = lerp(-0.18, 0.06, pe);
      rx = Math.sin(globalT * 0.4) * 0.015;
      mat.uniforms.uBreathBox.value.set(0.50, 0.56, 0.28, 0.28);
      mat.uniforms.uBreathAmp.value = 0.012;
      mat.uniforms.uGlowPos.value.set(0.50, 0.62);
      mat.uniforms.uGlowColor.value.setHex(0x63f0aa);
      mat.uniforms.uGlowStrength.value = 0.16 + 0.08 * Math.sin(globalT * 2.1);
      mat.uniforms.uMistAmount.value = 0.28;
      mat.uniforms.uMistBand.value = 0.32;
      mat.uniforms.uMistColor.value.setHex(0x88c9a8);
      mat.uniforms.uWaterTop.value = 0.20;
      mat.uniforms.uWaterAmp.value = 0.0018;
    } else if (shotId === "S03") {
      // Clean Western Ghats valley sky behind independent Garuda & Vasuki 3D meshes!
      sx = sy = lerp(1.04, 1.12, p);
      px = lerp(-0.32, 0.32, p);
      py = lerp(0.18, -0.14, p);
      ry = lerp(-0.045, 0.045, p);
      mat.uniforms.uMistAmount.value = 0.34;
      mat.uniforms.uMistBand.value = 0.36;
      mat.uniforms.uMistColor.value.setHex(0xd6e6f2);
      mat.uniforms.uRayStrength.value = 0.18;
      mat.uniforms.uGlowPos.value.set(0.68, 0.72);
      mat.uniforms.uGlowColor.value.setHex(0xffd77e);
      mat.uniforms.uGlowStrength.value = 0.22;
    } else if (shotId === "S04") {
      // Biladwara inner cave tapasya: breathing Vasuki bowing to Shivalinga
      sx = sy = lerp(1.04, 1.15, pe);
      py = lerp(0.24, -0.12, pe);
      px = lerp(-0.10, 0.10, pe);
      mat.uniforms.uBreathBox.value.set(0.66, 0.48, 0.24, 0.26);
      mat.uniforms.uBreathAmp.value = 0.011;
      mat.uniforms.uWaterTop.value = 0.20;
      mat.uniforms.uWaterAmp.value = 0.0020;
      mat.uniforms.uRayStrength.value = 0.14;
      mat.uniforms.uGlowPos.value.set(0.45, 0.34);
      mat.uniforms.uGlowColor.value.setHex(0xffbe55);
      mat.uniforms.uGlowStrength.value = 0.15;
      mat.uniforms.uMistAmount.value = 0.20;
      mat.uniforms.uMistBand.value = 0.56;
      mat.uniforms.uMistColor.value.setHex(0xa8c8dc);
    } else if (shotId === "S05") {
      // Subrahmanya on Kumara Parvatha crest: billowing silk cape + blazing Vel
      sx = sy = lerp(1.02, 1.14, easeOut(p));
      py = lerp(-0.34, 0.16, pe);
      ry = lerp(0.035, -0.025, pe);
      mat.uniforms.uClothBox.value.set(0.06, 0.32, 0.46, 0.62);
      mat.uniforms.uClothAmp.value = 0.0085;
      mat.uniforms.uBreathBox.value.set(0.48, 0.58, 0.18, 0.18);
      mat.uniforms.uBreathAmp.value = 0.006;
      mat.uniforms.uGlowPos.value.set(0.58, 0.78);
      mat.uniforms.uGlowColor.value.setHex(0xffcc55);
      mat.uniforms.uGlowStrength.value = 0.32 + 0.10 * Math.sin(globalT * 3.8);
      mat.uniforms.uRayStrength.value = 0.20;
      mat.uniforms.uMistAmount.value = 0.22;
      mat.uniforms.uMistBand.value = 0.22;
      mat.uniforms.uMistColor.value.setHex(0xf2e4cc);
    } else if (shotId === "S06") {
      // Washing the Vel — Birth of Kumaradhara River!
      sx = sy = lerp(1.04, 1.16, pe);
      px = lerp(-0.14, 0.08, pe);
      py = lerp(0.10, -0.22, pe);
      mat.uniforms.uWaterTop.value = 0.46;
      mat.uniforms.uWaterAmp.value = 0.0046;
      mat.uniforms.uClothBox.value.set(0.08, 0.48, 0.38, 0.68);
      mat.uniforms.uClothAmp.value = 0.0075;
      mat.uniforms.uGlowPos.value.set(0.66, 0.26);
      mat.uniforms.uGlowColor.value.setHex(0xffe07d);
      mat.uniforms.uGlowStrength.value = 0.36 + 0.12 * Math.sin(globalT * 4.5);
      mat.uniforms.uMistAmount.value = 0.22;
      mat.uniforms.uMistBand.value = 0.34;
      mat.uniforms.uMistColor.value.setHex(0xfcf0d2);
    } else if (shotId === "S07") {
      // Eternal Abhaya Blessing at Biladwara Cave + Kumaradhara rapids
      sx = sy = lerp(1.02, 1.13, pe);
      py = lerp(-0.08, 0.08, pe);
      px = Math.sin(globalT * 0.28) * 0.07;
      mat.uniforms.uWaterTop.value = 0.29;
      mat.uniforms.uWaterAmp.value = 0.0036;
      mat.uniforms.uClothBox.value.set(0.20, 0.36, 0.72, 0.56);
      mat.uniforms.uClothAmp.value = 0.0068;
      mat.uniforms.uBreathBox.value.set(0.50, 0.58, 0.18, 0.20);
      mat.uniforms.uBreathAmp.value = 0.0065;
      // Extra warm golden aura bloom during the Abhaya quote (53.70s - 59.70s)
      const abhaya = smoothstep(53.2, 54.6, globalT) * (1.0 - smoothstep(59.4, 60.4, globalT));
      mat.uniforms.uGlowPos.value.set(0.52, 0.62);
      mat.uniforms.uGlowColor.value.setHex(0xffd270);
      mat.uniforms.uGlowStrength.value = 0.18 + abhaya * 0.34;
      mat.uniforms.uRayStrength.value = 0.15 + abhaya * 0.12;
    } else if (shotId === "S08") {
      // Shesha Parvatha ridge silhouette standing guard behind the temple
      sx = sy = lerp(1.16, 1.04, pe);
      py = lerp(-0.48, 0.42, pe);
      rx = lerp(0.03, -0.025, pe);
      mat.uniforms.uMistAmount.value = 0.36;
      mat.uniforms.uMistBand.value = 0.72;
      mat.uniforms.uMistColor.value.setHex(0xdce8f4);
      mat.uniforms.uRayStrength.value = 0.18;
      mat.uniforms.uGlowPos.value.set(0.62, 0.74);
      mat.uniforms.uGlowColor.value.setHex(0xffd888);
      mat.uniforms.uGlowStrength.value = 0.20;
    } else if (shotId === "S09") {
      // Adi Subrahmanya Valmika anthill shrine & Moola Mrittika closing
      sx = sy = lerp(1.03, 1.14, pe);
      py = lerp(0.10, -0.06, pe);
      mat.uniforms.uWaterTop.value = 0.18;
      mat.uniforms.uWaterAmp.value = 0.0014;
      mat.uniforms.uRayStrength.value = 0.16;
      mat.uniforms.uGlowPos.value.set(0.50, 0.36);
      mat.uniforms.uGlowColor.value.setHex(0xffca64);
      mat.uniforms.uGlowStrength.value = 0.24;
      mat.uniforms.uMistAmount.value = 0.22;
      mat.uniforms.uMistBand.value = 0.50;
      mat.uniforms.uMistColor.value.setHex(0xffe8c2);
      // Graceful fade toward dark sacred closing card at end
      const closeDim = smoothstep(74.8, 76.1, globalT);
      mat.uniforms.uTint.value.setRGB(1 - closeDim * 0.45, 1 - closeDim * 0.45, 1 - closeDim * 0.42);
    }

    mesh.scale.set(sx, sy, 1);
    mesh.position.x = px;
    mesh.position.y = py;
    mesh.rotation.set(rx, ry, 0);
  }

  // ---- Position Hero 3D Sprites in S03 (Garuda vs Vasuki Chase!) ----
  function updateChaseSprites(globalT, s03Alpha) {
    const active = s03Alpha > 0.01;
    garudaMesh.visible = active;
    vasukiMesh.visible = active;
    mistQuad.visible = active;
    if (!active) return;

    const localT = globalT - 16.10;
    const p = clamp(localT / (24.72 - 16.10));

    // Garuda: swoops smoothly from upper-right sky across toward center-left in 3D arc!
    garudaMat.uniforms.uTime.value = globalT;
    garudaMat.uniforms.uFlapPhase.value = globalT * 6.8;
    garudaMat.uniforms.uOpacity.value = s03Alpha;

    const gX = lerp(1.25, -0.25, easeInOut(p)) + Math.sin(globalT * 1.4) * 0.14;
    const gY = lerp(2.05, 1.05, easeOut(p)) + Math.sin(globalT * 6.8 + 0.8) * 0.12;
    const gZ = lerp(0.55, 1.85, p);
    const gScale = lerp(0.76, 1.16, p);
    garudaMesh.position.set(gX, gY, gZ);
    garudaMesh.scale.set(gScale, gScale, 1);
    garudaMesh.rotation.set(
      lerp(0.14, 0.04, p),
      lerp(-0.18, 0.08, p),
      lerp(-0.20, -0.04, p) + Math.sin(globalT * 1.9) * 0.04
    );

    // Vasuki: slithers swiftly across lower misty cliffs escaping right-to-left, lifted above caption bar!
    vasukiMat.uniforms.uTime.value = globalT;
    vasukiMat.uniforms.uOpacity.value = s03Alpha;

    const vX = lerp(0.95, -0.58, p) + Math.sin(globalT * 2.1) * 0.07;
    const vY = lerp(-0.78, -0.46, easeInOut(p)) + Math.sin(globalT * 3.1) * 0.07;
    const vZ = lerp(0.85, 1.95, p);
    const vScale = lerp(0.76, 0.94, p);
    vasukiMesh.position.set(vX, vY, vZ);
    vasukiMesh.scale.set(vScale, vScale, 1);
    vasukiMesh.rotation.set(0.03, 0.05, Math.sin(globalT * 1.8) * 0.03);

    mistQuad.material.opacity = s03Alpha * 0.10;
  }

  // ---- 2D Atmospheric FX Overlay (Rain, Incense Wisps, Motes, Cave Drops) ----
  function renderAtmosphereFX(t, activeId) {
    fxCtx.clearRect(0, 0, W, H);

    const hasRain = activeId === "S01" || activeId === "S03" || activeId === "S08";
    const hasIncense = activeId === "S01" || activeId === "S02" || activeId === "S04" || activeId === "S08" || activeId === "S09";
    const hasDrops = activeId === "S04";
    const isGolden = activeId === "S05" || activeId === "S06" || activeId === "S07" || activeId === "S09";

    // Soft curling incense / mist wisps
    if (hasIncense) {
      fxCtx.save();
      for (const w of WISPS) {
        const life = (t * w.speed + w.phase) % 1.0;
        const x = w.ox * W + Math.sin(life * 5.2 + w.seed) * 65;
        const y = H * 0.86 - life * H * 0.62;
        const alpha = Math.sin(life * Math.PI) * (activeId === "S02" ? 0.16 : 0.11);
        const rad = w.scale * (0.7 + life * 0.9);
        const g = fxCtx.createRadialGradient(x, y, rad * 0.1, x, y, rad);
        const rgb = activeId === "S02" ? "165, 228, 198" : "245, 236, 214";
        g.addColorStop(0, `rgba(${rgb}, ${alpha.toFixed(3)})`);
        g.addColorStop(1, `rgba(${rgb}, 0)`);
        fxCtx.fillStyle = g;
        fxCtx.beginPath();
        fxCtx.arc(x, y, rad, 0, Math.PI * 2);
        fxCtx.fill();
      }
      fxCtx.restore();
    }

    // Slanted monsoon rain streaks
    if (hasRain) {
      const intensity = activeId === "S03" ? 1.0 : 0.58;
      fxCtx.save();
      fxCtx.lineCap = "round";
      for (const r of RAIN) {
        const ry = ((r.y + t * r.speed) % (H + 160)) - 80;
        const rx = ((r.x - t * r.speed * 0.18) % (W + 160) + (W + 160)) % (W + 160) - 80;
        fxCtx.strokeStyle = `rgba(218, 236, 255, ${(r.alpha * intensity).toFixed(3)})`;
        fxCtx.lineWidth = r.w;
        fxCtx.beginPath();
        fxCtx.moveTo(rx, ry);
        fxCtx.lineTo(rx - r.len * 0.18, ry + r.len);
        fxCtx.stroke();
      }
      fxCtx.restore();
    }

    // Cave stalactite water drips in S04
    if (hasDrops) {
      fxCtx.save();
      fxCtx.strokeStyle = "rgba(190, 225, 255, 0.36)";
      fxCtx.lineWidth = 2;
      for (const d of DROPS) {
        const y = ((t * d.speed + d.phase * 400) % (H * 0.85)) + 90;
        fxCtx.beginPath();
        fxCtx.moveTo(d.x, y);
        fxCtx.lineTo(d.x, y + d.len);
        fxCtx.stroke();
      }
      fxCtx.restore();
    }

    // Floating golden light motes / divine embers
    fxCtx.save();
    for (const m of MOTES) {
      const mx = ((m.x + m.vx * t + Math.sin(t * 0.9 + m.phase) * 28) % W + W) % W;
      const my = ((m.y + m.vy * t) % H + H) % H;
      const pulse = 0.55 + 0.45 * Math.sin(t * 2.8 + m.phase);
      const a = m.alpha * pulse * (isGolden ? 0.95 : 0.45);
      const color = isGolden ? "255, 226, 132" : activeId === "S02" ? "122, 244, 185" : "235, 230, 210";
      const g = fxCtx.createRadialGradient(mx, my, 0, mx, my, m.r * 2.8);
      g.addColorStop(0, `rgba(${color}, ${a.toFixed(3)})`);
      g.addColorStop(1, `rgba(${color}, 0)`);
      fxCtx.fillStyle = g;
      fxCtx.beginPath();
      fxCtx.arc(mx, my, m.r * 2.8, 0, Math.PI * 2);
      fxCtx.fill();
    }
    fxCtx.restore();
  }

  // ---- Captions, Location Badge & Closing Title ----
  function updateOverlays(t) {
    // Location badge visible in opening hook (0.4s -> 6.8s) and temple return (60.6s -> 67.2s)
    const locIn = smoothstep(0.3, 0.9, t) * (1 - smoothstep(6.2, 6.9, t));
    const locEnd = smoothstep(60.5, 61.1, t) * (1 - smoothstep(66.5, 67.2, t));
    locationWrap.style.opacity = String(Math.max(locIn, locEnd).toFixed(3));

    // Active Kannada cue
    let activeCue = null;
    for (const c of CUES) {
      if (t >= c.start && t <= c.end) {
        activeCue = c;
        break;
      }
    }
    if (activeCue) {
      captionEl.textContent = activeCue.text;
      const fin = smoothstep(activeCue.start, activeCue.start + 0.12, t);
      const fout = 1 - smoothstep(activeCue.end - 0.10, activeCue.end, t);
      const op = Math.min(fin, fout);
      captionEl.style.opacity = String(op.toFixed(3));
      const pop = lerp(0.95, 1.0, easeOut(fin));
      captionEl.style.transform = `scale(${pop.toFixed(4)})`;
    } else {
      captionEl.style.opacity = "0";
    }

    // Closing sacred title card (74.55s -> 76.2s)
    const cOp = smoothstep(74.45, 75.25, t);
    closingCard.style.opacity = String(cOp.toFixed(3));
  }

  // ---- Main Deterministic Frame Renderer ----
  const CROSSFADE = 0.45;

  window.renderAt = function (tRaw) {
    const t = clamp(tRaw, 0, DURATION);

    // Subtle global camera breathing
    camera.position.set(
      Math.sin(t * 0.22) * 0.08,
      Math.cos(t * 0.17) * 0.05,
      12.0
    );
    camera.lookAt(0, 0, 0);

    // Determine primary shot and optional crossfade outgoing shot
    let curIdx = SHOTS.length - 1;
    for (let i = 0; i < SHOTS.length; i++) {
      if (t >= SHOTS[i].start && t < SHOTS[i].end) {
        curIdx = i;
        break;
      }
    }
    const cur = SHOTS[curIdx];
    const inPrev = curIdx > 0 && (t - cur.start) < CROSSFADE;

    // Default hide both planes
    bgMeshes[0].visible = false;
    bgMeshes[1].visible = false;

    let s03Alpha = cur.id === "S03" ? 1.0 : 0.0;

    if (inPrev) {
      const prev = SHOTS[curIdx - 1];
      const mixP = smoothstep(0, CROSSFADE, t - cur.start);
      bgMeshes[0].visible = true;
      bgMeshes[1].visible = true;
      bgMeshes[0].position.z = -0.4;
      bgMeshes[1].position.z = -0.15;
      configureBgLayer(bgMeshes[0], bgMats[0], prev.id, t - prev.start, prev.end - prev.start, t, 1.0);
      configureBgLayer(bgMeshes[1], bgMats[1], cur.id, t - cur.start, cur.end - cur.start, t, mixP);
      if (prev.id === "S03") s03Alpha = 1.0 - mixP;
      if (cur.id === "S03") s03Alpha = mixP;
    } else {
      bgMeshes[0].visible = true;
      bgMeshes[0].position.z = -0.35;
      configureBgLayer(bgMeshes[0], bgMats[0], cur.id, t - cur.start, cur.end - cur.start, t, 1.0);
    }

    updateChaseSprites(t, s03Alpha);
    renderer.render(scene, camera);
    renderAtmosphereFX(t, cur.id);
    updateOverlays(t);
  };

  // ---- Async Preload Textures & Kannada Fonts ----
  async function boot() {
    const loader = new THREE.TextureLoader();
    const entries = Object.entries(TEXTURE_URLS);
    await Promise.all(
      entries.map(
        ([key, url]) =>
          new Promise((resolve, reject) => {
            loader.load(
              url,
              (tex) => {
                tex.colorSpace = THREE.SRGBColorSpace;
                tex.minFilter = THREE.LinearFilter;
                tex.magFilter = THREE.LinearFilter;
                tex.generateMipmaps = false;
                TEX[key] = tex;
                resolve();
              },
              undefined,
              (err) => reject(new Error(`Failed to load ${url}: ${err}`))
            );
          })
      )
    );
    garudaMat.uniforms.uTex.value = TEX.sprite_garuda;
    vasukiMat.uniforms.uTex.value = TEX.sprite_vasuki;

    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    // Warm-up render at t=0
    window.renderAt(0.0);
    window.__SCENE_READY__ = true;
  }

  boot().catch((err) => {
    console.error("[BOOT ERROR]", err);
    window.__SCENE_ERROR__ = String(err);
  });
})();
