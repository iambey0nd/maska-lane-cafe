import * as THREE from 'three';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);

/* ------------------------------------------------------------------ */
/* Time of day + camera keyframes, driven by scroll progress 0..1      */
/* ------------------------------------------------------------------ */
const TOD = {
  dusk:    { skyTop: '#4b2f66', skyBot: '#ff8a3d', sun: '#ff9a4a', sunI: 1.5, elev: 13, amb: '#8a5460', ambI: 0.95, hemiSky: '#b87a72', hemiGnd: '#4a2c1d', hemiI: 0.6, lamp: 1.0, neon: 1.0, bld: 0.82, win: 0.5, exp: 1.0 },
  morning: { skyTop: '#ffd9a0', skyBot: '#ffa65c', sun: '#ffc27a', sunI: 2.4, elev: 20, amb: '#c49a78', ambI: 1.25, hemiSky: '#ffe8c4', hemiGnd: '#7a4a30', hemiI: 0.95, lamp: 0.35, neon: 0.0, bld: 0.55, win: 0.0, exp: 1.2 },
  noon:    { skyTop: '#9fd0ff', skyBot: '#fff1dc', sun: '#fff4e0', sunI: 3.0, elev: 58, amb: '#d8c4ac', ambI: 1.2, hemiSky: '#e6f1ff', hemiGnd: '#7a5a44', hemiI: 1.0, lamp: 0.0, neon: 0.0, bld: 0.3, win: 0.0, exp: 1.1 },
  night:   { skyTop: '#060d1d', skyBot: '#1b2747', sun: '#7f9bff', sunI: 0.55, elev: 34, amb: '#2d2236', ambI: 0.45, hemiSky: '#2a3350', hemiGnd: '#1a0f0a', hemiI: 0.3, lamp: 1.35, neon: 1.5, bld: 0.9, win: 1.0, exp: 1.0 },
};

const STOPS = [
  { p: 0.0,  tod: 'dusk',    cam: 'hero' },
  { p: 0.10, tod: 'dusk',    cam: 'hero' },
  { p: 0.24, tod: 'morning', cam: 'window' },
  { p: 0.37, tod: 'morning', cam: 'window2' },
  { p: 0.47, tod: 'noon',    cam: 'counter' },
  { p: 0.58, tod: 'noon',    cam: 'counter2' },
  { p: 0.69, tod: 'dusk',    cam: 'room' },
  { p: 0.79, tod: 'dusk',    cam: 'room2' },
  { p: 0.91, tod: 'night',   cam: 'neon' },
  { p: 1.0,  tod: 'night',   cam: 'neon2' },
];

// pos / look in metres. ox, oy shift the framing (fractions of viewport).
const CAMS = {
  hero:     { pos: [19.2, 14.0, 20.8], look: [0.2, 1.2, -0.6], ox: 0.13, oy: 0.02, oyp: 0.2, zp: 1.0 },
  window:   { pos: [1.0, 2.4, 5.0],   look: [-4.6, 2.05, -1.2], ox: -0.1, oy: 0.0 },
  window2:  { pos: [-0.4, 2.3, 4.2],  look: [-4.9, 1.9, -1.4], ox: -0.1, oy: 0.0 },
  counter:  { pos: [2.2, 3.0, 4.2],   look: [3.0, 1.9, -5.0],  ox: 0.12, oy: 0.0 },
  counter2: { pos: [3.6, 2.8, 3.4],   look: [3.4, 1.7, -5.0],  ox: 0.12, oy: 0.0 },
  room:     { pos: [10.5, 6.8, 11.0], look: [0.0, 1.0, 0.2],   ox: 0.1, oy: 0.0 },
  room2:    { pos: [9.2, 6.2, 9.4],   look: [0.2, 1.2, -0.4],  ox: 0.1, oy: 0.0 },
  neon:     { pos: [3.2, 3.6, 4.2],   look: [3.0, 3.4, -5.6],  ox: 0.0, oy: 0.0 },
  neon2:    { pos: [3.0, 3.8, 2.6],   look: [3.0, 3.7, -5.6],  ox: 0.0, oy: 0.0 },
};

const SOFT_PARTICLE_VS = `
  attribute vec3 origin; attribute float seed;
  uniform float uTime; uniform float uScale; uniform float uSpeed;
  varying float vA;
  void main(){
    float t = fract(uTime * uSpeed + seed);
    vec3 p = origin;
    p.y += t * 0.62;
    p.x += sin(t * 6.0 + seed * 40.0) * 0.035 * (0.4 + t * 3.0);
    p.z += cos(t * 5.0 + seed * 31.0) * 0.035 * (0.4 + t * 3.0);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (10.0 + t * 34.0) * uScale / -mv.z;
    vA = smoothstep(0.0, 0.18, t) * (1.0 - t) * 0.55;
  }`;
