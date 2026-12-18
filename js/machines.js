import * as THREE from 'three';
import { RoundedBoxGeometry } from '../vendor/addons/RoundedBoxGeometry.js';

// ---------- materials ----------
export const M = {
  white:  new THREE.MeshPhysicalMaterial({ color: 0xf3f1ec, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.25 }),
  white2: new THREE.MeshPhysicalMaterial({ color: 0xe4e2dd, roughness: 0.4, clearcoat: 0.3 }),
  blue:   new THREE.MeshPhysicalMaterial({ color: 0xa9c3da, roughness: 0.35, clearcoat: 0.5 }),
  blueD:  new THREE.MeshPhysicalMaterial({ color: 0x7f9fbe, roughness: 0.4 }),
  gray:   new THREE.MeshStandardMaterial({ color: 0x8d9096, roughness: 0.45, metalness: 0.2 }),
  grayD:  new THREE.MeshStandardMaterial({ color: 0x4b4e55, roughness: 0.5, metalness: 0.3 }),
  dark:   new THREE.MeshPhysicalMaterial({ color: 0x1b1c20, roughness: 0.35, clearcoat: 0.6 }),
  black:  new THREE.MeshPhysicalMaterial({ color: 0x23242a, roughness: 0.3, clearcoat: 0.8 }),
  chrome: new THREE.MeshStandardMaterial({ color: 0xd8dbe0, roughness: 0.18, metalness: 1 }),
  seat:   new THREE.MeshPhysicalMaterial({ color: 0x8fb0d2, roughness: 0.55, sheen: 0.6 }),
  beige:  new THREE.MeshPhysicalMaterial({ color: 0xd9d3c3, roughness: 0.4, clearcoat: 0.3 }),
  gold:   new THREE.MeshStandardMaterial({ color: 0xd8b25a, roughness: 0.3, metalness: 0.8 }),
  cable:  new THREE.MeshStandardMaterial({ color: 0x3a3c42, roughness: 0.7 }),
  glass:  new THREE.MeshPhysicalMaterial({ color: 0x0b1420, roughness: 0.08, clearcoat: 1, metalness: 0.1 }),
};

// ---------- canvas textures ----------
function canvas(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

export function screenTex(title, accent = '#8fb4d6', kind = 'ui') {
  return canvas(512, 320, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, w, h);
    grd.addColorStop(0, '#0d1520'); grd.addColorStop(1, '#16263a');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    g.fillStyle = accent; g.font = '600 44px Manrope, sans-serif'; g.fillText(title, 32, 70);
    g.strokeStyle = 'rgba(255,255,255,.15)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(32, 92); g.lineTo(w - 32, 92); g.stroke();
    if (kind === 'ui') {
      // waveform
      g.strokeStyle = accent; g.lineWidth = 4; g.beginPath();
      for (let x = 32; x < w - 32; x += 4) {
        const y = 190 + Math.sin(x * 0.05) * 26 * Math.sin(x * 0.011) + Math.sin(x * 0.2) * 6;
        x === 32 ? g.moveTo(x, y) : g.lineTo(x, y);
      }
      g.stroke();
      for (let i = 0; i < 3; i++) {
        g.fillStyle = i === 0 ? accent : 'rgba(255,255,255,.18)';
        g.beginPath(); g.roundRect(32 + i * 150, 250, 130, 40, 20); g.fill();
      }
    }
  });
}

function labelTex(text, color = '#7f9fbe', vertical = false, bg = null) {
  const w = vertical ? 160 : 512, h = vertical ? 512 : 160;
  return canvas(w, h, (g) => {
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); } else g.clearRect(0, 0, w, h);
    g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `600 ${vertical ? 70 : 84}px Manrope, sans-serif`;
    if (vertical) {
      g.translate(w / 2, h / 2); g.rotate(-Math.PI / 2);
      g.fillText(text, 0, 0);
    } else g.fillText(text, w / 2, h / 2);
  });
}

function decal(text, w, h, color, vertical = false, bg = null) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: labelTex(text, color, vertical, bg), transparent: true }));
  return m;
}

// ---------- primitives ----------
function rb(w, h, d, r, mat) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, Math.min(w, h, d) / 2 - 0.001)), mat);
  m.castShadow = true; m.receiveShadow = true; return m;
}
function cyl(rt, rb_, h, mat, seg = 32) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb_, h, seg), mat);
  m.castShadow = true; m.receiveShadow = true; return m;
}
function sph(r, mat) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 20), mat); m.castShadow = true; return m; }

