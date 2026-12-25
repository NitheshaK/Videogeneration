import * as THREE from './node_modules/three/build/three.module.js';

const WIDTH = 1080;
const HEIGHT = 1920;

const canvas = document.getElementById('webgl');
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  preserveDrawingBuffer: true,
  powerPreference: 'high-performance',
});
renderer.setSize(WIDTH, HEIGHT, false);
renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b1a2e);
scene.fog = new THREE.FogExp2(0x0b1a2e, 0.022);

const camera = new THREE.PerspectiveCamera(38, WIDTH / HEIGHT, 0.1, 120);

// ---------------------------------------------------------------------------
// Utility & Deterministic Math
// ---------------------------------------------------------------------------
function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}
function lerp(a, b, t) { return a + (b - a) * t; }
function lerpVec3(out, a, b, t) {
  out.set(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t));
  return out;
}
function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// ---------------------------------------------------------------------------
// Studio Environment Map (PMREM) for realistic brushed metal & acrylic glass
// ---------------------------------------------------------------------------
function createStudioEnvMap() {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x162b47);

  // Soft overhead studio light strip
  const topLight = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 6),
    new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
  );
  topLight.position.set(0, 8, 2);
  topLight.rotation.x = Math.PI / 2;
  envScene.add(topLight);

  // Warm side rim softbox
  const rightBox = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 12),
    new THREE.MeshBasicMaterial({ color: 0xffe4c4, side: THREE.DoubleSide })
  );
  rightBox.position.set(9, 2, 4);
  rightBox.lookAt(0, 0, 0);
  envScene.add(rightBox);

  // Cool blue fill panel
  const leftBox = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 10),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc, side: THREE.DoubleSide })
  );
  leftBox.position.set(-9, 1, 3);
  leftBox.lookAt(0, 0, 0);
  envScene.add(leftBox);

  // Ground bounce
  const floorBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.MeshBasicMaterial({ color: 0x0f2540, side: THREE.DoubleSide })
  );
  floorBounce.position.set(0, -6, 0);
  floorBounce.rotation.x = -Math.PI / 2;
  envScene.add(floorBounce);

  const envRT = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return envRT.texture;
}

scene.environment = createStudioEnvMap();

