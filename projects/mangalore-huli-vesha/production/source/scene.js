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
renderer.toneMappingExposure = 1.18;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x160c2a);
scene.fog = new THREE.FogExp2(0x1b0f30, 0.032);

const camera = new THREE.PerspectiveCamera(40, WIDTH / HEIGHT, 0.1, 100);

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}
function lerp(a, b, t) { return a + (b - a) * t; }
function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// ---------------------------------------------------------------------------
// Soft Round Glow Sprite Texture
// ---------------------------------------------------------------------------
function makeSoftCircleTex(inner = 'rgba(255,244,200,1)', mid = 'rgba(255,175,55,0.85)', outer = 'rgba(255,110,20,0)') {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, inner);
  g.addColorStop(0.42, mid);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}
const emberTex = makeSoftCircleTex();
const petalTex = makeSoftCircleTex('rgba(255,220,90,1)', 'rgba(255,130,20,0.9)', 'rgba(255,90,0,0)');

// ---------------------------------------------------------------------------
// Procedural Painted Tiger Stripe Texture (Huli Vesha Body-Paint Art)
// ---------------------------------------------------------------------------
function makeTigerStripeTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#ffae1a');
  grad.addColorStop(0.5, '#f57f17');
  grad.addColorStop(1, '#d9530e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle painted brush dabs
  const rng = seededRandom(808);
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,235,140,0.09)' : 'rgba(130,35,0,0.09)';
    ctx.beginPath();
    ctx.ellipse(rng() * 512, rng() * 512, 12 + rng() * 28, 3 + rng() * 6, (rng() - 0.5) * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bold tapered organic Huli Vesha ink stripes
  ctx.fillStyle = '#1a1110';
  for (let row = 0; row < 10; row++) {
    const y = 30 + row * 48;
    const w = 140 + rng() * 140;
    const side = row % 2 === 0 ? 0 : 512 - w;
    ctx.beginPath();
    ctx.moveTo(side, y - 11);
    ctx.quadraticCurveTo(side + w * 0.5, y - 6 + (rng() - 0.5) * 14, side === 0 ? w : 512 - w, y);
    ctx.quadraticCurveTo(side + w * 0.5, y + 12 + (rng() - 0.5) * 14, side, y + 13);
    ctx.closePath();
    ctx.fill();
  }
  // White accent dots characteristic of painted Mangalore Huli Vesha
  ctx.fillStyle = 'rgba(255,250,235,0.85)';
  for (let i = 0; i < 36; i++) {
    ctx.beginPath();
    ctx.arc(rng() * 512, rng() * 512, 2.5 + rng() * 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

// ---------------------------------------------------------------------------
// Mangalore Terracotta Roof Tile Texture
// ---------------------------------------------------------------------------
function makeMangaloreTileTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#9e3223';
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) {
    for (let x = 0; x < 512; x += 64) {
      ctx.fillStyle = (x + y) % 128 === 0 ? '#b23b26' : '#922c1f';
      ctx.fillRect(x, y, 64, 64);
      // Curved overlapping ridge highlight
      ctx.fillStyle = 'rgba(255,155,110,0.22)';
      ctx.fillRect(x + 8, y + 4, 22, 56);
      ctx.fillStyle = 'rgba(35,8,4,0.38)';
      ctx.fillRect(x + 54, y, 10, 64);
      ctx.fillRect(x, y + 58, 64, 6);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

// ---------------------------------------------------------------------------
// Studio / Festive Twilight Lighting Rig
// ---------------------------------------------------------------------------
const hemiLight = new THREE.HemisphereLight(0xffcf87, 0x261242, 0.95);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xffdca0, 2.35);
keyLight.position.set(4.2, 6.2, 6.8);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
keyLight.shadow.camera.near = 1;
keyLight.shadow.camera.far = 28;
keyLight.shadow.camera.left = -6;
keyLight.shadow.camera.right = 6;
keyLight.shadow.camera.top = 7;
keyLight.shadow.camera.bottom = -4;
scene.add(keyLight);

const rimPurple = new THREE.DirectionalLight(0xa78bfa, 1.35);
rimPurple.position.set(-5.5, 4.0, -4.5);
scene.add(rimPurple);

const backGoldLight = new THREE.PointLight(0xff9f1c, 3.2, 16);
backGoldLight.position.set(0, 2.4, -2.5);
scene.add(backGoldLight);

// Twilight Sky Dome (Deep Indigo -> Warm Festive Plum Horizon)
function makeSkyDome() {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uGlow: { value: 0.0 },
    },
    vertexShader: `
      varying vec3 vPos;
      void main() {
        vPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uGlow;
      varying vec3 vPos;
      void main() {
        float h = clamp((vPos.y + 8.0) / 36.0, 0.0, 1.0);
        vec3 horizon = mix(vec3(0.32, 0.11, 0.24), vec3(0.55, 0.20, 0.12), uGlow);
        vec3 zenith = vec3(0.05, 0.04, 0.16);
        vec3 col = mix(horizon, zenith, pow(h, 0.65));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(48, 32, 24), mat);
  scene.add(dome);
  return mat;
}
const skyMat = makeSkyDome();

// Subtle Starfield
const starRng = seededRandom(1204);
const starPos = new Float32Array(120 * 3);
for (let i = 0; i < 120; i++) {
  const a = starRng() * Math.PI * 2;
  const el = 0.22 + starRng() * 0.95;
  const r = 34;
  starPos[i * 3] = Math.cos(a) * Math.cos(el) * r;
  starPos[i * 3 + 1] = Math.sin(el) * r;
  starPos[i * 3 + 2] = Math.sin(a) * Math.cos(el) * r;
}
const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffeec2, size: 0.28, map: emberTex, transparent: true, opacity: 0.85, depthWrite: false })));

// ---------------------------------------------------------------------------
// Expressive Stylized 3D Huli Vesha Tiger Mascot (Hierarchical Rig)
// ---------------------------------------------------------------------------
const tigerTex = makeTigerStripeTexture();
const tigerMat = new THREE.MeshStandardMaterial({
  map: tigerTex,
  roughness: 0.56,
  metalness: 0.04,
});
const creamMat = new THREE.MeshStandardMaterial({ color: 0xfff1d6, roughness: 0.62 });
const pinkInnerMat = new THREE.MeshStandardMaterial({ color: 0xf48fb1, roughness: 0.55 });
const darkInkMat = new THREE.MeshStandardMaterial({ color: 0x1b1114, roughness: 0.35 });
const goldMat = new THREE.MeshStandardMaterial({ color: 0xffc842, metalness: 0.85, roughness: 0.22 });
const crimsonMat = new THREE.MeshStandardMaterial({ color: 0xc82333, roughness: 0.52 });

function buildTigerMascot() {
  const root = new THREE.Group();
  const bodyBounce = new THREE.Group();
  root.add(bodyBounce);

  // Legs (planted cleanly on stage y = 0)
  const makeLeg = (x) => {
    const leg = new THREE.Group();
    leg.position.set(x, 0.55, 0);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.32, 12, 20), tigerMat);
    thigh.position.y = -0.15;
    thigh.castShadow = true;
    leg.add(thigh);
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.25, 20, 16), creamMat);
    foot.scale.set(1.05, 0.68, 1.32);
    foot.position.set(0, -0.38, 0.12);
    foot.castShadow = true;
    leg.add(foot);
    return leg;
  };
  const legL = makeLeg(-0.34);
  const legR = makeLeg(0.34);
  bodyBounce.add(legL, legR);

  // Torso (plump, charming Pixar-like silhouette)
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.68, 28, 24), tigerMat);
  torso.scale.set(1.02, 1.12, 0.94);
  torso.position.y = 1.12;
  torso.castShadow = true;
  bodyBounce.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.49, 24, 20), creamMat);
  belly.scale.set(0.95, 1.08, 0.55);
  belly.position.set(0, 1.08, 0.44);
  bodyBounce.add(belly);

  // Traditional festive crimson & gold waist sash
  const sash = new THREE.Mesh(new THREE.TorusGeometry(0.63, 0.09, 14, 36), crimsonMat);
  sash.rotation.x = Math.PI / 2;
  sash.position.y = 0.86;
  bodyBounce.add(sash);

  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 14), goldMat);
  bell.position.set(0, 0.82, 0.68);
  bodyBounce.add(bell);

  // Articulated Arms
  const makeArm = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.68, 1.48, 0.05);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.48, 12, 18), tigerMat);
    arm.position.set(side * 0.14, -0.22, 0.08);
    arm.rotation.z = side * 0.42;
    arm.castShadow = true;
    pivot.add(arm);
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.20, 18, 14), creamMat);
    paw.position.set(side * 0.28, -0.46, 0.16);
    paw.castShadow = true;
    pivot.add(paw);
    // Gold wrist bangle
    const bangle = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.032, 10, 22), goldMat);
    bangle.position.set(side * 0.22, -0.34, 0.12);
    bangle.rotation.x = Math.PI / 2;
    pivot.add(bangle);
    return pivot;
  };
  const armL = makeArm(-1);
  const armR = makeArm(1);
  bodyBounce.add(armL, armR);

  // Segmented Curved Striped Tail
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.72, -0.58);
  const tailPts = [
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.18, -0.42),
    new THREE.Vector3(0, 0.56, -0.68),
    new THREE.Vector3(0, 1.02, -0.58),
    new THREE.Vector3(0, 1.24, -0.36),
  ];
  const tailCurve = new THREE.CatmullRomCurve3(tailPts);
  const tailMesh = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 24, 0.095, 12, false), tigerMat);
  tailMesh.castShadow = true;
  tailPivot.add(tailMesh);
  const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), darkInkMat);
  tailTip.position.copy(tailPts[4]);
  tailPivot.add(tailTip);
  bodyBounce.add(tailPivot);

  // Head Rig
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 2.08, 0.08);
  bodyBounce.add(headPivot);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.76, 32, 26), tigerMat);
  cranium.scale.set(1.12, 0.96, 1.02);
  cranium.castShadow = true;
  headPivot.add(cranium);

  // Fluffy cheek tufts
  for (const s of [-1, 1]) {
    const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.26, 18, 14), creamMat);
    tuft.scale.set(1.05, 0.68, 0.72);
    tuft.position.set(s * 0.62, -0.14, 0.26);
    headPivot.add(tuft);
  }

  // Painted Muzzle + Nose
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.35, 22, 18), creamMat);
  muzzle.scale.set(1.22, 0.82, 0.92);
  muzzle.position.set(0, -0.18, 0.56);
  headPivot.add(muzzle);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.12, 18, 14), darkInkMat);
  nose.scale.set(1.3, 0.82, 0.9);
  nose.position.set(0, -0.05, 0.86);
  headPivot.add(nose);

  // Bold white Huli Vesha forehead tilak / painted crown stripe
  const tilak = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.28, 12), creamMat);
  tilak.rotation.x = Math.PI;
  tilak.position.set(0, 0.42, 0.69);
  headPivot.add(tilak);
  const tilakDot = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 12), crimsonMat);
  tilakDot.position.set(0, 0.28, 0.74);
  headPivot.add(tilakDot);

  // Ears
  for (const s of [-1, 1]) {
    const ear = new THREE.Group();
    ear.position.set(s * 0.60, 0.62, -0.02);
    ear.rotation.z = -s * 0.35;
    const outer = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 16), tigerMat);
    outer.scale.set(1.0, 1.08, 0.48);
    outer.castShadow = true;
    ear.add(outer);
    const inner = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), pinkInnerMat);
    inner.scale.set(0.95, 1.0, 0.4);
    inner.position.z = 0.07;
    ear.add(inner);
    headPivot.add(ear);
  }

  // Glossy Expressive Eyes + Blinking Eyelids + Brows
  const eyelids = [];
  const brows = [];
  for (const s of [-1, 1]) {
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.165, 22, 18), creamMat);
    sclera.scale.set(1.0, 1.08, 0.72);
    sclera.position.set(s * 0.29, 0.14, 0.64);
    headPivot.add(sclera);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.105, 18, 16), darkInkMat);
    pupil.position.set(s * 0.29, 0.14, 0.72);
    headPivot.add(pupil);

    // Twin warm specular catchlights
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    shine.position.set(s * 0.29 + 0.038, 0.185, 0.805);
    headPivot.add(shine);

    // Upper eyelid for natural blinking
    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(0.175, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
      tigerMat
    );
    lid.position.set(s * 0.29, 0.15, 0.65);
    lid.rotation.x = -0.9; // open
    headPivot.add(lid);
    eyelids.push(lid);

    // Bold expressive eyebrow
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.22, 8, 12), darkInkMat);
    brow.rotation.z = Math.PI / 2 - s * 0.18;
    brow.position.set(s * 0.29, 0.39, 0.68);
    headPivot.add(brow);
    brows.push(brow);
  }

  // Articulated Lower Jaw / Smiling-Roaring Mouth
  const jawPivot = new THREE.Group();
  jawPivot.position.set(0, -0.32, 0.44);
  const mouthCavity = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), new THREE.MeshBasicMaterial({ color: 0x3b0a12 }));
  mouthCavity.scale.set(1.15, 0.65, 0.7);
  mouthCavity.position.set(0, -0.02, 0.16);
  jawPivot.add(mouthCavity);
  const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), pinkInnerMat);
  tongue.scale.set(1.2, 0.45, 0.9);
  tongue.position.set(0, -0.07, 0.22);
  jawPivot.add(tongue);
  for (const s of [-1, 1]) {
    const fang = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.09, 10), creamMat);
    fang.rotation.x = Math.PI;
    fang.position.set(s * 0.11, 0.05, 0.28);
    jawPivot.add(fang);
  }
  headPivot.add(jawPivot);

  return { root, bodyBounce, headPivot, armL, armR, legL, legR, tailPivot, eyelids, brows, jawPivot };
}

const tiger = buildTigerMascot();
scene.add(tiger.root);

// ---------------------------------------------------------------------------
// Mangalore Festive Temple Courtyard Stage, Roofs, Palms, Lanterns & Diyas
// ---------------------------------------------------------------------------
const stageGroup = new THREE.Group();

// Elevated carved round wooden stage
const stageBase = new THREE.Mesh(
  new THREE.CylinderGeometry(3.2, 3.45, 0.45, 48),
  new THREE.MeshStandardMaterial({ color: 0x5c2618, roughness: 0.72 })
);
stageBase.position.y = -0.225;
stageBase.receiveShadow = true;
stageGroup.add(stageBase);

const stageRim = new THREE.Mesh(new THREE.TorusGeometry(3.22, 0.06, 14, 64), goldMat);
stageRim.rotation.x = Math.PI / 2;
stageRim.position.y = 0.01;
stageGroup.add(stageRim);

// Courtyard ground extending into twilight
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(46, 46),
  new THREE.MeshStandardMaterial({ color: 0x26142c, roughness: 0.88 })
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.45;
ground.receiveShadow = true;
stageGroup.add(ground);

// Flanking Mangalore-tiled roofs
const roofTex = makeMangaloreTileTexture();
const roofMat = new THREE.MeshStandardMaterial({ map: roofTex, roughness: 0.76 });
const wallMat = new THREE.MeshStandardMaterial({ color: 0x6f3928, roughness: 0.82 });
for (const side of [-1, 1]) {
  const house = new THREE.Group();
  house.position.set(side * 4.4, -0.45, -3.2);
  house.rotation.y = -side * 0.25;
  const wall = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.4, 2.8), wallMat);
  wall.position.y = 1.7;
  house.add(wall);
  // Pitched Mangalore tiled roof
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.85, 1.55, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 4.1;
  house.add(roof);
  // Warm glowing doorway/window
  const glowWin = new THREE.Mesh(
    new THREE.PlaneGeometry(0.85, 1.15),
    new THREE.MeshBasicMaterial({ color: 0xffb84d })
  );
  glowWin.position.set(0, 1.9, 1.42);
  house.add(glowWin);
  stageGroup.add(house);
}

// Swaying Coastal Coconut Palms
const palmFronds = [];
function createPalm(x, z, scale, rotY) {
  const p = new THREE.Group();
  p.position.set(x, -0.45, z);
  p.rotation.y = rotY;
  p.scale.setScalar(scale);
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.35, 2.0, 0.1),
    new THREE.Vector3(0.55, 4.1, 0.2),
    new THREE.Vector3(0.35, 5.8, 0.15),
  ]);
  const trunk = new THREE.Mesh(
    new THREE.TubeGeometry(trunkCurve, 18, 0.16, 10, false),
    new THREE.MeshStandardMaterial({ color: 0x4b2e1e, roughness: 0.9 })
  );
  p.add(trunk);
  const crown = new THREE.Group();
  crown.position.set(0.35, 5.8, 0.15);
  const frondMat = new THREE.MeshStandardMaterial({ color: 0x1e5c3a, roughness: 0.72, side: THREE.DoubleSide });
  for (let i = 0; i < 7; i++) {
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.34, 2.6, 5), frondMat);
    f.rotation.z = Math.PI * 0.42;
    f.rotation.y = (i / 7) * Math.PI * 2;
    f.position.set(Math.cos((i / 7) * Math.PI * 2) * 0.85, 0.15, Math.sin((i / 7) * Math.PI * 2) * 0.85);
    crown.add(f);
  }
  p.add(crown);
  palmFronds.push(crown);
  return p;
}
stageGroup.add(createPalm(-3.2, -5.2, 1.08, 0.4));
stageGroup.add(createPalm(3.4, -5.8, 1.18, -0.8));

// Glowing Festival Lantern Strings & Marigold Garlands
const lanterns = [];
function buildLanternString(yHeight, zPos) {
  const stringGroup = new THREE.Group();
  const colors = [0xffa726, 0xff5252, 0xffd54f, 0xff7043, 0xffca28];
  for (let i = 0; i < 7; i++) {
    const u = i / 6;
    const x = lerp(-3.6, 3.6, u);
    const sag = Math.sin(u * Math.PI) * 0.65;
    const l = new THREE.Group();
    l.position.set(x, yHeight - sag, zPos);
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 18, 16),
      new THREE.MeshBasicMaterial({ color: colors[i % colors.length] })
    );
    bulb.scale.set(0.95, 1.25, 0.95);
    l.add(bulb);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 12), goldMat);
    cap.position.y = 0.25;
    l.add(cap);
    lanterns.push(l);
    stringGroup.add(l);
  }
  return stringGroup;
}
stageGroup.add(buildLanternString(4.6, -1.6));
stageGroup.add(buildLanternString(3.8, -3.4));

// Marigold garlands curving overhead
const marigoldMat = new THREE.MeshStandardMaterial({ color: 0xff8c1a, roughness: 0.72 });
const marigoldYellow = new THREE.MeshStandardMaterial({ color: 0xffd12a, roughness: 0.72 });
for (let i = 0; i < 19; i++) {
  const u = i / 18;
  const x = lerp(-3.5, 3.5, u);
  const y = 3.65 - Math.sin(u * Math.PI) * 0.55;
  const flower = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 10), i % 2 === 0 ? marigoldMat : marigoldYellow);
  flower.position.set(x, y, -1.35);
  stageGroup.add(flower);
}

// Golden Backlight Halo Disc (used prominently during Navaratri/Durga reverence shots)
const auraDisc = new THREE.Mesh(
  new THREE.CircleGeometry(2.35, 48),
  new THREE.MeshBasicMaterial({ map: emberTex, color: 0xffb347, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false })
);
auraDisc.position.set(0, 1.75, -1.8);
stageGroup.add(auraDisc);

// Brass Temple Diyas with Animated Flickering Flames
const flames = [];
for (const [dx, dz] of [[-2.05, 1.0], [2.05, 1.0], [-1.35, 1.75], [1.35, 1.75]]) {
  const diya = new THREE.Group();
  diya.position.set(dx, 0.0, dz);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.14, 0.14, 20), goldMat);
  bowl.position.y = 0.07;
  diya.add(bowl);
  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.08, 0.28, 12),
    new THREE.MeshBasicMaterial({ color: 0xffe066 })
  );
  flame.position.y = 0.25;
  diya.add(flame);
  flames.push(flame);
  stageGroup.add(diya);
}

// Traditional Painted Thase Drums + Expanding Golden Sonic Rings
const drumsGroup = new THREE.Group();
const drumMeshes = [];
const shockRings = [];
function buildThaseDrum(x, z, rotY) {
  const d = new THREE.Group();
  d.position.set(x, 0.52, z);
  d.rotation.y = rotY;
  const drumTilt = new THREE.Group();
  drumTilt.rotation.x = Math.PI * 0.36;
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.44, 0.28, 28),
    new THREE.MeshStandardMaterial({ color: 0x8b251c, roughness: 0.58 })
  );
  body.castShadow = true;
  drumTilt.add(body);
  const skin = new THREE.Mesh(
    new THREE.CircleGeometry(0.53, 28),
    new THREE.MeshStandardMaterial({ color: 0xfff0d4, roughness: 0.62 })
  );
  skin.position.y = 0.145;
  skin.rotation.x = -Math.PI / 2;
  drumTilt.add(skin);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.042, 12, 32), goldMat);
  rim.position.y = 0.14;
  rim.rotation.x = Math.PI / 2;
  drumTilt.add(rim);

  // Expanding sonic ring emitted right off the drumhead face
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.50, 0.59, 36),
    new THREE.MeshBasicMaterial({ color: 0xffd15c, transparent: true, opacity: 0.0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  ring.position.y = 0.18;
  ring.rotation.x = Math.PI / 2;
  drumTilt.add(ring);
  shockRings.push(ring);
  d.add(drumTilt);
  drumMeshes.push(d);
  return d;
}
drumsGroup.add(buildThaseDrum(-1.55, 0.72, 0.42));
drumsGroup.add(buildThaseDrum(1.55, 0.72, -0.42));
stageGroup.add(drumsGroup);

// 4 Vibrant Pigment Pots (yellow, orange, black, white) for Artistry Shot S05
const pigmentGroup = new THREE.Group();
const pigmentColors = [0xffd60a, 0xff6d00, 0x1e1b18, 0xfff8f0];
const pigmentPots = [];
pigmentColors.forEach((col, i) => {
  const pot = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.22, 0.34, 22),
    new THREE.MeshStandardMaterial({ color: 0x7c4328, roughness: 0.72 })
  );
  pot.add(base);
  const paintTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.25, 0.25, 0.07, 22),
    new THREE.MeshStandardMaterial({ color: col, roughness: 0.25, emissive: col, emissiveIntensity: col === 0x1e1b18 ? 0.0 : 0.25 })
  );
  paintTop.position.y = 0.16;
  pot.add(paintTop);
  pigmentPots.push(pot);
  pigmentGroup.add(pot);
});
stageGroup.add(pigmentGroup);

scene.add(stageGroup);

// Floating Golden Embers / Marigold Petals
const pRng = seededRandom(2026);
const pCount = 90;
const pBase = [];
const pPos = new Float32Array(pCount * 3);
for (let i = 0; i < pCount; i++) {
  pBase.push([
    (pRng() - 0.5) * 7.5,
    pRng() * 5.2,
    (pRng() - 0.5) * 4.5,
    0.3 + pRng() * 0.65,
    pRng() * Math.PI * 2,
  ]);
}
const pGeo = new THREE.BufferGeometry();
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
const particles = new THREE.Points(
  pGeo,
  new THREE.PointsMaterial({ map: petalTex, size: 0.20, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false })
);
scene.add(particles);

// ---------------------------------------------------------------------------
// HUD Helpers
// ---------------------------------------------------------------------------
const hudTitle = document.getElementById('hud-title');
const hudSub = document.getElementById('hud-sub');
const captionEl = document.getElementById('caption');

function setHud(title, sub, htmlCaption) {
  hudTitle.textContent = title;
  hudSub.textContent = sub;
  captionEl.innerHTML = htmlCaption;
}

// ---------------------------------------------------------------------------
// Deterministic Timeline Evaluation: renderAt(t)
// ---------------------------------------------------------------------------
window.renderAt = function renderAt(tRaw) {
  const t = Math.max(0, Math.min(60.2, Number(tRaw) || 0));

  // Shared alive environment motion
  palmFronds.forEach((c, i) => {
    c.rotation.z = Math.sin(t * 1.15 + i * 1.7) * 0.08;
  });
  lanterns.forEach((l, i) => {
    l.rotation.z = Math.sin(t * 1.6 + i * 0.8) * 0.06;
  });
  flames.forEach((f, i) => {
    const flick = 0.88 + Math.sin(t * 14.0 + i * 2.1) * 0.14;
    f.scale.set(1.0, flick, 1.0);
  });

  // Floating embers / marigold petals
  const arr = pGeo.attributes.position.array;
  for (let i = 0; i < pCount; i++) {
    const [bx, by, bz, spd, ph] = pBase[i];
    arr[i * 3] = bx + Math.sin(t * 0.8 + ph) * 0.35;
    arr[i * 3 + 1] = ((by + t * spd) % 5.4);
    arr[i * 3 + 2] = bz + Math.cos(t * 0.7 + ph) * 0.25;
  }
  pGeo.attributes.position.needsUpdate = true;

  // Drum beat energy (bouncy 120 BPM festive rhythm = 2 beats/sec)
  const beatPhase = (t * 2.0) % 1.0;
  const beatPulse = Math.exp(-beatPhase * 6.5);

  drumMeshes.forEach((d, idx) => {
    const localBeat = idx === 0 ? beatPhase : ((t * 2.0 + 0.5) % 1.0);
    const localPulse = Math.exp(-localBeat * 6.5);
    const sc = 1.0 + localPulse * 0.13;
    d.scale.set(sc, sc, sc);
    const ring = shockRings[idx];
    const rScale = 1.0 + localBeat * 1.75;
    ring.scale.setScalar(rScale);
    ring.material.opacity = (1.0 - localBeat) * 0.78;
  });

  // Expressive Tiger Mascot acting (squash-and-stretch, blinking, tail wag, arms)
  const sq = 1.0 + Math.sin(t * Math.PI * 2.0) * 0.045 + beatPulse * 0.055;
  tiger.bodyBounce.scale.set(1.0 / Math.sqrt(sq), sq, 1.0 / Math.sqrt(sq));
  tiger.bodyBounce.position.y = Math.max(0, Math.sin(t * Math.PI * 2.0)) * 0.18;
  tiger.headPivot.rotation.y = Math.sin(t * 1.4) * 0.18;
  tiger.headPivot.rotation.z = Math.sin(t * Math.PI) * 0.07;
  tiger.armL.rotation.x = Math.sin(t * Math.PI * 2.0) * 0.42 - 0.25;
  tiger.armR.rotation.x = -Math.sin(t * Math.PI * 2.0) * 0.42 - 0.25;
  tiger.tailPivot.rotation.y = Math.sin(t * 4.2) * 0.45;

  // Natural blinking cycle every ~3.4s
  const blinkCycle = t % 3.4;
  const blinkAmt = blinkCycle > 3.16 ? Math.sin(((blinkCycle - 3.16) / 0.24) * Math.PI) : 0;
  tiger.eyelids.forEach((lid) => {
    lid.rotation.x = lerp(-0.9, 0.25, blinkAmt);
  });

  // Default prop visibility
  pigmentGroup.visible = false;
  auraDisc.material.opacity = 0.0;
  skyMat.uniforms.uGlow.value = 0.35;
  tiger.jawPivot.rotation.x = 0.08 + beatPulse * 0.12;

  if (t < 4.57) {
    // S01: Dramatic Roaring Hook
    const p = t / 4.57;
    tiger.jawPivot.rotation.x = 0.25 + Math.sin(p * Math.PI) * 0.28;
    tiger.brows[0].rotation.z = Math.PI / 2 + 0.24;
    tiger.brows[1].rotation.z = Math.PI / 2 - 0.24;
    auraDisc.material.opacity = 0.48;
    camera.position.set(lerp(1.1, 0.0, p), lerp(1.55, 2.05, p), lerp(9.4, 7.6, p));
    camera.lookAt(0, 1.65, 0.15);
    setHud('HULI VESHA', 'MANGALORE • COASTAL KARNATAKA', 'The streets come alive with the <span class="caption-accent">roar of the tiger</span>.');

  } else if (t < 14.13) {
    // S02: Huli Vesha / Pili Vesha Dance Showcase
    const p = (t - 4.57) / (14.13 - 4.57);
    const angle = lerp(-0.58, 0.58, p);
    camera.position.set(Math.sin(angle) * 9.2, lerp(2.15, 2.65, Math.sin(p * Math.PI)), Math.cos(angle) * 9.2);
    camera.lookAt(0, 1.55, 0.0);
    setHud('PILI VESHA', 'TULU NADU FOLK DANCE', '<span class="caption-accent">Golden stripes</span> and pounding drums take over the night.');

  } else if (t < 24.16) {
    // S03: Sacred Navaratri & Goddess Durga
    const p = (t - 14.13) / (24.16 - 14.13);
    auraDisc.material.opacity = 0.72 + Math.sin(t * 2.4) * 0.12;
    skyMat.uniforms.uGlow.value = 0.78;
    camera.position.set(lerp(-0.9, 0.7, p), lerp(1.55, 2.25, p), lerp(8.8, 7.9, p));
    camera.lookAt(0, 1.75, 0.0);
    setHud('NAVARATRI • DASARA', 'COURAGE & PROTECTION', 'Honoring Goddess Durga, whose sacred vehicle is <span class="caption-accent">the tiger</span>.');

  } else if (t < 36.99) {
    // S04: Heartfelt Vow & Mangaladevi Legend
    const p = (t - 24.16) / (36.99 - 24.16);
    auraDisc.material.opacity = 0.42;
    skyMat.uniforms.uGlow.value = 0.55;
    tiger.brows[0].rotation.z = Math.PI / 2 - 0.14;
    tiger.brows[1].rotation.z = Math.PI / 2 + 0.14;
    camera.position.set(lerp(1.4, -0.35, p), lerp(1.95, 2.08, p), lerp(8.2, 6.9, p));
    camera.lookAt(0, 1.75, 0.2);
    setHud('MANGALADEVI LEGEND', 'A HEARTFELT VOW', 'Born from prayers for safety and <span class="caption-accent">gratitude</span>.');

  } else if (t < 47.59) {
    // S05: PREVIEW WINDOW (37.0 – 47.0s) — Paint Artistry & Thase Drums!
    const p = (t - 36.99) / (47.59 - 36.99);
    pigmentGroup.visible = true;
    auraDisc.material.opacity = 0.55;
    skyMat.uniforms.uGlow.value = 0.62;
    // 4 vivid pigment pots smoothly arc around the tiger mascot tilted so paint shows brightly!
    pigmentPots.forEach((pot, i) => {
      const a = t * 0.68 + (i / 4) * Math.PI * 2;
      pot.position.set(Math.cos(a) * 1.95, 1.25 + Math.sin(t * 2.4 + i) * 0.16, Math.sin(a) * 1.25 + 0.35);
      pot.rotation.set(0.55, a * 0.4, 0.0);
    });

    const camAng = lerp(-0.46, 0.52, smoothstep(0.0, 1.0, p));
    camera.position.set(Math.sin(camAng) * 9.1, lerp(2.15, 1.85, p), Math.cos(camAng) * 9.1);
    camera.lookAt(0, 1.50, 0.18);

    if (t < 42.5) {
      setHud('PAINT & MASK ART', 'YELLOW • ORANGE • BLACK • WHITE', 'Hours of <span class="caption-accent">vibrant hand-painted</span> stripes & bold masks.');
    } else {
      setHud('THASE DRUMS', 'THUNDER OF TULU NADU', 'Driven by the rhythm of traditional <span class="caption-accent">thase drums</span>.');
    }

  } else if (t < 55.95) {
    // S06: Generations in Temple Courtyards
    const p = (t - 47.59) / (55.95 - 47.59);
    auraDisc.material.opacity = 0.58;
    camera.position.set(lerp(0.7, -0.6, p), lerp(2.05, 2.75, p), lerp(8.2, 10.2, p));
    camera.lookAt(0, 1.60, 0.0);
    setHud('GENERATIONS OF PRIDE', 'TEMPLE COURTYARDS & STREETS', 'Keeping <span class="caption-accent">Tulu Nadu’s bold spirit</span> alive.');

  } else {
    // S07: Heartwarming Finale
    const p = (t - 55.95) / (60.2 - 55.95);
    auraDisc.material.opacity = 0.85;
    skyMat.uniforms.uGlow.value = 0.90;
    tiger.jawPivot.rotation.x = 0.22;
    camera.position.set(lerp(-0.4, 0.0, p), lerp(2.05, 1.92, p), lerp(8.6, 7.6, p));
    camera.lookAt(0, 1.68, 0.1);
    setHud('MANGALORE PRIDE', 'HULI VESHA', 'The tiger isn’t just feared—<span class="caption-accent">it’s celebrated</span>.');
  }

  renderer.render(scene, camera);
};

window.renderAt(39.0);
window.__SCENE_READY__ = true;
