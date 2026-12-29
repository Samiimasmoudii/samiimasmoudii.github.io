/* Building blocks for the About film: flat materials, blocks, pictures and toy minifigures. */
import * as THREE from 'three';

export const C = {
  red: 0xff4d4d, blue: 0x2f86ff, green: 0x2ecc71, amber: 0xffb020, yellow: 0xffd23f, white: 0xf7f4ee,
  grey: 0x9aa3b5, dark: 0x2a2c3a, navy: 0x2f49a8, teal: 0x00bfb3, wood: 0xe08a45,
};
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const span = (t, a, b) => clamp((t - a) / (b - a));
export const ease = (x) => x * x * (3 - 2 * x);
export const mix = (a, b, p) => a + (b - a) * p;

const materials = new Map();
/** Matte plastic: no reflections, no glow. */
export function plastic(color) {
  if (!materials.has(color)) materials.set(color, new THREE.MeshLambertMaterial({ color }));
  return materials.get(color);
}
export function mesh(geometry, material, parent, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geometry, typeof material === 'number' ? plastic(material) : material);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
const geometries = new Map();
const cached = (key, make) => geometries.get(key) ?? geometries.set(key, make()).get(key);
export const box = (w, h, d) => cached(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d));
export const cyl = (r, h, s = 32, top = r) => cached(`c${r},${h},${s},${top}`, () => new THREE.CylinderGeometry(top, r, h, s));
export function group(parent, x = 0, y = 0, z = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}

export function texture(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return { ctx: canvas.getContext('2d'), tex, w, h };
}
/** A flat picture facing the camera. */
export function sprite(parent, w, h, draw, px = 256) {
  const t = texture(px, Math.round((px * h) / w));
  draw(t.ctx, t.w, t.h);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t.tex, transparent: true, depthWrite: false }));
  s.scale.set(w, h, 1);
  parent.add(s);
  s.userData.draw = (next) => { t.ctx.clearRect(0, 0, t.w, t.h); next(t.ctx, t.w, t.h); t.tex.needsUpdate = true; };
  return s;
}

