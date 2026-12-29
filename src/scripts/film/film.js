/*
 * The About film: a light leaves a database, runs through a generator, a broken line at a desk,
 * a head full of ideas, a factory and a CEO's desk, until everything is connected.
 * One small stage, a still camera, and every frame a pure function of the time t (0..STORY seconds).
 */
import * as THREE from 'three';
import { C, clamp, span, ease, mix, plastic, mesh, box, cyl, group, texture, sprite, contact, figure } from './pieces.js';

export const STORY = 24;
export const STILL = 21.5; // the frame shown to people who ask for less motion

export const CAPTIONS = /** @type {[number, string][]} */ ([
  [0, 'It starts with the data.'],
  [4.4, 'Something breaks.'],
  [7, 'Fixed.'],
  [8.6, 'Many ideas.'],
  [11.2, 'One clear plan.'],
  [13.2, 'Then it gets built.'],
  [16.2, 'A dashboard for the decisions.'],
  [19, 'Everything connected.'],
]);
export const captionAt = (t) => CAPTIONS.reduce((text, [at, next]) => (t >= at ? next : text), '');

const scene = new THREE.Scene();
scene.add(new THREE.HemisphereLight(0xffffff, 0x5560a0, 2.3));
const sun = new THREE.DirectionalLight(0xfff4e4, 1.6);
sun.position.set(-4, 9, 7);
scene.add(sun);

// ------------------------------------------------------------ ground and a quiet skyline
const studs = [];
for (let x = -10.4; x <= 10.4; x += 0.8) for (let z = -3.2; z <= 2.4; z += 0.8) studs.push([x, z]);
mesh(box(21.6, 0.3, 6.4), 0x252a4a, scene, 0, -0.16, -0.4);
const studMesh = new THREE.InstancedMesh(cyl(0.2, 0.07, 12), plastic(0x333a66), studs.length);
studs.forEach(([x, z], i) => studMesh.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x, 0.02, z)));
scene.add(studMesh);

for (const [x, w, h] of [[-7.6, 1.6, 2.6], [-2.2, 1.3, 3.3], [-0.6, 1.5, 2.2], [9.4, 1.4, 3]]) {
  const b = group(scene, x, 0, -5.4);
  mesh(box(w, h, 1), 0x3b3566, b, 0, h / 2, 0);
  for (let row = 0.6; row < h - 0.3; row += 0.7) for (const wx of [-w / 4, w / 4])
    mesh(box(0.2, 0.26, 0.02), new THREE.MeshBasicMaterial({ color: 0xffc857 }), b, wx, row, 0.51);
}
for (const [x, z] of [[-9.9, -2.8], [-4.6, -3], [1.9, -3.1], [10.1, -2.7]]) {
  mesh(cyl(0.12, 0.7, 8), 0x9a6337, scene, x, 0.35, z);
  for (let i = 0; i < 3; i++) mesh(cyl(0.6 - i * 0.14, 0.34, 10), 0x27ae60, scene, x, 0.86 + i * 0.34, z);
}

// ------------------------------------------------------------ database and generator
const database = group(scene, -8.8, 0, -0.9);
contact(scene, -8.8, -0.9, 3, 2.2);
const dbLamps = [0, 1, 2].map((i) => {
  mesh(cyl(0.95, 0.52, 28), 0x2f86ff, database, 0, 0.34 + i * 0.62, 0);
  mesh(cyl(0.99, 0.1, 28), 0x8fd0ff, database, 0, 0.62 + i * 0.62, 0);
  return mesh(box(0.34, 0.12, 0.05), new THREE.MeshBasicMaterial(), database, 0, 0.34 + i * 0.62, 0.95);
});

const generator = group(scene, -6.4, 0, -0.5);
contact(scene, -6.4, -0.5, 2.6, 2);
mesh(box(1.5, 1.2, 1), C.teal, generator, 0, 0.6, 0);
const wheel = group(generator, 0, 0.72, 0.56);
mesh(new THREE.TorusGeometry(0.42, 0.07, 8, 24), C.white, wheel);
for (const a of [0, Math.PI / 3, -Math.PI / 3]) mesh(box(0.08, 0.8, 0.05), C.white, wheel).rotation.z = a;
const genLamp = mesh(cyl(0.14, 0.2, 12), new THREE.MeshBasicMaterial(), generator, 0.45, 1.3, 0);