// ---------------------------------------------------------------------------
// Procedural Brushed Aircraft Aluminum PBR Textures
// ---------------------------------------------------------------------------
function createBrushedAluminumTextures(tint = '#cbd5e1', warmDirt = false) {
  const size = 512;
  const rng = seededRandom(warmDirt ? 9042 : 4219);

  const cMap = document.createElement('canvas');
  cMap.width = cMap.height = size;
  const ctx = cMap.getContext('2d');
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, size, size);

  // Subtle horizontal brushed grain
  for (let i = 0; i < 2400; i++) {
    const y = rng() * size;
    const x = rng() * size;
    const w = 40 + rng() * 200;
    const alpha = 0.02 + rng() * 0.055;
    ctx.fillStyle = rng() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(30,45,65,${alpha})`;
    ctx.fillRect(x, y, w, 1 + rng() * 1.4);
  }

  // Subtle machined panel seam lines
  ctx.strokeStyle = 'rgba(20, 32, 48, 0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.5);
  ctx.lineTo(size, size * 0.5);
  ctx.stroke();

  if (warmDirt) {
    ctx.fillStyle = 'rgba(65, 58, 48, 0.06)';
    for (let i = 0; i < 60; i++) {
      ctx.beginPath();
      ctx.arc(rng() * size, rng() * size, 12 + rng() * 36, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const cRough = document.createElement('canvas');
  cRough.width = cRough.height = size;
  const rctx = cRough.getContext('2d');
  rctx.fillStyle = '#5c5c5c';
  rctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 2200; i++) {
    const v = Math.floor(68 + rng() * 72);
    rctx.fillStyle = `rgba(${v},${v},${v},0.25)`;
    rctx.fillRect(rng() * size, rng() * size, 40 + rng() * 180, 1.2);
  }

  const makeTex = (canvasEl, isColor) => {
    const tex = new THREE.CanvasTexture(canvasEl);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(0.35, 0.35);
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  };

  return {
    map: makeTex(cMap, true),
    roughnessMap: makeTex(cRough, false),
  };
}

const aluTex = createBrushedAluminumTextures('#c9d5e4', false);
const cometTex = createBrushedAluminumTextures('#aebbc9', true);

const aluMat = new THREE.MeshStandardMaterial({
  map: aluTex.map,
  roughnessMap: aluTex.roughnessMap,
  metalness: 0.86,
  roughness: 0.34,
});

const cometAluMat = new THREE.MeshStandardMaterial({
  map: cometTex.map,
  roughnessMap: cometTex.roughnessMap,
  metalness: 0.88,
  roughness: 0.30,
});

const bezelMat = new THREE.MeshStandardMaterial({
  color: 0x3b4858,
  metalness: 0.72,
  roughness: 0.38,
});

const rivetMat = new THREE.MeshStandardMaterial({
  color: 0xdbe5f2,
  metalness: 0.94,
  roughness: 0.22,
});

const darkGlassMat = new THREE.MeshPhysicalMaterial({
  color: 0x0c2138,
  metalness: 0.05,
  roughness: 0.08,
  transmission: 0.0,
  transparent: true,
  opacity: 0.82,
  clearcoat: 1.0,
  clearcoatRoughness: 0.05,
  reflectivity: 0.95,
});

const brightGlassMat = new THREE.MeshPhysicalMaterial({
  color: 0x3a88c8,
  metalness: 0.05,
  roughness: 0.06,
  transparent: true,
  opacity: 0.42,
  clearcoat: 1.0,
  clearcoatRoughness: 0.04,
  reflectivity: 0.9,
});

// ---------------------------------------------------------------------------
// Lighting Rig
// ---------------------------------------------------------------------------
const hemiLight = new THREE.HemisphereLight(0xbbe0ff, 0x102038, 0.9);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xffffff, 2.3);
keyLight.position.set(4.5, 6.5, 7.5);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
keyLight.shadow.camera.near = 1;
keyLight.shadow.camera.far = 30;
keyLight.shadow.camera.left = -6;
keyLight.shadow.camera.right = 6;
keyLight.shadow.camera.top = 6;
keyLight.shadow.camera.bottom = -6;
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0x60a5fa, 1.4);
rimLight.position.set(-6, 3, -5);
scene.add(rimLight);

const warmRim = new THREE.DirectionalLight(0xffb380, 0.75);
warmRim.position.set(6, -3, 2);
scene.add(warmRim);

// ---------------------------------------------------------------------------
// Engineering CAD Grid Stage (Style 05 hallmark)
// ---------------------------------------------------------------------------
function createGridStage() {
  const group = new THREE.Group();
  const gridTexCanvas = document.createElement('canvas');
  gridTexCanvas.width = gridTexCanvas.height = 512;
  const gctx = gridTexCanvas.getContext('2d');
  gctx.fillStyle = '#0c1d33';
  gctx.fillRect(0, 0, 512, 512);
  gctx.strokeStyle = 'rgba(72, 152, 232, 0.16)';
  gctx.lineWidth = 1;
  for (let i = 0; i <= 512; i += 32) {
    gctx.beginPath(); gctx.moveTo(i, 0); gctx.lineTo(i, 512); gctx.stroke();
    gctx.beginPath(); gctx.moveTo(0, i); gctx.lineTo(512, i); gctx.stroke();
  }
  gctx.strokeStyle = 'rgba(110, 190, 255, 0.32)';
  gctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 128) {
    gctx.beginPath(); gctx.moveTo(i, 0); gctx.lineTo(i, 512); gctx.stroke();
    gctx.beginPath(); gctx.moveTo(0, i); gctx.lineTo(512, i); gctx.stroke();
  }

  const gridTex = new THREE.CanvasTexture(gridTexCanvas);
  gridTex.wrapS = gridTex.wrapT = THREE.RepeatWrapping;
  gridTex.repeat.set(8, 8);
  gridTex.colorSpace = THREE.SRGBColorSpace;

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(42, 42),
    new THREE.MeshStandardMaterial({
      map: gridTex,
      roughness: 0.72,
      metalness: 0.15,
    })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -3.4;
  floor.receiveShadow = true;
  group.add(floor);

  // Subtle vertical back CAD grid wall
  const backGridTex = gridTex.clone();
  backGridTex.needsUpdate = true;
  backGridTex.repeat.set(6, 10);
  const backWall = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 36),
    new THREE.MeshBasicMaterial({
      map: backGridTex,
      transparent: true,
      opacity: 0.42,
    })
  );
  backWall.position.set(0, 1.5, -5.8);
  group.add(backWall);

  return group;
}

const gridStage = createGridStage();
scene.add(gridStage);

// ---------------------------------------------------------------------------
// Shape Helpers: Square Window & Rounded Oval/Stadium Window
// ---------------------------------------------------------------------------
function makeRoundedRectPath(w, h, r) {
  const path = new THREE.Path();
  const hw = w / 2;
  const hh = h / 2;
  const cr = Math.min(r, hw, hh);
  if (cr <= 0.001) {
    path.moveTo(-hw, -hh);
    path.lineTo(hw, -hh);
    path.lineTo(hw, hh);
    path.lineTo(-hw, hh);
    path.closePath();
    return path;
  }
  path.moveTo(-hw + cr, -hh);
  path.lineTo(hw - cr, -hh);
  path.quadraticCurveTo(hw, -hh, hw, -hh + cr);
  path.lineTo(hw, hh - cr);
  path.quadraticCurveTo(hw, hh, hw - cr, hh);
  path.lineTo(-hw + cr, hh);
  path.quadraticCurveTo(-hw, hh, -hw, hh - cr);
  path.lineTo(-hw, -hh + cr);
  path.quadraticCurveTo(-hw, -hh, -hw + cr, -hh);
  return path;
}

// ---------------------------------------------------------------------------
// Custom GLSL FEA Stress Concentration Overlay Shader
// ---------------------------------------------------------------------------
function createFEAShaderMaterial(winW, winH, cornerRadius, isRoundedMode) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uStress: { value: 0.0 },
      uTime: { value: 0.0 },
      uWinSize: { value: new THREE.Vector2(winW / 2, winH / 2) },
      uCornerR: { value: cornerRadius },
      uIsRounded: { value: isRoundedMode ? 1.0 : 0.0 },
    },
    vertexShader: `
      varying vec2 vLocalPos;
      void main() {
        vLocalPos = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uStress;
      uniform float uTime;
      uniform vec2 uWinSize;
      uniform float uCornerR;
      uniform float uIsRounded;
      varying vec2 vLocalPos;

      float sdRoundedBox(vec2 p, vec2 b, float r) {
        vec2 q = abs(p) - b + r;
        return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
      }

      vec3 heatRamp(float t) {
        t = clamp(t, 0.0, 1.0);
        vec3 c0 = vec3(0.08, 0.65, 1.0);   // cool cyan
        vec3 c1 = vec3(0.18, 0.90, 0.56);  // emerald
        vec3 c2 = vec3(1.00, 0.85, 0.14);  // yellow
        vec3 c3 = vec3(1.00, 0.22, 0.08);  // critical red-orange
        if (t < 0.33) return mix(c0, c1, t / 0.33);
        if (t < 0.66) return mix(c1, c2, (t - 0.33) / 0.33);
        return mix(c2, c3, (t - 0.66) / 0.34);
      }

      void main() {
        float d = sdRoundedBox(vLocalPos, uWinSize, uCornerR);
        if (d < -0.02) discard;

        // Edge proximity falloff
        float edgeField = exp(-max(d, 0.0) * 1.9);

        float val = 0.0;
        if (uIsRounded < 0.5) {
          // Sharp 90-degree corner concentration
          vec2 ap = abs(vLocalPos);
          float cornerDist = length(ap - uWinSize);
          float cornerSpike = exp(-cornerDist * 2.55);
          float pulse = 0.90 + 0.10 * sin(uTime * 5.2);
          val = uStress * (edgeField * 0.28 + cornerSpike * 1.25 * pulse);
        } else {
          // Smooth distributed flow around rounded oval
          float uniformEdge = exp(-max(d, 0.0) * 1.45);
          float pulse = 0.92 + 0.08 * sin(uTime * 3.0);
          val = uStress * (uniformEdge * 0.34 * pulse);
        }

        float alpha = smoothstep(0.04, 0.72, val) * 0.88;
        if (alpha < 0.01) discard;

        vec3 col = heatRamp(val);
        // White-hot core at extreme square corner concentration
        if (uIsRounded < 0.5 && val > 0.95) {
          col = mix(col, vec3(1.0, 0.92, 0.72), smoothstep(0.95, 1.35, val) * 0.65);
        }
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

// ---------------------------------------------------------------------------
// Animated 3D Stress-Flow Streamline Tubes
// ---------------------------------------------------------------------------
function createStressFlowSystem(winW, winH, isSquare, panelHeight = 4.9) {
  const group = new THREE.Group();
  const uniforms = {
    uTime: { value: 0 },
    uIntensity: { value: 0 },
    uColorLow: { value: new THREE.Color(isSquare ? 0x38bdf8 : 0x34d399) },
    uColorHigh: { value: new THREE.Color(isSquare ? 0xff3b1f : 0x38bdf8) },
  };

  const flowMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vWorldPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uIntensity;
      uniform vec3 uColorLow;
      uniform vec3 uColorHigh;
      varying vec2 vUv;
      varying vec3 vWorldPos;

      void main() {
        // Traveling luminous stress pulses
        float flow = sin((vUv.x * 26.0) - uTime * 7.5);
        float dash = smoothstep(-0.15, 0.85, flow);
        // Peak heat near window corners for square mode
        float cDist = length(abs(vWorldPos.xy) - vec2(${(winW / 2).toFixed(2)}, ${(winH / 2).toFixed(2)}));
        float hot = exp(-cDist * 1.45);
        vec3 col = mix(uColorLow, uColorHigh, hot * 1.15);
        float alpha = uIntensity * (0.28 + 0.72 * dash) * (0.65 + 0.35 * hot);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });

  const numLines = 9;
  const halfW = winW / 2;
  const halfH = winH / 2;
  const yMax = panelHeight / 2 - 0.08;

  for (const side of [-1, 1]) {
    for (let i = 0; i < numLines; i++) {
      const f = i / (numLines - 1); // 0 inner, 1 outer
      const pts = [];
      const steps = 40;
      const xStart = side * (halfW + 0.14 + f * 0.92);
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const y = lerp(-yMax, yMax, u);
        let x = xStart;

        if (isSquare) {
          // Lines pinch hard and kink sharply near the 90-degree corners
          const nearTopBottom = Math.exp(-Math.pow((Math.abs(y) - halfH) * 2.4, 2));
          const insideY = Math.abs(y) < halfH + 0.16 ? 1 : 0;
          const squeeze = (1 - f) * 0.18 + 0.08;
          const pinch = nearTopBottom * (0.24 * (1 - f) + 0.04);
          x = side * (halfW + 0.05 + f * (insideY ? 0.56 : 0.96) + (insideY ? -0.02 : squeeze * 0.1) - pinch * 0.45);
          // Slight outward bow away from window center
          const bow = Math.exp(-Math.pow(y / (halfH * 1.35), 2)) * 0.24 * (1 - f * 0.5);
          x += side * bow;
        } else {
          // Lines glide smoothly around the curved oval
          const ovalR = 1.05;
          const normY = y / (halfH * 1.25);
          const deflect = Math.exp(-normY * normY * 2.0) * (0.58 * Math.exp(-f * 1.15) + 0.12);
          x = side * (halfW * 0.96 + 0.16 + f * 0.88 + deflect * (ovalR - 0.55));
        }
        pts.push(new THREE.Vector3(x, y, 0.20 + (isSquare && f < 0.2 ? 0.02 : 0)));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const radius = isSquare && i < 3 ? 0.026 : 0.017;
      const geo = new THREE.TubeGeometry(curve, 64, radius, 8, false);
      group.add(new THREE.Mesh(geo, flowMat));
    }
  }

  return { group, uniforms };
}

// ---------------------------------------------------------------------------
// Seeded Branching Fatigue Cracks + Burst Sparks
// ---------------------------------------------------------------------------
function createCrackGroup(cornerX, cornerY, dirX, dirY, seed) {
  const rng = seededRandom(seed);
  const group = new THREE.Group();
  const segments = [];

  const crackMat = new THREE.MeshBasicMaterial({ color: 0x05070a });
  const glowMat = new THREE.MeshBasicMaterial({
    color: 0xff6229,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
  });

  function buildBranch(startX, startY, angle, length, depth) {
    let cx = startX;
    let cy = startY;
    const steps = depth === 0 ? 12 : 6;
    const stepLen = length / steps;
    for (let i = 0; i < steps; i++) {
      angle += (rng() - 0.5) * 0.52;
      const nx = cx + Math.cos(angle) * stepLen;
      const ny = cy + Math.sin(angle) * stepLen;
      const midX = (cx + nx) / 2;
      const midY = (cy + ny) / 2;
      const segLen = Math.hypot(nx - cx, ny - cy) * 1.08;
      const thick = (depth === 0 ? 0.036 : 0.018) * (1 - i / (steps * 1.25));

      const segGroup = new THREE.Group();
      segGroup.position.set(midX, midY, 0.195);
      segGroup.rotation.z = Math.atan2(ny - cy, nx - cx);

      const core = new THREE.Mesh(new THREE.BoxGeometry(segLen, thick, 0.025), crackMat);
      core.position.z = 0.024;
      segGroup.add(core);
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(segLen * 1.15, thick * 2.5), glowMat);
      glow.position.z = 0.008;
      segGroup.add(glow);

      segGroup.visible = false;
      group.add(segGroup);
      segments.push({ mesh: segGroup, threshold: (i / steps) * (depth === 0 ? 0.92 : 0.5) + (depth === 0 ? 0.03 : 0.44) });

      if (depth === 0 && (i === 4 || i === 8)) {
        buildBranch(nx, ny, angle + (rng() > 0.5 ? 0.65 : -0.65), length * 0.42, 1);
      }
      cx = nx;
      cy = ny;
    }
  }

  const baseAngle = Math.atan2(dirY, dirX);
  buildBranch(cornerX, cornerY, baseAngle, 1.05, 0);

  // Subtle crack spark particles (soft round sprite)
  const sparkCanvas = document.createElement('canvas');
  sparkCanvas.width = sparkCanvas.height = 64;
  const sctx = sparkCanvas.getContext('2d');
  const grad = sctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255,240,200,1)');
  grad.addColorStop(0.35, 'rgba(255,140,40,0.85)');
  grad.addColorStop(1, 'rgba(255,80,0,0)');
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, 64, 64);
  const sparkTex = new THREE.CanvasTexture(sparkCanvas);

  const sparkCount = 24;
  const sparkGeo = new THREE.BufferGeometry();
  const sparkPositions = new Float32Array(sparkCount * 3);
  const sparkDirs = [];
  for (let i = 0; i < sparkCount; i++) {
    const a = baseAngle + (rng() - 0.5) * 1.6;
    const spd = 0.35 + rng() * 1.15;
    sparkDirs.push([Math.cos(a) * spd, Math.sin(a) * spd, 0.25 + rng() * 0.75, rng() * 0.45]);
  }
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3));
  const sparks = new THREE.Points(
    sparkGeo,
    new THREE.PointsMaterial({
      map: sparkTex,
      size: 0.14,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  group.add(sparks);

  return {
    group,
    update(progress) {
      const p = clamp01(progress);
      for (const s of segments) {
        s.mesh.visible = p > 0.015 && p >= s.threshold;
      }
      if (p > 0.03 && p < 0.98) {
        sparks.material.opacity = Math.sin(p * Math.PI) * 0.95;
        const arr = sparkGeo.attributes.position.array;
        for (let i = 0; i < sparkCount; i++) {
          const [vx, vy, vz, delay] = sparkDirs[i];
          const lp = Math.max(0, p - delay * 0.6);
          arr[i * 3] = cornerX + vx * lp * 1.15;
          arr[i * 3 + 1] = cornerY + vy * lp * 1.15 - lp * lp * 0.45;
          arr[i * 3 + 2] = 0.24 + vz * lp * 0.7;
        }
        sparkGeo.attributes.position.needsUpdate = true;
      } else {
        sparks.material.opacity = 0.0;
      }
    },
  };
}

// ---------------------------------------------------------------------------
// Complete Machined Fuselage Window Panel Builder
// ---------------------------------------------------------------------------
function createWindowPanel({ isSquare = true, panelMat = aluMat, width = 4.6, height = 4.9, winW = 1.85, winH = 2.25 }) {
  const group = new THREE.Group();
  const cornerR = isSquare ? 0.025 : Math.min(winW, winH) * 0.46;

  // Outer panel shape with window cutout
  const shape = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  shape.moveTo(-hw, -hh);
  shape.lineTo(hw, -hh);
  shape.lineTo(hw, hh);
  shape.lineTo(-hw, hh);
  shape.closePath();
  shape.holes.push(makeRoundedRectPath(winW, winH, cornerR));

  const panelGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.028,
    bevelSize: 0.025,
    bevelSegments: 4,
    curveSegments: 36,
  });
  const panelMesh = new THREE.Mesh(panelGeo, panelMat);
  panelMesh.castShadow = true;
  panelMesh.receiveShadow = true;
  group.add(panelMesh);

  // Recessed anodized bezel ring
  const bezelOuter = new THREE.Shape();
  const bPad = 0.14;
  const outerPath = makeRoundedRectPath(winW + bPad * 2, winH + bPad * 2, cornerR + bPad * 0.65);
  bezelOuter.setFromPoints(outerPath.getPoints(48));
  bezelOuter.holes.push(makeRoundedRectPath(winW - 0.02, winH - 0.02, Math.max(0.015, cornerR)));
  const bezelGeo = new THREE.ExtrudeGeometry(bezelOuter, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 3,
    curveSegments: 36,
  });
  const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
  bezelMesh.position.z = 0.135;
  group.add(bezelMesh);

  // Multi-pane acrylic glass
  const glassShape = new THREE.Shape();
  glassShape.setFromPoints(makeRoundedRectPath(winW - 0.01, winH - 0.01, Math.max(0.015, cornerR)).getPoints(48));
  const glassMesh = new THREE.Mesh(new THREE.ShapeGeometry(glassShape), darkGlassMat);
  glassMesh.position.z = 0.11;
  group.add(glassMesh);

  // Subtle internal fuselage stringer ribs behind window
  for (const ry of [-1.6, 1.6]) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(width - 0.2, 0.20, 0.22), bezelMat);
    rib.position.set(0, ry, -0.14);
    group.add(rib);
  }

  // Instanced countersunk aircraft rivets along edges & window perimeter
  const rivetPositions = [];
  // Window surround rivets
  const rCountX = 8;
  const rCountY = 9;
  const rx = winW / 2 + 0.28;
  const ry = winH / 2 + 0.28;
  for (let i = 0; i <= rCountX; i++) {
    const x = lerp(-rx, rx, i / rCountX);
    rivetPositions.push([x, ry], [x, -ry]);
  }
  for (let j = 1; j < rCountY; j++) {
    const y = lerp(-ry, ry, j / rCountY);
    rivetPositions.push([-rx, y], [rx, y]);
  }
  // Outer panel seam rivets
  for (let i = 0; i <= 10; i++) {
    const x = lerp(-hw + 0.24, hw - 0.24, i / 10);
    rivetPositions.push([x, hh - 0.24], [x, -hh + 0.24]);
  }
  for (let j = 1; j < 10; j++) {
    const y = lerp(-hh + 0.24, hh - 0.24, j / 10);
    rivetPositions.push([-hw + 0.24, y], [hw - 0.24, y]);
  }

  const rivetGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.035, 14);
  rivetGeo.rotateX(Math.PI / 2);
  const rivets = new THREE.InstancedMesh(rivetGeo, rivetMat, rivetPositions.length);
  const dummy = new THREE.Object3D();
  rivetPositions.forEach(([x, y], idx) => {
    dummy.position.set(x, y, 0.188);
    dummy.updateMatrix();
    rivets.setMatrixAt(idx, dummy.matrix);
  });
  rivets.instanceMatrix.needsUpdate = true;
  group.add(rivets);

  // FEA stress heat-map shader overlay on the panel skin
  const feaMat = createFEAShaderMaterial(winW, winH, cornerR, !isSquare);
  const feaShape = new THREE.Shape();
  feaShape.moveTo(-hw, -hh);
  feaShape.lineTo(hw, -hh);
  feaShape.lineTo(hw, hh);
  feaShape.lineTo(-hw, hh);
  feaShape.closePath();
  feaShape.holes.push(makeRoundedRectPath(winW + 0.02, winH + 0.02, Math.max(0.015, cornerR)));
  const feaMesh = new THREE.Mesh(new THREE.ShapeGeometry(feaShape, 36), feaMat);
  feaMesh.position.z = 0.194;
  group.add(feaMesh);

  // Stress flow tubes
  const flow = createStressFlowSystem(winW, winH, isSquare, height);
  group.add(flow.group);

  // Cracks (only for square panels)
  let crackTR = null;
  let crackBL = null;
  if (isSquare) {
    crackTR = createCrackGroup(winW / 2, winH / 2, 1, 0.88, 1337);
    crackBL = createCrackGroup(-winW / 2, -winH / 2, -1, -0.82, 4242);
    group.add(crackTR.group);
    group.add(crackBL.group);
  }

  return { group, feaMat, flow, crackTR, crackBL };
}

