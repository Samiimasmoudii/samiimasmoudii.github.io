/*
 * The About film: water carries energy from a tower, through a generator, a burst pipe,
 * a head full of ideas, a factory and a CEO's desk, until everything is connected.
 * Every frame is a pure function of the story time t (0..STORY), so any moment can be drawn on its own.
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { scene, C, V, clamp, span, ease, out, back, mix, between, rand, plastic, glow, mesh, box, cyl, group, person } from './pieces.js';
import * as S from './stations.js';
import { updateWorld, tintGround, halo, main, marks } from './world.js';

export const STORY = 21;
export const STILL = 18; // the frame shown to people who ask for less motion

// ------------------------------------------------------------ light
scene.add(new THREE.HemisphereLight(0xfff1da, 0x3a2f26, 0.85));
const sun = new THREE.DirectionalLight(0xfff0d8, 1.9);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);
const moods = [[0, 0xff5a44], [14, 0x8a7cff], [28, 0x3fb6ff]].map(([x, c]) => {
  const l = new THREE.PointLight(c, 0, 14, 1.6);
  l.position.set(x, 6.5, 5);
  scene.add(l);
  return l;
});

// ------------------------------------------------------------ the hero
const hero = person({ shirt: C.teal, pants: C.dark, style: 'curly', hero: true });
const ghosts = [0.13, 0.08, 0.04].map((o) => person({ shirt: C.amber, pants: C.amber, style: 'none', ghost: o }));
const streaks = Array.from({ length: 11 }, () => mesh(box(1, 0.022, 0.022, 0.008), glow(0xffd089, 0.9), scene, 0, 0, 0, false));
const laptop = group(scene);
mesh(box(0.8, 0.06, 0.55), plastic(C.grey, { metalness: 0.5 }), laptop);
const lid = mesh(box(0.8, 0.55, 0.05), plastic(C.grey, { metalness: 0.5 }), laptop, 0, 0.27, 0.3);
mesh(box(0.2, 0.2, 0.02), glow(C.amber, 1.4), lid, 0, 0, 0.035);
const spanner = group(scene);
mesh(box(0.13, 0.95, 0.09), plastic(C.grey, { metalness: 0.8 }), spanner, 0, 0.4, 0);
mesh(new THREE.TorusGeometry(0.17, 0.07, 8, 20, Math.PI * 1.5), plastic(C.grey, { metalness: 0.8 }), spanner, 0, 0.98, 0).rotation.z = Math.PI * 0.75;
const bulbGlow = halo(scene, 0xffd060, 3.6, 12.7, 4.6, 0.4, 0);
const cloudGlow = halo(scene, 0x6fb8ff, 3.4, 14.65, 3.9, 0.3, 0);
const buttonGlow = halo(scene, 0xff6a3a, 2.2, 28.85, 2.05, 1.2, 0);

const rings = [0, 1, 2].map(() => {
  const r = mesh(new THREE.TorusGeometry(1, 0.022, 8, 80), new THREE.MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, depthWrite: false }), scene, 28.85, 0.16, 1.0, false);
  r.rotation.x = Math.PI / 2;
  return r;
});
const confetti = new THREE.InstancedMesh(box(0.16, 0.09, 0.16, 0.02), plastic(0xffffff), 420);
{
  const c = new THREE.Color();
  for (let i = 0; i < 420; i++) confetti.setColorAt(i, c.set([C.red, C.blue, C.green, C.yellow, C.amber, C.purple, C.teal][Math.floor(rand(i + 21) * 7)]));
}
confetti.frustumCulled = false;
scene.add(confetti);
const dummy = new THREE.Object3D();
const BURSTS = [[4.8, V(0.4, 3.4, 0.6)], [9.55, V(14.2, 3.6, 0.6)], [15.6, V(0, 5, 0.5)], [15.8, V(14, 6, 0.5)], [16.0, V(28, 5.5, 0.5)], [16.7, V(7, 6, 1)], [16.9, V(21, 7, -2)]];
function burst(t) {
  for (let i = 0; i < 420; i++) {
    const [at, from] = BURSTS[i % BURSTS.length];
    const age = t - at - rand(i) * 0.15;
    if (age < 0 || age > 2.4) dummy.scale.setScalar(0);
    else {
      const a = rand(i + 1) * 7, sp = 1.2 + rand(i + 2) * 3.4;
      dummy.position.set(from.x + Math.cos(a) * sp * age, Math.max(0.1, from.y + (2 + rand(i + 3) * 4) * age - 4.2 * age * age), from.z + Math.sin(a) * sp * age * 0.5);
      dummy.rotation.set(age * 7 * rand(i), age * 5, age * 9 * rand(i + 4));
      dummy.scale.setScalar(1);
    }
    dummy.updateMatrix();
    confetti.setMatrixAt(i, dummy.matrix);
  }
  confetti.instanceMatrix.needsUpdate = true;
}

// ------------------------------------------------------------ the script
// How far the water has got: [time, distance along the main pipe].
const FLOW = [
  [0, marks.generator * 0.45], [1.0, marks.generator], [1.9, marks.burst], [4.55, marks.burst], [6.1, marks.thinker],
  [9.6, marks.thinker], [10.7, marks.factory + 1], [12.4, marks.boss], [14.1, marks.boss], [16.4, marks.end], [STORY, marks.end],
];
// Camera: [time, look-at x, look-at y, distance, height]
const SHOTS = [
  [0, -9.6, 3.0, 17, 6.4], [1.0, -6.0, 2.0, 13, 4.8], [1.9, -0.8, 1.9, 12.5, 4.6], [2.7, -0.2, 2.1, 12.8, 5.2], [3.8, 0.5, 2.0, 11.6, 4.8],
  [4.55, 0.3, 1.6, 10.4, 4.8], [5.3, 0.4, 2.3, 12.6, 4.8], [6.15, 14.0, 3.5, 15.5, 5.2], [7.35, 14.2, 3.5, 14.2, 4.8], [8.55, 14.3, 3.4, 13, 4.2],
  [9.7, 14.1, 3.1, 12.8, 4.4], [10.65, 20.8, 2.9, 15, 6], [11.45, 21.2, 2.9, 14.4, 5.8], [12.15, 27.6, 3.0, 14.5, 4.8], [13.2, 27.7, 3.0, 13, 4.4],
  [13.85, 27.9, 2.9, 11.8, 4.4], [14.4, 27.9, 2.9, 11.4, 4.2], [16.2, 10.6, 3.3, 37, 14], [19.0, 10.3, 3.0, 34.5, 12.5], [STORY, 10.3, 3.0, 34.5, 12.5],
];
// Phones cannot hold the whole world at once, so the finale travels along it instead.
const SHOTS_NARROW = [...SHOTS.filter((s) => s[0] <= 14.4), [16.2, 21, 3.0, 17, 7.5], [19.4, 4, 2.8, 17, 7], [STORY, 3, 2.8, 17, 7]];
let narrow = false;
/** @type {[number, string][]} */
const CAPTIONS = [
  [0.2, 'Energy starts here.'], [2.0, 'A leak. Everyone is stuck.'], [4.6, 'Fixed.'], [6.1, 'Too many ideas.'], [7.55, 'Talk it through. Build it in the cloud.'],
  [9.2, 'One clear answer.'], [10.55, 'The factory wakes up.'], [12.1, 'A dashboard, the links, the tools.'], [13.75, 'One button.'], [15.1, 'Everything flows.'],
];
export const captionAt = (t) => [...CAPTIONS].reverse().find(([at]) => t >= at)?.[1] ?? '';

