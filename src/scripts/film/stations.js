/* The people and props at the three desks of the About film. */
import * as THREE from 'three';
import { scene, C, V, span, out, back, rand, plastic, glow, mesh, box, cyl, ball, group, brick, texture, sprite, bubble, symbol, person } from './pieces.js';

// ------------------------------------------------------------ station 1: the bug
export const desk1 = group(scene, 0.25, 0, 0.25);
mesh(box(2.9, 0.16, 1.35, 0.05), plastic(0xa9744a), desk1, 0, 1.58, 0);
for (const x of [-1.3, 1.3]) for (const z of [-0.55, 0.55]) mesh(box(0.14, 1.5, 0.14), plastic(C.dark), desk1, x, 0.76, z);
export const monitor = group(desk1, 0.3, 1.66, -0.15);
monitor.rotation.y = -0.34;
mesh(box(0.7, 0.08, 0.4), plastic(C.dark), monitor, 0, 0.04, 0);
mesh(box(0.14, 0.4, 0.1), plastic(C.dark), monitor, 0, 0.24, -0.05);
mesh(box(2.05, 1.32, 0.12, 0.06), plastic(C.dark), monitor, 0, 1.02, 0);
export const screen1 = texture(512, 320);
mesh(new THREE.PlaneGeometry(1.9, 1.18), new THREE.MeshBasicMaterial({ map: screen1.tex, toneMapped: false }), monitor, 0, 1.02, 0.066, false);
mesh(box(1.0, 0.07, 0.36), plastic(C.grey), desk1, -0.75, 1.7, 0.35).rotation.y = 0.35;
mesh(cyl(0.14, 0.28, 18), plastic(C.red), desk1, 1.2, 1.8, 0.4);
mesh(box(0.9, 0.14, 0.8), plastic(C.navy), scene, -1.85, 0.92, 0.1);
mesh(box(0.14, 1.3, 0.8), plastic(C.navy), scene, -2.34, 1.6, 0.1);
mesh(cyl(0.1, 0.85), plastic(C.dark), scene, -1.85, 0.45, 0.1);

export function drawScreen1(t, fixed, typing) {
  const c = screen1.ctx;
  c.fillStyle = fixed ? '#0f2a1a' : '#1c1416'; c.fillRect(0, 0, 512, 320);
  c.fillStyle = '#ffffff22'; c.fillRect(0, 0, 512, 34);
  for (const [i, col] of ['#e8705f', '#e6cf6a', '#8fc28a'].entries()) { c.fillStyle = col; c.beginPath(); c.arc(22 + i * 24, 17, 7, 0, 7); c.fill(); }
  const scroll = typing ? Math.floor(t * 16) : 0;
  for (let i = 0; i < 9; i++) {
    const k = i + scroll, y = 56 + i * 29;
    const bad = !fixed && !typing && (i === 3 || i === 4 || i === 6);
    c.fillStyle = fixed ? '#5fe08a' : bad ? '#ff5d4d' : typing ? ['#7fc7ff', '#e6cf6a', '#8fe0a0'][k % 3] : '#8d857d';
    c.fillRect(24 + (k % 3) * 26, y, 90 + rand(k) * 210, 11);
    c.fillRect(140 + (k % 3) * 26 + rand(k) * 210, y, 30 + rand(k + 4) * 70, 11);
  }
  if (fixed) {
    const s = 1 + Math.sin(t * 6) * 0.04;
    c.save(); c.translate(256, 170); c.scale(s, s);
    c.fillStyle = '#2fbf62'; c.beginPath(); c.arc(0, 0, 90, 0, 7); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 24; c.lineCap = 'round'; c.beginPath(); c.moveTo(-40, 4); c.lineTo(-10, 34); c.lineTo(46, -28); c.stroke();
    c.restore();
  } else if (!typing && Math.sin(t * 14) > -0.3) {
    c.fillStyle = '#ff4433'; c.beginPath(); c.roundRect(110, 110, 292, 104, 18); c.fill();
    c.fillStyle = '#fff'; c.font = 'bold 52px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('✕  ERROR', 256, 164);
  }
  screen1.tex.needsUpdate = true;
}