// ---------------------------------------------------------------------------
// Build All Scene Groups
// ---------------------------------------------------------------------------
// 1. Primary Square Panel Sim Stage (S01, S05)
const squareHero = createWindowPanel({ isSquare: true, panelMat: aluMat });
squareHero.group.position.set(0, 0.1, 0);
scene.add(squareHero.group);

// 2. Altitude Flight Fuselage Scene (S02)
const flightGroup = new THREE.Group();
const fuselageBody = new THREE.Mesh(
  new THREE.CylinderGeometry(1.35, 1.35, 9.0, 48),
  aluMat
);
fuselageBody.rotation.z = Math.PI / 2;
flightGroup.add(fuselageBody);
// Nose cone
const noseCone = new THREE.Mesh(
  new THREE.SphereGeometry(1.35, 36, 24, 0, Math.PI * 2, 0, Math.PI / 2),
  aluMat
);
noseCone.rotation.z = -Math.PI / 2;
noseCone.position.x = 4.5;
noseCone.scale.set(1, 1.75, 1);
flightGroup.add(noseCone);
// Row of crisp cabin windows along the fuselage
const flightWinGeo = new THREE.CircleGeometry(0.18, 24);
for (let i = -5; i <= 5; i++) {
  const w = new THREE.Mesh(flightWinGeo, darkGlassMat);
  w.position.set(i * 0.65, 0.25, 1.345);
  w.scale.set(0.82, 1.18, 1);
  flightGroup.add(w);
}
// Exterior thin-air particles
const extRng = seededRandom(551);
const extCount = 120;
const extGeo = new THREE.BufferGeometry();
const extArr = new Float32Array(extCount * 3);
for (let i = 0; i < extCount; i++) {
  extArr[i * 3] = (extRng() - 0.5) * 14;
  extArr[i * 3 + 1] = (extRng() - 0.5) * 12;
  extArr[i * 3 + 2] = (extRng() - 0.5) * 8;
}
extGeo.setAttribute('position', new THREE.BufferAttribute(extArr, 3));
const extParticles = new THREE.Points(
  extGeo,
  new THREE.PointsMaterial({ color: 0xbbe5ff, size: 0.08, transparent: true, opacity: 0.75 })
);
flightGroup.add(extParticles);
scene.add(flightGroup);