function keyframes(list, t) {
  let i = list.findIndex((s) => s[0] > t);
  if (i < 0) i = list.length - 1;
  const a = list[Math.max(0, i - 1)], b = list[i];
  const p = ease(span(t, a[0], b[0]));
  return a.map((v, k) => mix(v, b[k], p));
}

/** Where the hero is while sprinting between stations. */
const LEGS = [[2.65, 3.35, -9, 2.35], [5.35, 6.15, 2.35, 15.75], [10.15, 10.75, 15.75, 19.0], [11.4, 12.05, 19.0, 25.1]];
function heroPath(t) {
  let x = -9;
  for (const [a, b, from, to] of LEGS) if (t >= a) x = mix(from, to, ease(span(t, a, b)));
  return { x, running: LEGS.some(([a, b]) => between(t, a, b)) };
}

function update(t) {
  const end = t > STORY - 0.4;
  const party = t > 15.4;

  // ---- station 1: the leak
  const leak = span(t, 1.9, 2.1) * (1 - span(t, 4.25, 4.55));
  const pool = out(span(t, 1.95, 4.3)) * (1 - ease(span(t, 4.55, 5.5)));
  const sealed = span(t, 4.15, 4.5);
  const fixed = t >= 4.55;
  const stuck = !fixed && t > 1.9 && t < 3.3;
  const typing = between(t, 3.35, 3.95);
  S.drawScreen1(t, fixed || t < 1.9, typing);
  const happy1 = between(t, 4.65, 6.2) || party;
  S.dev.pose({
    x: -1.75, z: 0.1, y: happy1 ? Math.abs(Math.sin(t * 8)) * 0.35 : 0, ry: happy1 ? 0.25 : 0.75, sit: !happy1,
    l: happy1 ? [0.2, 2.7] : stuck ? [2.5, 0.5] : [0.9, 0.1],
    r: happy1 ? [0.2, 2.7] : stuck ? [0.9 + Math.sin(t * 9) * 0.06, 0] : [0.9, 0.1],
    face: happy1 || fixed ? 'happy' : stuck ? 'worried' : 'neutral',
    nod: stuck ? 0.12 : 0, turn: stuck ? Math.sin(t * 6) * 0.3 : 0.1,
  }, t, 1);
  S.mates.forEach((m, i) => {
    const s = i ? 1 : -1;
    const up = happy1 ? out(span(t, 4.65 + i * 0.12, 5 + i * 0.12)) : 0;
    m.pose({
      x: s < 0 ? -3.7 : 3.9, z: -1.7, ry: -s * 0.3,
      y: happy1 ? Math.abs(Math.sin(t * 8 + i * 2)) * 0.4 : stuck ? Math.abs(Math.sin(t * 10 + i)) * 0.12 : 0,
      l: up ? [0.2, 2.6 * up] : stuck ? [2.4 + Math.sin(t * 9 + i) * 0.3, 0.5] : [0.1, 0],
      r: up ? [0.2, 2.6 * up] : stuck && i ? [2.4, 0.5] : [0.1, 0],
      face: happy1 ? 'happy' : stuck ? (i ? 'wow' : 'worried') : 'neutral',
    }, t, i + 4);
  });
  S.trouble.forEach((s, i) => {
    s.visible = between(t, 2.05, 4.4);
    s.position.set(-2.4 + i * 0.75, 4.05 + (i % 2) * 0.35 + Math.sin(t * 6 + i * 2) * 0.12, 0.3);
    s.material.opacity = Math.min(span(t, 2.05, 2.25), 1 - span(t, 4.2, 4.4));
  });
  const squash = span(t, 3.75, 4.05);
  S.bug.visible = !fixed && !end;
  S.bug.position.set(0.1 + Math.sin(t * 5) * 0.75 + squash * 1.2, 1.76 + squash * 2.4, 0.72);
  S.bug.rotation.set(squash * 9, Math.cos(t * 5) * 1.2, squash * 7);
  S.bug.scale.setScalar(1 - squash * 0.8);
  S.codeBits.forEach((b, i) => {
    const start = 3.35 + i * 0.028, p = span(t, start, start + 0.34);
    b.visible = p > 0 && p < 1;
    b.position.set(mix(1.7, 0.45 + (rand(i) - 0.5) * 1.1, p), mix(2.2, 2.7 + (rand(i + 5) - 0.5) * 0.8, p) + Math.sin(p * Math.PI) * 1.2, mix(0.9, 0.25, p));
    b.rotation.set(p * 5, p * 7, 0);
  });
  S.thumbs.visible = between(t, 4.65, 5.5);
  S.thumbs.position.set(3.0, 3.9 + out(span(t, 4.65, 5.0)) * 0.6, 0.6);

  // ---- station 2: too many ideas (u is this station's own clock)
  const u = t - 1.55;
  const solved = u >= 7.6;
  const absorbed = span(u, 6.1, 7.0);
  const talking = between(u, 4.8, 6.0);
  S.thinker.pose({
    x: 12.7, z: 0.2, ry: between(u, 4.7, 7.4) ? 0.75 : 0.15, y: between(u, 7.9, 8.7) || party ? Math.abs(Math.sin(t * 8)) * 0.35 : 0,
    l: solved ? [0.3, 2.6] : talking ? [1.2 + Math.sin(u * 11) * 0.3, 0.5] : [2.4, 0.6],
    r: solved ? [0.3, 2.6] : talking ? [1.0 + Math.cos(u * 9) * 0.3, 0.6] : between(u, 6.0, 7.6) ? [0.4, 0.3] : [2.3 + Math.sin(t * 7) * 0.15, 0.6],
    face: solved ? 'happy' : talking ? (Math.sin(u * 16) > 0 && u < 5.5 ? 'talk' : 'neutral') : u > 6 ? 'wow' : 'worried',
    turn: !talking && u < 4.8 ? Math.sin(t * 7) * 0.4 : 0, nod: !talking && u < 4.8 ? -0.2 : 0,
  }, t, 2);
  const mind = 1 - ease(span(u, 6.3, 7.1));
  S.thought.scale.setScalar(Math.max(0.001, mind));
  S.thought.visible = mind > 0.01 && !end;
  S.puffs.forEach((p, i) => { p.visible = S.thought.visible; p.scale.setScalar(mind * (1 + Math.sin(t * 5 + i) * 0.1)); });
  const cloudAt = V(14.65, 3.9 + Math.sin(t * 4) * 0.08, 0.7);
  S.ideas.forEach((o, i) => {
    const a = (i / S.ideas.length) * Math.PI * 2 + t * (0.9 + (i % 3) * 0.25);
    const home = V(12.7 + Math.cos(a) * (1.5 + (i % 3) * 0.45), 5.25 + Math.sin(a * 1.4 + i) * 0.85, Math.sin(a) * 0.9);
    const p = ease(clamp(absorbed * 1.6 - i * 0.055));
    o.visible = p < 0.98 && !end;
    o.position.lerpVectors(home, cloudAt, p);
    o.position.y += Math.sin(p * Math.PI) * 1.1;
    const s = (1 - p * 0.75) * (1 + Math.sin(t * 8 + i) * 0.06);
    if (o.isSprite) o.scale.set(0.75 * s, 0.75 * s, 1);
    else { o.scale.setScalar(s); if (o !== S.caped) o.rotation.set(Math.sin(t * 2 + i) * 0.3, t * 1.5 + i, Math.sin(t * 3 + i) * 0.25); }
    if (o.userData.hands) { o.userData.hands[0].rotation.z = -t * 14; o.userData.hands[1].rotation.z = -t * 3; o.rotation.y = 0; }
  });
  S.caped.rotation.set(0, 0, 0);
  S.tiny.pose({ ry: 0.5, lean: 0.9, l: [3.0, 0.15], r: [3.0, 0.15], scale: 0.36, face: 'happy' }, t, 3);
  {
    const p = S.cape.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(t * 16 + p.getY(i) * 3) * 0.18 * (0.95 - p.getY(i)));
    p.needsUpdate = true;
    S.cape.geometry.computeVertexNormals();
  }
  S.talk.forEach((b, i) => {
    const at = 4.8 + i * 0.3, p = back(span(u, at, at + 0.22));
    b.visible = p > 0.01 && u < at + 0.55;
    b.position.set(i < 2 ? 11.5 : 16.9, 3.75, 0.8);
    b.scale.set(1.45 * p, 1.16 * p, 1);
  });
  const cloudIn = back(span(u, 5.75, 6.15)), cloudOut = 1 - span(u, 7.75, 8.05);
  S.cloud.visible = between(u, 5.75, 8.05);
  S.cloud.position.copy(cloudAt);
  S.cloud.scale.setScalar(Math.max(0.001, cloudIn * cloudOut * (1 + (between(u, 6.2, 7.2) ? Math.sin(t * 22) * 0.1 : 0))));
  S.cloudGears.forEach((g, i) => { g.rotation.z = t * (i ? -7 : 5); });
  cloudGlow.material.opacity = S.cloud.visible ? 0.55 * cloudIn * cloudOut : 0;
  S.answer.forEach((b, i) => {
    const at = 7.0 + i * 0.11, p = ease(span(u, at, at + 0.32));
    b.visible = p > 0 && !end;
    b.position.set(mix(cloudAt.x, 14.0, p), mix(cloudAt.y, 0.3 + i * 0.29, p) + Math.sin(p * Math.PI) * 0.6, mix(cloudAt.z, 0.55, p));
    b.rotation.y = (1 - p) * 5;
  });
  S.eureka.visible = u > 7.75 && !end;
  S.eureka.position.set(12.7, 4.55 + Math.sin(t * 4) * 0.1, 0.2);
  S.eureka.scale.setScalar(Math.max(0.001, back(span(u, 7.75, 8.15)) * 1.35));
  bulbGlow.material.opacity = S.eureka.visible ? 0.6 : 0;

  // ---- station 3: the CEO (v is this station's own clock)
  const v = t - 2.4;
  const press = ease(span(v, 11.45, 11.7));
  const pressed = v >= 11.7 && !end;
  S.button.position.y = 1.86 - (pressed ? 0.1 : 0);
  S.button.material.emissiveIntensity = pressed ? 2.4 : 0.55 + Math.sin(t * 6) * 0.2;
  buttonGlow.material.opacity = pressed ? 0.9 : 0.25 + Math.sin(t * 6) * 0.15;
  const amazed = between(v, 9.6, 11.0);
  S.boss.pose({
    x: 29.55, z: 0.0, ry: amazed ? -0.95 : -0.15, y: party ? Math.abs(Math.sin(t * 8)) * 0.35 : 0,
    l: party ? [0.3, 2.6] : [0.1, 0.05],
    r: party ? [0.3, 2.6] : between(v, 11.0, 12.2) ? [mix(0, 2.5, span(v, 11.0, 11.35)) - press * 1.55, -0.2] : [0.2, 0.05],
    face: v > 11.9 ? 'happy' : v > 10.9 ? 'focus' : amazed ? 'wow' : 'neutral',
    lean: between(v, 11.4, 11.9) ? 0.14 : 0,
  }, t, 6);
  S.tiles.forEach(({ b, x, y }, i) => {
    const at = 9.35 + i * 0.022, p = ease(span(v, at, at + 0.3));
    b.visible = p > 0 && !end;
    b.position.set(mix(x * 2.4 - 1, x, p), mix(y + 5 + rand(i) * 2, y, p), mix(4, 0, p));
    b.rotation.z = (1 - p) * 3;
  });
  S.dashPlane.visible = v > 9.8 && !end;
  S.dashPlane.scale.set(1, Math.max(0.001, out(span(v, 9.8, 10.05))), 1);
  if (S.dashPlane.visible) S.drawDash(v);
  S.linkNodes.forEach((n, i) => { const p = back(span(v, 10.55 + i * 0.1, 10.8 + i * 0.1)); n.visible = p > 0.01 && !end; n.scale.setScalar(Math.max(0.001, p * (1 + Math.sin(t * 9 + i) * 0.08))); });
  S.linkBars.forEach((bar, i) => {
    const p = span(v, 10.7 + i * 0.1, 10.95 + i * 0.1), { a, b } = bar.userData;
    bar.visible = p > 0 && !end;
    bar.position.lerpVectors(a, b, p / 2);
    bar.scale.y = Math.max(0.001, a.distanceTo(b) * p);
  });
  [[S.tools[0], 24.2, 3.2], [S.tools[1], 24.75, 2.7], [S.wrench, 30.9, 3.0]].forEach(([o, x, y], i) => {
    const p = back(span(v, 10.8 + i * 0.12, 11.1 + i * 0.12));
    o.visible = p > 0.01 && !end;
    o.position.set(x, y + Math.sin(t * 3 + i) * 0.12, -0.6);
    o.scale.setScalar(Math.max(0.001, p));
    o.rotation.z = i === 2 ? Math.sin(t * 4) * 0.4 - 0.5 : t * (i ? -3 : 2);
  });

  // ---- the hero
  const { x: hx, running } = heroPath(t);
  const wrenching = between(t, 3.95, 4.6), asking = between(t, 6.2, 7.3), holding = between(t, 7.3, 9.25);
  const plugging = between(t, 10.75, 11.4), building = between(t, 12.05, 13.45);
  const cheer = between(t, 4.65, 5.3) || between(t, 9.55, 10.1) || t > 15.9;
  let pose;
  if (running) pose = { x: hx, z: 1.15, ry: Math.PI / 2, lean: 0.45, walk: t * 24, l: [Math.sin(t * 24) * 1.3, 0.1], r: [-Math.sin(t * 24) * 1.3, 0.1], face: 'focus' };
  else if (typing) pose = { x: hx, z: 0.75, ry: -1.0, lean: 0.12, l: [1.25 + Math.sin(t * 55) * 0.16, -0.1], r: [1.25 - Math.sin(t * 55) * 0.16, -0.1], face: 'focus', nod: 0.15 };
  else if (wrenching) pose = { x: 0.85, z: 3.05, ry: -2.45, lean: 0.35, l: [1.2 + Math.sin(t * 26) * 0.5, -0.2], r: [1.5 + Math.sin(t * 26) * 0.5, -0.1], face: 'focus' };
  else if (asking) pose = { x: hx, z: 0.5, ry: -0.75, l: [0.3, 0.1], r: [1.3 + Math.sin(t * 12) * 0.35, 0.3], face: t > 6.8 && Math.sin(t * 16) > 0 ? 'talk' : 'neutral', nod: t < 6.8 ? Math.sin(t * 14) * 0.1 : 0 };
  else if (holding) pose = { x: hx, z: 0.55, ry: -0.35, l: [0.4, 0.2], r: [0.2, 2.35], face: 'focus', turn: -0.2 };
  else if (plugging) pose = { x: hx, z: -0.6, ry: 2.6, l: [1.6 + Math.sin(t * 20) * 0.4, 0.2], r: [1.6 - Math.sin(t * 20) * 0.4, 0.2], face: 'focus' };
  else if (building) pose = { x: hx, z: 0.9, ry: 0.55, l: [2.0 + Math.sin(t * 13) * 0.55, 0.45], r: [2.0 + Math.cos(t * 13) * 0.55, 0.45], face: 'focus' };
  else pose = { x: hx, z: 0.95, ry: between(t, 4.6, 5.4) ? 0.1 : 0, r: cheer ? [0.2, 2.7] : [0.1, 0.1], l: [0.1, 0.1], face: cheer || t > 9.2 ? 'happy' : 'neutral' };
  // For the finale the hero runs to the front and centre.
  if (t > 14.75) {
    const p = ease(span(t, 14.75, 15.9)), from = V(25.1, 0, 0.95), to = narrow ? V(10.5, 0, 4.4) : V(10.0, 0, 7.4);
    pose = { x: mix(from.x, to.x, p), z: mix(from.z, to.z, p), scale: mix(1, narrow ? 1.3 : 1.75, p), face: 'happy', ry: 0, l: [0.2, 2.7], r: [0.2, 2.7] };
    if (p < 1) Object.assign(pose, { walk: t * 24, lean: 0.35, ry: Math.atan2(to.x - from.x, to.z - from.z), l: [Math.sin(t * 24) * 1.3, 0.1], r: [-Math.sin(t * 24) * 1.3, 0.1] });
  }
  if (cheer) pose.y = Math.abs(Math.sin(t * 8)) * 0.4;
  pose.visible = t > 2.65;
  hero.pose(pose, t);
  ghosts.forEach((g, i) => {
    const past = heroPath(t - (i + 1) * 0.045);
    g.pose({ ...pose, x: past.x, visible: running }, t);
  });
  streaks.forEach((s, i) => {
    const phase = (t * 3.3 + rand(i)) % 1;
    s.visible = running;
    s.position.set(hx - 1.3 - phase * 4.5, 0.5 + rand(i + 2) * 2.9, 0.6 + rand(i + 8) * 1.4);
    s.scale.x = (1 - phase) * 1.4 + 0.1;
  });
  laptop.visible = typing;
  laptop.position.set(1.62, 1.72, 0.72);
  laptop.rotation.y = -1.0 + Math.PI;
  spanner.visible = wrenching;
  spanner.position.set(0.25, 1.15, 2.45);
  spanner.rotation.set(-0.5, 0, 0.6 + Math.sin(t * 26) * 0.5);

  // ---- the world
  let front = FLOW[FLOW.length - 1][1];
  const i = FLOW.findIndex((f) => f[0] > t);
  if (i > 0) front = mix(FLOW[i - 1][1], FLOW[i][1], span(t, FLOW[i - 1][0], FLOW[i][0]));
  const power = span(v, 11.7, 12.3);
  updateWorld({ t, front, power, leak, pool, sealed: end ? 0 : sealed });
  rings.forEach((r, k) => {
    const p = span(v, 11.7 + k * 0.14, 12.4 + k * 0.14);
    r.visible = p > 0 && p < 1;
    r.scale.setScalar(0.3 + p * 5);
    r.material.opacity = 1 - p;
  });
  moods[0].intensity = stuck ? 14 + Math.sin(t * 14) * 8 : fixed ? 9 : 3;
  moods[0].color.set(fixed ? 0x46e07a : 0xff5a44);
  moods[1].intensity = solved ? 16 : 10 + Math.sin(t * 7) * 4;
  moods[1].color.set(solved ? 0xffc14d : 0x8a7cff);
  moods[2].intensity = pressed ? 22 : 8;
  moods[2].color.set(pressed ? 0xffb454 : 0x3fb6ff);
  burst(t);
}