export const dev = person({ shirt: C.blue, pants: C.navy, hair: 0x6b3b1d, style: 'headphones' });
export const mates = [
  person({ shirt: C.green, pants: C.dark, skin: 0xf0c29a, hair: 0x8a2f1d, style: 'bun' }),
  person({ shirt: C.purple, pants: C.navy, skin: 0x8d5a3b, hair: 0x141010, style: 'short' }),
];
export const trouble = [symbol(scene, '?', '#ffd166', 0.9), symbol(scene, '!', '#ff5d4d', 0.75), symbol(scene, '?', '#ffd166', 0.6)];
export const bug = group(scene);
mesh(ball(0.2), plastic(C.red), bug).scale.set(1, 0.7, 1.25);
mesh(ball(0.12), plastic(C.dark), bug, 0, 0.02, 0.27);
for (const s of [-1, 1]) for (const z of [-0.14, 0, 0.14]) mesh(box(0.2, 0.03, 0.04), plastic(C.dark), bug, s * 0.23, -0.07, z);
export const codeBits = Array.from({ length: 22 }, (_, i) => brick(scene, 1, 1, 0.16, 0, glow([0x2fb862, 0x3a92e0, 0xe89a20][i % 3], 0.8)));
export const thumbs = symbol(scene, '✓', '#5fe08a', 1);

// ------------------------------------------------------------ station 2: too many ideas
export const thinker = person({ shirt: C.purple, pants: C.dark, skin: 0xf0c29a, hair: 0x3a2313, style: 'bun', glasses: true });
export const thought = group(scene, 12.7, 5.3, -1.0);
sprite(thought, (c, w, h) => {
  const blobs = [[0.5, 0.5, 0.3], [0.27, 0.56, 0.2], [0.73, 0.55, 0.21], [0.37, 0.34, 0.19], [0.62, 0.32, 0.2], [0.4, 0.66, 0.17], [0.62, 0.66, 0.18], [0.16, 0.5, 0.13], [0.85, 0.49, 0.13]];
  const paint = (grow, colour) => { c.fillStyle = colour; for (const [x, y, r] of blobs) { c.beginPath(); c.arc(x * w, y * h, r * h * 1.15 + grow, 0, 7); c.fill(); } };
  paint(9, '#b7a9ee');
  paint(0, '#4a4266');
}, 5.6, 3.1, 1024).material.opacity = 0.9;
export const puffs = [0, 1, 2].map((i) => mesh(ball(0.12 + i * 0.07), plastic(0xcfc8e8), scene, 13.0 - i * 0.12, 3.75 + i * 0.3, 0, false));

export function bulb(parent) {
  const g = group(parent);
  mesh(ball(0.28), glow(0xffc93d, 0.95), g, 0, 0.14, 0);
  mesh(cyl(0.13, 0.2, 14), plastic(C.grey, { metalness: 0.7 }), g, 0, -0.18, 0);
  mesh(cyl(0.09, 0.08, 14), plastic(C.dark), g, 0, -0.32, 0);
  return g;
}
export function clock(parent) {
  const g = group(parent);
  mesh(cyl(0.38, 0.1, 30), plastic(C.white), g).rotation.x = Math.PI / 2;
  mesh(new THREE.TorusGeometry(0.39, 0.065, 10, 30), plastic(C.red), g);
  const hands = [group(g, 0, 0, 0.08), group(g, 0, 0, 0.09)];
  mesh(box(0.05, 0.28, 0.02, 0.01), plastic(C.dark), hands[0], 0, 0.12, 0);
  mesh(box(0.06, 0.18, 0.02, 0.01), plastic(C.dark), hands[1], 0, 0.08, 0);
  g.userData.hands = hands;
  return g;
}
export function rocket(parent) {
  const g = group(parent);
  mesh(cyl(0.18, 0.55), plastic(C.white), g);
  mesh(cyl(0.18, 0.3, 20, 0.01), plastic(C.red), g, 0, 0.42, 0);
  mesh(ball(0.08), glow(0x5cc8ff, 1), g, 0, 0.08, 0.17);
  for (const a of [0, 2.1, 4.2]) mesh(box(0.06, 0.24, 0.22), plastic(C.red), g, Math.sin(a) * 0.2, -0.24, Math.cos(a) * 0.2).rotation.y = a;
  mesh(cyl(0.02, 0.34, 12, 0.13), glow(0xff8a1f, 2), g, 0, -0.45, 0);
  return g;
}
export function gear(parent, color = C.grey, r = 0.3) {
  const g = group(parent);
  mesh(new THREE.TorusGeometry(r, r * 0.3, 8, 24), plastic(color, { metalness: 0.5 }), g);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; mesh(box(r * 0.4, r * 0.4, r * 0.55), plastic(color, { metalness: 0.5 }), g, Math.cos(a) * r * 1.38, Math.sin(a) * r * 1.38, 0).rotation.z = a; }
  return g;
}
// A tiny superhero: the grand version of the idea.
export const caped = group(scene);
export const tiny = person({ shirt: C.blue, pants: C.red, style: 'short', hair: 0x141010 });
caped.add(tiny.root);
export const cape = mesh(new THREE.PlaneGeometry(1.1, 1.9, 4, 8), plastic(C.red, { side: THREE.DoubleSide }), tiny.root, 0, 1.4, -0.5);