function wheel(s = 1) {
  const g = new THREE.Group();
  const t = cyl(0.075 * s, 0.075 * s, 0.05 * s, M.grayD, 24); t.rotation.z = Math.PI / 2; g.add(t);
  const hub = cyl(0.03 * s, 0.03 * s, 0.056 * s, M.chrome, 16); hub.rotation.z = Math.PI / 2; g.add(hub);
  const fork = rb(0.03 * s, 0.08 * s, 0.04 * s, 0.01, M.grayD); fork.position.y = 0.08 * s; g.add(fork);
  return g;
}

function baseWithWheels(w, d, h, mat, n = 4, inset = 0.08) {
  const g = new THREE.Group();
  const b = rb(w, h, d, Math.min(h / 2, 0.05), mat); b.position.y = 0.13; g.add(b);
  const xs = n === 4 ? [-w / 2 + inset, w / 2 - inset] : [0];
  const zs = [-d / 2 + inset, d / 2 - inset];
  for (const x of xs) for (const z of zs) { const wh = wheel(); wh.position.set(x, 0.075, z); g.add(wh); }
  return g;
}

function screen(w, h, title, accent) {
  const g = new THREE.Group();
  const frame = rb(w, h, 0.035, 0.02, M.dark); g.add(frame);
  const disp = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.92, h * 0.86), new THREE.MeshBasicMaterial({ map: screenTex(title, accent) }));
  disp.position.z = 0.019; g.add(disp);
  return g;
}

function cable(points, r = 0.012, mat = M.cable) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, r, 10, false), mat);
  m.castShadow = true; return m;
}

// marks a group as an interactive piece
function piece(group, info) {
  group.userData.piece = info;
  group.traverse(o => { if (o.isMesh) o.userData.pieceRoot = group; });
  info.home = { pos: group.position.clone(), rot: group.rotation.clone() };
  info.open = false;
  return group;
}

// ==========================================================
//  MACHINES
// ==========================================================

function emsella() {
  const root = new THREE.Group();
  // --- chair ---
  const chair = new THREE.Group();
  const baseB = cyl(0.42, 0.5, 0.1, M.grayD); baseB.position.y = 0.05; chair.add(baseB);
  const column = cyl(0.16, 0.22, 0.42, M.white2); column.position.y = 0.3; chair.add(column);
  const shell = rb(1.0, 0.36, 0.95, 0.14, M.white); shell.position.y = 0.66; chair.add(shell);
  const band = rb(1.02, 0.06, 0.97, 0.03, M.blue); band.position.y = 0.52; chair.add(band);
  const seat = rb(0.86, 0.16, 0.82, 0.07, M.seat); seat.position.set(0, 0.9, 0.02); chair.add(seat);
  // side armrests / wings
  for (const s of [-1, 1]) {
    const wing = rb(0.1, 0.34, 0.8, 0.05, M.blue); wing.position.set(s * 0.5, 0.98, -0.02); chair.add(wing);
  }
  const back = rb(0.92, 0.42, 0.14, 0.07, M.seat); back.position.set(0, 1.12, -0.42); back.rotation.x = -0.18; chair.add(back);
  const lg = decal('EMS', 0.3, 0.1, '#8aa6c2'); lg.position.set(0, 0.68, 0.48); chair.add(lg);
  chair.position.set(-0.75, 0, 0.05);
  root.add(chair);
  piece(seat, { name: 'Asiento de la silla', desc: 'La persona se sienta vestida en la silla. El campo electromagnético actúa sobre los músculos del suelo pélvico sin necesidad de electrodos.', move: { pos: [0, 0.18, 0] } });
  piece(back, { name: 'Respaldo', desc: 'Respaldo acolchado para estar cómoda durante la sesión.', move: { rot: [-0.35, 0, 0] } });

  // --- console ---
  const cons = new THREE.Group();
  cons.add(baseWithWheels(0.62, 0.5, 0.08, M.grayD));
  const body = rb(0.46, 1.55, 0.34, 0.08, M.white); body.position.y = 0.95; cons.add(body);
  const side1 = rb(0.05, 1.3, 0.3, 0.02, M.blue); side1.position.set(-0.225, 0.95, 0); cons.add(side1);
  const side2 = side1.clone(); side2.position.x = 0.225; cons.add(side2);
  const top = rb(0.48, 0.12, 0.36, 0.05, M.blue); top.position.y = 1.74; cons.add(top);
  const groove = rb(0.3, 0.02, 0.01, 0.005, M.grayD); groove.position.set(0, 0.7, 0.172); cons.add(groove);
  cons.position.set(0.75, 0, -0.15);
  root.add(cons);
  const scr = screen(0.4, 0.27, 'EMSELLA'); scr.position.set(0.75, 1.62, 0.04); scr.rotation.x = -0.35; root.add(scr);
  piece(scr, { name: 'Pantalla de la consola', desc: 'Desde la consola se controla la sesión de HIFEM (campo electromagnético focalizado de alta intensidad).', move: { rot: [-0.5, 0, 0] } });
  piece(cons, { name: 'Consola con ruedas', desc: 'Unidad de control sobre ruedas, conectada a la silla por un cable.', move: { pos: [0.25, 0, 0.1] } });
  root.add(cable([[0.75, 0.45, 0.02], [0.5, 0.12, 0.25], [0.0, 0.08, 0.3], [-0.45, 0.3, 0.1]]));
  return { root, target: [0, 0.95, 0], dist: 4.4 };
}