// ------------------------------------------------------------ camera and renderer
export function createFilm(canvas, background) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.45;
  pmrem.dispose();
  // Distance fades into the page's own colour.
  const page = new THREE.Color(background);
  scene.fog = new THREE.Fog(page, 20, 60);
  tintGround(page);
  const camera = new THREE.PerspectiveCamera(33, 2, 0.5, 200);

  function shoot(t) {
    const [, x, y, d, h] = keyframes(narrow ? SHOTS_NARROW : SHOTS, t);
    // Narrow screens stand further back so the same width stays in view.
    const fit = Math.max(1, (16 / 9 / camera.aspect) * 0.82);
    const jolt = between(t, 14.1, 14.6) ? (1 - span(t, 14.1, 14.6)) * 0.12 : 0;
    camera.position.set(x + Math.sin(t * 0.7) * 0.25 + Math.sin(t * 90) * jolt, y + (h - y * 0.3) * fit * 0.85 + Math.cos(t * 83) * jolt, d * fit);
    camera.lookAt(x, y, 0);
    sun.position.set(x - 7, 14, 9);
    sun.target.position.set(x, 0, 0);
    const size = Math.max(10, d * 0.75);
    Object.assign(sun.shadow.camera, { left: -size, right: size, top: size, bottom: -size, far: 80 });
    sun.shadow.camera.updateProjectionMatrix();
    scene.fog.near = d * fit + 2;
    scene.fog.far = d * fit + 31;
  }

  let sharpest = 1.75, size = [1, 1];
  return {
    /** Trade sharpness and shadows for speed. */
    lighten() {
      sharpest = 1;
      sun.castShadow = false;
      this.resize(...size);
    },
    draw(time) {
      const t = ((time % STORY) + STORY) % STORY;
      update(t);
      shoot(t);
      renderer.render(scene, camera);
      // the loop's seam: the whole film melts into the page and comes back
      canvas.style.opacity = String(Math.min(span(t, 0, 0.35), 1 - span(t, STORY - 0.55, STORY - 0.05)));
      return t;
    },
    resize(width, height) {
      size = [width, height];
      renderer.setPixelRatio(Math.min(sharpest, window.devicePixelRatio || 1));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      narrow = camera.aspect < 1.2;
      camera.updateProjectionMatrix();
    },
  };
}