export const ideas = [
  bulb(scene), clock(scene), rocket(scene), bulb(scene), gear(scene, C.teal), symbol(scene, '?', '#ff9ecb', 0.75),
  symbol(scene, '★', '#ffd166', 0.7), clock(scene), bulb(scene), symbol(scene, '$', '#8fe0a0', 0.7), caped,
];
export const talk = [bubble(scene, '…', '#2b2a2e', true), bubble(scene, '?!', '#8a5cc2', true), bubble(scene, '✓', '#1f9e4d', false), bubble(scene, '☁', '#2f6fd0', false)];
export const cloud = group(scene);
for (const [x, y, z, r] of [[0, 0, 0, 0.5], [-0.48, -0.08, 0, 0.34], [0.5, -0.08, 0, 0.36], [0.22, 0.3, 0, 0.34], [-0.24, 0.24, 0.05, 0.32], [0, -0.12, 0.25, 0.34]])
  mesh(ball(r), plastic(0x9fcbf5, { emissive: 0x2a6fc0, emissiveIntensity: 0.25, roughness: 0.75 }), cloud, x, y, z, false);
export const cloudGears = [gear(cloud, C.amber, 0.17), gear(cloud, C.teal, 0.12)];
cloudGears[0].position.set(-0.14, 0.02, 0.56);
cloudGears[1].position.set(0.26, -0.1, 0.56);
// The answer: a neat little build that assembles out of the cloud.
export const answerColors = [C.teal, C.teal, C.blue, C.yellow, C.white, C.amber];
export const answer = answerColors.map((c, i) => brick(scene, i < 2 ? 4 : i < 4 ? 3 : i < 5 ? 2 : 1, 2, 0.28, c, i === 5 ? glow(C.amber, 0.9) : undefined));
export const eureka = bulb(scene);

// ------------------------------------------------------------ station 3: the boss
export const boss = person({ shirt: C.navy, pants: C.navy, skin: 0xc98f63, hair: 0x77726c, style: 'short', glasses: true, suit: true });
export const desk3 = group(scene, 29.3, 0, 0.9);
mesh(box(2.2, 0.18, 1.1, 0.06), plastic(0x5c3b28), desk3, 0, 1.45, 0);
mesh(box(2.0, 1.36, 0.9, 0.05), plastic(0x46291b), desk3, 0, 0.68, -0.02);
mesh(box(0.9, 0.2, 0.7, 0.08), plastic(C.yellow), desk3, -0.45, 1.64, 0.1);
export const button = mesh(cyl(0.3, 0.24, 30, 0.26), glow(0xff3b30, 0.55), desk3, -0.45, 1.86, 0.1);