function xwave() {
  const root = new THREE.Group();
  const unit = new THREE.Group();
  unit.add(baseWithWheels(0.9, 0.7, 0.1, M.gray, 4, 0.1));
  const body = rb(0.62, 1.75, 0.5, 0.1, M.white); body.position.y = 1.05; unit.add(body);
  for (const s of [-1, 1]) { const sd = rb(0.05, 1.6, 0.46, 0.02, M.blue); sd.position.set(s * 0.31, 1.02, 0); unit.add(sd); }
  for (let i = 0; i < 4; i++) { const gr = rb(0.44, 0.025, 0.012, 0.006, M.grayD); gr.position.set(0, 0.55 + i * 0.25, 0.252); unit.add(gr); }
  const cap = rb(0.66, 0.16, 0.54, 0.07, M.blue); cap.position.y = 1.95; unit.add(cap);
  unit.rotation.z = -0.04;
  root.add(unit);
  piece(unit, { name: 'Gabinete con ruedas', desc: 'Equipo vertical sobre ruedas, con frente blanco y laterales celestes.', move: { rot: [0, 0, 0.06] } });
  const scr = screen(0.5, 0.32, 'X-WAVE'); scr.position.set(0.02, 2.1, 0.08); scr.rotation.x = -0.6; root.add(scr);
  piece(scr, { name: 'Pantalla', desc: 'Pantalla superior inclinada para configurar el tratamiento.', move: { rot: [-0.45, 0, 0] } });
  // applicator on side
  const app = new THREE.Group();
  const handle = cyl(0.07, 0.08, 0.36, M.white); handle.rotation.z = Math.PI / 2; app.add(handle);
  const head = cyl(0.14, 0.12, 0.08, M.blue, 32); head.rotation.z = Math.PI / 2; head.position.x = 0.2; app.add(head);
  const face = cyl(0.12, 0.12, 0.01, M.chrome, 32); face.rotation.z = Math.PI / 2; face.position.x = 0.245; app.add(face);
  app.position.set(0.46, 1.35, 0.05); app.rotation.z = -0.3;
  root.add(app);
  piece(app, { name: 'Aplicador', desc: 'Aplicador de mano que se apoya sobre la piel para dirigir las ondas acústicas.', move: { pos: [0.35, 0.1, 0.25], rot: [0, -0.6, 0] } });
  root.add(cable([[0.3, 1.5, 0.0], [0.55, 1.7, -0.1], [0.5, 1.25, -0.2], [0.3, 0.6, -0.26]]));
  return { root, target: [0, 1.15, 0], dist: 4.6 };
}