// 3. Pressurization Cutaway Cylinder (S03, S04)
const cutawayGroup = new THREE.Group();
const cutShell = new THREE.Mesh(
  new THREE.CylinderGeometry(2.15, 2.15, 4.6, 48, 1, true, Math.PI * 0.15, Math.PI * 1.7),
  new THREE.MeshStandardMaterial({
    map: aluTex.map,
    metalness: 0.85,
    roughness: 0.34,
    side: THREE.DoubleSide,
  })
);
cutShell.rotation.x = Math.PI / 2;
cutawayGroup.add(cutShell);

// Structural ring frames inside cylinder
const cutRings = [];
for (const rz of [-1.8, -0.6, 0.6, 1.8]) {
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.08, 0.065, 16, 56), bezelMat);
  ring.position.z = rz;
  cutawayGroup.add(ring);
  cutRings.push(ring);
}
// Radial outward pressurization arrows
const arrowGroup = new THREE.Group();
for (let i = 0; i < 10; i++) {
  const a = (i / 10) * Math.PI * 2;
  const arrow = new THREE.ArrowHelper(
    new THREE.Vector3(Math.cos(a), Math.sin(a), 0),
    new THREE.Vector3(Math.cos(a) * 0.45, Math.sin(a) * 0.45, 0),
    1.15,
    0x38bdf8,
    0.26,
    0.16
  );
  arrowGroup.add(arrow);
}
cutawayGroup.add(arrowGroup);