export const wall = group(scene, 27.2, 0, -2.4);
export const tiles = [];
for (let row = 0; row < 8; row++) for (let col = 0; col < 7; col++) {
  if (row > 0 && row < 7 && col > 0 && col < 6) continue; // only the frame is bricks, the middle is the screen
  const b = brick(wall, 2, 1, 0.45, row % 2 ? C.grey : C.dark);
  tiles.push({ b, x: -2.4 + col * 0.8, y: 0.75 + row * 0.47 });
}
for (const x of [-2, 2]) mesh(box(0.3, 0.6, 0.3), plastic(C.dark), wall, x, 0.3, 0);
export const dash = texture(1024, 640);
export const dashPlane = mesh(new THREE.PlaneGeometry(4.0, 2.75), new THREE.MeshBasicMaterial({ map: dash.tex, toneMapped: false, transparent: true }), wall, 0, 2.4, 0.05, false);
export function drawDash(t) {
  const c = dash.ctx;
  c.fillStyle = '#0e1826'; c.fillRect(0, 0, 1024, 640);
  const card = (x, y, w, h, at, title, draw) => {
    const p = back(span(t, at, at + 0.35));
    if (p <= 0) return;
    c.save(); c.translate(x + w / 2, y + h / 2); c.scale(p, p); c.translate(-w / 2, -h / 2);
    c.fillStyle = '#1b2c45'; c.beginPath(); c.roundRect(0, 0, w, h, 20); c.fill();
    c.fillStyle = '#9fc4ef'; c.font = 'bold 34px system-ui, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(title, 24, 46);
    draw(out(span(t, at + 0.2, at + 1.1)), w, h);
    c.restore();
  };
  card(24, 24, 480, 290, 9.9, 'Team', (p, w, h) => {
    [0.45, 0.62, 0.5, 0.8, 0.7, 0.95].forEach((v, i) => {
      c.fillStyle = i === 5 ? '#ffb454' : '#4f9dff';
      const bh = v * 195 * p;
      c.beginPath(); c.roundRect(36 + i * 72, h - 24 - bh, 48, bh, 8); c.fill();
    });
  });
  card(520, 24, 480, 290, 10.15, 'Flow', (p, w, h) => {
    const pts = [0.2, 0.35, 0.3, 0.55, 0.5, 0.75, 0.7, 0.92];
    c.strokeStyle = '#5fe08a'; c.lineWidth = 10; c.lineJoin = 'round'; c.beginPath();
    pts.forEach((v, i) => { if (i / 7 <= p + 0.001) c[i ? 'lineTo' : 'moveTo'](36 + (i * (w - 72)) / 7, h - 24 - v * 200); });
    c.stroke();
  });
  card(24, 330, 480, 286, 10.4, 'Health', (p) => {
    c.lineWidth = 44; c.strokeStyle = '#2b4468'; c.beginPath(); c.arc(150, 170, 80, 0, 7); c.stroke();
    c.strokeStyle = '#23c6b8'; c.beginPath(); c.arc(150, 170, 80, -1.57, -1.57 + 5.6 * p); c.stroke();
    c.fillStyle = '#5fe08a'; c.font = 'bold 64px system-ui, sans-serif'; c.textAlign = 'center'; c.fillText('✓', 150, 192);
    for (let i = 0; i < 3; i++) { c.fillStyle = ['#23c6b8', '#4f9dff', '#ffb454'][i]; c.fillRect(280, 110 + i * 50, 150 * p * (1 - i * 0.22), 22); }
  });
  card(520, 330, 480, 286, 10.65, 'Links & tools', (p, w) => {
    ['⚙', '✉', '☁', '⛁', '⚡', '🔗'].forEach((ch, i) => {
      if (i / 6 > p) return;
      const x = 34 + (i % 3) * 142, y = 76 + Math.floor(i / 3) * 100;
      c.fillStyle = ['#8a5cc2', '#d9503f', '#2f6fd0', '#23a8a0', '#e8772e', '#3fa45b'][i];
      c.beginPath(); c.roundRect(x, y, 120, 84, 18); c.fill();
      c.fillStyle = '#fff'; c.font = '50px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ch, x + 60, y + 44);
    });
  });
  dash.tex.needsUpdate = true;
}
export const linkNodes = [V(24.3, 4.5, -1.2), V(25.4, 5.6, -1.4), V(27.3, 5.2, -1.3), V(29.1, 5.75, -1.4), V(30.4, 4.55, -1.2)].map((p, i) => {
  const g = group(scene, p.x, p.y, p.z);
  mesh(ball(0.22), glow([C.teal, C.blue, C.amber, C.green, C.purple][i], 1.3), g);
  return g;
});
export const linkBars = linkNodes.slice(1).map((n, i) => {
  const a = linkNodes[i].position, b = n.position;
  const bar = mesh(cyl(0.04, 1, 10), glow(0x8fd0ff, 1), scene, 0, 0, 0, false);
  bar.userData = { a, b };
  bar.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
  return bar;
});
export const tools = [gear(scene, C.amber, 0.28), gear(scene, C.teal, 0.2)];
export const wrench = group(scene);
mesh(box(0.14, 0.75, 0.1), plastic(C.grey, { metalness: 0.7 }), wrench);
mesh(new THREE.TorusGeometry(0.17, 0.07, 8, 20, Math.PI * 1.5), plastic(C.grey, { metalness: 0.7 }), wrench, 0, 0.48, 0).rotation.z = Math.PI * 0.75;

