// Hero scene: the real Chaput profile trees (same GLB files as the app) with
// cloth çaput strips tied to the canopy, moving in the wind.
import * as THREE from 'three';
import { GLTFLoader } from '/assets/home/vendor/three/addons/loaders/GLTFLoader.js';

const stage = document.getElementById('stage');
const canvas = document.getElementById('tree');
const card = document.getElementById('stage-card');
const cardText = card ? card.querySelector('span') : null;
const cardFace = card ? card.querySelector('img') : null;
const pill = document.querySelector('.stage__ui .pill');
const pillText = pill ? pill.querySelector('span') : null;
const pillBtn = pill ? pill.querySelector('b') : null;
const pillPlaceholder = pillText ? pillText.textContent : '';
const data = window.__chaputHome || { cards: [], trees: [] };
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isPhone = window.matchMedia('(max-width: 960px)').matches;

const CLOTH = ['#e8402e', '#ffffff', '#2f6bff', '#f4b400', '#ff4d8d', '#22c55e', '#ffffff', '#e8402e'];
const PAINT = ['#e48fb4', '#8e6cc9', '#4fb3e0', '#f4b400', '#7fd36a', '#ff6a4d'];
const FACES = ['/assets/home/avatars/w1.png', '/assets/home/avatars/w2.png', '/assets/home/avatars/m2.png', '/assets/home/avatars/w4.png', '/assets/home/avatars/m1.png', '/assets/home/avatars/w3.png'];

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (_) {
  stage.classList.add('no-webgl');
}

if (renderer) start();