// Internal pressurized air molecules
const intRng = seededRandom(773);
const intCount = 110;
const intGeo = new THREE.BufferGeometry();
const intBase = [];
const intArr = new Float32Array(intCount * 3);
for (let i = 0; i < intCount; i++) {
  const r = Math.sqrt(intRng()) * 1.75;
  const ang = intRng() * Math.PI * 2;
  const z = (intRng() - 0.5) * 3.8;
  intBase.push([Math.cos(ang) * r, Math.sin(ang) * r, z, intRng() * Math.PI * 2]);
}
intGeo.setAttribute('position', new THREE.BufferAttribute(intArr, 3));
const intParticles = new THREE.Points(
  intGeo,
  new THREE.PointsMaterial({ color: 0x38bdf8, size: 0.10, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending })
);
cutawayGroup.add(intParticles);
scene.add(cutawayGroup);

// 4. Historical 1950s Comet Panel Row (S06)
const cometGroup = new THREE.Group();
const cometPanelA = createWindowPanel({ isSquare: true, panelMat: cometAluMat, width: 3.6, height: 4.4, winW: 1.45, winH: 1.8 });
cometPanelA.group.position.set(-1.9, 0.1, 0);
const cometPanelB = createWindowPanel({ isSquare: true, panelMat: cometAluMat, width: 3.6, height: 4.4, winW: 1.45, winH: 1.8 });
cometPanelB.group.position.set(1.9, 0.1, 0);
cometGroup.add(cometPanelA.group);
cometGroup.add(cometPanelB.group);
scene.add(cometGroup);