function former() {
  const root = new THREE.Group();
  const unit = new THREE.Group();
  unit.add(baseWithWheels(0.8, 0.62, 0.09, M.grayD));
  const body = rb(0.72, 1.6, 0.42, 0.12, M.white); body.position.y = 1.0; unit.add(body);
  const stripe = rb(0.74, 0.05, 0.43, 0.02, M.blue); stripe.position.y = 0.45; unit.add(stripe);
  const lg = decal('FORMER', 0.42, 0.12, '#9aa0a8'); lg.position.set(0, 1.15, 0.215); unit.add(lg);
  unit.position.set(-0.55, 0, -0.1);
  root.add(unit);
  piece(unit, { name: 'Consola', desc: 'Estimulador magnético sobre ruedas, con la marca FORMER en el frente.', move: { pos: [-0.2, 0, 0] } });
  const scr = screen(0.56, 0.38, 'FORMER', '#c9b48a'); scr.position.set(-0.55, 1.62, 0.13); scr.rotation.x = -0.12; root.add(scr);
  piece(scr, { name: 'Pantalla', desc: 'Pantalla frontal donde se ve y se ajusta la sesión.', move: { pos: [0, 0, 0.12] } });
  // applicators (curved pads with straps)
  function pad(x, z, ry) {
    const g = new THREE.Group();
    const shell = rb(0.62, 0.1, 0.42, 0.05, M.white); g.add(shell);
    const cush = rb(0.56, 0.06, 0.36, 0.03, M.dark); cush.position.y = -0.07; g.add(cush);
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.025, 10, 40, Math.PI), M.grayD);
    strap.rotation.x = Math.PI; strap.scale.set(1, 1, 0.7); strap.position.y = -0.05; g.add(strap);
    const led = sph(0.025, new THREE.MeshStandardMaterial({ color: 0x7fd1ff, emissive: 0x4aa8ff, emissiveIntensity: 1.2 })); led.position.set(0.22, 0.06, 0.12); g.add(led);
    g.position.set(x, 0.32, z); g.rotation.y = ry;
    return g;
  }
  const p1 = pad(0.55, 0.35, 0.3); root.add(p1);
  piece(p1, { name: 'Aplicador', desc: 'Aplicador que se sujeta con correa sobre la zona a trabajar y dirige los pulsos magnéticos a los nervios motores del músculo.', move: { pos: [0.25, 0.45, 0.2], rot: [0.3, 0.4, 0] } });
  const p2 = pad(0.75, -0.35, -0.4); root.add(p2);
  piece(p2, { name: 'Segundo aplicador', desc: 'El equipo trabaja con aplicadores que se colocan sobre el cuerpo.', move: { pos: [0.2, 0.3, -0.25], rot: [-0.2, -0.5, 0] } });
  root.add(cable([[-0.3, 0.7, 0.12], [0.0, 0.15, 0.35], [0.35, 0.12, 0.45], [0.5, 0.3, 0.36]]));
  root.add(cable([[-0.3, 0.6, -0.1], [0.1, 0.1, -0.45], [0.55, 0.12, -0.5], [0.72, 0.3, -0.36]]));
  return { root, target: [0, 0.95, 0], dist: 4.5 };
}

function emtone() {
  const root = new THREE.Group();
  const unit = new THREE.Group();
  unit.add(baseWithWheels(1.05, 0.72, 0.1, M.grayD, 4, 0.1));
  const body = rb(0.66, 1.8, 0.46, 0.1, M.white); body.position.y = 1.08; unit.add(body);
  for (const s of [-1, 1]) { const sd = rb(0.06, 1.55, 0.42, 0.03, M.blue); sd.position.set(s * 0.32, 1.05, 0); unit.add(sd); }
  const lg = decal('EMTONE', 0.2, 0.95, '#8fb0d2', true); lg.position.set(0, 0.95, 0.233); unit.add(lg);
  const logo = decal('◈', 0.12, 0.12, '#8fb0d2'); logo.position.set(0, 1.6, 0.233); unit.add(logo);
  for (const s of [-1, 1]) {
    const h = rb(0.05, 0.34, 0.06, 0.02, M.grayD); h.position.set(s * 0.42, 0.75, 0.05); unit.add(h);
    const arm = rb(0.1, 0.05, 0.06, 0.02, M.grayD); arm.position.set(s * 0.38, 0.9, 0.05); unit.add(arm);
  }
  root.add(unit);
  piece(unit, { name: 'Torre EMTONE', desc: 'Torre vertical con el nombre EMTONE en el frente, asas laterales y base con ruedas.', move: { rot: [0, 0.0, 0.0], pos: [0, 0.0, 0] } });
  const head = rb(0.8, 0.42, 0.5, 0.08, M.blue); head.position.y = 2.12; root.add(head);
  const scr = screen(0.46, 0.3, 'EMTONE'); scr.position.set(-0.06, 2.13, 0.255); root.add(scr);
  piece(scr, { name: 'Pantalla', desc: 'Pantalla superior de control.', move: { rot: [-0.3, 0, 0] } });
  // handpiece on right holder
  const app = new THREE.Group();
  const grip = cyl(0.06, 0.075, 0.34, M.white); app.add(grip);
  const tip = cyl(0.1, 0.07, 0.1, M.blueD); tip.position.y = -0.21; app.add(tip);
  const capT = cyl(0.05, 0.05, 0.05, M.blue); capT.position.y = 0.19; app.add(capT);
  app.position.set(0.5, 2.0, 0.12); app.rotation.z = 0.15;
  root.add(app);
  piece(app, { name: 'Aplicador de mano', desc: 'Aplicador que emite a la vez radiofrecuencia y energía de presión dirigida.', move: { pos: [0.35, 0.15, 0.3], rot: [0, 0, -0.5] } });
  root.add(cable([[0.5, 2.2, 0.1], [0.62, 2.45, -0.05], [0.45, 2.5, -0.2], [0.25, 2.32, -0.2]], 0.014, M.white2));
  return { root, target: [0, 1.2, 0], dist: 4.8 };
}