// ------------------------------------------------------------ the developer's desk
const dev = figure(scene, { shirt: C.green, pants: C.navy, hair: 0x7a4a24 });
const devAt = { x: -4.25, z: 0.15, ry: Math.PI / 2 - 0.45, sit: true };
dev.pose({ ...devAt, l: 1.05, r: 1.05 });
scene.updateMatrixWorld(true);
const keys = dev.hands[0].getWorldPosition(new THREE.Vector3()).add(dev.hands[1].getWorldPosition(new THREE.Vector3())).multiplyScalar(0.5);
const deskTop = keys.y - 0.22;
mesh(box(0.8, 0.16, 0.8), C.navy, scene, devAt.x - 0.15, 0.62, devAt.z - 0.05);
mesh(cyl(0.12, 0.56, 10), C.dark, scene, devAt.x - 0.15, 0.28, devAt.z - 0.05);
contact(scene, -3, 0.1, 2.6, 1.6);
mesh(box(1.7, 0.12, 1.1), C.wood, scene, -2.95, deskTop - 0.06, 0);
for (const x of [-3.7, -2.2]) for (const z of [-0.45, 0.45]) mesh(box(0.1, deskTop - 0.1, 0.1), C.dark, scene, x, (deskTop - 0.1) / 2, z);
mesh(box(0.34, 0.07, 0.74), C.grey, scene, keys.x, deskTop + 0.04, keys.z).rotation.y = -0.45;
const monitor = group(scene, -2.6, deskTop, -0.2);
monitor.rotation.y = -0.4;
mesh(box(0.14, 0.3, 0.1), C.dark, monitor, 0, 0.15, -0.03);
mesh(box(1.5, 0.98, 0.1), C.dark, monitor, 0, 0.76, 0);
const screen = texture(384, 240);
mesh(new THREE.PlaneGeometry(1.38, 0.86), new THREE.MeshBasicMaterial({ map: screen.tex }), monitor, 0, 0.76, 0.056);

let screenState = '';
function drawScreen(state) {
  if (state === screenState) return;
  screenState = state;
  const c = screen.ctx;
  c.fillStyle = '#17202b';
  c.fillRect(0, 0, 384, 240);
  const colour = { work: '#5cc8ff', broken: '#ff5a5a', fixed: '#3ee68a' }[state];
  for (let i = 0; i < 6; i++) {
    c.fillStyle = colour;
    c.fillRect(28 + (i % 3) * 22, 30 + i * 33, 120 + ((i * 67) % 150), 12);
  }
  if (state !== 'work') {
    c.beginPath(); c.arc(300, 170, 44, 0, 7); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 12; c.beginPath();
    if (state === 'fixed') { c.moveTo(280, 172); c.lineTo(296, 188); c.lineTo(322, 154); }
    else { c.moveTo(282, 152); c.lineTo(318, 188); c.moveTo(318, 152); c.lineTo(282, 188); }
    c.stroke();
  }
  screen.tex.needsUpdate = true;
}

// ------------------------------------------------------------ ideas, factory, CEO
const thinker = figure(scene, { shirt: 0xa259ff, pants: C.dark, hair: 0x3a2313, style: 'long', glasses: true });
const thought = sprite(scene, 2.7, 1.5, () => {}, 512);
thought.position.set(1.25, 4.15, 0);
let thoughtState = '';
function drawThought(state) {
  if (state === thoughtState) return;
  thoughtState = state;
  thought.userData.draw((c, w, h) => {
    c.fillStyle = '#f4f0e8';
    c.beginPath(); c.roundRect(6, 6, w - 12, h - 56, 34); c.fill();
    c.beginPath(); c.moveTo(w / 2 - 34, h - 52); c.lineTo(w / 2, h - 8); c.lineTo(w / 2 + 34, h - 52); c.fill();
    c.strokeStyle = '#3b4658'; c.lineWidth = 11; c.lineCap = c.lineJoin = 'round';
    const mid = (h - 44) / 2;
    const stroke = (draw) => { c.beginPath(); draw(); c.stroke(); };
    if (state === 'many') {
      // a light bulb, a clock and a question
      stroke(() => c.arc(100, mid - 14, 40, 0, 7));
      stroke(() => { c.moveTo(84, mid + 44); c.lineTo(116, mid + 44); });
      stroke(() => c.arc(256, mid, 54, 0, 7));
      stroke(() => { c.moveTo(256, mid - 30); c.lineTo(256, mid); c.lineTo(282, mid + 14); });
      c.fillStyle = '#3b4658'; c.font = 'bold 130px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('?', 414, mid + 6);
    } else {
      // one plan: three connected steps
      stroke(() => { c.moveTo(104, mid); c.lineTo(408, mid); });
      [104, 256, 408].forEach((x, i) => {
        c.fillStyle = i === 2 ? '#3f9b62' : '#3b4658';
        c.beginPath(); c.arc(x, mid, 34, 0, 7); c.fill();
      });
      c.strokeStyle = '#fff'; stroke(() => { c.moveTo(393, mid); c.lineTo(405, mid + 12); c.lineTo(425, mid - 13); });
    }
  });
}

