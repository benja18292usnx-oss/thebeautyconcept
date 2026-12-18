import * as THREE from 'three';
import { OrbitControls } from '../vendor/addons/OrbitControls.js';
import { RoomEnvironment } from '../vendor/addons/RoomEnvironment.js';
import { BUILDERS } from './machines.js';
import { MACHINES } from './data.js';

const canvas = document.getElementById('machine-canvas');
const stage = document.getElementById('stage');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (e) {
  stage.classList.add('no-webgl');
}

if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.enableZoom = false; // no robar el scroll de la página
  controls.minPolarAngle = 0.35;
  controls.maxPolarAngle = Math.PI / 2 - 0.04;
  controls.rotateSpeed = 0.8;
  controls.autoRotate = !reduceMotion;
  controls.autoRotateSpeed = 0.7;

  // lights
  scene.add(new THREE.HemisphereLight(0xfff4ea, 0x1a1c24, 0.55));
  const key = new THREE.DirectionalLight(0xfff1e2, 2.2);
  key.position.set(3, 6, 4); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -4; key.shadow.camera.right = 4; key.shadow.camera.top = 5; key.shadow.camera.bottom = -3;
  key.shadow.bias = -0.0005; key.shadow.radius = 4;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x9fc2e6, 1.6); rim.position.set(-4, 3, -3); scene.add(rim);
  const warm = new THREE.PointLight(0xe8c9a4, 12, 12, 2); warm.position.set(2.5, 1.2, 3); scene.add(warm);

  // floor
  const floor = new THREE.Mesh(new THREE.CircleGeometry(4.2, 64), new THREE.ShadowMaterial({ opacity: 0.45 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(2.3, 80), new THREE.MeshStandardMaterial({ color: 0x14151a, roughness: 0.35, metalness: 0.6 }));
  disc.rotation.x = -Math.PI / 2; disc.position.y = -0.002; disc.receiveShadow = true; scene.add(disc);
  const ring = new THREE.Mesh(new THREE.RingGeometry(2.3, 2.33, 96), new THREE.MeshBasicMaterial({ color: 0xd9bd9b, transparent: true, opacity: 0.55 }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.001; scene.add(ring);
  const ring2 = new THREE.Mesh(new THREE.RingGeometry(2.75, 2.758, 96), new THREE.MeshBasicMaterial({ color: 0x9fc2e6, transparent: true, opacity: 0.18 }));
  ring2.rotation.x = -Math.PI / 2; ring2.position.y = 0.001; scene.add(ring2);

  // build machines
  const built = MACHINES.map(m => {
    const b = BUILDERS[m.id]();
    b.root.visible = false;
    scene.add(b.root);
    const pieces = [];
    b.root.traverse(o => { if (o.userData.piece) pieces.push(o); });
    return { ...b, pieces, def: m };
  });

  let current = 0;
  let selected = null;
  let baseDist = 4.5;
  const pieceBox = document.getElementById('piece-info');
  const pieceName = document.getElementById('piece-name');
  const pieceDesc = document.getElementById('piece-desc');
  const hint = document.getElementById('stage-hint');

  function frameDistance(b) {
    const aspect = camera.aspect || 1;
    const vfov = THREE.MathUtils.degToRad(camera.fov);
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * aspect);
    const box = new THREE.Box3().setFromObject(b.root);
    const size = box.getSize(new THREE.Vector3());
    const radius = Math.max(size.x, size.z) / 2;
    const dH = (size.y / 2 + 0.3) / Math.tan(vfov / 2);
    const dW = (radius + 0.35) / Math.tan(hfov / 2);
    return Math.max(dH, dW) * 1.08;
  }

  function fitCamera(b, keepAngle = false) {
    const box = new THREE.Box3().setFromObject(b.root);
    const c = box.getCenter(new THREE.Vector3());
    baseDist = frameDistance(b);
    const def = new THREE.Vector3(0.55, 0.32, 1).normalize();
    let dir = keepAngle ? camera.position.clone().sub(controls.target) : def.clone();
    dir = dir.lengthSq() < 1e-6 ? def : dir.normalize();
    controls.target.set(0, c.y, 0);
    camera.position.copy(controls.target).add(dir.multiplyScalar(baseDist));
    controls.update();
  }

  function setPieceState(p, open, instant = false) {
    const info = p.userData.piece;
    info.open = open;
    const hp = info.home.pos, hr = info.home.rot;
    const tp = hp.clone(), tr = new THREE.Euler(hr.x, hr.y, hr.z);
    if (open && info.move) {
      if (info.move.pos) tp.add(new THREE.Vector3(...info.move.pos));
      if (info.move.rot) { tr.x += info.move.rot[0]; tr.y += info.move.rot[1]; tr.z += info.move.rot[2]; }
    }
    info.anim = { tp, tr, instant: instant || reduceMotion };
  }

  function highlight(p, on) {
    if (!p) return;
    p.traverse(o => {
      if (!o.isMesh || !o.material || !('emissive' in o.material)) return;
      if (!o.userData.matClone) { o.material = o.material.clone(); o.userData.matClone = true; }
      o.material.emissive = new THREE.Color(on ? 0xcaa57c : 0x000000);
      o.material.emissiveIntensity = on ? 0.28 : 0;
    });
  }

  function showPiece(p) {
    if (selected && selected !== p) { highlight(selected, false); setPieceState(selected, false); }
    if (!p) {
      if (selected) { highlight(selected, false); setPieceState(selected, false); }
      selected = null; pieceBox.hidden = true; return;
    }
    if (selected === p) { // toggle close
      highlight(p, false); setPieceState(p, false); selected = null; pieceBox.hidden = true; return;
    }
    selected = p;
    highlight(p, true);
    setPieceState(p, true);
    pieceName.textContent = p.userData.piece.name;
    pieceDesc.textContent = p.userData.piece.desc;
    pieceBox.hidden = false;
    controls.autoRotate = false;
    if (hint) hint.classList.add('used');
  }
  document.getElementById('piece-close')?.addEventListener('click', () => showPiece(null));

  function renderInfo(i) {
    const m = MACHINES[i];
    document.getElementById('m-index').textContent = String(i + 1).padStart(2, '0') + ' / ' + String(MACHINES.length).padStart(2, '0');
    document.getElementById('m-cat').textContent = m.cat;
    document.getElementById('m-name').textContent = m.name;
    document.getElementById('m-brand').textContent = m.brand;
    document.getElementById('m-tagline').textContent = m.tagline;
    const body = document.getElementById('m-body');
    body.innerHTML = '';
    for (const par of m.paras) { const el = document.createElement('p'); el.textContent = par; body.appendChild(el); }
    if (m.quote) { const q = document.createElement('blockquote'); q.textContent = m.quote; body.appendChild(q); }
    const facts = document.getElementById('m-facts');
    facts.innerHTML = '';
    for (const f of m.facts) {
      const li = document.createElement('li');
      li.innerHTML = '<span class="k"></span><span class="v"></span>';
      li.querySelector('.k').textContent = f[0];
      li.querySelector('.v').textContent = f[1];
      facts.appendChild(li);
    }
    const chips = document.getElementById('m-chips');
    chips.innerHTML = '';
    (m.chips || []).forEach(c => { const s = document.createElement('span'); s.textContent = c; chips.appendChild(s); });
    chips.hidden = !(m.chips && m.chips.length);
    const list = document.getElementById('m-list');
    list.innerHTML = '';
    (m.list || []).forEach(c => { const li = document.createElement('li'); li.textContent = c; list.appendChild(li); });
    list.hidden = !(m.list && m.list.length);
    document.getElementById('m-list-title').hidden = list.hidden;
    document.querySelectorAll('.m-tab').forEach((t, k) => t.setAttribute('aria-selected', k === i ? 'true' : 'false'));
    const wa = document.getElementById('m-wa');
    wa.href = 'https://wa.me/5492235604099?text=' + encodeURIComponent('Hola! Quiero consultar por ' + m.name + '.');
    const info = document.getElementById('machine-info');
    info.classList.remove('swap'); void info.offsetWidth; info.classList.add('swap');
  }

  function show(i, dir = 1) {
    const prev = built[current];
    if (selected) showPiece(null);
    prev.pieces.forEach(p => setPieceState(p, false, true));
    prev.root.visible = false;
    current = (i + built.length) % built.length;
    const b = built[current];
    b.root.visible = true;
    b.root.rotation.y = reduceMotion ? 0 : -0.6 * dir;
    b.anim = reduceMotion ? null : { to: 0 };
    fitCamera(b);
    renderInfo(current);
  }

  document.getElementById('prev-machine').addEventListener('click', () => show(current - 1, -1));
  document.getElementById('next-machine').addEventListener('click', () => show(current + 1, 1));
  document.querySelectorAll('.m-tab').forEach((t, k) => t.addEventListener('click', () => show(k, k > current ? 1 : -1)));
  document.querySelectorAll('[data-machine]').forEach(a => a.addEventListener('click', () => {
    const k = MACHINES.findIndex(m => m.id === a.dataset.machine);
    if (k >= 0) show(k);
  }));
  document.getElementById('reset-view').addEventListener('click', () => { fitCamera(built[current]); showPiece(null); controls.autoRotate = !reduceMotion; });
  stage.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { show(current - 1, -1); }
    if (e.key === 'ArrowRight') { show(current + 1, 1); }
  });

  // picking
  const ray = new THREE.Raycaster();
  const ptr = new THREE.Vector2();
  let down = null;
  canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; controls.autoRotate = false; });
  canvas.addEventListener('pointerup', e => {
    if (!down) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    down = null;
    if (moved > 8) return;
    const r = canvas.getBoundingClientRect();
    ptr.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    ptr.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    ray.setFromCamera(ptr, camera);
    const hits = ray.intersectObject(built[current].root, true);
    let found = null;
    for (const h of hits) {
      let o = h.object;
      while (o && !o.userData.pieceRoot) o = o.parent;
      if (o && o.userData.pieceRoot) { found = o.userData.pieceRoot; break; }
    }
    if (found) showPiece(found);
  });
  canvas.addEventListener('pointercancel', () => { down = null; });

  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    fitCamera(built[current], true);
  }
  new ResizeObserver(resize).observe(stage);

  built[0].root.visible = true;
  resize();
  renderInfo(0);

  // pause rendering when offscreen
  let visible = true;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { rootMargin: '100px' }).observe(stage);

  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    if (!visible) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    for (const b of built) {
      if (!b.root.visible) continue;
      if (b.anim) {
        b.root.rotation.y += (b.anim.to - b.root.rotation.y) * Math.min(1, dt * 6);
        if (Math.abs(b.anim.to - b.root.rotation.y) < 0.002) { b.root.rotation.y = b.anim.to; b.anim = null; }
      }
      for (const p of b.pieces) {
        const a = p.userData.piece.anim;
        if (!a) continue;
        const k = a.instant ? 1 : Math.min(1, dt * 7);
        p.position.lerp(a.tp, k);
        p.rotation.x += (a.tr.x - p.rotation.x) * k;
        p.rotation.y += (a.tr.y - p.rotation.y) * k;
        p.rotation.z += (a.tr.z - p.rotation.z) * k;
      }
    }
    controls.update();
    renderer.render(scene, camera);
  });

  window.__tbc = { show, get current() { return current; }, built };
}
