/* Building blocks for the About film: materials, bricks, sprites and brick-built people. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const scene = new THREE.Scene();
export const C = {
  red: 0xd9503f, blue: 0x2f6fd0, green: 0x3fa45b, yellow: 0xf2c23e, amber: 0xffa62b, white: 0xf1ece2,
  grey: 0x8d8a86, dark: 0x2b2a2e, teal: 0x23a8a0, purple: 0x8a5cc2, orange: 0xe8772e, navy: 0x25324f,
};
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const span = (t, a, b) => clamp((t - a) / (b - a));
export const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const out = (x) => 1 - Math.pow(1 - x, 3);
export const back = (x) => 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2); // overshoot: things "snap" in
export const mix = (a, b, p) => a + (b - a) * p;
export const between = (t, a, b) => t >= a && t < b;
export const rand = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
// ------------------------------------------------------------ pieces
export const mats = new Map();
export function plastic(color, extra = {}) {
  const key = color + JSON.stringify(extra);
  if (!mats.has(key)) mats.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.34, metalness: 0.02, ...extra }));
  return mats.get(key);
}
export const glow = (color, strength = 1.5) => plastic(color, { emissive: color, emissiveIntensity: strength });
export function mesh(geometry, material, parent, x = 0, y = 0, z = 0, shadow = true) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(x, y, z);
  m.castShadow = shadow;
  m.receiveShadow = shadow;
  parent.add(m);
  return m;
}
export const geos = new Map();
export const cached = (key, make) => geos.get(key) ?? geos.set(key, make()).get(key);
export const box = (w, h, d, r = 0.05) => cached(`b${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)));
export const cyl = (r, h, s = 20, r2 = r) => cached(`c${r},${h},${s},${r2}`, () => new THREE.CylinderGeometry(r2, r, h, s));
export const ball = (r, s = 20) => cached(`s${r},${s}`, () => new THREE.SphereGeometry(r, s, s * 0.7));
export const group = (parent = scene, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };

/** A building brick with studs, sized in stud units of 0.4. */
export function brick(parent, nx, nz, h, color, material) {
  const g = group(parent);
  const m = material ?? plastic(color);
  mesh(box(nx * 0.4 - 0.02, h, nz * 0.4 - 0.02, 0.035), m, g);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++)
    mesh(cyl(0.12, 0.08, 14), m, g, (i - (nx - 1) / 2) * 0.4, h / 2 + 0.035, (j - (nz - 1) / 2) * 0.4);
  return g;
}