function vanquish() {
  const root = new THREE.Group();
  const unit = new THREE.Group();
  unit.add(baseWithWheels(0.95, 0.7, 0.12, M.grayD, 4, 0.1));
  const body = rb(0.62, 1.35, 0.5, 0.1, M.white); body.position.y = 0.86; unit.add(body);
  for (const s of [-1, 1]) { const sd = rb(0.05, 1.2, 0.46, 0.02, M.blue); sd.position.set(s * 0.31, 0.84, 0); unit.add(sd); }
  const lg = decal('VANQUISH', 0.42, 0.12, '#8fb0d2'); lg.position.set(0, 0.7, 0.253); unit.add(lg);
  const knob = cyl(0.07, 0.07, 0.03, M.chrome); knob.rotation.x = Math.PI / 2; knob.position.set(0.18, 1.25, 0.26); unit.add(knob);
  unit.position.set(0, 0, 0);
  root.add(unit);
  piece(unit, { name: 'Consola', desc: 'Consola sobre ruedas con pantalla y perilla de control.', move: { pos: [0, 0, 0] } });
  const scr = screen(0.46, 0.3, 'VANQUISH'); scr.position.set(0, 1.36, 0.26); scr.rotation.x = -0.2; root.add(scr);
  piece(scr, { name: 'Pantalla', desc: 'Pantalla de control del equipo.', move: { rot: [-0.35, 0, 0] } });
  // column + articulated arm
  const mast = new THREE.Group();
  const col = rb(0.16, 1.3, 0.16, 0.05, M.grayD); col.position.y = 2.1; mast.add(col);
  root.add(mast);
  const arm = new THREE.Group();
  const joint1 = sph(0.11, M.blueD); joint1.position.set(0, 2.75, 0); arm.add(joint1);
  for (const s of [-1, 1]) {
    const seg = rb(0.07, 0.75, 0.09, 0.03, M.blue); seg.position.set(s * 0.28, 2.55, 0.12); seg.rotation.z = s * 0.95; arm.add(seg);
    const j = sph(0.07, M.grayD); j.position.set(s * 0.58, 2.34, 0.12); arm.add(j);
    const panel = rb(0.1, 0.5, 0.42, 0.04, M.grayD); panel.position.set(s * 0.66, 2.08, 0.12); panel.rotation.z = s * 0.25; arm.add(panel);
    const pf = rb(0.02, 0.44, 0.36, 0.01, M.blue); pf.position.set(s * 0.6, 2.08, 0.12); pf.rotation.z = s * 0.25; arm.add(pf);
  }
  const topPanel = rb(0.5, 0.08, 0.42, 0.03, M.grayD); topPanel.position.set(0, 2.7, 0.12); arm.add(topPanel);
  root.add(arm);
  piece(arm, { name: 'Aplicador superior', desc: 'Brazo con paneles aplicadores que se ubican sobre la zona a tratar, sin contacto directo con la piel.', move: { rot: [0, 0.0, 0], pos: [0, 0.25, 0] } });
  return { root, target: [0, 1.45, 0], dist: 5.2 };
}