// 5. Side-by-Side (Stacked Vertical 9:16) Comparison Stage (S07)
const compGroup = new THREE.Group();
const compSquare = createWindowPanel({ isSquare: true, panelMat: aluMat, width: 4.1, height: 3.4, winW: 1.5, winH: 1.75 });
compSquare.group.position.set(0, 2.05, 0);
const compOval = createWindowPanel({ isSquare: false, panelMat: aluMat, width: 4.1, height: 3.4, winW: 1.5, winH: 1.75 });
compOval.group.position.set(0, -1.95, 0);
compGroup.add(compSquare.group);
compGroup.add(compOval.group);
scene.add(compGroup);

// 6. Modern Multi-Pane Oval Window Payoff (S08)
const heroOvalGroup = new THREE.Group();
const modernOval = createWindowPanel({ isSquare: false, panelMat: aluMat, width: 4.8, height: 5.2, winW: 2.05, winH: 2.55 });
// Subtle floating exploded acrylic pane with tiny breather hole
const outerPane = new THREE.Mesh(
  new THREE.ShapeGeometry(new THREE.Shape().setFromPoints(makeRoundedRectPath(1.98, 2.48, 0.90).getPoints(48))),
  brightGlassMat
);
outerPane.position.z = 0.42;
modernOval.group.add(outerPane);
// Breather hole indicator ring
const breather = new THREE.Mesh(new THREE.RingGeometry(0.03, 0.055, 24), rivetMat);
breather.position.set(0, -0.82, 0.43);
modernOval.group.add(breather);
heroOvalGroup.add(modernOval.group);
scene.add(heroOvalGroup);

// ---------------------------------------------------------------------------
// HUD Elements
// ---------------------------------------------------------------------------
const hudPill = document.getElementById('hud-pill');
const hudTitle = document.getElementById('hud-title');
const hudSub = document.getElementById('hud-sub');
const meterCard = document.getElementById('meter-card');
const meterLabel = document.getElementById('meter-label');
const meterVal = document.getElementById('meter-val');
const meterFill = document.getElementById('meter-fill');
const compLabels = document.getElementById('comparison-labels');

function setHud(title, sub, mode = 'neutral', showMeter = false, mLabel = '', mVal = '', mPct = 0) {
  hudTitle.textContent = title;
  hudSub.textContent = sub;
  hudPill.className = mode === 'danger' ? 'pill danger' : mode === 'safe' ? 'pill safe' : 'pill';
  meterCard.style.display = showMeter ? 'flex' : 'none';
  if (showMeter) {
    meterLabel.textContent = mLabel;
    meterVal.textContent = mVal;
    meterFill.style.width = `${Math.max(4, Math.min(100, mPct * 100)).toFixed(1)}%`;
  }
}

