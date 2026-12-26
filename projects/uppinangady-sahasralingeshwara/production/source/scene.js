/* Deterministic 2.5D Zelva (Style 11) Canvas Scene Engine — Polished Edition
 * Project: Uppinangady Sri Sahasralingeshwara Temple (Kannada)
 * Resolution: 1080 x 1920 @ 30fps | Duration: 74.109s
 * Contract: window.__SCENE_READY__ = true once all assets + Kannada fonts loaded;
 *           window.renderAt(t) renders frame at exact timestamp t (seconds).
 */
(() => {
  "use strict";

  const W = 1080;
  const H = 1920;
  const DURATION = 74.109;

  const canvas = document.getElementById("stage");
  const ctx = canvas.getContext("2d", { alpha: false });
  const captionEl = document.getElementById("caption-text");
  const locationWrap = document.getElementById("location-wrap");

  // Exact 37 Kannada caption cues synced to transcript.json & voiceover.mp3
  const CUES = [
    { start: 0.00, end: 1.40, text: "ಮಹಾಭಾರತದ" },
    { start: 1.40, end: 2.95, text: "ಅತ್ಯಂತ ಬಲಿಷ್ಠ ಯೋಧ" },
    { start: 2.95, end: 3.85, text: "ಭೀಮ," },
    { start: 3.95, end: 5.95, text: "ಒಮ್ಮೆ ದಕ್ಷಿಣ ಕನ್ನಡದ" },
    { start: 5.95, end: 7.15, text: "ಉಪ್ಪಿನಂಗಡಿಯಲ್ಲಿ" },
    { start: 7.15, end: 8.60, text: "ಜೀವ ಉಳಿಸಿಕೊಳ್ಳಲು ಓಡಬೇಕಾಯಿತು." },
    { start: 8.75, end: 10.45, text: "ಆದರೆ ಅವನನ್ನು" },
    { start: 10.60, end: 12.25, text: "ಕಾಪಾಡಿದ್ದು ಗದೆಯಲ್ಲ," },
    { start: 12.35, end: 13.95, text: "ಒಂದು ಹಿಡಿ ಕೂದಲು!" },
    { start: 14.30, end: 16.05, text: "ಪಾಂಡವರ ಮಹಾಯಾಗಕ್ಕೆ" },
    { start: 16.05, end: 17.85, text: "ದೈವಿಕ ಪುರುಷಮೃಗವನ್ನು ಕರೆತರಲು" },
    { start: 17.85, end: 19.30, text: "ಭೀಮ ಹೊರಟಿದ್ದನು." },
    { start: 19.55, end: 21.35, text: "ದಾರಿಯಲ್ಲಿ ಹನುಮಂತನು" },
    { start: 21.35, end: 23.35, text: "ರಕ್ಷಣೆಗಾಗಿ ತನ್ನ ಬಾಲದ ರೋಮಗಳನ್ನು" },
    { start: 23.35, end: 25.00, text: "ಭೀಮನಿಗೆ ಕೊಟ್ಟನು." },
    { start: 25.15, end: 26.90, text: "ಪುರುಷಮೃಗ ಬರಲು ಒಪ್ಪಿತು," },
    { start: 27.00, end: 28.60, text: "ಆದರೆ ಒಂದು ಷರತ್ತು —" },
    { start: 28.75, end: 31.50, text: "ಮನೋವೇಗದಲ್ಲಿ ಬೆನ್ನಟ್ಟುವಾಗ ಸಿಕ್ಕಿಬಿದ್ದರೆ" },
    { start: 31.55, end: 33.85, text: "ಭೀಮನನ್ನೇ ಭಕ್ಷಿಸುವುದಾಗಿ ಹೇಳಿತು!" },
    { start: 34.05, end: 35.45, text: "ಓಟ ಶುರುವಾಯಿತು." },
    { start: 35.60, end: 37.25, text: "ಹತ್ತಿರ ಬಂದಾಗಲೆಲ್ಲಾ ಭೀಮ" },
    { start: 37.25, end: 39.25, text: "ಒಂದೊಂದು ರೋಮ ಬೀಳಿಸುತ್ತಿದ್ದನು." },
    { start: 39.40, end: 41.75, text: "ಅದು ತಕ್ಷಣ ಶಿವಲಿಂಗವಾಗುತ್ತಿತ್ತು." },
    { start: 41.90, end: 43.85, text: "ಪರಮ ಶಿವಭಕ್ತ ಪುರುಷಮೃಗ" },
    { start: 43.85, end: 45.95, text: "ಪೂಜೆ ಮಾಡದೆ ಮುಂದೆ ಸಾಗುತ್ತಿರಲಿಲ್ಲ." },
    { start: 46.10, end: 47.65, text: "ಕೊನೆಗೆ ಉಪ್ಪಿನಂಗಡಿಯಲ್ಲಿ" },
    { start: 47.65, end: 49.30, text: "ಸಿಕ್ಕಿಬೀಳುವ ಕ್ಷಣದಲ್ಲಿ," },
    { start: 49.35, end: 51.15, text: "ಭೀಮ ಉಳಿದಿದ್ದ ಒಂದು ಹಿಡಿ" },
    { start: 51.15, end: 52.85, text: "ರೋಮಗಳನ್ನೆಲ್ಲಾ ಚೆಲ್ಲಿದನು." },
    { start: 52.95, end: 55.55, text: "ಅಲ್ಲಿ ಸಾವಿರ ಶಿವಲಿಂಗಗಳು ಉದ್ಭವಿಸಿ," },
    { start: 55.60, end: 58.75, text: "ಭೀಮ ಸುರಕ್ಷಿತವಾಗಿ ಯಾಗಮಂಟಪ ತಲುಪಿದನು." },
    { start: 59.00, end: 61.85, text: "ಇಂದಿಗೂ ನೇತ್ರಾವತಿ ಮತ್ತು ಕುಮಾರಧಾರಾ" },
    { start: 61.85, end: 64.85, text: "ಸಂಗಮದಲ್ಲಿ ಶ್ರೀ ಸಹಸ್ರಲಿಂಗೇಶ್ವರ ಕ್ಷೇತ್ರವಿದೆ." },
    { start: 65.10, end: 67.20, text: "ಪ್ರತಿ ಮಳೆಗಾಲದಲ್ಲಿ ಎರಡೂ ನದಿಗಳು" },
    { start: 67.20, end: 69.35, text: "ದೇವಳದ ಮುಂದೆಯೇ ಸೇರುತ್ತವೆ." },
    { start: 70.45, end: 72.30, text: "ಆ ಮರಳಿನಡಿಯೇ ಸಹಸ್ರ ಲಿಂಗಗಳಿವೆ" },
    { start: 72.30, end: 74.11, text: "ಎಂಬ ನಂಬಿಕೆಯಿದೆ." }
  ];

  // Assets to preload
  const ASSET_URLS = {
    bg_ghats_forest: "./assets/bg/bg_ghats_forest.png",
    bg_hanuman_glade: "./assets/bg/bg_hanuman_glade.png",
    bg_mountain_ridge: "./assets/bg/bg_mountain_ridge.png",
    bg_temple_sangama: "./assets/bg/bg_temple_sangama.png",
    bg_uppinangady_river: "./assets/bg/bg_uppinangady_river.png",
    bhima_closeup_hero: "./assets/bg/bhima_closeup_hero.png",
    bhima_rear_run: "./assets/sprites/bhima_rear_run.png",
    bhima_profile_stride: "./assets/sprites/bhima_profile_stride.png",
    hanuman_blessing: "./assets/sprites/hanuman_blessing.png",
    purusha_mruga_hero: "./assets/sprites/purusha_mruga_hero.png",
    purusha_mruga_worship: "./assets/sprites/purusha_mruga_worship.png"
  };

  // Detected content bounds (px inside PNG) for exact foot/bottom contact
  const SPRITE_META = {
    bhima_rear_run: { w: 799, h: 1048, footY: 1022, cx: 400 },
    bhima_profile_stride: { w: 821, h: 942, footY: 916, cx: 410 },
    hanuman_blessing: { w: 744, h: 979, footY: 948, cx: 372 },
    purusha_mruga_hero: { w: 828, h: 792, footY: 766, cx: 414 },
    purusha_mruga_worship: { w: 803, h: 838, footY: 812, cx: 402 }
  };

  const IMG = {};

  // ---- Pure deterministic PRNG & math utilities ----
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function clamp(v, lo = 0, hi = 1) {
    return v < lo ? lo : v > hi ? hi : v;
  }
  function lerp(a, b, p) {
    return a + (b - a) * p;
  }
  function seg(t, a, b) {
    return clamp((t - a) / (b - a), 0, 1);
  }
  function easeOutCubic(p) {
    const q = 1 - p;
    return 1 - q * q * q;
  }
  function easeInOutCubic(p) {
    return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  }
  function easeOutBack(p) {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
  }

  // ---- Precomputed deterministic particle pools ----
  const DUST_MOTES = (() => {
    const rng = mulberry32(1011);
    const arr = [];
    for (let i = 0; i < 64; i++) {
      arr.push({
        x: rng(),
        y: rng(),
        r: 1.5 + rng() * 3.8,
        vx: (rng() - 0.5) * 0.035,
        vy: -0.015 - rng() * 0.035,
        phase: rng() * Math.PI * 2,
        alpha: 0.25 + rng() * 0.55
      });
    }
    return arr;
  })();

  const RAIN_DROPS = (() => {
    const rng = mulberry32(2027);
    const arr = [];
    for (let i = 0; i < 165; i++) {
      arr.push({
        x: rng() * 1.25 - 0.1,
        y: rng(),
        len: 42 + rng() * 78,
        speed: 1.25 + rng() * 0.9,
        w: 1.2 + rng() * 1.5,
        alpha: 0.16 + rng() * 0.28
      });
    }
    return arr;
  })();

  const SPLASH_RINGS = (() => {
    const rng = mulberry32(3099);
    const arr = [];
    for (let i = 0; i < 24; i++) {
      arr.push({
        x: 0.08 + rng() * 0.88,
        y: 0.62 + rng() * 0.34,
        phase: rng(),
        speed: 0.55 + rng() * 0.5,
        rx: 12 + rng() * 20
      });
    }
    return arr;
  })();

  const SCATTER_HAIRS = (() => {
    const rng = mulberry32(4177);
    const arr = [];
    for (let i = 0; i < 36; i++) {
      arr.push({
        tx: 0.09 + rng() * 0.72,
        ty: 0.46 + rng() * 0.28,
        delay: rng() * 0.38,
        arcH: 130 + rng() * 260,
        spin: (rng() - 0.5) * 9,
        len: 26 + rng() * 34
      });
    }
    return arr;
  })();

  // Piecewise linear helper matching measured bg_uppinangady_river.png dry sandbank polygon
  function sandBoundsAtY(yNorm) {
    const rows = [
      [0.42, 0.48, 0.57],
      [0.46, 0.26, 0.49],
      [0.50, 0.27, 0.60],
      [0.54, 0.19, 0.63],
      [0.58, 0.08, 0.74],
      [0.62, 0.05, 0.79],
      [0.66, 0.05, 0.81],
      [0.70, 0.05, 0.74],
      [0.74, 0.06, 0.60],
      [0.77, 0.08, 0.47]
    ];
    if (yNorm <= rows[0][0]) return [rows[0][1], rows[0][2]];
    for (let i = 0; i < rows.length - 1; i++) {
      const a = rows[i];
      const b = rows[i + 1];
      if (yNorm >= a[0] && yNorm <= b[0]) {
        const u = (yNorm - a[0]) / (b[0] - a[0]);
        return [lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
      }
    }
    const last = rows[rows.length - 1];
    return [last[1], last[2]];
  }

  // Exact 1,000 staggered Shivalingas tightly constrained inside Uppinangady dry sandbank
  const THOUSAND_LINGAS = (() => {
    const rng = mulberry32(10008);
    const list = [];
    const target = 1000;
    let attempts = 0;
    while (list.length < target && attempts < 28000) {
      attempts++;
      const depth = Math.pow(rng(), 0.78); // 0 = far river bend, 1 = foreground sandbank
      const yNorm = lerp(0.45, 0.755, depth);
      const [xMin, xMax] = sandBoundsAtY(yNorm);
      const xNorm = lerp(xMin, xMax, rng());
      // Keep calm sand clearing directly around kneeling Purusha Mruga
      const dxK = xNorm - 0.505;
      const dyK = (yNorm - 0.568) * 1.45;
      if (dxK * dxK + dyK * dyK < 0.0046 && list.length < 960) continue;

      const scale = lerp(0.095, 0.36, depth) * (0.86 + rng() * 0.28);
      const distFromEpicenter = Math.hypot((xNorm - 0.40) * 1.1, yNorm - 0.59);
      list.push({
        x: xNorm * W,
        y: yNorm * H,
        depth,
        scale,
        delay: distFromEpicenter * 1.55 + rng() * 0.24,
        phase: rng() * Math.PI * 2
      });
    }
    list.sort((a, b) => a.y - b.y);
    return list;
  })();

  // Underwater silhouettes for S08 closing sand reveal
  const UNDERWATER_LINGAS = (() => {
    const rng = mulberry32(9001);
    const list = [];
    for (let i = 0; i < 42; i++) {
      const depth = Math.pow(rng(), 0.80);
      const y = lerp(0.24, 0.82, depth) * H;
      const x = (0.10 + rng() * 0.80) * W;
      list.push({
        x,
        y,
        depth,
        scale: lerp(0.26, 0.82, depth),
        phase: rng() * Math.PI * 2
      });
    }
    list.sort((a, b) => a.y - b.y);
    return list;
  })();

  // ---- Offscreen buffers: paper grain, Shivalinga stamp, seamless forest strip ----
  let grainCanvas = null;
  let lingaStamp = null;
  let seamlessForestStrip = null;

  function buildPaperGrain() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d");
    const imgData = g.createImageData(256, 256);
    const rng = mulberry32(777);
    for (let i = 0; i < imgData.data.length; i += 4) {
      const v = Math.floor(110 + (rng() - 0.5) * 90);
      imgData.data[i] = v;
      imgData.data[i + 1] = v - 3;
      imgData.data[i + 2] = v - 8;
      imgData.data[i + 3] = 255;
    }
    g.putImageData(imgData, 0, 0);
    return c;
  }

  // Hand-inked watercolor stone Shivalinga with mottled granite grain, moss flecks,
  // sacred marigold garland/petals, vibhuti, and grounded dirt/grass tufts
  function drawInkedShivalinga(g, cx, baseY, scale, glowAlpha = 0, emerge = 1, detailed = true) {
    g.save();
    g.translate(cx, baseY);
    g.scale(scale, scale);

    if (emerge < 1) {
      g.beginPath();
      g.rect(-155, -320, 310, 326);
      g.clip();
      g.translate(0, (1 - emerge) * 195);
    }

    // Golden radiant halo behind linga
    if (glowAlpha > 0.01) {
      const rg = g.createRadialGradient(0, -112, 8, 0, -112, 168);
      rg.addColorStop(0, `rgba(255, 224, 128, ${0.68 * glowAlpha})`);
      rg.addColorStop(0.42, `rgba(246, 178, 56, ${0.30 * glowAlpha})`);
      rg.addColorStop(1, "rgba(246, 160, 40, 0)");
      g.fillStyle = rg;
      g.beginPath();
      g.arc(0, -112, 168, 0, Math.PI * 2);
      g.fill();
    }

    const ink = "#1a1410";
    g.lineJoin = "round";
    g.lineCap = "round";

    // Lower pedestal (peetham base) with slight organic bevel
    g.beginPath();
    g.moveTo(-79, 2);
    g.lineTo(-76, -4);
    g.lineTo(-68, -28);
    g.lineTo(67, -29);
    g.lineTo(77, -3);
    g.lineTo(80, 2);
    g.closePath();
    const baseGrad = g.createLinearGradient(-72, 0, 72, 0);
    baseGrad.addColorStop(0, "#1f2428");
    baseGrad.addColorStop(0.45, "#3a4042");
    baseGrad.addColorStop(0.82, "#575040");
    baseGrad.addColorStop(1, "#202221");
    g.fillStyle = baseGrad;
    g.fill();
    g.lineWidth = detailed ? 4.4 : 6.0;
    g.strokeStyle = ink;
    g.stroke();

    // Recessed waist
    g.beginPath();
    g.moveTo(-55, -28);
    g.lineTo(-47, -50);
    g.lineTo(49, -50);
    g.lineTo(54, -29);
    g.closePath();
    g.fillStyle = "#1c2022";
    g.fill();
    g.lineWidth = detailed ? 4.0 : 5.4;
    g.stroke();

    // Curved yoni rim & spout pointing right (weathered stone look)
    g.beginPath();
    g.moveTo(-77, -50);
    g.bezierCurveTo(-84, -64, -73, -74, -60, -75);
    g.lineTo(92, -74);
    g.bezierCurveTo(106, -69, 102, -59, 91, -57);
    g.lineTo(68, -51);
    g.lineTo(-77, -50);
    g.closePath();
    const rimGrad = g.createLinearGradient(-78, -74, 96, -50);
    rimGrad.addColorStop(0, "#272c2e");
    rimGrad.addColorStop(0.42, "#4d5250");
    rimGrad.addColorStop(0.78, "#9c804c");
    rimGrad.addColorStop(1, "#2c2e2c");
    g.fillStyle = rimGrad;
    g.fill();
    g.lineWidth = detailed ? 4.6 : 6.0;
    g.stroke();

    // Main vertical Shivalinga shaft (rounded dome top with slight stone taper)
    g.beginPath();
    g.moveTo(-37, -74);
    g.lineTo(-33, -170);
    g.bezierCurveTo(-32, -218, 33, -218, 34, -170);
    g.lineTo(37, -74);
    g.closePath();
    const shaftGrad = g.createLinearGradient(-36, -150, 36, -150);
    shaftGrad.addColorStop(0, "#1d2022");
    shaftGrad.addColorStop(0.30, "#353b3e");
    shaftGrad.addColorStop(0.62, "#595e5b");
    shaftGrad.addColorStop(0.86, "#be9a58");
    shaftGrad.addColorStop(1, "#262827");
    g.fillStyle = shaftGrad;
    g.fill();
    g.lineWidth = detailed ? 5.0 : 6.2;
    g.stroke();

    // Mottled stone watercolor grain, subtle cracks & moss flecks (hero detail)
    if (detailed) {
      g.save();
      g.beginPath();
      g.moveTo(-37, -74);
      g.lineTo(-33, -170);
      g.bezierCurveTo(-32, -218, 33, -218, 34, -170);
      g.lineTo(37, -74);
      g.closePath();
      g.clip();
      const rng = mulberry32(4201);
      for (let i = 0; i < 48; i++) {
        const sx = (rng() - 0.5) * 66;
        const sy = -78 - rng() * 128;
        const sr = 1.5 + rng() * 4.5;
        g.fillStyle = i % 3 === 0 ? "rgba(18, 16, 14, 0.24)" : "rgba(218, 198, 152, 0.14)";
        g.beginPath();
        g.arc(sx, sy, sr, 0, Math.PI * 2);
        g.fill();
      }
      // Subtle moss dusting near base
      for (let i = 0; i < 12; i++) {
        g.fillStyle = "rgba(74, 96, 54, 0.36)";
        g.beginPath();
        g.ellipse((rng() - 0.5) * 62, -78 - rng() * 16, 6 + rng() * 5, 3 + rng() * 2, 0, 0, Math.PI * 2);
        g.fill();
      }
      // Hand-inked cross-hatching along left shadow side
      g.strokeStyle = "rgba(16, 12, 9, 0.48)";
      g.lineWidth = 1.7;
      for (let y = -184; y <= -84; y += 9) {
        const lx = y < -170 ? -24 : -32;
        g.beginPath();
        g.moveTo(lx, y);
        g.lineTo(lx + 12 + (y % 2) * 3, y - 4);
        g.stroke();
      }
      // Fine crack near right shoulder
      g.strokeStyle = "rgba(16, 12, 10, 0.42)";
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(-18, -108);
      g.lineTo(-10, -98);
      g.lineTo(-14, -88);
      g.stroke();
      g.restore();

      // Subtle painted rim gleam (soft watercolor stroke instead of harsh vector line)
      g.beginPath();
      g.moveTo(15, -190);
      g.quadraticCurveTo(25, -176, 24, -148);
      g.lineTo(24, -88);
      g.strokeStyle = `rgba(255, 224, 148, ${0.38 + glowAlpha * 0.28})`;
      g.lineWidth = 3.2;
      g.stroke();

      // Subtle warm top edge on yoni
      g.beginPath();
      g.moveTo(-58, -70);
      g.lineTo(82, -70);
      g.strokeStyle = `rgba(244, 206, 126, ${0.34 + glowAlpha * 0.26})`;
      g.lineWidth = 2.6;
      g.stroke();

      // Small moss patch on pedestal left
      g.fillStyle = "rgba(74, 98, 56, 0.42)";
      g.beginPath();
      g.ellipse(-42, -52, 18, 4.5, -0.05, 0, Math.PI * 2);
      g.fill();
    }

    // Three sacred vibhuti (ash) horizontal tripundra stripes
    g.strokeStyle = "#ece6d6";
    g.lineWidth = detailed ? 3.2 : 4.2;
    for (let i = 0; i < 3; i++) {
      const yy = -152 + i * 10;
      g.beginPath();
      g.moveTo(-21, yy);
      g.quadraticCurveTo(0, yy + 3.0, 21, yy);
      g.stroke();
    }
    // Vermilion kumkuma bindi
    g.fillStyle = "#c93b2c";
    g.beginPath();
    g.arc(0, -142, detailed ? 3.8 : 4.5, 0, Math.PI * 2);
    g.fill();

    // Sacred bilva leaves & marigold petals perched on crown and yoni spout
    if (detailed) {
      // Top bilva leaf + tiny orange marigold blossom
      g.fillStyle = "#4d783d";
      g.strokeStyle = ink;
      g.lineWidth = 1.6;
      g.beginPath();
      g.ellipse(-10, -206, 10, 4.2, -0.25, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.beginPath();
      g.ellipse(8, -207, 9, 4.0, 0.2, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.fillStyle = "#ef9d2e";
      g.beginPath();
      g.arc(0, -210, 5.2, 0, Math.PI * 2);
      g.fill();
      g.stroke();

      // Marigold petals resting along yoni base
      const petals = [[-44, -67], [38, -68], [52, -64], [18, -69], [-22, -69]];
      for (const [px, py] of petals) {
        g.fillStyle = px % 2 === 0 ? "#ea9124" : "#f2c144";
        g.beginPath();
        g.ellipse(px, py, 6.2, 3.2, 0.2, 0, Math.PI * 2);
        g.fill();
        g.lineWidth = 1.3;
        g.stroke();
      }
      // Subtle grass blades & dirt crumbs grounding pedestal base into earth
      g.fillStyle = "rgba(38, 28, 18, 0.55)";
      g.beginPath();
      g.ellipse(0, 3, 94, 11, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = "#394d2c";
      g.lineWidth = 2.8;
      const tufts = [[-82, 4, -92, -16], [-74, 5, -79, -12], [75, 4, 84, -15], [84, 3, 95, -10]];
      for (const [x0, y0, x1, y1] of tufts) {
        g.beginPath();
        g.moveTo(x0, y0);
        g.quadraticCurveTo((x0 + x1) * 0.5, y0 - 8, x1, y1);
        g.stroke();
      }
    }

    g.restore();
  }

  function buildLingaStamp() {
    const c = document.createElement("canvas");
    c.width = 240;
    c.height = 260;
    const g = c.getContext("2d");
    drawInkedShivalinga(g, 114, 240, 0.90, 0.38, 1.0, false);
    return c;
  }

  // Seamless looping forest panorama strip blending bg_ghats_forest + bg_hanuman_glade
  // with feathered alpha overlap — eliminates any mirrored Rorschach seam!
  function buildSeamlessForestStrip(dh) {
    const imgA = IMG.bg_ghats_forest;
    const imgB = IMG.bg_hanuman_glade;
    const dw = Math.ceil(dh * (imgA.width / imgA.height));
    const overlap = 380;
    const period = dw * 2 - overlap * 2;
    const c = document.createElement("canvas");
    c.width = period + dw;
    c.height = dh;
    const g = c.getContext("2d");

    // Base imgA covers [0 .. dw]
    g.drawImage(imgA, 0, 0, dw, dh);

    // Smoothstep feathered left edge overlay
    const drawFeathered = (img, destX) => {
      const tmp = document.createElement("canvas");
      tmp.width = dw;
      tmp.height = dh;
      const tg = tmp.getContext("2d");
      tg.drawImage(img, 0, 0, dw, dh);
      tg.globalCompositeOperation = "destination-in";
      const f = overlap / dw;
      const mask = tg.createLinearGradient(0, 0, dw, 0);
      mask.addColorStop(0.0, "rgba(255,255,255,0)");
      mask.addColorStop(f * 0.25, "rgba(255,255,255,0.16)");
      mask.addColorStop(f * 0.50, "rgba(255,255,255,0.50)");
      mask.addColorStop(f * 0.75, "rgba(255,255,255,0.84)");
      mask.addColorStop(f, "rgba(255,255,255,1)");
      mask.addColorStop(1.0, "rgba(255,255,255,1)");
      tg.fillStyle = mask;
      tg.fillRect(0, 0, dw, dh);
      g.drawImage(tmp, destX, 0);
    };

    // B fades in cleanly over A's right tail: [dw - overlap .. dw]
    drawFeathered(imgB, dw - overlap);
    // A fades in cleanly over B's right tail: [period .. period + overlap]
    // At x = period + overlap, A is 100% opaque at imgA[overlap] — identical to x = overlap!
    drawFeathered(imgA, period);

    return { canvas: c, period, overlap, dh };
  }

  // ---- Background drawing helpers (overscanned, zero black borders!) ----
  function drawBgCover(img, scale = 1.06, anchorX = 0.5, anchorY = 0.5, panX = 0, panY = 0) {
    const imgAspect = img.width / img.height;
    const vpAspect = W / H;
    let dw, dh;
    if (imgAspect > vpAspect) {
      dh = H * scale;
      dw = dh * imgAspect;
    } else {
      dw = W * scale;
      dh = dw / imgAspect;
    }
    let dx = (W - dw) * anchorX + panX;
    let dy = (H - dh) * anchorY + panY;
    dx = Math.min(0, Math.max(W - dw, dx));
    dy = Math.min(0, Math.max(H - dh, dy));
    ctx.drawImage(img, dx, dy, dw, dh);
    return { dx, dy, dw, dh };
  }

  function drawBgSeamlessForestScroll(scrollX, panY = 0) {
    const { canvas: strip, period, overlap, dh } = seamlessForestStrip;
    const dy = Math.min(0, Math.max(H - dh, (H - dh) * 0.5 + panY));
    const phase = ((scrollX % period) + period) % period;
    const ox = overlap + phase;
    const maxEnd = overlap + period;
    const firstW = Math.min(W, maxEnd - ox);
    ctx.drawImage(strip, ox, 0, firstW, dh, 0, dy, firstW, dh);
    if (firstW < W) {
      const rem = W - firstW;
      ctx.drawImage(strip, overlap, 0, rem, dh, firstW, dy, rem, dh);
    }
  }

  // ---- Sprite helper with grounded elliptical contact shadow ----
  function drawSprite(key, cx, footY, scale, opts = {}) {
    const img = IMG[key];
    const meta = SPRITE_META[key];
    const flipX = !!opts.flipX;
    const rot = opts.rot || 0;
    const alpha = opts.alpha ?? 1;
    const shadowAlpha = opts.shadowAlpha ?? 0.45;
    const shadowRx = (opts.shadowRx ?? meta.w * 0.36) * scale;
    const shadowRy = (opts.shadowRy ?? 26) * scale;
    const liftY = opts.liftY || 0;

    ctx.save();
    ctx.globalAlpha = alpha;

    if (shadowAlpha > 0.01) {
      const airFactor = clamp(1 - Math.abs(liftY) / 160, 0.55, 1.0);
      ctx.save();
      const sg = ctx.createRadialGradient(
        cx + (opts.shadowDx || 0), footY + 4, 4,
        cx + (opts.shadowDx || 0), footY + 4, shadowRx * airFactor
      );
      sg.addColorStop(0, `rgba(10, 8, 6, ${shadowAlpha * airFactor})`);
      sg.addColorStop(0.65, `rgba(10, 8, 6, ${shadowAlpha * 0.55 * airFactor})`);
      sg.addColorStop(1, "rgba(10, 8, 6, 0)");
      ctx.translate(cx + (opts.shadowDx || 0), footY + 4);
      ctx.scale(1, shadowRy / Math.max(1, shadowRx));
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(0, 0, shadowRx * airFactor, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.translate(cx, footY + liftY);
    ctx.rotate(rot);
    if (flipX) ctx.scale(-1, 1);
    const dw = meta.w * scale;
    const dh = meta.h * scale;
    ctx.drawImage(img, -meta.cx * scale, -meta.footY * scale, dw, dh);
    ctx.restore();
  }

  // ---- Atmospheric & Zelva Ink Effects ----
  function drawDustMotes(t, color = "255, 224, 148", alphaMul = 1.0, driftX = 0, areaBottom = 0.85) {
    ctx.save();
    for (const m of DUST_MOTES) {
      const x = (((m.x + t * m.vx + driftX) % 1) + 1) % 1;
      const y = (((m.y + t * m.vy) % areaBottom) + areaBottom) % areaBottom;
      const pulse = 0.55 + 0.45 * Math.sin(t * 2.4 + m.phase);
      const a = m.alpha * pulse * alphaMul;
      ctx.fillStyle = `rgba(${color}, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x * W, y * H, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawInkedFoliageSilhouette(t, speed = 1.0, side = "both", opacity = 0.88) {
    ctx.save();
    ctx.globalAlpha = opacity;
    const drawFernCluster = (baseX, baseY, flip, phase) => {
      ctx.save();
      ctx.translate(baseX, baseY);
      ctx.scale(flip, 1);
      const sway = Math.sin(t * 2.1 * speed + phase) * 0.04;
      ctx.rotate(sway);
      for (let i = 0; i < 5; i++) {
        ctx.save();
        ctx.rotate(-0.15 - i * 0.24);
        const len = 240 + (i % 2) * 85;
        ctx.beginPath();
        ctx.moveTo(-20, 0);
        ctx.quadraticCurveTo(len * 0.5, -52, len, -10);
        ctx.quadraticCurveTo(len * 0.55, 34, -20, 22);
        ctx.closePath();
        ctx.fillStyle = i < 2 ? "#0a1012" : "#111a18";
        ctx.fill();
        ctx.strokeStyle = "#26382b";
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    };
    const drift = Math.sin(t * 1.45 * speed) * 28;
    if (side === "both" || side === "left") {
      drawFernCluster(-30 + drift, H - 110, 1, 0.2);
      drawFernCluster(-45 - drift * 0.7, 290, 1, 1.5);
    }
    if (side === "both" || side === "right") {
      drawFernCluster(W + 30 - drift, H - 70, -1, 0.9);
      drawFernCluster(W + 40 + drift * 0.7, 370, -1, 2.2);
    }
    ctx.restore();
  }

  function drawFootDust(x, y, t, period = 0.34, count = 4, dirX = -1, color = "182, 126, 82") {
    ctx.save();
    for (let i = 0; i < count; i++) {
      const localT = ((t + i * (period / count)) % period) / period;
      const px = x + dirX * (20 + localT * 110) + Math.sin(i * 2.1) * 18;
      const py = y - localT * 52 - Math.sin(localT * Math.PI) * 16;
      const r = 14 + localT * 38;
      const a = (1 - localT) * 0.38;
      ctx.fillStyle = `rgba(${color}, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(38, 24, 16, ${(a * 0.42).toFixed(3)})`;
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
    ctx.restore();
  }

  // Organic wavy glowing golden hair strand (S-curve cubic Bezier)
  function drawGoldenHairStrand(x0, y0, x1, y1, waveAmp = 24, glow = 1.0, waveT = 0, thickness = 1.0) {
    ctx.save();
    ctx.lineCap = "round";
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.max(1, Math.hypot(dx, dy));
    const nx = -dy / len;
    const ny = dx / len;
    const w1 = Math.sin(waveT * 6.5) * waveAmp;
    const w2 = Math.cos(waveT * 5.2 + 1.2) * waveAmp * 0.85;
    const c1x = lerp(x0, x1, 0.33) + nx * w1;
    const c1y = lerp(y0, y1, 0.33) + ny * w1;
    const c2x = lerp(x0, x1, 0.67) - nx * w2;
    const c2y = lerp(y0, y1, 0.67) - ny * w2;

    const trace = () => {
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.bezierCurveTo(c1x, c1y, c2x, c2y, x1, y1);
    };

    // Soft golden aura
    ctx.strokeStyle = `rgba(255, 198, 68, ${0.42 * glow})`;
    ctx.lineWidth = 15 * thickness;
    trace();
    ctx.stroke();
    // Subtle dark ink framing edge
    ctx.strokeStyle = `rgba(28, 18, 9, ${0.72 * glow})`;
    ctx.lineWidth = 6.2 * thickness;
    trace();
    ctx.stroke();
    // Inner glowing golden silk core
    ctx.strokeStyle = `rgba(255, 242, 172, ${0.98 * glow})`;
    ctx.lineWidth = 3.2 * thickness;
    trace();
    ctx.stroke();

    // Leading luminous tip orb
    const g = ctx.createRadialGradient(x1, y1, 1, x1, y1, 18 * thickness);
    g.addColorStop(0, `rgba(255, 250, 214, ${glow})`);
    g.addColorStop(0.45, `rgba(255, 200, 62, ${0.68 * glow})`);
    g.addColorStop(1, "rgba(255, 180, 40, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x1, y1, 18 * thickness, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawBottomCaptionScrim(strength = 0.56) {
    const g = ctx.createLinearGradient(0, H * 0.68, 0, H);
    g.addColorStop(0, "rgba(10, 12, 15, 0)");
    g.addColorStop(0.55, `rgba(10, 12, 15, ${(strength * 0.72).toFixed(3)})`);
    g.addColorStop(1, `rgba(8, 10, 12, ${strength.toFixed(3)})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, H * 0.68, W, H * 0.32);
  }

  function drawSpeedLines(t, strength = 0.45, angle = 0) {
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate(angle);
    const rng = mulberry32(5505);
    for (let i = 0; i < 36; i++) {
      const y = (rng() - 0.5) * H * 0.92;
      const len = 140 + rng() * 340;
      const speed = 2800 + rng() * 1800;
      const x = W - ((((t * speed + rng() * 2400) % 2400) + 2400) % 2400);
      const a = strength * (0.35 + rng() * 0.65);
      ctx.strokeStyle = i % 3 === 0 ? `rgba(255, 224, 150, ${a * 0.55})` : `rgba(18, 16, 14, ${a * 0.65})`;
      ctx.lineWidth = i % 4 === 0 ? 4.5 : 2.2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + len, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawDistantBhimaSilhouette(cx, footY, scale, t) {
    const bob = Math.abs(Math.sin(t * 11)) * 6 * scale;
    const sway = Math.sin(t * 5.5) * 4 * scale;
    ctx.save();
    ctx.translate(cx + sway, footY - bob);
    ctx.scale(scale, scale);
    // Warm misty sunlit outline halo so receding silhouette reads crisply against trees
    ctx.shadowColor = "rgba(255, 228, 156, 0.55)";
    ctx.shadowBlur = 10;
    ctx.fillStyle = "rgba(26, 22, 18, 0.85)";
    // Flowing red-gold sash trailing left
    ctx.fillStyle = "rgba(148, 52, 42, 0.82)";
    ctx.beginPath();
    ctx.moveTo(-10, -82);
    ctx.quadraticCurveTo(-38, -76, -54, -62 + Math.sin(t * 12) * 8);
    ctx.lineTo(-42, -52);
    ctx.quadraticCurveTo(-24, -62, -6, -68);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(24, 20, 18, 0.90)";
    ctx.beginPath();
    ctx.arc(0, -108, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-22, -88);
    ctx.lineTo(22, -88);
    ctx.lineTo(14, -44);
    ctx.lineTo(-14, -44);
    ctx.closePath();
    ctx.fill();
    // White dhoti legs mid-stride
    const lSwing = Math.sin(t * 11) * 14;
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(232, 220, 198, 0.80)";
    ctx.beginPath();
    ctx.moveTo(-6, -44);
    ctx.lineTo(-12 - lSwing * 0.3, -10 + Math.max(0, lSwing));
    ctx.moveTo(6, -44);
    ctx.lineTo(12 + lSwing * 0.3, -10 + Math.max(0, -lSwing));
    ctx.stroke();
    // Golden mace tilted right
    ctx.lineWidth = 5;
    ctx.strokeStyle = "rgba(218, 174, 86, 0.92)";
    ctx.beginPath();
    ctx.moveTo(18, -68);
    ctx.lineTo(42, -32);
    ctx.stroke();
    ctx.fillStyle = "rgba(218, 174, 86, 0.92)";
    ctx.beginPath();
    ctx.arc(44, -30, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ---- Shot renderers ----

  // S01 (0.00 - 8.60s): Mandatory Zelva rear-tracking hook along Western Ghats forest trail
  function renderS01(t) {
    const p = seg(t, 0.0, 8.6);
    const ep = easeInOutCubic(p);
    const bgScale = lerp(1.04, 1.24, ep);
    const bgPanX = lerp(-24, 28, ep);
    const bgPanY = lerp(24, -48, ep);
    drawBgCover(IMG.bg_ghats_forest, bgScale, 0.56, 0.52, bgPanX, bgPanY);

    const shaftGlow = ctx.createLinearGradient(W * 0.25, 0, W * 0.65, H * 0.65);
    shaftGlow.addColorStop(0, "rgba(255, 212, 120, 0.16)");
    shaftGlow.addColorStop(0.5, "rgba(255, 198, 92, 0.07)");
    shaftGlow.addColorStop(1, "rgba(255, 180, 64, 0)");
    ctx.fillStyle = shaftGlow;
    ctx.fillRect(0, 0, W, H);

    const strideFreq = 10.6;
    const bounce = Math.abs(Math.sin(t * strideFreq)) * 22;
    const sway = Math.sin(t * strideFreq * 0.5) * 16;
    const tilt = Math.sin(t * strideFreq * 0.5) * 0.048;
    const bScale = lerp(0.76, 0.52, p);
    const bx = lerp(552, 600, p) + sway;
    const by = lerp(1415, 1245, p);

    drawFootDust(bx - 16 * bScale, by - 4, t, 0.36, 4, -0.35, "196, 134, 84");
    drawFootDust(bx + 24 * bScale, by - 2, t + 0.18, 0.36, 4, 0.35, "180, 122, 76");

    drawSprite("bhima_rear_run", bx, by, bScale, {
      liftY: -bounce * bScale * 1.2,
      rot: tilt,
      shadowAlpha: 0.54,
      shadowRx: 230,
      shadowRy: 32
    });

    drawDustMotes(t * 1.15, "255, 224, 152", 0.78, 0.02, 0.72);

    const fgScaleShift = 1 + 0.08 * Math.sin(t * 0.8);
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.scale(fgScaleShift, fgScaleShift);
    ctx.translate(-W / 2, -H / 2);
    drawInkedFoliageSilhouette(t, 1.3, "both", 0.92);
    ctx.restore();

    drawBottomCaptionScrim(0.55);
  }

  // S02 (8.60 - 14.10s): Twist close-up — delicate glowing golden tail-hair strands rising from Bhima's palm
  function renderS02(t) {
    const p = seg(t, 8.6, 14.1);
    const ep = easeOutCubic(p);
    const scale = lerp(1.03, 1.18, ep);
    const panY = lerp(22, -14, ep);
    drawBgCover(IMG.bhima_closeup_hero, scale, 0.54, 0.43, 0, panY);

    const palmX = lerp(W * 0.535, W * 0.542, ep);
    const palmY = lerp(H * 0.62, H * 0.60, ep);
    const reveal = seg(t, 10.6, 13.8);
    const pulse = 0.78 + 0.22 * Math.sin(t * 5.2);

    const aura = ctx.createRadialGradient(palmX, palmY - 30, 12, palmX, palmY - 30, 260 * (0.85 + 0.35 * reveal));
    aura.addColorStop(0, `rgba(255, 232, 148, ${(0.24 + 0.42 * reveal) * pulse})`);
    aura.addColorStop(0.45, `rgba(246, 178, 52, ${(0.12 + 0.22 * reveal) * pulse})`);
    aura.addColorStop(1, "rgba(246, 150, 32, 0)");
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    // Organic thin sinuous golden hair strands curling delicately out of palm hollow
    if (reveal > 0.02) {
      for (let i = 0; i < 3; i++) {
        const lp = clamp(reveal * 1.25 - i * 0.16, 0, 1);
        const x0 = palmX - 18 + i * 24;
        const y0 = palmY - 8 + (i % 2) * 14;
        const x1 = x0 + (95 + i * 42) * lp + Math.sin(t * 3.1 + i) * 20;
        const y1 = y0 - (190 + i * 48) * lp;
        drawGoldenHairStrand(x0, y0, x1, y1, 34 + i * 8, lp * 0.88, t * 0.8 + i * 1.1, 0.72);
      }
    }

    drawDustMotes(t * 1.4, "255, 224, 132", 0.45 + 0.55 * reveal, 0, 0.72);
    drawBottomCaptionScrim(0.58);
  }

  // S03 (14.10 - 19.35s): Quest setup across Mahendragiri ridge
  function renderS03(t) {
    const p = seg(t, 14.1, 19.35);
    const bgPanX = lerp(90, -110, p);
    drawBgCover(IMG.bg_mountain_ridge, 1.18, 0.5, 0.48, bgPanX, 0);

    const hg = ctx.createRadialGradient(W * 0.78, H * 0.39, 10, W * 0.78, H * 0.39, 440);
    hg.addColorStop(0, "rgba(255, 178, 92, 0.32)");
    hg.addColorStop(1, "rgba(255, 140, 62, 0)");
    ctx.fillStyle = hg;
    ctx.fillRect(0, 0, W, H * 0.65);

    ctx.save();
    for (let i = 0; i < 8; i++) {
      const sp = ((t * 0.24 + i * 0.125) % 1);
      const sx = W * 0.76 + Math.sin(sp * 5 + t) * 26 + sp * 45;
      const sy = H * 0.44 - sp * 190;
      const sr = 10 + sp * 36;
      ctx.fillStyle = `rgba(218, 210, 196, ${(1 - sp) * 0.24})`;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.save();
    const mistX = lerp(-240, 140, p);
    const mg = ctx.createLinearGradient(0, H * 0.48, 0, H * 0.66);
    mg.addColorStop(0, "rgba(182, 206, 216, 0)");
    mg.addColorStop(0.5, "rgba(196, 214, 222, 0.16)");
    mg.addColorStop(1, "rgba(182, 206, 216, 0)");
    ctx.fillStyle = mg;
    ctx.fillRect(mistX - 180, H * 0.48, W + 400, H * 0.18);
    ctx.restore();

    // Pulled slightly lower (+26px) so stride hugs the Mahendragiri rocky plateau cleanly
    const bx = lerp(260, 560, p);
    const by = lerp(1338, 1316, p);
    const bounce = Math.abs(Math.sin(t * 9.2)) * 16;
    drawFootDust(bx - 60, by - 4, t, 0.42, 3, -1, "178, 162, 138");
    drawSprite("bhima_profile_stride", bx, by, 0.62, {
      liftY: -bounce,
      rot: Math.sin(t * 9.2) * 0.03 + 0.04,
      shadowAlpha: 0.54,
      shadowRx: 250,
      shadowRy: 30
    });

    drawDustMotes(t * 0.85, "246, 216, 168", 0.48, -0.04, 0.72);
    drawBottomCaptionScrim(0.54);
  }

  // S04 (19.35 - 25.00s): Hanuman's gift in warm golden banyan glade
  function renderS04(t) {
    const p = seg(t, 19.35, 25.0);
    const ep = easeInOutCubic(p);
    drawBgCover(IMG.bg_hanuman_glade, lerp(1.04, 1.15, ep), 0.5, 0.46, lerp(18, -22, ep), lerp(14, -18, ep));

    const sunG = ctx.createRadialGradient(W * 0.54, H * 0.44, 20, W * 0.54, H * 0.44, 520);
    sunG.addColorStop(0, "rgba(255, 224, 136, 0.28)");
    sunG.addColorStop(0.55, "rgba(246, 184, 72, 0.10)");
    sunG.addColorStop(1, "rgba(246, 160, 48, 0)");
    ctx.fillStyle = sunG;
    ctx.fillRect(0, 0, W, H);

    const breathH = Math.sin(t * 2.3) * 4;
    drawSprite("hanuman_blessing", 315, 1320, 0.68, {
      liftY: breathH,
      shadowAlpha: 0.48,
      shadowRx: 270,
      shadowRy: 38
    });

    const stepIn = easeOutCubic(seg(t, 19.35, 21.8));
    const bx = lerp(855, 775, stepIn);
    const breathB = Math.sin(t * 2.6 + 1.0) * 3.5;
    drawSprite("bhima_profile_stride", bx, 1328, 0.64, {
      flipX: true,
      liftY: breathB,
      rot: -0.02,
      shadowAlpha: 0.48,
      shadowRx: 250,
      shadowRy: 32
    });

    // Horizontal luminous golden tail-hair strands flowing cleanly palm-to-palm
    const giftP = seg(t, 21.25, 24.45);
    if (giftP > 0.01) {
      const x0 = 492;
      const y0 = 972 + breathH;
      const xTarget = bx - 208;
      const yTarget = 958 + breathB;
      const headX = lerp(x0, xTarget, easeOutCubic(giftP));
      const headY = lerp(y0, yTarget, easeOutCubic(giftP)) - Math.sin(giftP * Math.PI) * 26;
      const rg = ctx.createRadialGradient(headX, headY, 6, headX, headY, 115);
      rg.addColorStop(0, "rgba(255, 232, 146, 0.52)");
      rg.addColorStop(1, "rgba(255, 190, 52, 0)");
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, W, H);

      for (let i = 0; i < 3; i++) {
        const sp = clamp(giftP * 1.15 - i * 0.12, 0, 1);
        const startSp = Math.max(0, sp - 0.58);
        const sx = lerp(x0, xTarget, startSp);
        const sy = lerp(y0, yTarget, startSp) - Math.sin(startSp * Math.PI) * (20 + i * 14);
        const ex = lerp(x0, xTarget, sp);
        const ey = lerp(y0, yTarget, sp) - Math.sin(sp * Math.PI) * (20 + i * 14);
        drawGoldenHairStrand(sx, sy, ex, ey, 14 + i * 6, 0.92, t + i * 0.9, 0.68);
      }
    }

    drawDustMotes(t * 0.72, "255, 224, 138", 0.75, 0.01, 0.76);
    drawBottomCaptionScrim(0.55);
  }

  // S05 (25.00 - 33.90s): Purusha Mruga threat & Manovega condition
  function renderS05(t) {
    const p = seg(t, 25.0, 33.9);
    const threat = easeInOutCubic(seg(t, 27.0, 33.5));
    const shakeAmp = p > 0.72 ? (p - 0.72) * 28 : 0;
    const shakeX = Math.sin(t * 47) * shakeAmp;
    const shakeY = Math.cos(t * 53) * shakeAmp * 0.6;

    ctx.save();
    ctx.translate(shakeX, shakeY);
    drawBgCover(IMG.bg_mountain_ridge, lerp(1.12, 1.28, p), 0.44, 0.56, lerp(40, -18, p), 36);

    const cg = ctx.createLinearGradient(0, 0, 0, H * 0.78);
    cg.addColorStop(0, `rgba(98, 22, 18, ${0.18 + threat * 0.46})`);
    cg.addColorStop(0.5, `rgba(184, 58, 24, ${0.10 + threat * 0.30})`);
    cg.addColorStop(1, "rgba(18, 12, 14, 0.38)");
    ctx.fillStyle = cg;
    ctx.fillRect(0, 0, W, H);

    if (Math.abs(t - 28.75) < 0.16 || Math.abs(t - 31.65) < 0.18) {
      ctx.fillStyle = "rgba(255, 228, 186, 0.24)";
      ctx.fillRect(0, 0, W, H);
    }

    const pmScale = lerp(0.86, 1.02, p);
    const pmX = lerp(520, 540, p);
    const pmY = lerp(1315, 1345, p);
    const breathe = Math.sin(t * 3.8) * 6;
    drawSprite("purusha_mruga_hero", pmX, pmY, pmScale, {
      liftY: breathe,
      shadowAlpha: 0.58,
      shadowRx: 340,
      shadowRy: 42
    });

    // Pixel-exact amber eye iris glows aligned via coordinate grid: (-205,-617) and (-166,-621)
    const eyeAlpha = 0.38 + 0.50 * threat + 0.12 * Math.sin(t * 14);
    const eyeOffsets = [
      { dx: -205, dy: -617 },
      { dx: -166, dy: -621 }
    ];
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (const eo of eyeOffsets) {
      const ex = pmX + eo.dx * pmScale;
      const ey = pmY + breathe + eo.dy * pmScale;
      const eg = ctx.createRadialGradient(ex, ey, 0.5, ex, ey, 14 * pmScale);
      eg.addColorStop(0, `rgba(255, 240, 152, ${eyeAlpha})`);
      eg.addColorStop(0.45, `rgba(255, 148, 28, ${eyeAlpha * 0.58})`);
      eg.addColorStop(1, "rgba(255, 88, 12, 0)");
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.arc(ex, ey, 14 * pmScale, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    drawSpeedLines(t, 0.25 + threat * 0.45, -0.06);
    drawDustMotes(t * 1.9, "255, 168, 92", 0.55 + 0.35 * threat, -0.08, 0.85);
    ctx.restore();

    drawBottomCaptionScrim(0.58);
  }

  // S06 (33.90 - 46.00s): Representative preview action core (chase → hair drop → linga → devotion)
  function renderS06(t) {
    if (t < 39.35) {
      // Sub-beat A: Seamless non-mirrored scrolling forest chase + unmistakable flowing golden hair drop
      const p = seg(t, 33.9, 39.35);
      const scrollX = (t - 33.9) * 690;
      drawBgSeamlessForestScroll(scrollX, 18);

      ctx.fillStyle = "rgba(18, 36, 42, 0.18)";
      ctx.fillRect(0, 0, W, H);

      drawSpeedLines(t, 0.56, 0.01);

      const pmProgress = easeInOutCubic(seg(t, 34.0, 38.6));
      const pmX = lerp(215, 315, pmProgress) + Math.sin(t * 13) * 14;
      const pmY = 1328;
      const pmBounce = Math.abs(Math.sin(t * 13.5)) * 28;
      drawFootDust(pmX - 110, pmY, t + 0.12, 0.28, 4, -1, "176, 120, 78");
      drawSprite("purusha_mruga_hero", pmX, pmY, 0.72, {
        flipX: true,
        liftY: -pmBounce,
        rot: 0.06 + Math.sin(t * 13.5) * 0.04,
        shadowAlpha: 0.55,
        shadowRx: 290,
        shadowRy: 32
      });

      const bx = lerp(745, 800, p) + Math.sin(t * 14.5) * 8;
      const by = 1322;
      const bBounce = Math.abs(Math.sin(t * 14.5)) * 26;
      drawFootDust(bx - 90, by, t, 0.28, 5, -1, "196, 136, 86");
      drawSprite("bhima_profile_stride", bx, by, 0.67, {
        liftY: -bBounce,
        rot: 0.09 + Math.sin(t * 14.5) * 0.035,
        shadowAlpha: 0.54,
        shadowRx: 250,
        shadowRy: 30
      });

      // Long unmistakable fluttering golden tail-hair dropped clearly between Bhima & Purusha Mruga
      if (t >= 37.25) {
        const dp = seg(t, 37.25, 39.20);
        const startX = bx - 55;
        const startY = by - 365 - bBounce;
        const endX = 495;
        const endY = 1318;
        const headT = dp;
        const tailT = Math.max(0, dp - 0.34);
        const pt = (u) => ({
          x: lerp(startX, endX, easeOutCubic(u)) + Math.sin(u * 10) * (1 - u) * 32,
          y: lerp(startY, endY, u * u) - Math.sin(u * Math.PI) * 165
        });
        const hPt = pt(headT);
        const tPt = pt(tailT);

        const hg = ctx.createRadialGradient(hPt.x, hPt.y, 6, hPt.x, hPt.y, 135);
        hg.addColorStop(0, "rgba(255, 240, 152, 0.80)");
        hg.addColorStop(0.5, "rgba(246, 184, 52, 0.30)");
        hg.addColorStop(1, "rgba(246, 160, 40, 0)");
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.arc(hPt.x, hPt.y, 135, 0, Math.PI * 2);
        ctx.fill();

        drawGoldenHairStrand(tPt.x, tPt.y, hPt.x, hPt.y, 38, 1.0, t * 1.9, 1.05);

        for (let i = 0; i < 6; i++) {
          const st = Math.max(0, dp - i * 0.055);
          const sp = pt(st);
          ctx.fillStyle = `rgba(255, 232, 138, ${(1 - i / 6) * 0.9})`;
          ctx.beginPath();
          ctx.arc(sp.x + (i % 2 === 0 ? -12 : 12), sp.y + 8, 5.5 - i * 0.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      drawInkedFoliageSilhouette(t, 2.2, "both", 0.95);
      drawBottomCaptionScrim(0.56);
    } else if (t < 41.85) {
      // Sub-beat B: Low close-up impact → detailed watercolor-ink Shivalinga erupts from earth!
      const p = seg(t, 39.35, 41.85);
      const shake = p < 0.25 ? (1 - p / 0.25) * 16 : 0;
      ctx.save();
      ctx.translate(Math.sin(t * 72) * shake, Math.cos(t * 64) * shake * 0.7);
      drawBgCover(IMG.bg_ghats_forest, lerp(1.42, 1.56, easeOutCubic(p)), 0.56, 0.78, 0, -24);

      const focusV = ctx.createRadialGradient(W * 0.5, H * 0.56, 120, W * 0.5, H * 0.56, 760);
      focusV.addColorStop(0, "rgba(255, 198, 72, 0.24)");
      focusV.addColorStop(0.45, "rgba(18, 22, 26, 0.50)");
      focusV.addColorStop(1, "rgba(8, 10, 12, 0.84)");
      ctx.fillStyle = focusV;
      ctx.fillRect(0, 0, W, H);

      const beamAlpha = easeOutCubic(seg(t, 39.42, 40.3));
      ctx.save();
      ctx.translate(W * 0.5, 1300);
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 7; i++) {
        const ang = -0.78 + i * 0.26 + Math.sin(t * 1.4 + i) * 0.03;
        ctx.save();
        ctx.rotate(ang);
        const bg = ctx.createLinearGradient(0, 0, 0, -980);
        bg.addColorStop(0, `rgba(255, 220, 118, ${0.34 * beamAlpha})`);
        bg.addColorStop(1, "rgba(255, 180, 48, 0)");
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.moveTo(-28, 0);
        ctx.lineTo(28, 0);
        ctx.lineTo(95, -980);
        ctx.lineTo(-95, -980);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      for (let rIdx = 0; rIdx < 2; rIdx++) {
        const rp = clamp((p - rIdx * 0.14) / 0.58, 0, 1);
        if (rp > 0 && rp < 1) {
          ctx.save();
          ctx.translate(W * 0.5, 1316);
          ctx.scale(1, 0.24);
          ctx.strokeStyle = `rgba(255, 218, 108, ${(1 - rp) * 0.86})`;
          ctx.lineWidth = 14 * (1 - rp * 0.5);
          ctx.beginPath();
          ctx.arc(0, 0, 90 + easeOutCubic(rp) * 440, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Billowing earth dust behind pedestal first, then detailed Shivalinga firmly grounded
      drawFootDust(W * 0.42, 1318, t, 0.55, 4, -0.75, "176, 114, 70");
      drawFootDust(W * 0.58, 1318, t + 0.1, 0.55, 4, 0.75, "176, 114, 70");

      const emerge = easeOutBack(clamp(seg(t, 39.42, 40.32), 0, 1));
      const glowPulse = 0.85 + 0.15 * Math.sin(t * 7);
      drawInkedShivalinga(ctx, W * 0.5, 1320, 2.38, glowPulse, clamp(emerge, 0, 1.0), true);

      drawDustMotes(t * 2.2, "255, 230, 148", 0.92, 0, 0.76);

      if (p < 0.10) {
        ctx.fillStyle = `rgba(255, 238, 178, ${(1 - p / 0.10) * 0.78})`;
        ctx.fillRect(0, 0, W, H);
      }
      ctx.restore();
      drawBottomCaptionScrim(0.54);
    } else {
      // Sub-beat C: Devotional frame — Shivalinga left, Purusha Mruga right, open misty trail gap
      // clearly showing tiny receding silhouette of Bhima escaping!
      const p = seg(t, 41.85, 46.0);
      drawBgCover(IMG.bg_ghats_forest, lerp(1.10, 1.20, p), 0.56, 0.54, lerp(-10, 14, p), 10);

      const dg = ctx.createRadialGradient(275, 1085, 20, 275, 1085, 680);
      dg.addColorStop(0, "rgba(255, 218, 120, 0.42)");
      dg.addColorStop(0.5, "rgba(246, 168, 52, 0.14)");
      dg.addColorStop(1, "rgba(20, 24, 24, 0.25)");
      ctx.fillStyle = dg;
      ctx.fillRect(0, 0, W, H);

      // Tiny receding painted Bhima sprite sprinting away along sunlit trail gap!
      const distScale = lerp(0.165, 0.095, p);
      const distBob = Math.abs(Math.sin(t * 10.8)) * 5;
      drawSprite("bhima_rear_run", lerp(528, 558, p) + Math.sin(t * 5.4) * 3, lerp(1132, 1068, p), distScale, {
        liftY: -distBob,
        alpha: lerp(0.86, 0.56, p),
        shadowAlpha: 0.36,
        shadowRx: 210,
        shadowRy: 30
      });

      ctx.save();
      const lg = ctx.createRadialGradient(275, 1320, 10, 275, 1320, 145);
      lg.addColorStop(0, "rgba(10, 8, 6, 0.52)");
      lg.addColorStop(1, "rgba(10, 8, 6, 0)");
      ctx.translate(275, 1320);
      ctx.scale(1, 0.24);
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(0, 0, 145, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      drawInkedShivalinga(ctx, 275, 1320, 1.38, 0.85 + 0.15 * Math.sin(t * 4.5), 1.0, true);

      const breathe = Math.sin(t * 2.2) * 3.5;
      drawSprite("purusha_mruga_worship", 765, 1340, 0.68, {
        liftY: breathe,
        shadowAlpha: 0.52,
        shadowRx: 280,
        shadowRy: 36
      });

      drawDustMotes(t * 0.9, "255, 226, 140", 0.84, 0.01, 0.78);
      drawInkedFoliageSilhouette(t, 0.55, "both", 0.75);
      drawBottomCaptionScrim(0.56);
    }
  }

  // S07 (46.00 - 58.80s): Ambush → handful of hairs → 1,000 Shivalingas on dry Uppinangady sandbank
  function renderS07(t) {
    if (t < 49.30) {
      const p = seg(t, 46.0, 49.3);
      drawBgCover(IMG.bg_uppinangady_river, lerp(1.24, 1.36, p), 0.45, 0.65, -24, 30);

      ctx.fillStyle = "rgba(28, 22, 42, 0.34)";
      ctx.fillRect(0, 0, W, H);

      const shake = p > 0.7 ? (p - 0.7) * 18 : 0;
      ctx.save();
      ctx.translate(Math.sin(t * 58) * shake, 0);

      const pmX = lerp(195, 345, easeInOutCubic(p));
      drawSprite("purusha_mruga_hero", pmX, 1345, 0.76, {
        flipX: true,
        liftY: -Math.abs(Math.sin(t * 11)) * 18,
        rot: 0.05,
        shadowAlpha: 0.58,
        shadowRx: 290,
        shadowRy: 34
      });

      const bx = lerp(700, 745, p);
      drawSprite("bhima_profile_stride", bx, 1320, 0.66, {
        liftY: -Math.abs(Math.sin(t * 12)) * 15,
        rot: 0.04,
        shadowAlpha: 0.54,
        shadowRx: 245,
        shadowRy: 30
      });

      drawDustMotes(t * 1.6, "240, 198, 128", 0.52, -0.03, 0.8);
      ctx.restore();
      drawBottomCaptionScrim(0.56);
    } else if (t < 52.95) {
      const p = seg(t, 49.3, 52.95);
      drawBgCover(IMG.bg_uppinangady_river, lerp(1.28, 1.08, easeOutCubic(p)), 0.48, 0.58, lerp(-20, 0, p), 10);

      ctx.fillStyle = `rgba(255, 196, 86, ${p * 0.14})`;
      ctx.fillRect(0, 0, W, H);

      for (const h of SCATTER_HAIRS) {
        const hp = clamp((p - h.delay) / 0.55, 0, 1);
        if (hp <= 0) continue;
        const sx = 685;
        const sy = 965;
        const ex = h.tx * W;
        const ey = h.ty * H;
        const cx = (sx + ex) * 0.5;
        const cy = Math.min(sy, ey) - h.arcH;
        const hx = (1 - hp) * (1 - hp) * sx + 2 * (1 - hp) * hp * cx + hp * hp * ex;
        const hy = (1 - hp) * (1 - hp) * sy + 2 * (1 - hp) * hp * cy + hp * hp * ey;
        const prevP = Math.max(0, hp - 0.16);
        const px = (1 - prevP) * (1 - prevP) * sx + 2 * (1 - prevP) * prevP * cx + prevP * prevP * ex;
        const py = (1 - prevP) * (1 - prevP) * sy + 2 * (1 - prevP) * prevP * cy + prevP * prevP * ey;
        drawGoldenHairStrand(px, py, hx, hy, 18, hp < 0.98 ? 0.95 : 0.45, t + h.spin, 0.65);
      }

      const earlyWave = p * 1.4;
      for (let i = 0; i < THOUSAND_LINGAS.length; i += 3) {
        const l = THOUSAND_LINGAS[i];
        const em = clamp((earlyWave - l.delay) / 0.35, 0, 1);
        if (em <= 0) continue;
        const sw = 240 * l.scale * 0.52;
        const sh = 260 * l.scale * 0.52;
        const rise = easeOutBack(em);
        ctx.save();
        ctx.globalAlpha = lerp(0.76, 1.0, l.depth);
        ctx.drawImage(lingaStamp, l.x - sw * 0.48, l.y - sh * 0.92 + (1 - rise) * 32, sw, sh * rise);
        ctx.restore();
      }

      drawSprite("bhima_profile_stride", lerp(710, 860, p), 1300, 0.58 * lerp(1, 0.85, p), {
        liftY: -Math.abs(Math.sin(t * 11)) * 20,
        rot: 0.12,
        shadowAlpha: 0.46
      });
      drawDustMotes(t * 1.9, "255, 224, 136", 0.88, 0, 0.82);
      drawBottomCaptionScrim(0.58);
    } else {
      const p = seg(t, 52.95, 58.8);
      drawBgCover(IMG.bg_uppinangady_river, lerp(1.10, 1.03, easeOutCubic(p)), 0.5, 0.52, 0, lerp(12, -10, p));

      const valleyG = ctx.createRadialGradient(W * 0.42, H * 0.60, 40, W * 0.42, H * 0.60, 760);
      valleyG.addColorStop(0, "rgba(255, 214, 108, 0.34)");
      valleyG.addColorStop(0.55, "rgba(246, 168, 56, 0.14)");
      valleyG.addColorStop(1, "rgba(24, 20, 32, 0.18)");
      ctx.fillStyle = valleyG;
      ctx.fillRect(0, 0, W, H);

      // Distant warm Yagna Mantapa sacred fire glow on far ridge bend
      const yf = 0.78 + 0.22 * Math.sin(t * 11.4);
      const yagnaG = ctx.createRadialGradient(W * 0.52, H * 0.39, 4, W * 0.52, H * 0.39, 92 * yf);
      yagnaG.addColorStop(0, "rgba(255, 232, 138, 0.92)");
      yagnaG.addColorStop(0.4, "rgba(255, 136, 38, 0.48)");
      yagnaG.addColorStop(1, "rgba(255, 108, 24, 0)");
      ctx.fillStyle = yagnaG;
      ctx.beginPath();
      ctx.arc(W * 0.52, H * 0.39, 92 * yf, 0, Math.PI * 2);
      ctx.fill();

      // Atmospheric perspective 1,000 Shivalingas tightly constrained to dry sandbank
      const waveT = (t - 52.95) * 1.45 + 0.75;
      let worshipDrawn = false;
      for (const l of THOUSAND_LINGAS) {
        if (!worshipDrawn && l.y > 1095) {
          worshipDrawn = true;
          drawSprite("purusha_mruga_worship", 545, 1098, 0.24, {
            shadowAlpha: 0.45,
            shadowRx: 210,
            shadowRy: 28
          });
        }
        const em = clamp((waveT - l.delay) / 0.35, 0, 1);
        if (em <= 0) continue;
        const sw = 240 * l.scale * 0.52;
        const sh = 260 * l.scale * 0.52;
        const rise = easeOutBack(em);
        ctx.save();
        ctx.globalAlpha = lerp(0.70, 0.98, l.depth);
        ctx.drawImage(lingaStamp, l.x - sw * 0.48, l.y - sh * 0.92 + (1 - rise) * 28, sw, sh * rise);
        ctx.restore();
      }
      if (!worshipDrawn) {
        drawSprite("purusha_mruga_worship", 545, 1098, 0.24, { shadowAlpha: 0.45 });
      }

      drawDustMotes(t * 1.1, "255, 226, 136", 0.85, 0, 0.82);

      if (t - 52.95 < 0.28) {
        ctx.fillStyle = `rgba(255, 232, 162, ${(1 - (t - 52.95) / 0.28) * 0.45})`;
        ctx.fillRect(0, 0, W, H);
      }
      drawBottomCaptionScrim(0.68);
    }
  }

  // S08 (58.80 - 74.109s): Monsoon Sangama temple & organic underwater 1,000 Shivalingas closing fade
  function renderS08(t) {
    const p = seg(t, 58.8, DURATION);
    const underwaterFade = easeInOutCubic(seg(t, 69.25, 71.15));

    if (underwaterFade < 0.999) {
      drawBgCover(IMG.bg_temple_sangama, lerp(1.06, 1.16, p), 0.5, 0.48, lerp(-16, 20, p), lerp(10, -24, p));

      const lamps = [
        [0.212, 0.769, 68],
        [0.764, 0.660, 56],
        [0.405, 0.503, 38],
        [0.456, 0.508, 46],
        [0.526, 0.495, 42],
        [0.600, 0.497, 36],
        [0.657, 0.502, 34],
        [0.728, 0.499, 32]
      ];
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < lamps.length; i++) {
        const [lx, ly, lr] = lamps[i];
        const flicker = 0.80 + 0.20 * Math.sin(t * 9.5 + i * 2.1) + 0.08 * Math.cos(t * 17.3 + i);
        const gx = lx * W + lerp(-10, 12, p);
        const gy = ly * H + lerp(6, -14, p);
        const lg = ctx.createRadialGradient(gx, gy, 2, gx, gy, lr * flicker * 1.45);
        lg.addColorStop(0, "rgba(255, 224, 132, 0.78)");
        lg.addColorStop(0.42, "rgba(255, 162, 54, 0.34)");
        lg.addColorStop(1, "rgba(255, 128, 28, 0)");
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(gx, gy, lr * flicker * 1.45, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      ctx.save();
      for (let i = 0; i < 14; i++) {
        const phase = ((t * 0.28 + i * 0.08) % 1);
        const rx = lerp(W * 1.05, -W * 0.15, phase);
        const ry = H * (0.64 + (i % 7) * 0.048) + Math.sin(phase * Math.PI * 3 + i) * 14;
        ctx.strokeStyle = `rgba(202, 232, 238, ${Math.sin(phase * Math.PI) * 0.28})`;
        ctx.lineWidth = 3 + (i % 3);
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.quadraticCurveTo(rx - 75, ry - 10, rx - 150, ry + 8);
        ctx.stroke();
      }
      ctx.restore();

      ctx.save();
      for (const sp of SPLASH_RINGS) {
        const rp = (t * sp.speed + sp.phase) % 1;
        ctx.save();
        ctx.translate(sp.x * W, sp.y * H);
        ctx.scale(1, 0.32);
        ctx.strokeStyle = `rgba(220, 238, 244, ${(1 - rp) * 0.42})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, sp.rx * (0.2 + rp * 1.5), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();

      ctx.save();
      ctx.lineCap = "round";
      for (const d of RAIN_DROPS) {
        const ry = ((d.y + t * d.speed) % 1.15) - 0.1;
        const rx = d.x - ry * 0.16;
        ctx.strokeStyle = `rgba(204, 224, 232, ${d.alpha})`;
        ctx.lineWidth = d.w;
        ctx.beginPath();
        ctx.moveTo(rx * W, ry * H);
        ctx.lineTo(rx * W - d.len * 0.18, ry * H + d.len);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (underwaterFade > 0.001) {
      ctx.save();
      ctx.globalAlpha = underwaterFade;

      const ug = ctx.createLinearGradient(0, 0, 0, H);
      ug.addColorStop(0, "#081c24");
      ug.addColorStop(0.35, "#0e3038");
      ug.addColorStop(0.72, "#22423d");
      ug.addColorStop(1, "#2f3326"); // warm submerged river sand base
      ctx.fillStyle = ug;
      ctx.fillRect(0, 0, W, H);

      // Soft golden-teal volumetric caustic light shafts filtering down from monsoon surface
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const sway = Math.sin(t * 0.75 + i * 1.4) * 38;
        const bx = 180 + i * 245 + sway;
        const cg = ctx.createLinearGradient(bx, 0, bx - 120, H * 0.78);
        cg.addColorStop(0, "rgba(176, 238, 232, 0.11)");
        cg.addColorStop(0.55, "rgba(182, 212, 168, 0.04)");
        cg.addColorStop(1, "rgba(160, 190, 140, 0)");
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.moveTo(bx - 88, 0);
        ctx.lineTo(bx + 88, 0);
        ctx.lineTo(bx + 12, H * 0.78);
        ctx.lineTo(bx - 240, H * 0.78);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Smooth high-resolution sand ripple contours (x step 20px = zero polygonal edges!)
      for (let row = 0; row < 14; row++) {
        const ry = 220 + row * 124;
        ctx.strokeStyle = row > 7 ? "rgba(206, 178, 122, 0.16)" : "rgba(148, 212, 212, 0.10)";
        ctx.lineWidth = row > 7 ? 5 : 3.5;
        ctx.beginPath();
        ctx.moveTo(-20, ry);
        for (let x = 0; x <= W + 20; x += 20) {
          ctx.lineTo(x, ry + Math.sin(x * 0.0065 + row * 1.15 + t * 0.65) * 18 + Math.cos(x * 0.013 - t * 0.5) * 6);
        }
        ctx.stroke();
      }

      // Glowing golden silhouettes of submerged Shivalingas resting beneath the sand
      for (const ul of UNDERWATER_LINGAS) {
        const pulse = 0.68 + 0.32 * Math.sin(t * 2.2 + ul.phase);
        const sw = 240 * ul.scale * 0.56;
        const sh = 260 * ul.scale * 0.56;
        ctx.save();
        ctx.globalAlpha = underwaterFade * lerp(0.24, 0.68, ul.depth) * pulse;
        ctx.drawImage(lingaStamp, ul.x - sw * 0.48, ul.y - sh * 0.92, sw, sh);
        ctx.restore();
      }

      // Smooth organic flowing caustic shimmer ripples overhead
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 12; i++) {
        const ry = ((i * 158 + t * 56) % (H + 220)) - 110;
        ctx.strokeStyle = "rgba(148, 228, 222, 0.12)";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-20, ry);
        for (let x = 0; x <= W + 20; x += 20) {
          ctx.lineTo(x, ry + Math.sin(x * 0.007 + t * 1.9 + i) * 26);
        }
        ctx.stroke();
      }
      ctx.restore();

      drawDustMotes(t * 0.65, "198, 238, 232", 0.65, 0.02, 0.98);
      ctx.restore();
    }

    drawBottomCaptionScrim(0.56);

    if (t > 72.95) {
      const f = easeInOutCubic(seg(t, 72.95, DURATION));
      ctx.fillStyle = `rgba(9, 13, 16, ${f.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  // ---- HUD & Captions ----
  function updateCaption(t) {
    let active = null;
    for (let i = 0; i < CUES.length; i++) {
      if (t >= CUES[i].start && t < CUES[i].end) {
        active = CUES[i];
        break;
      }
    }
    if (!active) {
      captionEl.textContent = "";
      captionEl.style.opacity = "0";
      return;
    }
    captionEl.textContent = active.text;
    const enter = clamp((t - active.start) / 0.14, 0, 1);
    const exit = clamp((active.end - t) / 0.08, 0, 1);
    const sc = lerp(0.91, 1.0, easeOutCubic(enter));
    const ty = lerp(10, 0, easeOutCubic(enter));
    captionEl.style.opacity = String(Math.min(easeOutCubic(enter), exit).toFixed(3));
    captionEl.style.transform = `translateY(${ty.toFixed(2)}px) scale(${sc.toFixed(4)})`;
  }

  function updateLocationBadge(t) {
    if (t < 59.1 || t > 69.0) {
      locationWrap.style.opacity = "0";
      locationWrap.style.transform = "translateY(-10px)";
      return;
    }
    const enter = easeOutCubic(seg(t, 59.1, 59.8));
    const exit = 1 - easeInOutCubic(seg(t, 68.2, 69.0));
    const op = Math.min(enter, exit);
    locationWrap.style.opacity = op.toFixed(3);
    locationWrap.style.transform = `translateY(${lerp(-12, 0, enter).toFixed(2)}px)`;
  }

  window.renderAt = function (tRaw) {
    const t = clamp(Number(tRaw) || 0, 0, DURATION);

    ctx.fillStyle = "#0d151b";
    ctx.fillRect(0, 0, W, H);

    if (t < 8.60) renderS01(t);
    else if (t < 14.10) renderS02(t);
    else if (t < 19.35) renderS03(t);
    else if (t < 25.00) renderS04(t);
    else if (t < 33.90) renderS05(t);
    else if (t < 46.00) renderS06(t);
    else if (t < 58.80) renderS07(t);
    else renderS08(t);

    if (grainCanvas) {
      ctx.save();
      ctx.globalAlpha = 0.055;
      ctx.globalCompositeOperation = "overlay";
      const ox = Math.floor((t * 37) % 256);
      const oy = Math.floor((t * 19) % 256);
      for (let x = -ox; x < W; x += 256) {
        for (let y = -oy; y < H; y += 256) {
          ctx.drawImage(grainCanvas, x, y);
        }
      }
      ctx.restore();
    }

    updateLocationBadge(t);
    updateCaption(t);
  };

  async function boot() {
    grainCanvas = buildPaperGrain();
    lingaStamp = buildLingaStamp();

    const loaders = Object.entries(ASSET_URLS).map(([key, url]) => {
      return new Promise((resolve, reject) => {
        const im = new Image();
        im.onload = () => {
          IMG[key] = im;
          resolve();
        };
        im.onerror = () => reject(new Error(`Failed to load ${url}`));
        im.src = url;
      });
    });

    await Promise.all(loaders);
    seamlessForestStrip = buildSeamlessForestStrip(Math.ceil(H * 1.14));

    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    try {
      await document.fonts.load('700 60px "Noto Sans Kannada"');
      await document.fonts.load('700 36px "Noto Sans Kannada"');
    } catch (_) {
      // System fonts-noto-core provides Kannada fallback
    }

    window.renderAt(0);
    window.__SCENE_READY__ = true;
  }

  boot().catch((err) => {
    console.error("SCENE_BOOT_ERROR:", err);
  });
})();