export function texture(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return { ctx: c.getContext('2d'), tex: t, w, h };
}
/** A flat picture that always faces the camera: bubbles, symbols. */
export function sprite(parent, draw, w = 1, h = 1, px = 256) {
  const t = texture(px, Math.round((px * h) / w));
  draw(t.ctx, t.w, t.h);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t.tex, transparent: true, depthWrite: false }));
  s.scale.set(w, h, 1);
  parent.add(s);
  return s;
}
export const bubble = (parent, symbol, color = '#2b2a2e', left = true) => sprite(parent, (c, w, h) => {
  c.fillStyle = '#fbf7ee';
  c.beginPath(); c.roundRect(10, 10, w - 20, h - 60, 50); c.fill();
  c.beginPath(); c.moveTo(left ? 60 : w - 60, h - 55); c.lineTo(left ? 40 : w - 40, h - 8); c.lineTo(left ? 120 : w - 120, h - 55); c.fill();
  c.fillStyle = color; c.font = 'bold 84px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(symbol, w / 2, (h - 50) / 2 + 4);
}, 1.5, 1.2);
export const symbol = (parent, ch, color, size = 0.7) => sprite(parent, (c, w, h) => {
  c.font = `900 ${h * 0.82}px system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineWidth = 14; c.strokeStyle = '#1d1913'; c.strokeText(ch, w / 2, h * 0.55);
  c.fillStyle = color; c.fillText(ch, w / 2, h * 0.55);
}, size, size, 128);

// ------------------------------------------------------------ faces and people
export const faceCache = new Map();
export function faceTexture(expr, glasses) {
  const key = expr + glasses;
  if (faceCache.has(key)) return faceCache.get(key);
  const t = texture(256, 256), c = t.ctx;
  c.lineCap = 'round'; c.strokeStyle = c.fillStyle = '#231a14';
  const eye = (x) => {
    if (expr === 'happy') { c.lineWidth = 13; c.beginPath(); c.arc(x, 118, 20, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); return; }
    const r = expr === 'wow' ? 20 : expr === 'blink' ? 4 : 15;
    c.beginPath(); c.ellipse(x, 112, expr === 'blink' ? 16 : r, r, 0, 0, 7); c.fill();
    if (r > 10) { c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 5, 106, 5, 0, 7); c.fill(); c.fillStyle = '#231a14'; }
  };
  eye(84); eye(172);
  c.lineWidth = 11;
  const brow = (x, dir) => {
    const tilt = expr === 'worried' ? 16 * dir : expr === 'focus' ? -13 * dir : 0;
    const y = expr === 'wow' || expr === 'happy' ? 66 : 76;
    c.beginPath(); c.moveTo(x - 24, y + tilt); c.lineTo(x + 24, y - tilt); c.stroke();
  };
  brow(84, 1); brow(172, -1);
  c.beginPath();
  if (expr === 'happy') { c.arc(128, 160, 46, 0.05, Math.PI - 0.05); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.fillRect(100, 163, 56, 11); }
  else if (expr === 'worried') { c.arc(128, 205, 30, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
  else if (expr === 'talk' || expr === 'wow') { c.ellipse(128, 180, 22, expr === 'wow' ? 28 : 18, 0, 0, 7); c.fill(); }
  else { c.arc(128, 156, 36, 0.35, Math.PI - 0.35); c.stroke(); }
  if (glasses) {
    c.lineWidth = 8;
    for (const x of [84, 172]) { c.beginPath(); c.roundRect(x - 36, 86, 72, 54, 18); c.stroke(); }
    c.beginPath(); c.moveTo(120, 108); c.lineTo(136, 108); c.stroke();
  }
  faceCache.set(key, t.tex);
  return t.tex;
}

export function torsoGeometry() {
  return cached('torso', () => {
    const g = new RoundedBoxGeometry(1.08, 1.05, 0.56, 3, 0.07);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * mix(1, 0.74, (p.getY(i) + 0.52) / 1.05));
    g.computeVertexNormals();
    return g;
  });
}

/** An original brick-built person, about 3.3 units tall, feet at y = 0, facing +z. */
export function person({ shirt, pants, skin = 0xd9a273, hair = 0x2b1c14, style = 'short', glasses = false, suit = false, hero = false, ghost = 0 }) {
  const root = group();
  const body = group(root);
  const m = (color) => (ghost ? new THREE.MeshBasicMaterial({ color: C.amber, transparent: true, opacity: ghost, depthWrite: false }) : plastic(color));
  const cast = !ghost;
  const part = (geo, color, parent, x, y, z) => mesh(geo, m(color), parent, x, y, z, cast);
  const legs = [-1, 1].map((s) => {
    const hip = group(body, s * 0.25, 1.05, 0);
    part(box(0.45, 0.92, 0.5, 0.08), pants, hip, 0, -0.5, 0);
    part(box(0.47, 0.22, 0.68, 0.08), C.dark, hip, 0, -0.94, 0.09);
    return hip;
  });
  part(box(1.04, 0.18, 0.58, 0.05), C.dark, body, 0, 1.12, 0);
  const chest = group(body, 0, 1.2, 0);
  part(torsoGeometry(), shirt, chest, 0, 0.53, 0);
  if (!ghost && (suit || hero)) {
    const d = texture(256, 256), c = d.ctx;
    if (suit) {
      c.fillStyle = '#f4f1ea'; c.beginPath(); c.moveTo(70, 0); c.lineTo(186, 0); c.lineTo(128, 190); c.fill();
      c.fillStyle = '#c0392b'; c.beginPath(); c.moveTo(114, 14); c.lineTo(142, 14); c.lineTo(154, 160); c.lineTo(128, 196); c.lineTo(102, 160); c.fill();
    } else { // the hero wears a </> badge
      c.fillStyle = '#ffb454'; c.beginPath(); c.arc(128, 112, 70, 0, 7); c.fill();
      c.fillStyle = '#231a14'; c.font = '900 70px ui-monospace, monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('</>', 128, 116);
    }
    d.tex.needsUpdate = true;
    mesh(new THREE.PlaneGeometry(0.7, 0.78), new THREE.MeshStandardMaterial({ map: d.tex, transparent: true, roughness: 0.4 }), chest, 0, 0.55, 0.292, false);
  }
  const arms = [-1, 1].map((s) => {
    const shoulder = group(chest, s * 0.5, 0.86, 0);
    part(ball(0.19, 14), shirt, shoulder, s * 0.02, 0, 0);
    const a = part(cyl(0.155, 0.62, 14), shirt, shoulder, s * 0.12, -0.3, 0);
    a.rotation.z = s * 0.16;
    part(cyl(0.11, 0.2, 14), skin, shoulder, s * 0.17, -0.68, 0);
    const hand = mesh(cached('hand', () => new THREE.TorusGeometry(0.13, 0.072, 10, 18, Math.PI * 1.55)), m(skin), shoulder, s * 0.19, -0.87, 0.02, cast);
    hand.rotation.set(0, Math.PI / 2, -0.7);
    return shoulder;
  });
  part(cyl(0.17, 0.14, 14), skin, chest, 0, 1.1, 0);
  const head = group(chest, 0, 1.14, 0);
  part(box(0.92, 0.84, 0.84, 0.3), skin, head, 0, 0.43, 0);
  let face;
  if (!ghost) {
    face = mesh(new THREE.PlaneGeometry(0.76, 0.76), new THREE.MeshBasicMaterial({ map: faceTexture('neutral', glasses), transparent: true, depthWrite: false }), head, 0, 0.41, 0.428, false);
  }
  if (style === 'curly') {
    const curls = group(head);
    for (let i = 0; i < 80; i++) {
      const u = rand(i) * Math.PI * 2, r = Math.sqrt(rand(i + 50)) * 0.46;
      const x = Math.cos(u) * r, z = Math.sin(u) * r * 0.9 - 0.04;
      part(ball(0.105, 9), hair, curls, x, 0.86 + 0.14 * (1 - r) + rand(i + 9) * 0.07 - (z > 0.2 ? 0.02 : 0), z);
    }
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) part(ball(0.12, 10), hair, curls, s * 0.45, 0.72 - i * 0.09, -0.12 - i * 0.04);
    bake(curls);
  } else if (style === 'short') {
    part(box(0.98, 0.3, 0.9, 0.14), hair, head, 0, 0.85, -0.02);
    part(box(0.98, 0.5, 0.24, 0.1), hair, head, 0, 0.6, -0.38);
  } else if (style === 'bun') {
    part(box(0.98, 0.3, 0.9, 0.14), hair, head, 0, 0.85, -0.02);
    part(box(0.98, 0.72, 0.22, 0.1), hair, head, 0, 0.5, -0.4);
    part(ball(0.25, 14), hair, head, 0, 1.12, -0.18);
  }
  if (!ghost && style === 'headphones') {
    part(box(0.98, 0.3, 0.9, 0.14), hair, head, 0, 0.85, -0.02);
    part(cached('band', () => new THREE.TorusGeometry(0.55, 0.06, 8, 24, Math.PI)), C.dark, head, 0, 0.52, 0);
    for (const s of [-1, 1]) { const c = part(cyl(0.2, 0.16, 18), C.red, head, s * 0.53, 0.46, 0); c.rotation.z = Math.PI / 2; }
  }

  let expr = 'neutral';
  return {
    root,
    /** Arms: [forward, outward] in radians. Legs swing with `walk`, or fold with `sit`. */
    pose({ x = 0, y = 0, z = 0, ry = 0, lean = 0, l = [0, 0], r = [0, 0], walk = null, sit = false, face: e = 'neutral', nod = 0, turn = 0, visible = true, scale = 1 } = {}, t = 0, seed = 0) {
      root.visible = visible;
      root.position.set(x, y, z);
      root.rotation.y = ry;
      root.scale.setScalar(scale);
      const s = walk === null ? 0 : Math.sin(walk);
      body.position.y = walk === null ? Math.sin(t * 3 + seed) * 0.015 : Math.abs(Math.cos(walk)) * 0.12;
      body.rotation.x = lean;
      legs[0].rotation.x = sit ? -Math.PI / 2 : s * 0.85;
      legs[1].rotation.x = sit ? -Math.PI / 2 : -s * 0.85;
      arms[0].rotation.set(-l[0], 0, -l[1]);
      arms[1].rotation.set(-r[0], 0, r[1]);
      head.rotation.set(nod, turn, 0);
      const blink = e === 'neutral' && (t + seed) % 2.3 < 0.1;
      const want = blink ? 'blink' : e;
      if (face && want !== expr) { expr = want; face.material.map = faceTexture(want, glasses); }
    },
  };
}

/** Merge the still parts of a group into one mesh per material, to save draw calls. */
export function bake(root) {
  root.updateMatrixWorld(true);
  const toRoot = root.matrixWorld.clone().invert();
  const bins = new Map(), done = [];
  root.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.userData.keep) return;
    const geometry = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    geometry.applyMatrix4(toRoot.clone().multiply(o.matrixWorld));
    const key = `${o.material.uuid}${o.castShadow}`;
    if (!bins.has(key)) bins.set(key, { material: o.material, shadow: o.castShadow, list: [] });
    bins.get(key).list.push(geometry);
    done.push(o);
  });
  for (const o of done) o.removeFromParent();
  for (const { material, shadow, list } of bins.values()) {
    const m = new THREE.Mesh(mergeGeometries(list), material);
    m.castShadow = m.receiveShadow = shadow;
    root.add(m);
  }
  return root;
}