function hideAllScenes() {
  squareHero.group.visible = false;
  flightGroup.visible = false;
  cutawayGroup.visible = false;
  cometGroup.visible = false;
  compGroup.visible = false;
  heroOvalGroup.visible = false;
  gridStage.visible = true;
  compLabels.style.display = 'none';
  document.getElementById('hud').style.display = 'flex';
}

const tmpTarget = new THREE.Vector3();

// ---------------------------------------------------------------------------
// Deterministic Timeline Evaluation: renderAt(t)
// ---------------------------------------------------------------------------
window.renderAt = function renderAt(tRaw) {
  const t = Math.max(0, Math.min(60.2, Number(tRaw) || 0));
  hideAllScenes();
  scene.background.setHex(0x0b1a2e);
  scene.fog.color.setHex(0x0b1a2e);

  if (t < 4.308) {
    // S01: Dramatic Hook — Square window failing under stress
    const p = t / 4.308;
    squareHero.group.visible = true;
    const stress = lerp(0.58, 1.0, smoothstep(0.0, 0.8, p));
    squareHero.feaMat.uniforms.uStress.value = stress;
    squareHero.feaMat.uniforms.uTime.value = t;
    squareHero.flow.uniforms.uTime.value = t;
    squareHero.flow.uniforms.uIntensity.value = lerp(0.5, 0.95, p);
    const crackP = smoothstep(0.32, 0.95, p);
    squareHero.crackTR.update(crackP);
    squareHero.crackBL.update(crackP * 0.72);

    camera.position.set(lerp(2.4, 1.55, p), lerp(-0.6, 0.95, p), lerp(8.4, 5.2, p));
    camera.lookAt(lerp(0.1, 0.65, p), lerp(0.15, 0.85, p), 0.1);
    setHud('SQUARE WINDOW', 'STRUCTURAL FAILURE RISK', 'danger', true, 'CORNER STRESS', `${lerp(2.4, 4.1, p).toFixed(1)}×`, lerp(0.55, 0.96, p));

  } else if (t < 8.945) {
    // S02: Climbing to Cruising Altitude
    const p = (t - 4.308) / (8.945 - 4.308);
    flightGroup.visible = true;
    gridStage.visible = false;
    scene.background.setHex(0x102846);
    scene.fog.color.setHex(0x102846);

    fuselageBody.position.y = lerp(-0.6, 0.5, p);
    noseCone.position.y = fuselageBody.position.y;
    extParticles.material.opacity = lerp(0.9, 0.22, p);
    extParticles.position.x = -((t * 3.8) % 6.0) + 3.0;

    camera.position.set(lerp(-2.5, 2.2, p), lerp(-0.3, 1.2, p), lerp(9.4, 7.6, p));
    camera.lookAt(0.4, fuselageBody.position.y, 0);
    const ft = Math.round(lerp(12000, 35000, p) / 500) * 500;
    setHud(`${ft.toLocaleString()} FT`, 'THIN OUTSIDE AIR', 'neutral', true, 'AIR DENSITY', `${Math.round(lerp(72, 26, p))}%`, lerp(0.72, 0.26, p));

  } else if (t < 21.490) {
    // S03 & S04: Cabin Pressurization Cutaway + Flight Cycles
    cutawayGroup.visible = true;
    const isCycles = t >= 14.827;
    const cycleWave = isCycles
      ? 0.5 + 0.5 * Math.sin((t - 14.827) * 2.55)
      : smoothstep(8.945, 13.8, t);
    const inflate = 1.0 + cycleWave * 0.085;
    cutShell.scale.set(inflate, 1.0, inflate);
    cutRings.forEach((r) => r.scale.set(inflate, inflate, 1.0));
    arrowGroup.scale.setScalar(0.85 + cycleWave * 0.35);

    const arr = intGeo.attributes.position.array;
    for (let i = 0; i < intCount; i++) {
      const [bx, by, bz, ph] = intBase[i];
      const wobble = 1.0 + Math.sin(t * 4.2 + ph) * 0.04;
      arr[i * 3] = bx * inflate * wobble;
      arr[i * 3 + 1] = by * inflate * wobble;
      arr[i * 3 + 2] = bz;
    }
    intGeo.attributes.position.needsUpdate = true;

    if (!isCycles) {
      const p = (t - 8.945) / (14.827 - 8.945);
      camera.position.set(lerp(2.4, 0.8, p), lerp(0.9, 0.3, p), lerp(9.2, 7.6, p));
      camera.lookAt(0, 0, 0);
      setHud('CABIN PRESSURIZED', 'FUSELAGE EXPANDS', 'neutral', true, 'CABIN PRESSURE', `${(cycleWave * 8.4).toFixed(1)} PSI`, cycleWave);
    } else {
      const p = (t - 14.827) / (21.490 - 14.827);
      const cyclesNum = Math.round(lerp(120, 8400, p));
      camera.position.set(lerp(0.8, -1.8, p), lerp(0.3, 0.9, p), lerp(7.6, 8.6, p));
      camera.lookAt(0, 0, 0);
      setHud(`CYCLE #${cyclesNum.toLocaleString()}`, 'REPEATED METAL FATIGUE', cycleWave > 0.6 ? 'danger' : 'neutral', true, 'FATIGUE LOAD', `${Math.round(lerp(32, 88, p))}%`, lerp(0.32, 0.88, p));
    }

  } else if (t < 32.773) {
    // S05: CORE REPRESENTATIVE PREVIEW WINDOW (22.0 – 32.0s)
    // Sharp square cutout FEA stress concentration + branching cracks
    const p = (t - 21.490) / (32.773 - 21.490);
    squareHero.group.visible = true;

    const stress = smoothstep(0.05, 0.62, p);
    const flowIn = smoothstep(0.02, 0.32, p);
    const crackP = smoothstep(0.56, 0.96, p);

    squareHero.feaMat.uniforms.uStress.value = lerp(0.08, 1.08, stress);
    squareHero.feaMat.uniforms.uTime.value = t;
    squareHero.flow.uniforms.uTime.value = t;
    squareHero.flow.uniforms.uIntensity.value = flowIn * 0.98;
    squareHero.crackTR.update(crackP);
    squareHero.crackBL.update(crackP * 0.78);

    // Subtle mechanical breathing flex
    const flex = 1.0 + Math.sin(t * 2.1) * 0.008 * stress;
    squareHero.group.scale.set(flex, flex, 1.0);

    // Dramatic choreographed sweep from 3/4 wide panel → macro top-right 90° corner
    const camArc = smoothstep(0.08, 0.92, p);
    camera.position.set(
      lerp(-2.2, 1.85, camArc),
      lerp(-0.4, 1.15, camArc),
      lerp(9.8, 5.15, camArc)
    );
    lerpVec3(tmpTarget, [0.0, 0.05, 0.1], [0.72, 0.88, 0.14], camArc);
    camera.lookAt(tmpTarget);

    const factor = lerp(1.0, 4.3, stress);
    if (crackP > 0.08) {
      setHud('CRACK INITIATION', 'FATIGUE FRACTURE AT 90° CORNER', 'danger', true, 'STRESS MULTIPLIER', `${factor.toFixed(1)}×`, clamp01((factor - 1.0) / 3.3));
    } else if (stress > 0.35) {
      setHud('STRESS CONCENTRATION', 'FORCE LINES SLAM INTO CORNERS', 'danger', true, 'STRESS MULTIPLIER', `${factor.toFixed(1)}×`, clamp01((factor - 1.0) / 3.3));
    } else {
      setHud('90° SQUARE CUTOUT', 'TESTING TENSION LOAD', 'neutral', true, 'STRESS MULTIPLIER', `${factor.toFixed(1)}×`, clamp01((factor - 1.0) / 3.3));
    }

  } else if (t < 43.075) {
    // S06: 1950s de Havilland Comet forensic row
    const p = (t - 32.773) / (43.075 - 32.773);
    cometGroup.visible = true;
    scene.background.setHex(0x0d1522);
    scene.fog.color.setHex(0x0d1522);

    const crackP = smoothstep(0.28, 0.92, p);
    cometPanelA.feaMat.uniforms.uStress.value = lerp(0.35, 1.02, p);
    cometPanelA.feaMat.uniforms.uTime.value = t;
    cometPanelA.flow.uniforms.uTime.value = t;
    cometPanelA.flow.uniforms.uIntensity.value = 0.55;
    cometPanelA.crackTR.update(crackP);
    cometPanelA.crackBL.update(crackP * 0.5);

    cometPanelB.feaMat.uniforms.uStress.value = lerp(0.25, 0.72, p);
    cometPanelB.feaMat.uniforms.uTime.value = t;
    cometPanelB.flow.uniforms.uTime.value = t;
    cometPanelB.flow.uniforms.uIntensity.value = 0.4;
    cometPanelB.crackTR.update(crackP * 0.3);
    cometPanelB.crackBL.update(0);

    camera.position.set(lerp(2.8, -1.0, p), lerp(0.4, 0.75, p), lerp(9.4, 6.2, p));
    camera.lookAt(lerp(0.2, -1.15, p), lerp(0.1, 0.6, p), 0.1);
    setHud('1950s • COMET ERA', 'SHARP CORNER FATIGUE CRACKS', 'danger', false);

  } else if (t < 52.104) {
    // S07: Stacked Vertical 9:16 Comparison (Square vs Rounded)
    const p = (t - 43.075) / (52.104 - 43.075);
    compGroup.visible = true;
    compLabels.style.display = 'block';
    document.getElementById('hud').style.display = 'none';

    compSquare.feaMat.uniforms.uStress.value = 0.96;
    compSquare.feaMat.uniforms.uTime.value = t;
    compSquare.flow.uniforms.uTime.value = t;
    compSquare.flow.uniforms.uIntensity.value = 0.9;
    compSquare.crackTR.update(0.88);
    compSquare.crackBL.update(0.65);

    compOval.feaMat.uniforms.uStress.value = 0.55;
    compOval.feaMat.uniforms.uTime.value = t;
    compOval.flow.uniforms.uTime.value = t;
    compOval.flow.uniforms.uIntensity.value = 0.92;

    camera.position.set(Math.sin(p * Math.PI) * 0.75, 0.05, 11.4);
    camera.lookAt(0, 0.05, 0);

  } else {
    // S08: Modern Multi-Pane Oval Window Payoff
    const p = (t - 52.104) / (60.2 - 52.104);
    heroOvalGroup.visible = true;
    modernOval.feaMat.uniforms.uStress.value = 0.42;
    modernOval.feaMat.uniforms.uTime.value = t;
    modernOval.flow.uniforms.uTime.value = t;
    modernOval.flow.uniforms.uIntensity.value = 0.78;
    outerPane.position.z = lerp(0.56, 0.22, smoothstep(0.15, 0.78, p));

    camera.position.set(lerp(-2.2, 1.4, p), lerp(0.4, 0.2, p), lerp(7.8, 9.2, p));
    camera.lookAt(0, 0.05, 0.15);
    setHud('MODERN OVAL WINDOW', 'BUILT FOR 10,000+ FLIGHTS', 'safe', true, 'PEAK STRESS', 'LOW & EVEN', 0.22);
  }

  renderer.render(scene, camera);
};

// Warm up one frame and mark ready for Playwright capture
window.renderAt(22.0);
window.__SCENE_READY__ = true;