function start() {
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 60);
  const lookAt = new THREE.Vector3(0, 1.32, 0);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x6b5a4a, 1.35));
  const sun = new THREE.DirectionalLight(0xfff3e4, 2.1);
  sun.position.set(2.5, 5, 3.5);
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0xffffff, 0.6);
  rim.position.set(-3, 2, -2.5);
  scene.add(rim);

  // Soft contact shadow under the trunk.
  const shadowTex = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, 'rgba(0,0,0,0.32)');
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.002;
  scene.add(shadow);

  const pivot = new THREE.Group();
  scene.add(pivot);

  // ---------- wind cloth ----------
  const clothGeo = new THREE.PlaneGeometry(0.075, 0.44, 1, 12);
  clothGeo.translate(0, -0.22, 0);
  const windU = { uTime: { value: 0 }, uWind: { value: 1 } };
  function clothMaterial(color, phase) {
    return new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: {
        uTime: windU.uTime,
        uWind: windU.uWind,
        uColor: { value: new THREE.Color(color) },
        uPhase: { value: phase },
      },
      vertexShader: `
        uniform float uTime; uniform float uWind; uniform float uPhase;
        varying float vT; varying float vShade;
        void main() {
          vec3 p = position;
          float t = clamp(-p.y / 0.44, 0.0, 1.0);
          float w = sin(uTime * 2.4 + uPhase + t * 5.0) * 0.06 + sin(uTime * 4.1 + uPhase * 1.7 + t * 9.0) * 0.018;
          p.z += w * pow(t, 1.25) * uWind;
          p.x += sin(uTime * 1.3 + uPhase) * 0.03 * t * uWind;
          vT = t;
          vShade = 0.82 + 0.18 * sin(uTime * 2.4 + uPhase + t * 5.0 + 1.2);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: `
        uniform vec3 uColor; varying float vT; varying float vShade;
        void main() {
          vec3 c = uColor * vShade * (1.0 - vT * 0.12);
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    });
  }

  const knotGeo = new THREE.SphereGeometry(0.03, 12, 10);
  const glowTex = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, 'rgba(255,255,255,1)');
    grd.addColorStop(0.35, 'rgba(255,255,255,0.55)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();

  // ---------- falling leaves ----------
  const leafGeo = new THREE.BufferGeometry();
  leafGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.06, 0, -0.032, 0, 0, 0, -0.06, 0, 0.032, 0, 0], 3));
  leafGeo.setIndex([0, 1, 2, 0, 2, 3]);
  const leafMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.9 });
  const LEAF_N = reduced ? 0 : (isPhone ? 16 : 30);
  const leavesFx = new THREE.InstancedMesh(leafGeo, leafMat, Math.max(1, LEAF_N));
  leavesFx.count = LEAF_N;
  leavesFx.frustumCulled = false;
  scene.add(leavesFx);
  const leafState = [];
  let lseed = 3;
  const lrnd = () => ((lseed = (lseed * 16807) % 2147483647) / 2147483647);
  const spawnLeaf = (l, anywhere) => {
    const a = lrnd() * Math.PI * 2, r = 0.25 + lrnd() * 1.0;
    l.x = Math.cos(a) * r; l.z = Math.sin(a) * r * 0.8;
    l.y = anywhere ? 0.2 + lrnd() * 2.6 : 1.8 + lrnd() * 1.1;
    l.vy = 0.16 + lrnd() * 0.16; l.ph = lrnd() * 10; l.sp = 0.6 + lrnd() * 1.6; l.s = 0.7 + lrnd() * 0.7;
    l.drift = 0.25 + lrnd() * 0.5;
  };
  for (let i = 0; i < LEAF_N; i += 1) { const l = {}; spawnLeaf(l, true); leafState.push(l); leavesFx.setColorAt(i, new THREE.Color().setScalar(0.8 + lrnd() * 0.35)); }
  const leafColor = (id) => { const tr = (data.trees || []).find((x) => x.id === id); if (tr) leafMat.color.set(tr.leaf); };
  const dummy = new THREE.Object3D();
  function stepLeaves(dt, t) {
    for (let i = 0; i < LEAF_N; i += 1) {
      const l = leafState[i];
      l.y -= l.vy * dt;
      l.x += Math.sin(t * 0.9 + l.ph) * 0.12 * dt + l.drift * 0.05 * dt;
      if (l.y < 0.03) spawnLeaf(l, false);
      const fade = Math.min(1, l.y / 0.35);
      dummy.position.set(l.x + Math.sin(t * 1.3 + l.ph) * 0.12, l.y, l.z);
      dummy.rotation.set(t * l.sp + l.ph, t * l.sp * 0.7, Math.sin(t + l.ph) * 1.2);
      dummy.scale.setScalar(l.s * fade * (pivot.scale.x));
      dummy.updateMatrix();
      leavesFx.setMatrixAt(i, dummy.matrix);
    }
    leavesFx.instanceMatrix.needsUpdate = true;
  }

  // ---------- tree loading ----------
  const loader = new GLTFLoader();
  const cache = new Map();
  let current = null; // { root, leavesMat, nodes: [] }
  let currentId = data.start || 2;
  let tint = new THREE.Color('#ffffff');
  let tintAmt = 0;
  let tintTarget = 0;
  const tintGoal = new THREE.Color('#ffffff');

  function loadTree(id) {
    if (cache.has(id)) return cache.get(id);
    const p = new Promise((resolve, reject) => {
      loader.load(`/assets/home/trees/tree_00${id}.glb`, (gltf) => resolve(gltf.scene), undefined, reject);
    });
    cache.set(id, p);
    return p;
  }

  function prepare(src) {
    const root = src.clone(true);
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const s = 2.5 / Math.max(size.y, size.x * 1.08, size.z * 1.08);
    root.scale.setScalar(s);
    box.setFromObject(root);
    const c = box.getCenter(new THREE.Vector3());
    root.position.x -= c.x;
    root.position.z -= c.z;
    root.position.y -= box.min.y;
    root.updateMatrixWorld(true);

    let leaves = null;
    root.traverse((o) => {
      if (!o.isMesh) return;
      if (/leaves/i.test(o.name) || (o.parent && /leaves/i.test(o.parent.name))) leaves = o;
    });

    let leavesMat = null;
    if (leaves) {
      leavesMat = leaves.material.clone();
      leavesMat.userData.uniforms = { uTint: { value: tint }, uTintAmt: { value: 0 } };
      leavesMat.onBeforeCompile = (shader) => {
        shader.uniforms.uTint = leavesMat.userData.uniforms.uTint;
        shader.uniforms.uTintAmt = leavesMat.userData.uniforms.uTintAmt;
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', '#include <common>\nuniform vec3 uTint; uniform float uTintAmt;')
          .replace('#include <map_fragment>', `#include <map_fragment>
            float lum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
            diffuseColor.rgb = mix(diffuseColor.rgb, uTint * (0.28 + lum * 1.45), uTintAmt);`);
      };
      leaves.material = leavesMat;
    }

    const nodes = leaves ? sampleNodes(leaves, root) : [];
    return { root, leavesMat, nodes };
  }

  // Pick spots on the outside of the canopy, spread out, the way the app places chaput nodes.
  function sampleNodes(mesh, root) {
    const geo = mesh.geometry;
    const pos = geo.attributes.position;
    const index = geo.index;
    const triCount = index ? index.count / 3 : pos.count / 3;
    const m = mesh.matrixWorld;
    const box = new THREE.Box3().setFromObject(mesh);
    const center = box.getCenter(new THREE.Vector3());
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
    const n = new THREE.Vector3(), out = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
    const picks = [];
    const want = isPhone ? 11 : 15;
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let tries = 0; tries < 4000 && picks.length < want; tries += 1) {
      const t = Math.floor(rnd() * triCount);
      const ia = index ? index.getX(t * 3) : t * 3;
      const ib = index ? index.getX(t * 3 + 1) : t * 3 + 1;
      const ic = index ? index.getX(t * 3 + 2) : t * 3 + 2;
      a.fromBufferAttribute(pos, ia).applyMatrix4(m);
      b.fromBufferAttribute(pos, ib).applyMatrix4(m);
      c.fromBufferAttribute(pos, ic).applyMatrix4(m);
      e1.subVectors(b, a); e2.subVectors(c, a);
      n.crossVectors(e1, e2).normalize();
      let u = rnd(), v = rnd();
      if (u + v > 1) { u = 1 - u; v = 1 - v; }
      const p = a.clone().addScaledVector(e1, u).addScaledVector(e2, v);
      out.subVectors(p, center);
      if (out.lengthSq() < 1e-6) continue;
      if (Math.abs(n.dot(out.clone().normalize())) < 0.45) continue;
      if (p.y < box.min.y + (box.max.y - box.min.y) * 0.18) continue;
      if (picks.some((q) => q.distanceTo(p) < 0.34)) continue;
      // Push slightly outward so knots sit on the surface.
      p.addScaledVector(out.normalize(), 0.015);
      picks.push(p);
    }

    return picks.map((p, i) => {
      const g = new THREE.Group();
      g.position.copy(p);
      const knot = new THREE.Mesh(knotGeo, new THREE.MeshBasicMaterial({ color: 0xffffff }));
      g.add(knot);
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, opacity: 0.9 }));
      glow.scale.setScalar(0.2);
      g.add(glow);
      const strips = new THREE.Group();
      const count = 1 + (i % 3 === 0 ? 1 : 0);
      for (let k = 0; k < count; k += 1) {
        const strip = new THREE.Mesh(clothGeo, clothMaterial(CLOTH[(i + k * 3) % CLOTH.length], i * 1.7 + k));
        strip.rotation.y = rnd() * Math.PI;
        strip.rotation.z = (k ? -1 : 1) * (0.12 + rnd() * 0.12);
        strip.scale.y = 0.8 + rnd() * 0.5;
        strips.add(strip);
      }
      g.add(strips);
      g.userData = { knot, glow, strips, born: 1, pulse: 0 };
      root.add(g);
      root.worldToLocal(g.position);
      g.scale.setScalar(1 / root.scale.x);
      return g;
    });
  }

  let swapT = 1; // 0..1 grow-in
  let swapping = false;

  async function showTree(id) {
    currentId = id;
    let src;
    try { src = await loadTree(id); } catch (_) { return; }
    if (id !== currentId) return;
    const next = prepare(src);
    const prev = current;
    if (prev) {
      swapping = true;
      const t0 = performance.now();
      await new Promise((res) => {
        const tick = () => {
          const k = Math.min(1, (performance.now() - t0) / 220);
          prev.root.scale.multiplyScalar(1); // keep
          pivot.scale.setScalar(1 - k * k * 0.9);
          if (k < 1) requestAnimationFrame(tick); else res();
        };
        tick();
      });
      pivot.remove(prev.root);
    }
    current = next;
    leafColor(id);
    pivot.add(next.root);
    pivot.scale.setScalar(0.1);
    swapT = 0;
    swapping = false;
    hideCard();
    if (tie.st !== 'idle' && tie.st !== 'typing') { tie.st = 'idle'; tie.at = performance.now() + 900; flyer.visible = false; }
    kick();
  }

  // ---------- framing ----------
  function resize() {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    const cap = isPhone ? 1.6 : 1.8;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Leave room at the bottom for the pill and colour swatches.
    const uiPx = isPhone ? 150 : 170;
    const usable = Math.max(0.45, 1 - uiPx / h);
    const fov = THREE.MathUtils.degToRad(camera.fov);
    const needH = 3.55 / usable;
    const needW = 3.2;
    const distH = needH / (2 * Math.tan(fov / 2));
    const distW = needW / (2 * Math.tan(fov / 2) * camera.aspect);
    baseDist = Math.max(distH, distW);
    lookAt.y = 1.3 - (1 - usable) * 1.9;
    camera.updateProjectionMatrix();
    kick();
  }
  let baseDist = 6;

  // ---------- interaction ----------
  let yaw = 0.4, yawVel = 0, dragging = false, lastX = 0, lastY = 0, dragDecided = false, dragIsH = false;
  canvas.addEventListener('pointerdown', (e) => {
    dragging = true; dragDecided = e.pointerType === 'mouse'; dragIsH = dragDecided;
    lastX = e.clientX; lastY = e.clientY;
    kick();
  });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    if (!dragDecided && Math.hypot(dx, dy) > 6) { dragDecided = true; dragIsH = Math.abs(dx) > Math.abs(dy); if (dragIsH) canvas.setPointerCapture?.(e.pointerId); }
    if (dragDecided && dragIsH) {
      yawVel = dx * 0.006;
      yaw += yawVel;
      lastX = e.clientX; lastY = e.clientY;
      kick();
    }
    if (dragDecided && !dragIsH) dragging = false;
  });
  let mx = 0, my = 0, pmx = 0, pmy = 0;
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    mx = (e.clientX / window.innerWidth) * 2 - 1;
    my = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });
  const endDrag = () => { dragging = false; };
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);

  // ---------- scroll scenes ----------
  let scene3 = 'hero';
  let userPaintedAt = 0;
  document.querySelectorAll('[data-scene]').forEach((el) => {
    new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { scene3 = el.getAttribute('data-scene'); kick(); }
        else if (scene3 === el.getAttribute('data-scene') && en.boundingClientRect.top > 0) { scene3 = 'hero'; }
      });
    }, { threshold: 0.45 }).observe(el);
  });

  window.addEventListener('chaput:tree', (e) => {
    if (e.detail.user) userPaintedAt = performance.now();
    tintTarget = 0;
    showTree(e.detail.id);
  });

  // ---------- floating chaput card ----------
  let cardNode = null, cardIdx = 0, nextCardAt = performance.now() + 1400, cardHideAt = 0;
  const v3 = new THREE.Vector3();
  function hideCard() { if (card) card.classList.remove('is-on'); cardNode = null; }
  function pickCardNode() {
    if (!current || !current.nodes.length) return null;
    const camDir = new THREE.Vector3().subVectors(camera.position, new THREE.Vector3(0, lookAt.y, 0)).normalize();
    const candidates = current.nodes.filter((n) => {
      n.getWorldPosition(v3);
      const dir = v3.clone().setY(0).normalize();
      return dir.dot(camDir.clone().setY(0).normalize()) > 0.35 && v3.y > 1.0;
    });
    if (!candidates.length) return null;
    return candidates[Math.floor(Math.random() * candidates.length)];
  }
  function placeCard() {
    if (!cardNode || !card) return;
    cardNode.getWorldPosition(v3);
    v3.project(camera);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const x = (v3.x * 0.5 + 0.5) * w;
    const y = (-v3.y * 0.5 + 0.5) * h;
    const maxX = w - Math.min(260, w * 0.7) - 8;
    card.style.left = `${Math.max(8, Math.min(maxX, x))}px`;
    const uiTop = h - (isPhone ? 150 : 170);
    card.style.top = `${Math.max(isPhone ? 64 : 112, Math.min(uiTop - 10, y))}px`;
  }

  // ---------- tie sequence: type a question in the pill, press +, the chaput flies to a branch ----------
  let tie = { st: 'idle', at: performance.now() + 1600, text: '', i: 0, node: null, fly: null, t0: 0 };
  const flyer = new THREE.Group();
  const flyKnot = new THREE.Mesh(knotGeo, new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const flyStrip = new THREE.Mesh(clothGeo, clothMaterial('#e8402e', 0.5));
  flyer.add(flyKnot, flyStrip);
  flyer.visible = false;
  scene.add(flyer);
  const p0 = new THREE.Vector3(), p1 = new THREE.Vector3(), pc = new THREE.Vector3(), ray = new THREE.Vector3();
  function pillWorld(out) {
    const cr = canvas.getBoundingClientRect();
    const br = (pillBtn || pill).getBoundingClientRect();
    const nx = ((br.left + br.width / 2 - cr.left) / cr.width) * 2 - 1;
    const ny = -(((br.top + br.height / 2 - cr.top) / cr.height) * 2 - 1);
    ray.set(nx, ny, 0.5).unproject(camera).sub(camera.position).normalize();
    return out.copy(camera.position).addScaledVector(ray, camDist * 0.55);
  }
  function stepTie(now, dt) {
    if (!pill || !pillText || !data.cards || !data.cards.length || reduced) return;
    if (tie.st === 'idle' && now > tie.at) {
      tie.node = pickCardNode();
      if (!tie.node) { tie.at = now + 400; return; }
      tie.text = data.cards[cardIdx % data.cards.length];
      tie.i = 0; tie.st = 'typing'; tie.at = now;
      pill.classList.add('is-typing');
      pillText.textContent = '';
    }
    if (tie.st === 'typing' && now > tie.at) {
      tie.i += 1; pillText.textContent = tie.text.slice(0, tie.i); tie.at = now + 34 + Math.random() * 40;
      if (tie.i >= tie.text.length) { tie.st = 'press'; tie.at = now + 520; }
    }
    if (tie.st === 'press' && now > tie.at) {
      if (pillBtn) { pillBtn.classList.add('is-press'); setTimeout(() => pillBtn.classList.remove('is-press'), 200); }
      pill.classList.remove('is-typing');
      pillText.textContent = pillPlaceholder;
      flyStrip.material.uniforms.uColor.value.set(CLOTH[cardIdx % CLOTH.length] === '#ffffff' ? '#ff4d8d' : CLOTH[cardIdx % CLOTH.length]);
      pillWorld(p0);
      flyer.visible = true; tie.t0 = now; tie.st = 'fly';
    }
    if (tie.st === 'fly') {
      const k = Math.min(1, (now - tie.t0) / 1050);
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      tie.node.getWorldPosition(p1);
      pc.addVectors(p0, p1).multiplyScalar(0.5); pc.y += 0.9; pc.z += 0.4;
      const a = 1 - e;
      flyer.position.set(0, 0, 0).addScaledVector(p0, a * a).addScaledVector(pc, 2 * a * e).addScaledVector(p1, e * e);
      flyer.rotation.set(0, e * Math.PI * 2, Math.sin(e * Math.PI) * 0.8);
      flyer.scale.setScalar((1.9 - e * 0.9) * pivot.scale.x);
      if (k >= 1) {
        flyer.visible = false;
        const ud = tie.node.userData; ud.born = 0; ud.pulse = 1.8;
        cardNode = tie.node;
        cardText.textContent = tie.text;
        if (cardFace) cardFace.src = FACES[cardIdx % FACES.length];
        cardIdx += 1;
        card.classList.add('is-on');
        tie.st = 'show'; tie.at = now + 3000;
      }
    }
    if (tie.st === 'show' && now > tie.at) { hideCard(); tie.st = 'idle'; tie.at = now + 1200; }
  }

  // ---------- loop ----------
  let visible = true, running = false, lastFrame = 0, idleUntil = 0;
  const clock = new THREE.Clock();
  function kick() { idleUntil = performance.now() + 4000; if (!running && visible) { running = true; requestAnimationFrame(frame); } }

  let paintIdx = 0, nextPaintAt = 0, camDist = 6, camY = 1.6, wind = 1;
  function frame(now) {
    if (!visible || document.hidden) { running = false; return; }
    const minGap = isPhone ? 1000 / 40 : 0;
    if (now - lastFrame < minGap) { requestAnimationFrame(frame); return; }
    lastFrame = now;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    windU.uTime.value = t;

    // Scene targets.
    let distK = 1, yTarget = lookAt.y, windTarget = 1;
    if (scene3 === 'ribbons') { distK = 0.62; yTarget = lookAt.y + 0.55; windTarget = 1.7; }
    if (scene3 === 'tie') { distK = 0.85; windTarget = 1.1; }
    if (scene3 === 'paint') { distK = 0.95; }
    if (isPhone) { distK = 1; yTarget = lookAt.y; }
    camDist += (baseDist * distK - camDist) * Math.min(1, dt * 2.2);
    camY += (yTarget - camY) * Math.min(1, dt * 2.2);
    wind += ((reduced ? 0.3 : windTarget) - wind) * Math.min(1, dt * 2);
    windU.uWind.value = wind;

    // Rotation: drag with inertia, slow drift otherwise.
    if (!dragging) {
      yawVel *= 0.94;
      yaw += yawVel + (reduced ? 0 : dt * 0.16);
    }
    pivot.rotation.y = yaw;
    pmx += (mx - pmx) * Math.min(1, dt * 2.5);
    pmy += (my - pmy) * Math.min(1, dt * 2.5);
    camera.position.set(pmx * 0.45, camY + camDist * 0.16 - pmy * 0.25, camDist);
    camera.lookAt(0, camY, 0);

    // Grow-in after a swap.
    if (!swapping && swapT < 1) {
      swapT = Math.min(1, swapT + dt * 1.9);
      const k = swapT;
      const back = 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
      pivot.scale.setScalar(Math.max(0.1, back));
    }

    // Paint scene: cycle leaf colours unless the visitor just picked a tree.
    if (scene3 === 'paint' && !reduced && now - userPaintedAt > 6000) {
      if (now > nextPaintAt) {
        tintGoal.set(PAINT[paintIdx % PAINT.length]);
        paintIdx += 1;
        tintTarget = 1;
        nextPaintAt = now + 1700;
      }
    } else if (scene3 !== 'paint') {
      tintTarget = 0;
    }
    tintAmt += (tintTarget - tintAmt) * Math.min(1, dt * 3);
    tint.lerp(tintGoal, Math.min(1, dt * 4));
    if (current && current.leavesMat) {
      current.leavesMat.userData.uniforms.uTintAmt.value = tintAmt;
    }

    // Nodes: glow breathing; "tie" scene re-ties knots one at a time.
    if (current) {
      current.nodes.forEach((n, i) => {
        const ud = n.userData;
        const breathe = 0.85 + Math.sin(t * 2 + i) * 0.15;
        ud.glow.material.opacity = 0.75 * breathe + ud.pulse * 0.25;
        ud.glow.scale.setScalar(0.18 + ud.pulse * 0.16);
        ud.pulse *= 0.95;
        if (ud.born < 1) {
          ud.born = Math.min(1, ud.born + dt * 1.4);
          const k = ud.born;
          ud.strips.scale.setScalar(Math.max(0.001, 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2)));
        }
      });
      if (scene3 === 'tie' && !reduced && current.nodes.length && Math.floor(t / 1.2) !== frame.lastTie) {
        frame.lastTie = Math.floor(t / 1.2);
        const n = current.nodes[frame.lastTie % current.nodes.length];
        n.userData.born = 0;
        n.userData.pulse = 1;
      }
    }

    // Tie sequence (also handles the card above the branch).
    stepTie(now, dt);
    if (dragging && cardNode && tie.st === 'show') { hideCard(); tie.st = 'idle'; tie.at = now + 1500; }
    stepLeaves(dt, t);
    placeCard();

    renderer.render(scene, camera);

    // Keep animating while anything moves; the wind and drift always do unless reduced motion.
    const busy = !reduced || dragging || Math.abs(yawVel) > 0.0005 || swapT < 1 || now < idleUntil || Math.abs(tintAmt - tintTarget) > 0.01;
    if (busy) requestAnimationFrame(frame);
    else running = false;
  }

  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    if (visible) kick();
  }, { rootMargin: '120px 0px' }).observe(stage);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { clock.getDelta(); kick(); } });
  window.addEventListener('resize', resize);

  resize();
  showTree(currentId).then(() => {
    // Warm the other trees in the background so swatches swap instantly.
    const warm = () => data.trees.forEach((tr) => { if (tr.id !== currentId) loadTree(tr.id).catch(() => {}); });
    if ('requestIdleCallback' in window) requestIdleCallback(warm, { timeout: 3000 }); else setTimeout(warm, 1500);
  });
}