const factory = group(scene, 4.3, 0, -3);
contact(scene, 4.3, -3, 4, 2.4);
mesh(box(2.8, 1.4, 1.2), 0xff7043, factory, 0, 0.7, 0);
for (let i = 0; i < 3; i++) {
  const roof = new THREE.Shape();
  roof.moveTo(0, 0); roof.lineTo(0.93, 0); roof.lineTo(0.93, 0.55);
  mesh(new THREE.ExtrudeGeometry(roof, { depth: 1.2, bevelEnabled: false }), C.yellow, factory, -1.4 + i * 0.93, 1.4, -0.6);
}
mesh(cyl(0.2, 1.4, 32), C.red, factory, -1.1, 2.2, -0.3);
const windows = [-0.85, 0, 0.85].map((x) => mesh(box(0.46, 0.4, 0.03), new THREE.MeshBasicMaterial(), factory, x, 0.75, 0.61));
const cog = group(factory, 0.95, 1.62, 0.66);
mesh(cyl(0.3, 0.1, 20), C.amber, cog).rotation.x = Math.PI / 2;
for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; mesh(box(0.14, 0.14, 0.1), C.amber, cog, Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0).rotation.z = a; }

const boss = figure(scene, { shirt: C.navy, pants: C.navy, hair: 0x8b8680, glasses: true, tie: true });
const bossAt = { x: 6.5, z: -0.15, ry: -0.2 };
const PRESS = 0.85; // arm angle with the hand on the button
boss.pose({ ...bossAt, r: PRESS });
scene.updateMatrixWorld(true);
const hand = boss.hands[1].getWorldPosition(new THREE.Vector3());
// the table and the button are built to meet that hand
const tableTop = hand.y - 0.25;
contact(scene, 6.7, 0.75, 2.8, 1.5);
mesh(box(2.2, 0.14, 0.9), C.wood, scene, 6.7, tableTop - 0.07, hand.z + 0.1);
for (const x of [5.75, 7.65]) mesh(box(0.14, tableTop - 0.12, 0.7), 0xb96a2f, scene, x, (tableTop - 0.12) / 2, hand.z + 0.1);
mesh(cyl(0.26, 0.08, 20), C.dark, scene, hand.x, tableTop + 0.04, hand.z);
const button = mesh(cyl(0.19, 0.14, 20), C.red, scene, hand.x, tableTop + 0.13, hand.z);

const board = group(scene, 8.75, 0, -0.9);
board.rotation.y = -0.25;
contact(scene, 8.75, -0.9, 2.6, 1);
for (const x of [-0.7, 0.7]) mesh(box(0.14, 1.2, 0.14), C.dark, board, x, 0.6, -0.05);
mesh(box(2.3, 1.55, 0.1), C.dark, board, 0, 1.95, 0);
const dash = texture(512, 340);
mesh(new THREE.PlaneGeometry(2.18, 1.43), new THREE.MeshBasicMaterial({ map: dash.tex }), board, 0, 1.95, 0.056);
let dashState = -1;
function drawDash(amount) {
  const step = Math.round(amount * 24);
  if (step === dashState) return;
  dashState = step;
  const p = step / 24, c = dash.ctx;
  c.fillStyle = '#17202b'; c.fillRect(0, 0, 512, 340);
  c.fillStyle = '#223246';
  for (const [x, y, w, h] of [[20, 20, 230, 150], [262, 20, 230, 150], [20, 184, 472, 136]]) { c.beginPath(); c.roundRect(x, y, w, h, 14); c.fill(); }
  [0.45, 0.6, 0.55, 0.8, 0.95].forEach((v, i) => { c.fillStyle = '#2f9bff'; c.fillRect(40 + i * 40, 152 - v * 110 * p, 26, v * 110 * p); });
  c.strokeStyle = '#3ee68a'; c.lineWidth = 8; c.lineJoin = 'round'; c.beginPath();
  [140, 122, 128, 96, 104, 66, 50].forEach((y, i) => { if (i <= p * 6) c[i ? 'lineTo' : 'moveTo'](284 + i * 31, y); });
  c.stroke();
  // the links between the parts
  c.strokeStyle = '#7f98b3'; c.lineWidth = 5;
  const nodes = [[70, 252], [160, 222], [256, 270], [352, 226], [442, 252]];
  c.beginPath(); nodes.forEach(([x, y], i) => { if (i <= p * 4) c[i ? 'lineTo' : 'moveTo'](x, y); }); c.stroke();
  nodes.forEach(([x, y], i) => { if (i <= p * 4) { c.fillStyle = '#ffb020'; c.beginPath(); c.arc(x, y, 15, 0, 7); c.fill(); } });
  dash.tex.needsUpdate = true;
}