function exilis() {
  const root = new THREE.Group();
  const unit = new THREE.Group();
  unit.add(baseWithWheels(1.1, 0.75, 0.1, M.grayD, 4, 0.1));
  const body = rb(0.7, 1.8, 0.48, 0.1, M.white); body.position.y = 1.08; unit.add(body);
  for (const s of [-1, 1]) { const sd = rb(0.05, 1.6, 0.44, 0.02, M.blue); sd.position.set(s * 0.345, 1.05, 0); unit.add(sd); }
  const lg = decal('EXILIS', 0.42, 0.12, '#8fb0d2'); lg.position.set(0, 1.25, 0.243); unit.add(lg);
  const knob = cyl(0.06, 0.06, 0.03, M.chrome); knob.rotation.x = Math.PI / 2; knob.position.set(0.2, 1.55, 0.25); unit.add(knob);
  root.add(unit);
  piece(unit, { name: 'Torre', desc: 'Torre vertical sobre ruedas con laterales celestes.', move: { pos: [0, 0, 0] } });
  const top = rb(0.76, 0.14, 0.5, 0.06, M.blue); top.position.y = 2.02; root.add(top);
  const scr = screen(0.5, 0.32, 'EXILIS'); scr.position.set(-0.03, 1.8, 0.245); root.add(scr);
  piece(scr, { name: 'Pantalla', desc: 'Pantalla de control en la parte superior del frente.', move: { rot: [-0.2, 0, 0] } });
  // two handpieces on side holders
  function hp(s, scale) {
    const g = new THREE.Group();
    const holder = rb(0.14, 0.2, 0.12, 0.03, M.white2); holder.position.set(s * 0.47, 1.78, 0.02); g.add(holder);
    const grip = rb(0.1 * scale, 0.34, 0.1 * scale, 0.045, M.white); grip.position.set(s * 0.5, 1.66, 0.08); g.add(grip);
    const tip = cyl(0.06 * scale, 0.075 * scale, 0.07, M.chrome); tip.position.set(s * 0.5, 1.46, 0.08); g.add(tip);
    return g;
  }
  const h1 = hp(-1, 1.2); root.add(h1);
  piece(h1, { name: 'Aplicador corporal', desc: 'Aplicador que combina radiofrecuencia monopolar y ultrasonido para trabajar el cuerpo.', move: { pos: [-0.3, 0.2, 0.3], rot: [0, 0, 0.4] } });
  const h2 = hp(1, 0.85); root.add(h2);
  piece(h2, { name: 'Aplicador facial', desc: 'Aplicador más chico, pensado para zonas delicadas como el rostro y el contorno de ojos.', move: { pos: [0.3, 0.2, 0.3], rot: [0, 0, -0.4] } });
  root.add(cable([[-0.5, 1.84, 0.08], [-0.62, 1.4, 0.2], [-0.55, 0.8, 0.26], [-0.36, 0.5, 0.2]], 0.012, M.white2));
  root.add(cable([[0.5, 1.84, 0.08], [0.62, 1.4, 0.2], [0.55, 0.8, 0.26], [0.36, 0.5, 0.2]], 0.012, M.white2));
  return { root, target: [0, 1.15, 0], dist: 4.8 };
}