const SOFT_PARTICLE_FS = `
  varying float vA;
  void main(){
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c) * 2.0;
    float a = smoothstep(1.0, 0.0, d) * vA;
    gl_FragColor = vec4(1.0, 0.95, 0.88, a);
  }`;

export async function createScene(canvas, { lite = false, reduced = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !lite, alpha: true, powerPreference: 'high-performance' });
  const maxDpr = lite ? 1.25 : 1.75;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = !lite;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 80);
  const root = new THREE.Group();
  scene.add(root);

  /* ---------------- helpers ---------------- */
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0, ...o });
  const BOX = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const CYL = (rt, rb, h, s = 24) => new THREE.CylinderGeometry(rt, rb, h, s);
  function add(geo, mat, x = 0, y = 0, z = 0, parent = root, shadow = true) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = shadow && !lite;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  function noiseCanvas(w, h, base, blotch, count, alpha) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d');
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < count; i++) {
      const r = 3 + Math.random() * 26;
      g.fillStyle = blotch[(Math.random() * blotch.length) | 0];
      g.globalAlpha = Math.random() * alpha;
      g.beginPath(); g.arc(Math.random() * w, Math.random() * h, r, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
    return c;
  }

  /* ---------------- materials ---------------- */
  const woodDark = std('#3a2217', { roughness: 0.55 });
  const woodMid = std('#5a331c', { roughness: 0.6 });
  const woodLight = std('#7a4a2a', { roughness: 0.6 });
  const marble = std('#e9dfcc', { roughness: 0.28 });
  const steel = std('#b9b4aa', { roughness: 0.28, metalness: 0.85 });
  const brass = std('#b98a3c', { roughness: 0.35, metalness: 0.8 });
  const glassMat = new THREE.MeshStandardMaterial({ color: '#dfeeee', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.22, depthWrite: false });
  const teaMat = std('#b9794a', { roughness: 0.4 });
  const bunMat = std('#c9843a', { roughness: 0.7 });
  const bunDark = std('#8f5524', { roughness: 0.7 });
  const butterMat = std('#f5d669', { roughness: 0.45, emissive: '#6a5410', emissiveIntensity: 0.25 });

  const plasterTex = new THREE.CanvasTexture(noiseCanvas(512, 512, '#a97a52', ['#8a5c38', '#c39467', '#7a4e2e', '#b58558'], 900, 0.09));
  plasterTex.colorSpace = THREE.SRGBColorSpace; plasterTex.wrapS = plasterTex.wrapT = THREE.RepeatWrapping; plasterTex.repeat.set(2, 1.4);
  const plaster = new THREE.MeshStandardMaterial({ map: plasterTex, roughness: 0.95 });

  const floorC = document.createElement('canvas'); floorC.width = floorC.height = 256;
  {
    const g = floorC.getContext('2d');
    g.fillStyle = '#e9dcc0'; g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#17110f'; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128);
    for (let i = 0; i < 900; i++) { g.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.07)'; g.fillRect(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 6, 1); }
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2; g.strokeRect(0, 0, 128, 128); g.strokeRect(128, 128, 128, 128); g.strokeRect(128, 0, 128, 128); g.strokeRect(0, 128, 128, 128);
  }
  const floorTex = new THREE.CanvasTexture(floorC);
  floorTex.colorSpace = THREE.SRGBColorSpace; floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(9, 9);
  floorTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const floorMat = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.38, metalness: 0.02 });

  /* ---------------- lights ---------------- */
  const hemi = new THREE.HemisphereLight('#ffffff', '#333333', 0.5); scene.add(hemi);
  const ambient = new THREE.AmbientLight('#ffffff', 0.5); scene.add(ambient);
  const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = !lite;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 60 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4;
  sun.target.position.set(0, 0, 0);
  scene.add(sun, sun.target);

  /* ---------------- room shell ---------------- */
  // floor slab + tiles
  add(BOX(12.6, 0.5, 12.6), woodDark, 0, -0.26, 0, root, false);
  const floor = add(new THREE.PlaneGeometry(12.2, 12.2), floorMat, 0, 0.002, 0, root, false);
  floor.rotation.x = -Math.PI / 2;

  // back wall (z = -6)
  add(BOX(12.6, 6.4, 0.3), plaster, 0, 3.2, -6.15);
  // left wall (x = -6) with a window opening: z -3.8..0.6, y 1.5..5.0
  const WZ0 = -3.8, WZ1 = 0.6, WY0 = 1.5, WY1 = 5.0;
  add(BOX(0.3, 6.4, 2.6), plaster, -6.15, 3.2, -6.3 + 1.3 - 0.0);                       // z -6.3..-3.7
  add(BOX(0.3, 6.4, 5.8), plaster, -6.15, 3.2, 0.5 + 2.9);                              // z 0.5..6.3
  add(BOX(0.3, WY0, WZ1 - WZ0 + 0.2), plaster, -6.15, WY0 / 2, (WZ0 + WZ1) / 2);        // below
  add(BOX(0.3, 6.4 - WY1, WZ1 - WZ0 + 0.2), plaster, -6.15, WY1 + (6.4 - WY1) / 2, (WZ0 + WZ1) / 2); // above

  // wainscot panels (dark wood, lower half of walls)
  add(BOX(12.0, 1.4, 0.12), woodDark, 0, 0.7, -5.94, root, false);
  add(BOX(12.0, 0.09, 0.2), woodMid, 0, 1.42, -5.9, root, false);
  for (let x = -5.4; x <= 5.4; x += 1.2) add(BOX(0.07, 1.1, 0.04), woodMid, x, 0.7, -5.86, root, false);
  const sideWain = add(BOX(0.12, 1.4, 12.0), woodDark, -5.94, 0.7, 0, root, false);
  add(BOX(0.2, 0.09, 12.0), woodMid, -5.9, 1.42, 0, root, false);
  for (let z = -5.4; z <= 5.4; z += 1.2) if (z < WZ0 - 0.3 || z > WZ1 + 0.3 || true) add(BOX(0.04, 1.1, 0.07), woodMid, -5.86, 0.7, z, root, false);

  // window frame + mullions (these cast the window-shaped shadows on the floor)
  const winFrame = new THREE.Group(); root.add(winFrame);
  const wcz = (WZ0 + WZ1) / 2, ww = WZ1 - WZ0, wh = WY1 - WY0, wcy = (WY0 + WY1) / 2;
  add(BOX(0.22, 0.14, ww + 0.3), woodMid, -5.95, WY0 - 0.04, wcz, winFrame);               // sill
  add(BOX(0.16, 0.14, ww + 0.2), woodMid, -5.95, WY1 + 0.02, wcz, winFrame);               // head
  add(BOX(0.16, wh, 0.12), woodMid, -5.95, wcy, WZ0, winFrame);
  add(BOX(0.16, wh, 0.12), woodMid, -5.95, wcy, WZ1, winFrame);
  for (let i = 1; i < 3; i++) add(BOX(0.1, wh, 0.07), woodMid, -5.95, wcy, WZ0 + (ww * i) / 3, winFrame);
  for (let j = 1; j < 3; j++) add(BOX(0.1, 0.07, ww), woodMid, -5.95, WY0 + (wh * j) / 3, wcz, winFrame);

  /* outside: sky + skyline silhouettes */
  const skyMat = new THREE.ShaderMaterial({
    uniforms: { uTop: { value: new THREE.Color() }, uBot: { value: new THREE.Color() } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 uTop;\nuniform vec3 uBot;\nvarying vec2 vUv;\nvoid main(){\n vec3 c = mix(uBot, uTop, smoothstep(0.05, 1.0, vUv.y));\n gl_FragColor = vec4(c, 1.0);\n#include <colorspace_fragment>\n}',
    toneMapped: false,
  });
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(26, 16), skyMat);
  sky.rotation.y = Math.PI / 2; sky.position.set(-14, 4, -1.5); root.add(sky);
  const bldMat = new THREE.MeshBasicMaterial({ color: '#2a1810', toneMapped: false });
  const rng = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const winDots = [];
  for (let i = 0; i < 11; i++) {
    const w = 1.2 + rng() * 1.6, h = 1.6 + rng() * 1.6, z = -9 + i * 1.5 + (rng() - 0.5);
    const b = new THREE.Mesh(BOX(1, h, w), bldMat); b.position.set(-11 - rng() * 1.5, h / 2 - 1.6, z); root.add(b);
    for (let k = 0; k < 5; k++) winDots.push([b.position.x + 0.52, b.position.y - h / 2 + 0.6 + rng() * (h - 1), z + (rng() - 0.5) * (w - 0.4)]);
  }
  const winMat = new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0, toneMapped: false });
  const winInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.22, 0.28), winMat, winDots.length);
  winDots.forEach((p, i) => { const m = new THREE.Matrix4().makeRotationY(Math.PI / 2); m.setPosition(p[0] + 1.2, p[1], p[2]); winInst.setMatrixAt(i, m); });
  root.add(winInst);

  // light shaft through the window (additive sheet)
  const shaftC = document.createElement('canvas'); shaftC.width = 256; shaftC.height = 256;
  {
    const g = shaftC.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    g.globalCompositeOperation = 'destination-in';
    for (let i = 0; i < 9; i++) { const x = (i / 9) * 256 + Math.random() * 12; const w = 6 + Math.random() * 26; const lg = g.createLinearGradient(x, 0, x + w, 0); lg.addColorStop(0, 'rgba(0,0,0,0)'); lg.addColorStop(0.5, `rgba(0,0,0,${0.35 + Math.random() * 0.6})`); lg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = lg; g.fillRect(x, 0, w, 256); }
  }
  const shaftTex = new THREE.CanvasTexture(shaftC);
  const shaftMat = new THREE.MeshBasicMaterial({ map: shaftTex, color: '#ffd9a0', transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const shafts = [];
  for (let s = 0; s < 2; s++) {
    const g = new THREE.BufferGeometry();
    const dz = s * 0.5;
    const v = new Float32Array([-5.9, WY1, WZ0, -5.9, WY1, WZ1, -0.6, 0.02, WZ1 + 0.9 + dz, -0.6, 0.02, WZ0 + 0.9 + dz]);
    g.setAttribute('position', new THREE.BufferAttribute(v, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 1, 1, 1, 1, 0, 0, 0]), 2));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    const m = new THREE.Mesh(g, shaftMat); m.renderOrder = 5; m.position.z = s * 0.15; root.add(m); shafts.push(m);
  }

  /* ---------------- counter + shelves ---------------- */
  const counter = new THREE.Group(); root.add(counter);
  add(BOX(5.8, 1.15, 1.5), woodMid, 3.1, 0.575, -5.1, counter);
  add(BOX(6.0, 0.1, 1.68), marble, 3.1, 1.2, -5.1, counter);
  for (let i = 0; i < 6; i++) add(BOX(0.8, 0.8, 0.04), woodDark, 0.65 + i * 0.95, 0.62, -4.33, counter, false);
  add(CYL(0.035, 0.035, 5.7, 12), brass, 3.1, 0.18, -4.28, counter, false).rotation.z = Math.PI / 2;

  // jars with khari / biscuits
  const jarFill = ['#d9a85a', '#c98a3c', '#e2b86d', '#b97a38', '#d6a04e'];
  for (let i = 0; i < 5; i++) {
    const x = 0.7 + i * 0.52;
    add(CYL(0.17, 0.17, 0.42, 20), glassMat, x, 1.46, -4.95, counter, false);
    add(CYL(0.14, 0.14, 0.3, 16), std(jarFill[i], { roughness: 0.85 }), x, 1.38, -4.95, counter, false);
    add(CYL(0.12, 0.12, 0.06, 16), steel, x, 1.7, -4.95, counter, false);
  }
  // pastry case
  const caseG = new THREE.Group(); caseG.position.set(4.7, 1.25, -5.0); counter.add(caseG);
  add(BOX(1.5, 0.7, 0.8), glassMat, 0, 0.35, 0, caseG, false);
  add(BOX(1.5, 0.04, 0.8), woodDark, 0, 0.03, 0, caseG, false);
  add(BOX(1.5, 0.02, 0.8), steel, 0, 0.38, 0, caseG, false);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) {
    const b = add(new THREE.SphereGeometry(0.1, 16, 12), i % 3 === 0 ? bunDark : bunMat, -0.55 + i * 0.22, 0.12 + r * 0.36, r ? 0.12 : -0.1, caseG, false);
    b.scale.set(1, 0.7, 1);
  }
  // kettle + glasses
  const kettle = new THREE.Group(); kettle.position.set(1.7, 1.25, -5.2); counter.add(kettle);
  const kl = new THREE.LatheGeometry([[0.0, 0], [0.2, 0], [0.26, 0.08], [0.27, 0.22], [0.2, 0.34], [0.12, 0.4], [0.0, 0.4]].map((p) => new THREE.Vector2(p[0], p[1])), 28);
  add(kl, steel, 0, 0, 0, kettle);
  add(CYL(0.02, 0.05, 0.22, 10), steel, 0.3, 0.26, 0, kettle).rotation.z = -0.9;
  add(new THREE.TorusGeometry(0.16, 0.02, 8, 20, Math.PI), woodDark, 0, 0.4, 0, kettle).rotation.z = 0;
  for (let i = 0; i < 4; i++) {
    const gx = 2.35 + i * 0.2;
    add(CYL(0.055, 0.045, 0.13, 14), glassMat, gx, 1.31, -4.75, counter, false);
    add(CYL(0.047, 0.04, 0.09, 12), teaMat, gx, 1.29, -4.75, counter, false);
  }
  // register-ish bell
  add(new THREE.SphereGeometry(0.07, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), brass, 0.45, 1.25, -4.6, counter, false);

  // shelves behind the counter
  const tinCols = ['#a5361f', '#d49a2a', '#2f5d3c', '#c9a46a', '#7a2a1c'];
  for (const [sy, sx0] of [[2.35, 0.5], [3.2, 0.5]]) {
    add(BOX(5.6, 0.08, 0.45), woodMid, 3.2, sy, -5.72);
    for (let i = 0; i < 9; i++) {
      const x = sx0 + 0.3 + i * 0.6;
      if (i % 2) { add(CYL(0.13, 0.13, 0.34, 16), glassMat, x, sy + 0.21, -5.72, root, false); add(CYL(0.1, 0.1, 0.24, 12), std(jarFill[i % 5], { roughness: 0.9 }), x, sy + 0.17, -5.72, root, false); }
      else add(CYL(0.12, 0.12, 0.3, 16), std(tinCols[(i / 2) | 0 % 5] || '#a5361f', { roughness: 0.5, metalness: 0.4 }), x, sy + 0.19, -5.72);
    }
  }
  add(BOX(0.06, 1.9, 0.4), woodMid, 0.35, 2.85, -5.72); add(BOX(0.06, 1.9, 0.4), woodMid, 6.0, 2.85, -5.72);

  /* neon sign */
  const neonC = document.createElement('canvas'); neonC.width = 1024; neonC.height = 256;
  const neonTex = new THREE.CanvasTexture(neonC); neonTex.colorSpace = THREE.SRGBColorSpace;
  async function drawNeon() {
    try { await document.fonts.load('italic 600 150px Fraunces'); } catch (e) { /* ignore */ }
    const g = neonC.getContext('2d'); g.clearRect(0, 0, 1024, 256);
    g.font = 'italic 600 168px Fraunces, Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = '#ff7a1a'; g.shadowBlur = 46; g.fillStyle = '#ff9a3c'; g.fillText('Maska Lane', 512, 136);
    g.shadowBlur = 18; g.fillText('Maska Lane', 512, 136);
    g.shadowBlur = 0; g.fillStyle = '#fff2d8'; g.fillText('Maska Lane', 512, 136);
    neonTex.needsUpdate = true;
  }
  const neonMat = new THREE.MeshBasicMaterial({ map: neonTex, transparent: true, opacity: 0, toneMapped: false, depthWrite: false });
  const neonPlane = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.15), neonMat); neonPlane.position.set(3.2, 4.7, -5.9); root.add(neonPlane);
  add(BOX(4.9, 1.3, 0.05), std('#150a07', { roughness: 0.9 }), 3.2, 4.7, -5.95, root, false);
  const neonLight = new THREE.PointLight('#ff7a1a', 0, 9, 2); neonLight.position.set(3.2, 4.4, -4.6); root.add(neonLight);

  // clock + frames on back wall (left part)
  add(CYL(0.42, 0.42, 0.08, 32), std('#f3ead6'), -3.2, 4.0, -5.9).rotation.x = Math.PI / 2;
  add(BOX(0.04, 0.3, 0.02), woodDark, -3.2, 4.08, -5.84, root, false);
  add(BOX(0.03, 0.22, 0.02), woodDark, -3.12, 4.0, -5.84, root, false).rotation.z = 1.2;
  for (const [x, y, w, h] of [[-4.9, 3.2, 0.9, 1.15], [-4.9, 4.55, 0.9, 0.8], [-1.6, 3.5, 0.8, 1.0]]) {
    add(BOX(w + 0.12, h + 0.12, 0.06), woodDark, x, y, -5.92, root, false);
    add(BOX(w, h, 0.02), std('#d9c9a8', { roughness: 0.9 }), x, y, -5.88, root, false);
    add(BOX(w * 0.6, h * 0.6, 0.02), std('#8a5c38', { roughness: 0.9 }), x, y, -5.86, root, false);
  }

  /* ---------------- furniture ---------------- */
  function chair(x, z, face) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = face; root.add(g);
    add(CYL(0.24, 0.24, 0.05, 24), woodLight, 0, 0.5, 0, g);
    for (const [lx, lz] of [[0.16, 0.16], [-0.16, 0.16], [0.16, -0.16], [-0.16, -0.16]]) add(CYL(0.018, 0.014, 0.5, 8), woodMid, lx, 0.25, lz, g, false);
    const back = add(new THREE.TorusGeometry(0.24, 0.016, 8, 28, Math.PI), woodMid, 0, 0.52, -0.2, g); back.rotation.z = 0; back.scale.set(1, 1.5, 1);
    const inner = add(new THREE.TorusGeometry(0.15, 0.012, 8, 24, Math.PI), woodMid, 0, 0.55, -0.2, g, false); inner.scale.set(1, 1.2, 1);
    add(CYL(0.012, 0.012, 0.26, 6), woodMid, 0.2, 0.65, -0.2, g, false);
    add(CYL(0.012, 0.012, 0.26, 6), woodMid, -0.2, 0.65, -0.2, g, false);
    return g;
  }
  function table(x, z, chairs) {
    const g = new THREE.Group(); g.position.set(x, 0, z); root.add(g);
    add(CYL(0.62, 0.62, 0.06, 36), marble, 0, 0.78, 0, g);
    add(CYL(0.065, 0.085, 0.72, 14), woodDark, 0, 0.4, 0, g);
    add(CYL(0.3, 0.34, 0.05, 20), woodDark, 0, 0.03, 0, g);
    for (const a of chairs) { const dx = Math.sin(a) * 0.95, dz = Math.cos(a) * 0.95; chair(x + dx, z + dz, Math.atan2(-dx, -dz)); }
    return g;
  }
  function glass(parent, x, y, z, steaming) {
    add(CYL(0.055, 0.045, 0.13, 16), glassMat, x, y + 0.065, z, parent, false);
    add(CYL(0.048, 0.04, 0.1, 14), teaMat, x, y + 0.055, z, parent, false);
    return new THREE.Vector3(x, y + 0.135, z);
  }
  function plateWithBun(parent, x, y, z) {
    add(CYL(0.17, 0.15, 0.02, 24), steel, x, y + 0.01, z, parent, false);
    const b = add(new THREE.SphereGeometry(0.1, 18, 12), bunMat, x, y + 0.085, z, parent, false); b.scale.set(1.25, 0.72, 1);
    add(BOX(0.12, 0.025, 0.09), butterMat, x, y + 0.095, z, parent, false);
    return new THREE.Vector3(x, y + 0.18, z);
  }
  const tA = table(-4.5, -1.5, [Math.PI / 2, Math.PI * 0.95]);
  const hsGlass = glass(tA, 0.12, 0.81, -0.05);
  const hsBun = plateWithBun(tA, -0.2, 0.81, 0.12);
  hsGlass.add(tA.position); hsBun.add(tA.position);
  const tB = table(-1.0, 2.4, [Math.PI * 0.2, Math.PI * 1.15, Math.PI * 1.6]);
  glass(tB, 0.0, 0.81, 0.15); plateWithBun(tB, 0.18, 0.81, -0.12);
  const tC = table(2.6, 1.2, [Math.PI * 0.4, Math.PI * 1.3]);
  glass(tC, -0.05, 0.81, 0.0);
  const tD = table(4.6, 3.6, [Math.PI * 0.8, Math.PI * 1.7, Math.PI * 0.2]);
  plateWithBun(tD, 0.0, 0.81, 0.1);
  // plant for depth
  add(CYL(0.28, 0.2, 0.42, 14), std('#7a3a22'), 5.3, 0.21, -3.0); const leaves = new THREE.Group(); leaves.position.set(5.3, 0.42, -3.0); root.add(leaves);
  for (let i = 0; i < 9; i++) { const l = add(new THREE.SphereGeometry(0.16, 8, 6), std('#2f5d3c', { roughness: 0.8 }), 0, 0.4 + (i % 3) * 0.22, 0, leaves, false); l.scale.set(0.5, 1.4, 0.3); l.position.x = Math.cos(i * 0.7) * 0.2; l.position.z = Math.sin(i * 0.7) * 0.2; l.rotation.z = Math.cos(i) * 0.5; l.rotation.x = Math.sin(i) * 0.5; }

  /* ---------------- pendant lamps ---------------- */
  const lamps = [];
  const shadeGeo = new THREE.LatheGeometry([[0.05, 0], [0.12, 0.02], [0.3, 0.22], [0.36, 0.34], [0.33, 0.34], [0.27, 0.22], [0.1, 0.05]].map((p) => new THREE.Vector2(p[0], p[1])), 28);
  const shadeMat = new THREE.MeshStandardMaterial({ color: '#ffb35a', emissive: '#ff9a2a', emissiveIntensity: 1.2, roughness: 0.4, side: THREE.DoubleSide });
  const bulbMat = new THREE.MeshBasicMaterial({ color: '#fff0c8', toneMapped: false });
  for (const [x, z, drop, phase] of [[-3.6, -2.2, 1.9, 0.2], [0.4, 0.6, 2.3, 1.6], [5.0, -1.4, 2.0, 3.1]]) {
    const pivot = new THREE.Group(); pivot.position.set(x, 6.4, z); root.add(pivot);
    add(CYL(0.012, 0.012, drop, 6), std('#1a0f0a'), 0, -drop / 2, 0, pivot, false);
    const lamp = new THREE.Group(); lamp.position.y = -drop; pivot.add(lamp);
    add(shadeGeo, shadeMat, 0, -0.34, 0, lamp, false);
    add(new THREE.SphereGeometry(0.07, 12, 10), bulbMat, 0, -0.12, 0, lamp, false);
    const pl = new THREE.PointLight('#ffb25a', 0, 11, 1.8); pl.position.set(0, -0.3, 0); lamp.add(pl);
    lamps.push({ pivot, pl, phase });
  }

  /* ---------------- particles ---------------- */
  const steamOrigins = [hsGlass, new THREE.Vector3(1.7, 1.67, -5.2), new THREE.Vector3(2.6 - 0.05, 0.945 + 0.0, 1.2), new THREE.Vector3(-1.0, 0.95, 2.55)];
  const PER = lite ? 9 : 16;
  const sGeo = new THREE.BufferGeometry();
  const sPos = new Float32Array(steamOrigins.length * PER * 3), sOri = new Float32Array(steamOrigins.length * PER * 3), sSeed = new Float32Array(steamOrigins.length * PER);
  steamOrigins.forEach((o, e) => { for (let i = 0; i < PER; i++) { const k = e * PER + i; sOri.set([o.x, o.y, o.z], k * 3); sSeed[k] = i / PER + (e * 0.137) % 1; } });
  sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  sGeo.setAttribute('origin', new THREE.BufferAttribute(sOri, 3));
  sGeo.setAttribute('seed', new THREE.BufferAttribute(sSeed, 1));
  const steamMat = new THREE.ShaderMaterial({ uniforms: { uTime: { value: 0 }, uScale: { value: 1 }, uSpeed: { value: 0.16 } }, vertexShader: SOFT_PARTICLE_VS, fragmentShader: SOFT_PARTICLE_FS, transparent: true, depthWrite: false });
  const steam = new THREE.Points(sGeo, steamMat); steam.frustumCulled = false; root.add(steam);

  // dust motes in the window light
  let dust = null;
  const dustMat = new THREE.PointsMaterial({ color: '#fff0cf', size: 0.05, transparent: true, opacity: 0, depthWrite: false, sizeAttenuation: true, blending: THREE.AdditiveBlending });
  if (!lite) {
    const n = 110, dp = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) dp.set([-5.5 + rng() * 5, 0.4 + rng() * 4, -3.6 + rng() * 4.6], i * 3);
    const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
    dust = new THREE.Points(dg, dustMat); root.add(dust);
  }

  /* ---------------- state ---------------- */
  const cols = {}; for (const k of Object.keys(TOD)) { cols[k] = {}; for (const [n, v] of Object.entries(TOD[k])) cols[k][n] = typeof v === 'string' ? new THREE.Color(v) : v; }
  const tmpA = new THREE.Color();
  const cur = { skyTop: new THREE.Color(), skyBot: new THREE.Color(), sun: new THREE.Color(), amb: new THREE.Color(), hemiSky: new THREE.Color(), hemiGnd: new THREE.Color() };

  let target = 0, prog = 0, px = 0, py = 0, tpx = 0, tpy = 0, running = false, visible = true, dirty = true, introT = -1, introStart = 0;
  let w = 1, h = 1; const clock = new THREE.Clock(); let elapsed = 0;
  const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(), tmpV = new THREE.Vector3();
  const hotspots = [{ id: 'chai', v: hsGlass, el: null }, { id: 'bun', v: hsBun, el: null }];
  let bgCb = null;

  function segment(p) {
    let i = 0; while (i < STOPS.length - 2 && p > STOPS[i + 1].p) i++;
    const a = STOPS[i], b = STOPS[i + 1];
    return [a, b, smooth(clamp((p - a.p) / (b.p - a.p), 0, 1))];
  }
  function blendTod(a, b, t) {
    const A = cols[a], B = cols[b];
    for (const k of Object.keys(cur)) cur[k].copy(A[k]).lerp(B[k], t);
    const f = (n) => lerp(A[n], B[n], t);
    return { sunI: f('sunI'), elev: f('elev'), ambI: f('ambI'), hemiI: f('hemiI'), lamp: f('lamp'), neon: f('neon'), bld: f('bld'), win: f('win'), exp: f('exp') };
  }

  function apply(dt) {
    const [a, b, t] = segment(prog);
    const v = blendTod(a.tod, b.tod, t);
    skyMat.uniforms.uTop.value.copy(cur.skyTop); skyMat.uniforms.uBot.value.copy(cur.skyBot);
    bldMat.color.copy(cur.skyBot).multiplyScalar(0.25).lerp(new THREE.Color('#150c0a'), v.bld);
    winMat.opacity = v.win * 0.9;
    const e = (v.elev * Math.PI) / 180;
    sun.position.set(-Math.cos(e) * 18, Math.sin(e) * 18, 3);
    sun.color.copy(cur.sun); sun.intensity = v.sunI * 1.0;
    ambient.color.copy(cur.amb); ambient.intensity = v.ambI;
    hemi.color.copy(cur.hemiSky); hemi.groundColor.copy(cur.hemiGnd); hemi.intensity = v.hemiI;
    renderer.toneMappingExposure = v.exp;
    shaftMat.color.copy(cur.sun); shaftMat.opacity = clamp(v.sunI / 3, 0, 1) * 0.75 * (v.win > 0.8 ? 0.5 : 1);
    dustMat.opacity = clamp(v.sunI / 3, 0, 1) * 0.55;

    // intro: lamps + neon warm up with a flicker
    let intro = 1, flick = 1;
    if (introT >= 0) {
      const k = clamp((elapsed - introStart) / 2.2, 0, 1);
      intro = smooth(k);
      const n = Math.sin(elapsed * 60) * Math.sin(elapsed * 23.7);
      flick = k < 0.75 ? (n > 0.15 ? 1 : 0.1) * smooth(k / 0.75) : 1;
      if (k >= 1) introT = -2;
    } else if (introT === -1) { intro = 0; flick = 0; }
    const lampBase = v.lamp * intro;
    lamps.forEach((L, i) => {
      L.pl.intensity = lampBase * 7.5;
      shadeMat.emissiveIntensity = 0.25 + lampBase * 1.1;
      L.pivot.rotation.z = Math.sin(elapsed * 0.9 + L.phase) * 0.035 * (reduced ? 0 : 1);
      L.pivot.rotation.x = Math.cos(elapsed * 0.7 + L.phase * 1.7) * 0.028 * (reduced ? 0 : 1);
    });
    const nOn = v.neon * flick;
    neonMat.opacity = clamp(nOn, 0, 1); neonLight.intensity = nOn * 9;
    steamMat.uniforms.uTime.value = elapsed;
    steamMat.uniforms.uScale.value = (renderer.domElement.height / 2) / Math.tan((camera.fov * Math.PI) / 360) * 0.0075;

    // camera path
    const ca = CAMS[a.cam], cb = CAMS[b.cam];
    camPos.set(lerp(ca.pos[0], cb.pos[0], t), lerp(ca.pos[1], cb.pos[1], t), lerp(ca.pos[2], cb.pos[2], t));
    camLook.set(lerp(ca.look[0], cb.look[0], t), lerp(ca.look[1], cb.look[1], t), lerp(ca.look[2], cb.look[2], t));
    const ox = lerp(ca.ox, cb.ox, t), oy = lerp(ca.oy, cb.oy, t), oyp = lerp(ca.oyp ?? -0.14, cb.oyp ?? -0.14, t);
    const drift = reduced ? 0 : 1;
    camPos.x += Math.sin(elapsed * 0.17) * 0.35 * drift + px * 0.7;
    camPos.y += Math.sin(elapsed * 0.23 + 1) * 0.18 * drift + py * 0.35;
    camPos.z += Math.cos(elapsed * 0.13) * 0.3 * drift;
    const aspect0 = w / h;
    if (aspect0 < 0.85) { const zp = lerp(ca.zp ?? 1.3, cb.zp ?? 1.3, t); camPos.sub(camLook).multiplyScalar(zp).add(camLook); }
    camera.position.copy(camPos); camera.lookAt(camLook);
    const portrait = w / h < 0.85;
    const aspect = w / h;
    camera.fov = portrait ? 2 * Math.atan(Math.tan((28 * Math.PI) / 360) * Math.min(2.0, 1 / aspect * 0.8)) * (180 / Math.PI) : 28;
    camera.aspect = aspect;
    const fx = portrait ? ox * 0.0 : ox, fy = portrait ? oyp : oy;
    camera.setViewOffset(w, h, -fx * w, -fy * h, w, h);
    camera.updateProjectionMatrix();
    if (bgCb) bgCb(cur.skyBot, cur.skyTop, v);
  }

  function project() {
    for (const hs of hotspots) {
      if (!hs.el) continue;
      tmpV.copy(hs.v).project(camera);
      const x = (tmpV.x * 0.5 + 0.5) * w, y = (-tmpV.y * 0.5 + 0.5) * h;
      hs.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      hs.el.dataset.behind = tmpV.z > 1 ? '1' : '0';
    }
  }

  function frame() {
    if (!running) return;
    requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!reduced || dirty) elapsed += reduced ? 0 : dt;
    const d = target - prog;
    if (Math.abs(d) > 0.0002) { prog += d * Math.min(1, dt * 5.5); dirty = true; }
    px += (tpx - px) * Math.min(1, dt * 3); py += (tpy - py) * Math.min(1, dt * 3);
    if (!visible) return;
    if (reduced && !dirty && introT !== -2 && introT !== -1) return;
    apply(dt); project();
    renderer.render(scene, camera);
    dirty = false;
  }

  /* ---------------- public api ---------------- */
  const api = {
    hotspots,
    set onBackground(fn) { bgCb = fn; },
    setProgress(p) { target = clamp(p, 0, 1); dirty = true; },
    setPointer(x, y) { tpx = clamp(x, -1, 1); tpy = clamp(y, -1, 1); },
    setVisible(v) { visible = v; if (v) dirty = true; },
    resize(nw, nh) { w = Math.max(1, nw); h = Math.max(1, nh); renderer.setSize(w, h, false); dirty = true; },
    intro() { introT = 0; introStart = elapsed; dirty = true; },
    start() { if (running) return; running = true; clock.start(); frame(); },
    jump(p) { target = prog = clamp(p, 0, 1); dirty = true; },
    forceFrame() { elapsed += 0.016; apply(0.016); project(); renderer.render(scene, camera); },
  };
  drawNeon();
  return api;
}