/** A soft, still patch of shade under things. It stands in for realtime shadows. */
let shade;
export function contact(parent, x, z, w, d) {
  if (!shade) {
    const t = texture(64, 64);
    const g = t.ctx.createRadialGradient(32, 32, 4, 32, 32, 32);
    g.addColorStop(0, 'rgba(0,0,0,0.55)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    t.ctx.fillStyle = g;
    t.ctx.fillRect(0, 0, 64, 64);
    shade = new THREE.MeshBasicMaterial({ map: t.tex, transparent: true, depthWrite: false });
  }
  const m = mesh(new THREE.PlaneGeometry(w, d), shade, parent, x, 0.012, z);
  m.rotation.x = -Math.PI / 2;
  return m;
}

// ------------------------------------------------------------ minifigures
const faces = new Map();
function face(mood, glasses) {
  const key = mood + glasses;
  if (faces.has(key)) return faces.get(key);
  const t = texture(1024, 512), c = t.ctx;
  c.scale(4, 4);
  c.fillStyle = c.strokeStyle = '#241c14';
  c.lineCap = 'round';
  for (const x of [98, 158]) { c.beginPath(); c.arc(x, 48, 9, 0, 7); c.fill(); }
  c.lineWidth = 7;
  c.beginPath();
  if (mood === 'flat') { c.moveTo(108, 90); c.lineTo(148, 90); }
  else c.arc(128, 68, 30, 0.6, Math.PI - 0.6);
  c.stroke();
  if (glasses) {
    c.lineWidth = 5;
    for (const x of [98, 158]) c.strokeRect(x - 22, 32, 44, 32);
    c.beginPath(); c.moveTo(120, 46); c.lineTo(136, 46); c.stroke();
  }
  faces.set(key, t.tex);
  return t.tex;
}

const torso = () => cached('torso', () => {
  const shape = new THREE.Shape();
  shape.moveTo(-0.52, 0); shape.lineTo(0.52, 0); shape.lineTo(0.38, 0.92); shape.lineTo(-0.38, 0.92);
  return new THREE.ExtrudeGeometry(shape, { depth: 0.46, bevelEnabled: false }).translate(0, 0, -0.23);
});
const headShape = () => cached('head', () => new THREE.LatheGeometry(
  [[0, 0], [0.3, 0], [0.37, 0.07], [0.37, 0.52], [0.3, 0.59], [0, 0.59]].map(([x, y]) => new THREE.Vector2(x, y)), 48));

/** A classic toy minifigure, about 2.8 units tall, feet at y = 0, facing +z. */
export function figure(parent, { shirt, pants, hair, style = 'short', glasses = false, tie = false }) {
  const root = group(parent);
  const shadow = contact(parent, 0, 0, 1.6, 1.2);
  const legs = [-1, 1].map((s) => {
    const hip = group(root, s * 0.235, 0.92, 0);
    mesh(box(0.43, 0.9, 0.44), pants, hip, 0, -0.44, 0);
    mesh(box(0.43, 0.2, 0.16), pants, hip, 0, -0.79, 0.29);
    return hip;
  });
  mesh(box(0.94, 0.2, 0.46), pants, root, 0, 0.98, 0);
  const chest = group(root, 0, 1.08, 0);
  mesh(torso(), shirt, chest);
  if (tie) {
    mesh(box(0.34, 0.5, 0.02), C.white, chest, 0, 0.64, 0.235);
    mesh(box(0.12, 0.46, 0.02), C.red, chest, 0, 0.62, 0.25);
  }
  const arms = [-1, 1].map((s) => {
    const shoulder = group(chest, s * 0.47, 0.72, 0);
    const upper = mesh(cyl(0.14, 0.62, 24), shirt, shoulder, s * 0.08, -0.26, 0);
    upper.rotation.z = s * 0.2;
    mesh(cyl(0.085, 0.14, 20), C.yellow, shoulder, s * 0.15, -0.63, 0);
    const hand = mesh(cached('hand', () => new THREE.TorusGeometry(0.11, 0.06, 16, 28, Math.PI * 1.5)), C.yellow, shoulder, s * 0.15, -0.77, 0);
    hand.rotation.set(0, Math.PI / 2, -0.75);
    return { shoulder, hand };
  });
  const head = group(chest, 0, 0.96, 0);
  mesh(headShape(), C.yellow, head);
  mesh(cyl(0.16, 0.12, 32), C.yellow, head, 0, 0.64, 0);
  const faceMaterial = new THREE.MeshBasicMaterial({ map: face('smile', glasses), transparent: true, depthWrite: false });
  mesh(cached('face', () => new THREE.CylinderGeometry(0.374, 0.374, 0.46, 40, 1, true, -1.2, 2.4)), faceMaterial, head, 0, 0.3, 0);

  // hair is one snap-on piece
  const cap = () => mesh(cached('cap', () => new THREE.SphereGeometry(0.42, 40, 16, 0, Math.PI * 2, 0, Math.PI * 0.5)), hair, head, 0, 0.45, 0);
  const back = () => cached('back', () => new THREE.CylinderGeometry(0.42, 0.42, 1, 40, 1, true, Math.PI * 0.55, Math.PI * 0.9));
  cap();
  if (style === 'curly') {
    const bump = cached('curl', () => new THREE.SphereGeometry(0.15, 20, 14));
    for (let ring = 0; ring < 2; ring++) for (let i = 0; i < (ring ? 6 : 11); i++) {
      const a = (i / (ring ? 6 : 11)) * Math.PI * 2 + ring * 0.4, r = ring ? 0.2 : 0.35;
      mesh(bump, hair, head, Math.sin(a) * r, 0.62 + ring * 0.19 - (Math.cos(a) > 0.5 && !ring ? -0.04 : 0), Math.cos(a) * r - 0.03);
    }
    mesh(back(), hair, head, 0, 0.36, 0).scale.y = 0.3;
  } else if (style === 'long') {
    mesh(back(), hair, head, 0, 0.18, 0).scale.y = 0.6;
  } else {
    mesh(back(), hair, head, 0, 0.36, 0).scale.y = 0.24;
  }

  let mood = 'smile';
  return {
    root,
    hands: arms.map((a) => a.hand),
    /** `l` and `r` raise an arm forward, in radians. `walk` swings the legs. */
    pose({ x = 0, z = 0, ry = 0, l = 0.1, r = 0.1, lean = 0, walk = null, sit = false, look = 'smile', nod = 0, visible = true } = {}) {
      root.visible = shadow.visible = visible;
      root.position.set(x, 0, z);
      root.rotation.y = ry;
      shadow.position.set(x, 0.012, z);
      const s = walk === null ? 0 : Math.sin(walk) * 0.5;
      legs[0].rotation.x = sit ? -Math.PI / 2 : s;
      legs[1].rotation.x = sit ? -Math.PI / 2 : -s;
      chest.rotation.x = lean;
      arms[0].shoulder.rotation.x = walk === null ? -l : -s * 0.6;
      arms[1].shoulder.rotation.x = walk === null ? -r : s * 0.6;
      head.rotation.x = nod;
      if (look !== mood) { mood = look; faceMaterial.map = face(look, glasses); }
    },
  };
}