function fraxface() {
  const root = new THREE.Group();
  const unit = new THREE.Group();
  const body = rb(0.95, 1.25, 0.6, 0.12, M.black); body.position.y = 0.66; unit.add(body);
  const foot = rb(1.0, 0.06, 0.64, 0.025, M.grayD); foot.position.y = 0.03; unit.add(foot);
  const lg = decal('FRAXFACE', 0.16, 0.8, '#d0463c', true); lg.position.set(0.3, 0.62, 0.305); unit.add(lg);
  const top = rb(0.8, 0.08, 0.5, 0.03, M.dark); top.position.y = 1.3; unit.add(top);
  unit.position.set(0.25, 0, -0.05);
  root.add(unit);
  piece(unit, { name: 'Equipo de mesa', desc: 'Equipo compacto de mesa, de color negro, de Ecleris.', move: { pos: [0.15, 0, 0] } });
  const scr = screen(0.62, 0.42, 'FRAXFACE', '#e07a70'); scr.position.set(0.2, 0.92, 0.27); scr.rotation.x = -0.1; root.add(scr);
  piece(scr, { name: 'Pantalla táctil', desc: 'Pantalla frontal donde se eligen los parámetros.', move: { rot: [-0.25, 0, 0] } });
  // handpiece
  const app = new THREE.Group();
  const grip = rb(0.16, 0.5, 0.14, 0.06, M.white); app.add(grip);
  const neck = cyl(0.05, 0.07, 0.14, M.white2); neck.position.y = -0.3; app.add(neck);
  const tipB = rb(0.2, 0.1, 0.16, 0.03, M.grayD); tipB.position.y = -0.41; app.add(tipB);
  const goldTip = rb(0.17, 0.03, 0.13, 0.01, M.gold); goldTip.position.y = -0.47; app.add(goldTip);
  // microelectrodes hint
  app.position.set(-0.75, 0.75, 0.35); app.rotation.z = 0.35;
  root.add(app);
  piece(app, { name: 'Aplicador', desc: 'Aplicador liviano con 64 microelectrodos de contacto con la piel para producir un daño fraccionado.', move: { pos: [-0.25, 0.3, 0.25], rot: [0, 0.5, -0.3] } });
  root.add(cable([[-0.7, 1.0, 0.32], [-0.8, 0.4, 0.5], [-0.4, 0.08, 0.55], [0.1, 0.2, 0.3]]));
  return { root, target: [0, 0.75, 0], dist: 3.8 };
}

function harmony() {
  const root = new THREE.Group();
  const unit = new THREE.Group();
  unit.add(baseWithWheels(0.85, 0.7, 0.12, M.grayD, 4, 0.1));
  const body = rb(0.72, 1.45, 0.6, 0.14, M.beige); body.position.y = 0.92; unit.add(body);
  const vent = rb(0.3, 0.12, 0.01, 0.005, M.grayD); vent.position.set(0, 0.38, 0.302); unit.add(vent);
  const btn = cyl(0.035, 0.035, 0.02, new THREE.MeshStandardMaterial({ color: 0xb23a3a, roughness: 0.4 })); btn.rotation.x = Math.PI / 2; btn.position.set(-0.2, 0.72, 0.305); unit.add(btn);
  const lg = decal('HARMONY', 0.4, 0.1, '#8a8475'); lg.position.set(0.05, 1.25, 0.303); unit.add(lg);
  root.add(unit);
  piece(unit, { name: 'Gabinete', desc: 'Gabinete color beige sobre ruedas.', move: { pos: [0, 0, 0] } });
  const neck = rb(0.2, 0.18, 0.16, 0.04, M.beige); neck.position.set(0, 1.72, -0.05); root.add(neck);
  const scr = screen(0.6, 0.42, 'HARMONY', '#d8c49a'); scr.position.set(0, 1.95, 0.0); scr.rotation.x = -0.35; root.add(scr);
  piece(scr, { name: 'Pantalla', desc: 'Pantalla superior inclinada.', move: { rot: [-0.4, 0, 0] } });
  const app = new THREE.Group();
  const grip = rb(0.14, 0.36, 0.12, 0.05, M.white2); app.add(grip);
  const headH = rb(0.2, 0.16, 0.16, 0.04, M.beige); headH.position.y = 0.24; app.add(headH);
  const win = rb(0.12, 0.02, 0.1, 0.008, M.glass); win.position.y = 0.33; app.add(win);
  app.position.set(0.0, 1.0, 0.42); app.rotation.x = 0.2;
  root.add(app);
  piece(app, { name: 'Aplicador de luz pulsada', desc: 'Aplicador de mano que emite la luz pulsada intensa (IPL) sobre la piel.', move: { pos: [0.3, 0.2, 0.3], rot: [0.3, 0, -0.4] } });
  const hol = rb(0.26, 0.2, 0.14, 0.04, M.white2); hol.position.set(0, 1.0, 0.33); root.add(hol);
  root.add(cable([[0.0, 0.82, 0.42], [0.25, 0.5, 0.55], [0.45, 0.35, 0.35], [0.36, 0.6, 0.1]], 0.02, M.white2));
  return { root, target: [0, 1.05, 0], dist: 4.4 };
}

export const BUILDERS = { emsella, xwave, former, emtone, vanquish, exilis, fraxface, harmony };