const sami = figure(scene, { shirt: C.teal, pants: C.dark, hair: 0x2b1c14, style: 'curly' });

// ------------------------------------------------------------ the line and its light
const V = (x, z, y = 0.22) => new THREE.Vector3(x, y, z);
function pipe(points, flat = false) {
  const path = new THREE.CurvePath();
  const at = points.map(([x, z]) => new THREE.Vector3(x, flat ? 0.06 : 0.22, z));
  for (let i = 1; i < at.length; i++) path.add(new THREE.LineCurve3(at[i - 1], at[i]));
  const length = path.getLength();
  const uniforms = { uFront: { value: 0 }, uTime: { value: 0 }, uBoost: { value: 0 }, uLength: { value: length } };
  const core = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: 'varying float vAt; void main() { vAt = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform float uFront, uTime, uBoost, uLength; varying float vAt;
      void main() {
        float d = vAt * uLength;
        float wave = pow(0.5 + 0.5 * sin((d / 2.6 - uTime * 0.45) * 6.2832), 3.0);
        vec3 lit = mix(vec3(0.0, 0.70, 1.0), vec3(0.80, 1.0, 1.0), wave) * (1.0 + 0.12 * uBoost);
        float on = smoothstep(0.0, 0.5, uFront - d);
        gl_FragColor = vec4(mix(vec3(0.20, 0.22, 0.34), lit, on), 1.0);
      }`,
  });
  mesh(new THREE.TubeGeometry(path, Math.ceil(length * 24), flat ? 0.055 : 0.085, 8), core, scene);
  if (flat) return uniforms;
  const casing = new THREE.MeshBasicMaterial({ color: 0xbfd0e0, transparent: true, opacity: 0.14, depthWrite: false });
  mesh(new THREE.TubeGeometry(path, Math.ceil(length * 24), 0.15, 10), casing, scene);
  for (const p of at) mesh(cyl(0.19, 0.3, 12), 0x7f8bb5, scene, p.x, 0.17, p.z);
  return uniforms;
}
// The main pipe runs in front of everyone, so it never crosses a figure.
// Lines that have to be walked over are set flush into the floor.
const main = pipe([[-8.8, -0.1], [-8.8, 1.75], [8.6, 1.75], [8.6, -0.85]]);
const genBranch = pipe([[-6.4, 1.75], [-6.4, 0]]);
const deskBranch = pipe([[-1.45, 1.75], [-1.45, 0], [-2.2, 0]]);
const ideaBranch = pipe([[1.25, 1.75], [1.25, 0.45]], true);
const factoryBranch = pipe([[3.7, 1.75], [3.7, -2.4]], true);
const bossBranch = pipe([[6.7, 1.75], [6.7, 1.0]]);

// the break: a gap in the desk branch, a pool of light, then a clamp
const pool = mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: 0x00b4ff, transparent: true, opacity: 0.55, depthWrite: false }), scene, -1.45, 0.05, 0.85);
pool.rotation.x = -Math.PI / 2;
const broken = mesh(box(0.34, 0.34, 0.3), 0x1a1614, scene, -1.45, 0.22, 0.85);
const clampPiece = group(scene, -1.45, 0.22, 0.85);
mesh(box(0.44, 0.44, 0.34), C.blue, clampPiece);
for (const x of [-0.12, 0.12]) mesh(cyl(0.08, 0.1, 10), C.blue, clampPiece, x, 0.26, 0);

// small signs along the front, each lit when the light has arrived
const signs = [['DATA', -8.3, 0.3], ['POWER', -6.4, 1.7], ['CODE', -3, 4.2], ['IDEAS', 1.25, 9.4], ['BUILD', 4, 13.6], ['INSIGHT', 7.3, 17.8]].map(([name, x, at]) => {
  const draw = (on) => (c, w, h) => {
    c.fillStyle = on ? '#27d3ff' : '#4a4f6e';
    c.fillRect(w / 2 - 22, 0, 44, 8);
    c.fillStyle = on ? '#fff6e4' : '#a39a90';
    c.font = '700 46px ui-monospace, monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(name, w / 2, h / 2 + 6);
  };
  const s = sprite(scene, 2.5, 0.66, draw(false));
  s.position.set(x, -0.2, 2.9);
  return { at, s, draw, on: false };
});

// ------------------------------------------------------------ the story
// how far along the main line the light is, by time
const FLOW = [[0, 0], [0.5, 0], [1.6, 4.25], [3.9, 9.2], [7, 9.2], [9.2, 11.9], [13.2, 14.35], [15, 14.35], [17.4, 17.35], [18.4, 21.85], [30, 21.85]];
const track = (keys, t) => {
  let i = 1;
  while (i < keys.length - 1 && t > keys[i][0]) i++;
  const [a, from] = keys[i - 1], [b, to] = keys[i];
  return mix(from, to, ease(span(t, a, b)));
};

// Sami's walk: [time, x, z, direction to face once there]
const PATH = [
  [0, 0.15, 0.55, 0], [4.6, 0.15, 0.55, -1.2], [5.8, -0.45, 0.8, -1.5], [8.6, -0.45, 0.8, 1.35],
  [9.6, 1.25, 1.2, 1.57], [10.4, 2.8, 0.45, -0.9], [13.4, 2.8, 0.45, 1.45], [15.6, 4.7, 0.6, 0.9], [23, 4.7, 0.6, 0.2], [24, 4.7, 0.6, 0.2],
];
function samiAt(t) {
  let i = 1;
  while (i < PATH.length - 1 && t > PATH[i][0]) i++;
  const [a, ax, az, aFace] = PATH[i - 1], [b, bx, bz, bFace] = PATH[i];
  const p = span(t, a, b), far = Math.hypot(bx - ax, bz - az);
  if (far < 0.01) return { x: bx, z: bz, ry: mix(aFace, bFace, ease(span(t, a, a + 0.6))), walk: null };
  const heading = Math.atan2(bx - ax, bz - az);
  const turn = (from, to, k) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * k;
  let ry = turn(aFace, heading, ease(span(p, 0, 0.18)));
  if (p > 0.82) ry = turn(heading, bFace, ease(span(p, 0.82, 1)));
  return { x: mix(ax, bx, p), z: mix(az, bz, p), ry, walk: p > 0 && p < 1 ? p * far * 4.2 : null };
}

const BREAK = new THREE.Vector3(-1.45, 0.22, 0.85);
const held = new THREE.Vector3(), other = new THREE.Vector3();
const lamp = (m, on, colour = 0xffd23f) => m.material.color.setHex(on ? colour : 0x3a3f5c);
const turned = (t, from) => Math.max(0, t - from);

function update(t) {
  const front = track(FLOW, t);
  const broke = t >= 4.4, mended = t >= 7, done = t >= 19;
  const boost = ease(span(t, 19, 20));
  for (const u of [main, genBranch, deskBranch, ideaBranch, factoryBranch, bossBranch]) { u.uTime.value = t; u.uBoost.value = boost; }
  main.uFront.value = front;
  // nothing gets past the break until it is mended
  deskBranch.uFront.value = Math.min((t - 3.9) * 2.2, broke && !mended ? 0.95 : 99);
  genBranch.uFront.value = (t - 1.6) * 3;
  ideaBranch.uFront.value = (t - 9.2) * 1.4;
  factoryBranch.uFront.value = (t - 13.2) * 1.2;
  bossBranch.uFront.value = (t - 17.4) * 1.8;

  dbLamps.forEach((m, i) => lamp(m, t > 0.15 + i * 0.15, 0x8fd3f0));
  lamp(genLamp, t > 2.2);
  wheel.rotation.z = -turned(t, 2.2) * 1.1;
  windows.forEach((w, i) => lamp(w, t > 13.7 + i * 0.3));
  cog.rotation.z = -turned(t, 13.7) * 0.8;

  const open = broke && !mended;
  broken.visible = open;
  const spill = ease(span(t, 4.4, 5.8)) * (1 - ease(span(t, 7, 8.2)));
  pool.visible = spill > 0.01;
  pool.scale.set(spill * 0.95, spill * 0.7, 1);
  drawScreen(mended ? 'fixed' : broke ? 'broken' : 'work');

  const typing = !broke || mended ? Math.sin(t * 5) * 0.05 : 0;
  dev.pose({ ...devAt, l: open ? 0.5 : 1.05 + typing, r: open ? 0.5 : 1.05 - typing, look: open ? 'flat' : 'smile', nod: open ? 0.08 : 0 });

  const planned = t >= 11.2;
  thought.visible = t >= 8.6 && t < 14;
  thought.material.opacity = ease(span(t, 8.6, 9)) * (1 - ease(span(t, 13.4, 14)));
  drawThought(planned ? 'plan' : 'many');
  const talking = t > 10.2 && t < 13.2;
  thinker.pose({ x: 1.25, z: 0, ry: talking ? 0.55 : 0.1, r: t > 9 && t < 10.2 ? 1.5 : 0.1, look: t >= 8.6 && !planned ? 'flat' : 'smile' });

  const s = samiAt(t);
  const bend = ease(span(t, 5.8, 6.3)) * (1 - ease(span(t, 7, 7.5)));
  const carrying = t > 4.6 && t < 6.6;
  const explaining = t > 10.4 && t < 12.6;
  sami.pose({
    ...s,
    l: carrying || bend > 0 ? mix(0.9, 1.1, bend) : explaining ? 0.9 + Math.sin(t * 3) * 0.12 : 0.1,
    r: carrying || bend > 0 ? mix(0.9, 1.1, bend) : 0.1,
    lean: bend * 0.5,
  });
  // Sami carries the clamp over, then sets it on the break
  clampPiece.visible = t > 4.6;
  if (t < 7) {
    scene.updateMatrixWorld();
    sami.hands[0].getWorldPosition(held).add(sami.hands[1].getWorldPosition(other)).multiplyScalar(0.5);
    clampPiece.position.lerpVectors(held, BREAK, ease(span(t, 6.4, 7)));
  } else clampPiece.position.copy(BREAK);

  const pressing = ease(span(t, 18.4, 19)) * (1 - ease(span(t, 20, 20.6)));
  const raised = ease(span(t, 17.6, 18.4)) * (1 - ease(span(t, 20, 20.6)));
  // raise the hand, then bring it down onto the button
  const arm = mix(0.1, mix(1.45, PRESS, pressing), raised);
  boss.pose({ ...bossAt, r: arm, look: 'smile', nod: raised * 0.06 });
  button.position.y = tableTop + 0.13 - ease(span(t, 18.85, 19)) * (1 - ease(span(t, 20, 20.2))) * 0.05;
  drawDash(ease(span(t, 15.8, 18)));

  for (const sign of signs) {
    const on = done || t >= sign.at;
    if (on !== sign.on) { sign.on = on; sign.s.userData.draw(sign.draw(on)); }
  }
}

// ------------------------------------------------------------ camera and drawing
// on a narrow screen the camera follows the story instead of showing it all: [time, x]
const FOLLOW = [[0, -7], [2.4, -7], [4.2, -2.6], [8.4, -2.6], [10, 1.4], [13, 1.4], [14.2, 3.9], [15.4, 3.9], [16.6, 7.2], [20.5, 7.2], [23.6, -7], [24, -7]];

export function createFilm(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const camera = new THREE.PerspectiveCamera(20, 2.5, 1, 200);
  let narrow = false;
  return {
    draw(time) {
      const t = clamp(time, 0, STORY);
      update(t);
      // half the width and height of the stage that has to fit
      const halfW = narrow ? 4.2 : 10.5, halfH = 2.9;
      const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const distance = Math.max(halfW / (tan * camera.aspect), halfH / tan);
      const x = narrow ? track(FOLLOW, t) : 0.1;
      const pitch = 0.27;
      camera.position.set(x, 1.6 + Math.sin(pitch) * distance, Math.cos(pitch) * distance);
      camera.lookAt(x, 1.6, 0);
      renderer.render(scene, camera);
      return t;
    },
    resize(w, h) {
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      narrow = camera.aspect < 1.6;
      camera.updateProjectionMatrix();
    },
  };
}
