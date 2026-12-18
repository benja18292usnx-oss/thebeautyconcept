import * as THREE from 'three';
import { RoomEnvironment } from '../vendor/addons/RoomEnvironment.js';

// Portada: perla de cristal champagne con aros finos dorados.
// three.js se carga recién cuando la página terminó de cargar, para no frenar el primer pintado.
const canvas = document.getElementById('hero-canvas');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grd.addColorStop(0, 'rgba(236, 210, 172, 0.55)');
  grd.addColorStop(0.35, 'rgba(214, 180, 136, 0.20)');
  grd.addColorStop(1, 'rgba(200, 165, 120, 0)');
  g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function sparkleTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, 'rgba(255, 246, 230, 1)');
  grd.addColorStop(0.25, 'rgba(240, 214, 176, 0.7)');
  grd.addColorStop(1, 'rgba(230, 200, 160, 0)');
  g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

function start() {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' }); } catch (e) { return; }
  const mobileNow = () => canvas.clientWidth < 860;
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobileNow() ? 1.5 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  camera.position.set(0, 0, 9);

  scene.add(new THREE.HemisphereLight(0xfff3e4, 0x2a2118, 0.6));
  const warm = new THREE.DirectionalLight(0xffe6c8, 2.4); warm.position.set(4, 5, 6); scene.add(warm);
  const soft = new THREE.PointLight(0xf4dcc0, 25, 30, 2); soft.position.set(-4, -2, 4); scene.add(soft);
  const rim = new THREE.DirectionalLight(0xf1d2a6, 1.4); rim.position.set(-3, 2, -4); scene.add(rim);

  const group = new THREE.Group();
  scene.add(group);

  // halo suave detrás de la perla
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.9 }));
  glow.scale.set(7.2, 7.2, 1);
  glow.position.z = -1.2;
  group.add(glow);

  // perla: acabado nacarado, suave, con brillo de cristal
  const pearl = new THREE.Mesh(new THREE.SphereGeometry(1.3, 64, 48), new THREE.MeshPhysicalMaterial({
    color: 0xf1dfc8,
    metalness: 0,
    roughness: 0.22,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    sheen: 1,
    sheenColor: new THREE.Color(0xffe2c2),
    sheenRoughness: 0.35,
    iridescence: 0.55,
    iridescenceIOR: 1.3,
    iridescenceThicknessRange: [120, 420],
    envMapIntensity: 1.15,
  }));
  group.add(pearl);

  // aros finos y delicados, casi paralelos, como joyería
  const gold = new THREE.MeshStandardMaterial({ color: 0xe3c59c, metalness: 1, roughness: 0.28, envMapIntensity: 1.2 });
  const goldSoft = new THREE.MeshStandardMaterial({ color: 0xd9bc98, metalness: 1, roughness: 0.32, transparent: true, opacity: 0.75, envMapIntensity: 1.1 });
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.82, 0.010, 10, 220), gold);
  const ringB = new THREE.Mesh(new THREE.TorusGeometry(2.06, 0.0055, 8, 220), goldSoft);
  const tilt = new THREE.Group();
  tilt.rotation.set(1.18, 0.0, -0.42);
  ringB.rotation.set(0.10, 0.06, 0);
  ringB.position.y = 0.12;
  tilt.add(ringA, ringB);
  group.add(tilt);

  // destellos muy sutiles
  const N = mobileNow() ? 46 : 90;
  const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const r = 2.6 + Math.random() * 3.2;
    const a = Math.random() * Math.PI * 2;
    pos[i * 3] = Math.cos(a) * r;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 6;
    pos[i * 3 + 2] = Math.sin(a) * r * 0.6 - 1;
  }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const points = new THREE.Points(pg, new THREE.PointsMaterial({ map: sparkleTexture(), color: 0xf3dcc0, size: 0.09, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(points);

  // interacción: mouse o dedo
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener('pointermove', e => {
    pointer.tx = (e.clientX / innerWidth - 0.5);
    pointer.ty = (e.clientY / innerHeight - 0.5);
  }, { passive: true });

  let mobile = false;
  const eyebrow = document.querySelector('.hero .eyebrow');
  const nav = document.getElementById('nav');
  // convierte una coordenada vertical de pantalla (px) a unidades del mundo 3D
  function worldY(py, h) {
    const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    return halfH - (py / h) * 2 * halfH;
  }
  function layout() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    const halfW = halfH * camera.aspect;
    mobile = w < 860;
    if (mobile) {
      // la perla y sus aros quedan entre la barra superior y el texto
      const navB = nav ? nav.getBoundingClientRect().bottom : 70;
      const textT = eyebrow ? eyebrow.getBoundingClientRect().top : h * 0.4;
      const top = worldY(navB + 10, h);
      const bottom = worldY(textT - 12, h);
      const avail = Math.max(0.4, top - bottom);
      const extent = 2.15; // radio de los aros + margen
      const s = Math.min(0.66, avail / (extent * 2), (halfW * 0.9) / extent);
      group.scale.setScalar(s);
      group.position.set(0, (top + bottom) / 2, 0);
    } else {
      const s = Math.min(0.86, (halfW * 0.40) / 2.12);
      group.scale.setScalar(s);
      group.position.set(Math.min(2.75, halfW - 2.12 * s - 0.45), 0.05, 0);
    }
  }
  new ResizeObserver(layout).observe(canvas);
  layout();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);

  let visible = true;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(canvas);
  const clock = new THREE.Clock();
  const t0 = performance.now();
  renderer.setAnimationLoop(() => {
    if (!visible) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    canvas.style.opacity = Math.min(1, (performance.now() - t0) / 1400).toFixed(3);
    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 3);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 3);
    if (!reduceMotion) {
      const bob = Math.sin(t * 0.7) * 0.06;
      pearl.position.y = bob;
      tilt.position.y = bob * 0.6;
      tilt.rotation.z = -0.42 + Math.sin(t * 0.25) * 0.10;
      tilt.rotation.x = 1.18 + Math.sin(t * 0.2) * 0.06;
      ringA.rotation.z = t * 0.08;
      ringB.rotation.z = -t * 0.05;
      points.rotation.y = t * 0.015;
      group.rotation.y = pointer.x * 0.45 + Math.sin(t * 0.18) * 0.08;
      group.rotation.x = pointer.y * 0.30;
      camera.position.y = -(scrollY / Math.max(1, innerHeight)) * 1.0;
    }
    renderer.render(scene, camera);
  });
  canvas.classList.add('ready');
}

const boot = () => ('requestIdleCallback' in window) ? requestIdleCallback(start, { timeout: 1200 }) : setTimeout(start, 200);
if (document.readyState === 'complete') boot(); else addEventListener('load', boot, { once: true });
