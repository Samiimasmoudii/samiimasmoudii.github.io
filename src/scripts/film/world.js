/*
 * The world around the desks: city, ground, water tower, generator, factory and the water pipe.
 * The sky is left empty on purpose: the page behind the canvas is the sky.
 */
import * as THREE from 'three';
import { scene, C, V, clamp, span, out, rand, mix, mats, plastic, mesh, box, cyl, ball, group, brick, texture, sprite, bake } from './pieces.js';

const dummy = new THREE.Object3D();

// ------------------------------------------------------------ glows
const haloMap = (() => {
  const t = texture(128, 128), g = t.ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(255,255,255,0.45)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  t.ctx.fillStyle = g;
  t.ctx.fillRect(0, 0, 128, 128);
  return t.tex;
})();
export function halo(parent, color, size, x = 0, y = 0, z = 0, opacity = 0.8) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloMap, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.position.set(x, y, z);
  s.scale.setScalar(size);
  parent.add(s);
  return s;
}
const lit = (color) => new THREE.MeshBasicMaterial({ color });

// ------------------------------------------------------------ ground
export const groundMaterial = new THREE.MeshStandardMaterial({ color: 0x2b251d, roughness: 0.95 });
const studMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 });
let studs;
const STATIONS = [[-6, -1.5, 0x3f5a55], [0, 0.3, 0x6a4a40], [14, 0.3, 0x514a70], [21, -2.5, 0x6a5a3a], [28, 0.3, 0x3a5670]];
/** Match the ground to the page, so its far edge cannot be seen. */
export function tintGround(page) {
  groundMaterial.color.copy(page).multiplyScalar(0.9);
  const color = new THREE.Color(), tint = new THREE.Color();
  let n = 0;
  for (let x = -20; x <= 44; x += 0.56) for (let z = -8; z <= 10; z += 0.56) {
    color.copy(page).multiplyScalar(1.02);
    for (const [sx, sz, hex] of STATIONS) {
      const w = 1 - clamp((Math.hypot(x - sx, (z - sz) * 1.25) - 2.2) / 3.2);
      color.lerp(tint.set(hex), w * w * (3 - 2 * w) * 0.85);
    }
    dummy.position.set(x, -0.18, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    studs.setMatrixAt(n, dummy.matrix);
    studs.setColorAt(n++, color);
  }
  studs.count = n;
  studs.instanceMatrix.needsUpdate = true;
  studs.instanceColor.needsUpdate = true;
}
{
  const floor = mesh(new THREE.PlaneGeometry(260, 140), groundMaterial, scene, 12, -0.21, -20);
  floor.rotation.x = -Math.PI / 2;
  floor.castShadow = false;
  studs = new THREE.InstancedMesh(cyl(0.14, 0.07, 10), studMaterial, 115 * 33);
  studs.receiveShadow = true;
  studs.frustumCulled = false;
  scene.add(studs);
}

// ------------------------------------------------------------ the city
const beacons = [], cars = [], clouds = [], trees = [];
{
  const city = group(scene);
  const walls = [0x6e5348, 0x4d5a74, 0x5d6b57, 0x7a6448, 0x5a4a6a, 0x476a6c, 0x8a6a55];
  const roofs = [0x9c4a3c, 0x3f5f86, 0x4d7a52, 0x8a6b3a];
  const win = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.26, 0.34), lit(0xffffff), 2600);
  const warm = [0xffd27a, 0xffb75a, 0xfff0c4, 0x9fd4ff, 0x4a4038, 0x4a4038, 0x4a4038];
  const color = new THREE.Color();
  let n = 0;
  const gable = new THREE.CylinderGeometry(1, 1, 1, 3);
  const rows = [{ z: -11, step: 2.3, min: 2, max: 5.6, from: -26, to: 52, seed: 0 }, { z: -17, step: 2.0, min: 4, max: 9, from: -30, to: 58, seed: 500 }];
  for (const row of rows) for (let i = 0, x = row.from; x < row.to; i++) {
    const s = row.seed + i * 13;
    const w = 1.3 + rand(s + 1) * 1.4, h = row.min + rand(s + 2) ** 1.5 * (row.max - row.min), d = 1.2 + rand(s + 3);
    const z = row.z - rand(s + 4) * 2;
    const cx = x + w / 2;
    x += w + 0.15 + rand(s + 5) * (row.step - 1.6);
    const wall = plastic(walls[Math.floor(rand(s + 6) * walls.length)], { roughness: 0.75 });
    const roof = plastic(roofs[Math.floor(rand(s + 7) * roofs.length)], { roughness: 0.6 });
    mesh(box(w, h, d, 0.04), wall, city, cx, h / 2 - 0.2, z, false);
    mesh(box(w + 0.16, 0.14, d + 0.16, 0.03), roof, city, cx, h - 0.16, z, false);
    const kind = Math.floor(rand(s + 8) * 5);
    if (kind === 0) { // pitched roof
      const g = mesh(gable, roof, city, cx, h + 0.22, z, false);
      g.rotation.set(Math.PI / 2, Math.PI, 0);
      g.scale.set(w * 0.62, d, 0.55);
    } else if (kind === 1) { // dome
      mesh(ball(1, 16), roof, city, cx, h - 0.12, z, false).scale.set(w * 0.4, w * 0.34, d * 0.4);
    } else if (kind === 2) { // antenna with a beacon
      mesh(cyl(0.04, 1.3, 8), plastic(C.grey), city, cx, h + 0.55, z, false);
      beacons.push(halo(scene, 0xff5a44, 0.55, cx, h + 1.2, z));
    } else if (kind === 3) { // rooftop water tank
      mesh(cyl(0.34, 0.5, 14), plastic(0x8a6a4a, { roughness: 0.8 }), city, cx - w * 0.2, h + 0.3, z, false);
      mesh(cyl(0.4, 0.26, 14, 0.02), roof, city, cx - w * 0.2, h + 0.68, z, false);
    } else { // a second, smaller tier
      mesh(box(w * 0.6, 0.9, d * 0.7, 0.04), wall, city, cx, h + 0.3, z, false);
      mesh(box(w * 0.66, 0.1, d * 0.76, 0.02), roof, city, cx, h + 0.78, z, false);
    }
    const cols = Math.max(2, Math.floor(w / 0.48)), lines = Math.floor((h - 0.6) / 0.62);
    for (let a = 0; a < cols; a++) for (let b = 0; b < lines && n < 2600; b++) {
      dummy.position.set(cx + (a - (cols - 1) / 2) * 0.46, 0.55 + b * 0.62, z + d / 2 + 0.012);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      win.setMatrixAt(n, dummy.matrix);
      win.setColorAt(n++, color.set(warm[Math.floor(rand(s + a * 7 + b * 31) * warm.length)]));
    }
  }
  win.count = n;
  city.userData.windows = win;
  bake(city);
  scene.add(win);

  // Trees, street lamps behind, a road with cars.
  const leaves = [0x3f8a4c, 0x55a055, 0x2f7350, 0x7aa642];
  const park = group(scene);
  for (let i = 0; i < 58; i++) {
    const x = -22 + i * 1.18 + rand(i + 900) * 0.7, z = -8.2 - rand(i + 901) * 1.0, s = 0.6 + rand(i + 902) * 0.6;
    if ((Math.abs(x + 11) < 2.4) || (Math.abs(x - 21) < 3.4)) continue;
    mesh(cyl(0.1 * s, 0.9 * s, 8), plastic(0x6b4a30, { roughness: 0.8 }), park, x, 0.25 * s, z, false);
    const leaf = plastic(leaves[i % 4], { roughness: 0.65 });
    if (i % 3) for (const [dx, dy, r] of [[0, 1.05, 0.52], [-0.32, 0.82, 0.34], [0.34, 0.86, 0.36]]) mesh(ball(r * s, 12), leaf, park, x + dx * s, dy * s, z, false);
    else for (let k = 0; k < 3; k++) mesh(cyl((0.56 - k * 0.13) * s, 0.5 * s, 10, 0.06), leaf, park, x, (0.72 + k * 0.34) * s, z, false);
  }
  mesh(box(90, 0.04, 1.1, 0.01), plastic(0x1c1a1c, { roughness: 0.9 }), park, 12, -0.17, -10, false);
  for (let i = 0; i < 50; i++) mesh(box(0.6, 0.02, 0.07, 0.008), plastic(0xd8c88a), park, -26 + i * 1.7, -0.13, -10, false);
  bake(park);
  for (let i = 0; i < 7; i++) {
    const car = group(scene, 0, 0, -10 + (i % 2 ? 0.28 : -0.28));
    mesh(box(0.85, 0.24, 0.42, 0.08), plastic([C.red, C.yellow, C.teal, C.white, C.orange, C.blue, C.green][i]), car, 0, 0.05, 0, false);
    mesh(box(0.45, 0.2, 0.38, 0.07), plastic(0x22303a), car, -0.05, 0.25, 0, false);
    halo(car, 0xfff0c0, 0.55, i % 2 ? -0.5 : 0.5, 0.05, 0);
    cars.push({ car, dir: i % 2 ? -1 : 1, at: rand(i + 40) * 60 });
  }

  // Far hills, moon, stars and drifting clouds.
  const hill = new THREE.MeshBasicMaterial({ color: 0x3a3229, fog: false, transparent: true, opacity: 0.55 });
  for (let i = 0; i < 9; i++) mesh(ball(1, 28), hill, scene, -34 + i * 11, -1, -30 - (i % 2) * 3, false).scale.set(9 + rand(i + 5) * 4, 4 + rand(i + 6) * 4, 1);
  mesh(ball(0.9, 24), new THREE.MeshBasicMaterial({ color: 0xfff1d0, fog: false }), scene, 30, 10.8, -26, false);
  halo(scene, 0xffe0a0, 6, 30, 10.8, -26, 0.45).material.fog = false;
  const stars = new THREE.BufferGeometry().setFromPoints(Array.from({ length: 170 }, (_, i) => V(-42 + rand(i + 3000) * 110, 8 + rand(i + 3001) * 16, -34)));
  scene.add(new THREE.Points(stars, new THREE.PointsMaterial({ color: 0xfff1d8, size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.55 })));
  for (let i = 0; i < 8; i++) {
    const c = sprite(scene, (x, w, h) => {
      for (const [px, py, r] of [[0.3, 0.62, 0.26], [0.5, 0.45, 0.34], [0.7, 0.62, 0.24], [0.5, 0.68, 0.28]]) {
        const g = x.createRadialGradient(px * w, py * h, 0, px * w, py * h, r * h * 1.3);
        g.addColorStop(0, 'rgba(206,190,170,0.5)');
        g.addColorStop(1, 'rgba(206,190,170,0)');
        x.fillStyle = g;
        x.fillRect(0, 0, w, h);
      }
    }, 7 + rand(i) * 4, 2.6, 256);
    c.material.opacity = 0.32;
    clouds.push({ c, x: -30 + i * 10, y: 8 + rand(i + 2) * 3.5, z: -22 - rand(i + 4) * 5 });
  }
}

// ------------------------------------------------------------ water tower: where it all starts
const towerWater = new THREE.MeshStandardMaterial({ color: 0x35c2ee, emissive: 0x1585c0, emissiveIntensity: 0.8, roughness: 0.2 });
{
  const g = group(scene, -11, 0, -5);
  for (const x of [-0.95, 0.95]) for (const z of [-0.8, 0.8]) mesh(box(0.2, 3.5, 0.2), plastic(0x8a6a4a), g, x * 0.92, 1.55, z);
  for (const y of [0.9, 2.2]) for (const z of [-0.8, 0.8]) for (const s of [-1, 1]) mesh(box(0.09, 2.2, 0.09), plastic(0x6b4a30), g, 0, y, z).rotation.z = s * 0.98;
  mesh(cyl(1.45, 0.22, 28), plastic(C.grey), g, 0, 3.35, 0);
  mesh(cyl(1.3, 1.8, 28), plastic(0x9a5a3a), g, 0, 4.35, 0);
  for (const y of [3.75, 4.35, 4.95]) mesh(new THREE.TorusGeometry(1.32, 0.05, 8, 40), plastic(C.dark), g, 0, y, 0).rotation.x = Math.PI / 2;
  mesh(cyl(1.55, 0.85, 28, 0.04), plastic(C.teal), g, 0, 5.68, 0);
  mesh(box(0.34, 1.3, 0.1), towerWater, g, 0.2, 4.3, 1.29);
  bake(g);
  halo(scene, 0x49d0ff, 3.4, -10.8, 4.3, -3.5, 0.4);
}

// ------------------------------------------------------------ generator: the water turns a wheel
const wheel = group(scene, -6.2, 1.62, -1.4);
const arcs = [], genLamp = halo(scene, 0xffd060, 3.2, -4.5, 2.6, -2.5, 0);
let coilGlow;
{
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    mesh(box(0.55, 0.09, 0.9, 0.02), plastic(C.orange), wheel, Math.cos(a) * 1.08, Math.sin(a) * 1.08, 0).rotation.z = a;
    mesh(box(1.0, 0.09, 0.09, 0.02), plastic(C.grey, { metalness: 0.6 }), wheel, Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0).rotation.z = a;
  }
  for (const z of [-0.45, 0.45]) mesh(new THREE.TorusGeometry(1.32, 0.07, 8, 40), plastic(C.teal, { metalness: 0.3 }), wheel, 0, 0, z);
  mesh(cyl(0.22, 1.1, 16), plastic(C.dark), wheel).rotation.x = Math.PI / 2;
  bake(wheel);
  const g = group(scene, -6.2, 0, -1.4);
  for (const z of [-0.68, 0.68]) for (const s of [-1, 1]) mesh(box(0.18, 1.95, 0.14), plastic(C.grey, { metalness: 0.5 }), g, s * 0.42, 0.78, z).rotation.z = s * 0.45;
  // the dynamo and its transformer
  mesh(box(1.7, 1.0, 1.1, 0.12), plastic(0x2f6f6a), g, 1.9, 0.35, -1.1);
  for (let i = 0; i < 5; i++) mesh(new THREE.TorusGeometry(0.34, 0.07, 8, 24), plastic(0xc9773a, { metalness: 0.7, roughness: 0.3 }), g, 1.35 + i * 0.27, 1.12, -1.1).rotation.y = Math.PI / 2;
  for (const x of [1.35, 2.45]) {
    mesh(cyl(0.07, 0.7, 10), plastic(C.grey, { metalness: 0.6 }), g, x, 1.6, -1.1);
    for (let k = 0; k < 3; k++) mesh(cyl(0.15, 0.06, 14), plastic(C.white), g, x, 1.45 + k * 0.17, -1.1);
    mesh(ball(0.13), plastic(C.red), g, x, 2.02, -1.1);
  }
  mesh(box(0.14, 0.14, 1.2, 0.02), plastic(C.dark), g, 0.75, 1.3, -0.55);
  bake(g);
  coilGlow = halo(scene, 0x7fe0ff, 2.2, -4.3, 1.4, -2.0, 0);
  for (let i = 0; i < 2; i++) {
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 9 }, () => V())), new THREE.LineBasicMaterial({ color: 0xbff0ff }));
    line.frustumCulled = false;
    scene.add(line);
    arcs.push(line);
  }
}

// ------------------------------------------------------------ street lamps along the way
const lamps = [-3.6, 5.2, 9.4, 17.4, 25.2, 32.4].map((x) => {
  const g = group(scene, x, 0, -2.6);
  mesh(cyl(0.07, 2.5, 10), plastic(C.dark), g, 0, 1.05, 0);
  mesh(box(0.55, 0.09, 0.09, 0.02), plastic(C.dark), g, 0.22, 2.28, 0);
  const bulbMat = lit(0x5a5044);
  mesh(ball(0.15, 14), bulbMat, g, 0.45, 2.16, 0, false);
  bake(g);
  return { x, bulbMat, glow: halo(g, 0xffcc66, 2.2, 0.45, 2.16, 0, 0) };
});

// ------------------------------------------------------------ factory
const factoryGears = [], crates = [], smoke = [], factoryGlows = [];
const factoryWindow = lit(0x2c2622);
{
  const g = group(scene, 21, 0, -4.4);
  const brickRed = plastic(0x9c4f3d, { roughness: 0.7 }), trim = plastic(0xd8cbb8);
  mesh(box(5.6, 2.3, 2.0, 0.06), brickRed, g, 0, 0.95, 0);
  mesh(box(5.75, 0.16, 2.14, 0.03), trim, g, 0, 2.14, 0);
  const tooth = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(1.86, 0), new THREE.Vector2(1.86, 0.95)]);
  const toothGeo = new THREE.ExtrudeGeometry(tooth, { depth: 1.9, bevelEnabled: false });
  for (let i = 0; i < 3; i++) {
    mesh(toothGeo, plastic(0x4a5560), g, -2.8 + i * 1.87, 2.2, -0.95);
    mesh(box(0.05, 0.55, 1.5, 0.01), factoryWindow, g, -2.8 + i * 1.87 + 1.87, 2.6, 0, false);
  }
  for (const [x, h] of [[-2.1, 3.0], [-1.15, 2.4]]) {
    mesh(cyl(0.3, h, 18, 0.24), brickRed, g, x, 2.2 + h / 2, -0.55);
    for (const k of [0.55, 0.85]) mesh(cyl(0.29, 0.14, 18), trim, g, x, 2.2 + h * k, -0.55);
    for (let i = 0; i < 6; i++) {
      const puff = mesh(ball(0.3, 12), new THREE.MeshStandardMaterial({ color: 0xd9d2c8, transparent: true, opacity: 0, depthWrite: false, roughness: 1 }), scene, 0, 0, 0, false);
      smoke.push({ puff, x: 21 + x, y: 2.3 + h, z: -4.95, seed: i / 6 + x });
    }
  }
  for (let i = 0; i < 6; i++) {
    const x = -2.25 + i * 0.9;
    mesh(box(0.55, 0.62, 0.06, 0.02), trim, g, x, 1.5, 1.0);
    mesh(box(0.42, 0.5, 0.05, 0.01), factoryWindow, g, x, 1.5, 1.035, false);
  }
  mesh(box(0.9, 0.95, 0.08, 0.03), plastic(C.dark), g, 2.0, 0.35, 1.0);
  bake(g);
  for (let i = 0; i < 6; i += 2) factoryGlows.push(halo(scene, 0xffc46a, 1.6, 18.75 + i * 0.9, 1.5, -3.2, 0));
  for (const [x, y, r, color] of [[19.0, 0.62, 0.45, C.yellow], [19.82, 0.52, 0.3, C.grey]]) {
    const gear = group(scene, x, y, -3.3);
    const metal = plastic(color, { metalness: 0.5 });
    mesh(new THREE.TorusGeometry(r, r * 0.3, 8, 24), metal, gear);
    mesh(cyl(r * 0.35, 0.16, 14), metal, gear).rotation.x = Math.PI / 2;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      mesh(box(r * 0.4, r * 0.4, 0.14, 0.02), metal, gear, Math.cos(a) * r * 1.38, Math.sin(a) * r * 1.38, 0).rotation.z = a;
      mesh(box(r, 0.08, 0.08, 0.02), metal, gear, Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, 0).rotation.z = a;
    }
    bake(gear);
    factoryGears.push(gear);
  }
  // the conveyor that carries the finished builds out
  const belt = group(scene, 21.6, 0, -1.75);
  mesh(box(4.6, 0.16, 0.7, 0.04), plastic(C.dark), belt, 0, 0.42, 0);
  for (let i = 0; i < 10; i++) mesh(cyl(0.1, 0.76, 10), plastic(C.grey, { metalness: 0.6 }), belt, -2.15 + i * 0.48, 0.34, 0).rotation.x = Math.PI / 2;
  for (const x of [-2, 0, 2]) mesh(box(0.12, 0.45, 0.6, 0.02), plastic(C.dark), belt, x, 0.08, 0);
  bake(belt);
  for (let i = 0; i < 6; i++) crates.push(brick(scene, 1, 1, 0.34, [C.yellow, C.teal, C.red, C.blue, C.green, C.purple][i]));
}

// ------------------------------------------------------------ the water pipe
const WATER_Y = 0.55;
function waterMaterial(length) {
  return new THREE.ShaderMaterial({
    fog: true,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uFront: { value: 0 }, uTime: { value: 0 }, uPower: { value: 0 }, uLength: { value: length } }]),
    vertexShader: `
      #include <fog_pars_vertex>
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `
      #include <fog_pars_fragment>
      uniform float uFront, uTime, uPower, uLength;
      varying vec2 vUv;
      void main() {
        if (vUv.x > uFront) discard;
        float d = vUv.x * uLength, speed = uTime * (5.0 + 6.0 * uPower), around = vUv.y * 6.2832;
        float a = sin((d - speed) * 3.1 + sin(around * 2.0 + d) * 1.2);
        float b = sin((d - speed * 1.4) * 8.0 + around * 3.0);
        vec3 col = mix(vec3(0.02, 0.33, 0.75), vec3(0.10, 0.78, 0.95), 0.5 + 0.5 * a);
        col = mix(col, vec3(0.92, 1.0, 1.0), smoothstep(0.7, 1.0, a * 0.6 + b * 0.4));
        float pulse = pow(max(0.0, sin((d - speed * 1.7) * 1.05)), 18.0);
        col = mix(col, vec3(1.0, 0.80, 0.28), pulse * (0.55 + 0.45 * uPower));
        col += smoothstep(1.4, 0.0, uFront * uLength - d) * 0.55 * step(uFront, 0.999);
        gl_FragColor = vec4(col, 1.0);
        #include <fog_fragment>
      }`,
  });
}
const glass = new THREE.MeshStandardMaterial({ color: 0xcdeeff, transparent: true, opacity: 0.22, roughness: 0.08, metalness: 0.2, depthWrite: false });
function pipe(points, radius) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, z, y = WATER_Y]) => V(x, y, z)), false, 'catmullrom', 0.12);
  curve.arcLengthDivisions = 1200;
  const length = curve.getLength();
  const segments = Math.ceil(length * 7);
  const water = waterMaterial(length);
  mesh(new THREE.TubeGeometry(curve, segments, radius * 0.72, 10), water, scene, 0, 0, 0, false);
  const shell = mesh(new THREE.TubeGeometry(curve, segments, radius, 14), glass, scene, 0, 0, 0, false);
  shell.renderOrder = 2;
  // collars and supports
  const parts = group(scene), metal = plastic(0x9aa0a6, { metalness: 0.75, roughness: 0.3 });
  const collar = new THREE.TorusGeometry(radius * 1.08, radius * 0.2, 8, 20);
  for (let d = 0.9; d < length - 0.5; d += 2.1) {
    const u = d / length, p = curve.getPointAt(u), m = mesh(collar, metal, parts, p.x, p.y, p.z);
    m.quaternion.setFromUnitVectors(V(0, 0, 1), curve.getTangentAt(u));
    if (p.y < 1.1) {
      mesh(box(0.12, p.y - radius + 0.2, 0.12, 0.02), metal, parts, p.x, (p.y - radius) / 2 - 0.1, p.z);
      mesh(box(0.42, 0.1, 0.42, 0.03), plastic(C.dark), parts, p.x, -0.15, p.z);
    }
  }
  bake(parts);
  /** Distance along the pipe closest to a spot on the ground. */
  const at = (x, z) => {
    let best = 0, gap = Infinity;
    for (let i = 0; i <= 600; i++) {
      const p = curve.getPointAt(i / 600), d = Math.hypot(p.x - x, p.z - z);
      if (d < gap) { gap = d; best = (i / 600) * length; }
    }
    return best;
  };
  return { curve, length, water, at, set(distance, t, power) {
    water.uniforms.uFront.value = clamp(distance / length);
    water.uniforms.uTime.value = t;
    water.uniforms.uPower.value = power;
  } };
}

export const main = pipe([
  [-11, -5, 3.3], [-11, -4.1, 2.2], [-10.8, -3.3], [-9.4, -1.6], [-6.2, -1.4], [-4.6, -0.6], [-3.6, 1.6], [-2.4, 2.2],
  [-0.2, 2.2], [3.6, 2.2], [8, 2.7], [12.7, 2.3], [16.4, 1.2], [18.2, -1.6], [19.4, -2.7], [23, -2.7], [24.6, -0.6],
  [26, 1.6], [28.5, 2.1], [30.8, 1.5], [32, -1.5], [31.4, -5.6], [28, -6.6], [14, -6.8], [0, -6.6], [-8.6, -6.4], [-10.2, -5.6], [-11, -5, 3.3],
], 0.24);
export const marks = {
  generator: main.at(-6.2, -1.4), burst: main.at(-0.2, 2.2), thinker: main.at(12.7, 2.3), factory: main.at(21, -2.7), boss: main.at(28.5, 2.1), end: main.length,
};
/** Smaller pipes that bring the water to each person. `from` is when the main line passes. */
export const branches = [
  { from: main.at(-3.4, 1.9), line: pipe([[-3.4, 1.9], [-3.9, 0.6], [-3.75, -1.2], [-3.7, -1.55]], 0.14) },
  { from: main.at(1.9, 2.2), line: pipe([[1.9, 2.2], [1.7, 1.5], [1.45, 0.75], [1.4, 0.3, 1.0], [1.35, 0.25, 1.5]], 0.14) },
  { from: main.at(4.2, 2.2), line: pipe([[4.2, 2.2], [4.6, 1.2], [4.3, -1.1], [3.95, -1.55]], 0.14) },
  { from: main.at(12.7, 2.3), line: pipe([[12.7, 2.3], [12.7, 1.5], [12.7, 0.65]], 0.14) },
  { from: main.at(21, -2.7), line: pipe([[21, -2.7], [21, -3.1], [21, -3.45, 0.9]], 0.14) },
  { from: main.at(28.55, 2.1), line: pipe([[28.55, 2.1], [28.6, 1.7], [28.7, 1.35, 0.9]], 0.14) },
];
const frontHalo = halo(scene, 0x8fe8ff, 1.8, 0, 0, 0, 0);

// valve wheels
const valves = [[-2.4, 2.2], [7.2, 2.62], [25.9, 1.5]].map(([x, z]) => {
  mesh(cyl(0.06, 0.45, 10), plastic(C.grey, { metalness: 0.6 }), scene, x, WATER_Y + 0.35, z);
  const v = group(scene, x, WATER_Y + 0.6, z);
  mesh(new THREE.TorusGeometry(0.26, 0.05, 8, 24), plastic(C.red), v).rotation.x = Math.PI / 2;
  for (const a of [0, Math.PI / 2]) mesh(box(0.52, 0.04, 0.05, 0.01), plastic(C.red), v).rotation.y = a;
  return { v, d: main.at(x, z) };
});

// ------------------------------------------------------------ nodes: the links along the pipe
function badge(text, on) {
  return (c, w, h) => {
    c.fillStyle = on ? '#ffb454' : '#3f372c';
    c.strokeStyle = on ? '#fff0d0' : '#8a7d68';
    c.lineWidth = 6;
    c.beginPath(); c.roundRect(5, 5, w - 10, h - 10, (h - 10) / 2); c.fill(); c.stroke();
    // a little chain link
    c.strokeStyle = on ? '#241f18' : '#b9ae9c';
    c.lineWidth = 9;
    for (const x of [50, 76]) { c.beginPath(); c.roundRect(x - 22, h / 2 - 15, 40, 30, 15); c.stroke(); }
    c.fillStyle = on ? '#241f18' : '#d8cdb8';
    c.font = '800 50px system-ui, sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(text, (w + 100) / 2, h / 2 + 3);
  };
}
const nodes = [['SOURCE', -10.8, -3.3, 1.9], ['POWER', -4.6, -0.6, 2.3], ['CODE', 5.3, 2.4, 1.3], ['DATA', 8.2, 2.7, 1.55], ['IDEAS', 10.7, 2.6, 1.25],
  ['BUILD', 18.2, -1.6, 2.0], ['API', 24.6, -0.6, 1.6], ['INSIGHT', 31.0, 1.2, 1.5]].map(([text, x, z, height]) => {
  const d = main.at(x, z), p = main.curve.getPointAt(d / main.length);
  const hubMetal = plastic(0x6a6f76, { metalness: 0.8, roughness: 0.3 });
  mesh(ball(0.38, 22), hubMetal, scene, p.x, p.y, p.z);
  const ringMat = lit(0x55606a);
  for (const axis of [0, Math.PI / 2]) mesh(new THREE.TorusGeometry(0.4, 0.035, 8, 30), ringMat, scene, p.x, p.y, p.z, false).rotation.y = axis;
  mesh(cyl(0.025, height - 0.35, 6), hubMetal, scene, p.x, p.y + (height - 0.35) / 2 + 0.3, p.z, false);
  const off = sprite(scene, badge(text, false), 1.55, 0.46, 340), on = sprite(scene, badge(text, true), 1.55, 0.46, 340);
  off.position.set(p.x, p.y + height, p.z);
  on.position.copy(off.position);
  return { d, ringMat, off, on, glow: halo(scene, 0x6fe0ff, 2.0, p.x, p.y, p.z + 0.2, 0) };
});

// ------------------------------------------------------------ the leak at the first desk
const leakAt = main.curve.getPointAt(marks.burst / main.length);
const drops = new THREE.InstancedMesh(ball(0.055, 8), new THREE.MeshBasicMaterial({ color: 0x8fdcff }), 420);
drops.frustumCulled = false;
scene.add(drops);
const floodMaterial = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  uniforms: { uTime: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `
    uniform float uTime; varying vec2 vUv;
    void main() {
      float r = length(vUv), a = atan(vUv.y, vUv.x);
      float edge = 0.88 + 0.07 * sin(a * 5.0 + uTime) + 0.04 * sin(a * 11.0 - uTime * 2.0);
      if (r > edge) discard;
      float wave = sin(r * 34.0 - uTime * 11.0) * 0.5 + sin(vUv.x * 17.0 + uTime * 4.0) * sin(vUv.y * 13.0 - uTime * 3.0);
      vec3 col = mix(vec3(0.05, 0.36, 0.66), vec3(0.35, 0.80, 0.95), smoothstep(0.4, 1.3, wave));
      float foam = smoothstep(edge - 0.09, edge, r);
      gl_FragColor = vec4(mix(col, vec3(0.9, 1.0, 1.0), foam), 0.72 + foam * 0.2);
    }`,
});
const flood = mesh(new THREE.CircleGeometry(1, 64), floodMaterial, scene, leakAt.x, 0.05, 0.7, false);
flood.rotation.x = -Math.PI / 2;
flood.renderOrder = 1;
const crack = group(scene, leakAt.x, leakAt.y, leakAt.z);
for (const [x, a] of [[-0.14, 0.7], [0, -0.8], [0.13, 0.6]]) mesh(box(0.05, 0.3, 0.05, 0.01), lit(0x10232c), crack, x, 0.2, 0.14, false).rotation.z = a;
const clamp3 = group(scene, leakAt.x, leakAt.y, leakAt.z);
for (const x of [-0.2, 0.2]) mesh(new THREE.TorusGeometry(0.3, 0.07, 10, 24), plastic(C.amber, { metalness: 0.5 }), clamp3, x, 0, 0).rotation.y = Math.PI / 2;
mesh(box(0.5, 0.14, 0.26, 0.04), plastic(C.amber, { metalness: 0.5 }), clamp3, 0, 0.3, 0);
const floating = [0, 1, 2, 3, 4].map((i) => mesh(box(0.42, 0.03, 0.55, 0.008), plastic(i % 2 ? 0xf4efe4 : 0xffe7a8), scene, 0, 0, 0, false));

/**
 * Move everything that belongs to the world.
 * t: story time, clock: never wraps back inside a loop, front: how far the water has got,
 * power: 0..1 after the button, leak: 0..1 spray, pool: 0..1 flood size, sealed: 0..1 clamp.
 */
export function updateWorld({ t, front, power, leak, pool, sealed }) {
  main.set(front, t, power);
  branches.forEach(({ from, line }) => line.set(clamp((front - from) / 3) * line.length, t, power));
  const p = main.curve.getPointAt(clamp(front / main.length));
  frontHalo.position.copy(p);
  frontHalo.material.opacity = front < main.length - 0.1 ? 0.9 : 0;
  frontHalo.scale.setScalar(1.6 + Math.sin(t * 30) * 0.3);

  nodes.forEach((n, i) => {
    const wet = front >= n.d;
    n.off.visible = !wet;
    n.on.visible = wet;
    const pop = wet ? 1 + Math.max(0, 1 - (front - n.d) / 3) * 0.35 + Math.sin(t * 7 + i) * 0.04 : 1;
    n.on.scale.set(1.55 * pop, 0.46 * pop, 1);
    n.ringMat.color.set(wet ? 0x8ff0ff : 0x55606a);
    n.glow.material.opacity = wet ? 0.55 + Math.sin(t * 9 + i * 2) * 0.2 + power * 0.25 : 0;
  });
  valves.forEach(({ v, d }) => { v.rotation.y = front >= d ? t * (3 + power * 6) : 0; });

  // generator
  const turning = clamp((front - marks.generator + 1) / 2);
  wheel.rotation.z = -t * (2.6 + power * 4) * turning;
  genLamp.material.opacity = turning * (0.45 + Math.sin(t * 23) * 0.08);
  coilGlow.material.opacity = turning * (0.55 + Math.sin(t * 31) * 0.25);
  arcs.forEach((line, i) => {
    line.visible = turning > 0.9 && rand(Math.floor(t * 12) * 3 + i) > 0.35;
    const pos = line.geometry.attributes.position, seed = Math.floor(t * 24) * 17 + i * 101;
    for (let k = 0; k < 9; k++) {
      const u = k / 8, jag = k % 8 ? 0.22 : 0;
      pos.setXYZ(k, -4.85 + u * 1.1 + (rand(seed + k) - 0.5) * jag * 0.5, 2.02 + Math.sin(u * Math.PI) * 0.25 + (rand(seed + k + 9) - 0.5) * jag * 2, -2.5 + i * 0.05);
    }
    pos.needsUpdate = true;
  });
  lamps.forEach(({ x, bulbMat, glow }) => {
    const on = front >= main.at(x, 2.2);
    bulbMat.color.set(on ? 0xffe2a0 : 0x5a5044);
    glow.material.opacity = on ? 0.6 + Math.sin(t * 5 + x) * 0.05 : 0;
  });

  // factory
  const working = clamp((front - marks.factory) / 2);
  factoryGears.forEach((g, i) => { g.rotation.z = working * t * (i ? -4.2 : 2.8); });
  factoryWindow.color.set(working > 0.5 ? 0xffce7a : 0x2c2622);
  factoryGlows.forEach((g) => { g.material.opacity = working * 0.4; });
  crates.forEach((c, i) => {
    const u = (t * 0.28 + i / 6) % 1;
    c.visible = working > 0.2;
    c.position.set(19.5 + u * 4.3, 0.7, -1.75);
    c.scale.setScalar(Math.min(1, u * 8, (1 - u) * 8));
  });
  smoke.forEach(({ puff, x, y, z, seed }) => {
    const u = (((t * 0.55 + seed) % 1) + 1) % 1;
    puff.material.opacity = working * (1 - u) * 0.5;
    puff.position.set(x + u * u * 1.6, y + u * 2.4, z);
    puff.scale.setScalar(0.5 + u * 1.7);
  });

  // the leak
  for (let i = 0; i < 420; i++) {
    const age = (t * 1.5 + rand(i)) % 1;
    const jet = i < 300; // the rest splash sideways
    const a = rand(i + 1) * Math.PI * 2, spread = jet ? 0.25 + rand(i + 2) * 1.1 : 1.2 + rand(i + 2) * 1.6;
    const up = jet ? 4.5 + rand(i + 3) * 2.6 : 1.5 + rand(i + 3);
    dummy.position.set(leakAt.x + Math.cos(a) * spread * age, Math.max(0.08, leakAt.y + up * age - 6.2 * age * age), leakAt.z + Math.sin(a) * spread * age * 0.8);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(rand(i + 4) < leak ? (1.25 - age * 0.6) : 0);
    dummy.updateMatrix();
    drops.setMatrixAt(i, dummy.matrix);
  }
  drops.instanceMatrix.needsUpdate = true;
  floodMaterial.uniforms.uTime.value = t;
  flood.visible = pool > 0.01;
  flood.scale.set(4.8 * pool + 0.01, 3.2 * pool + 0.01, 1);
  flood.position.y = 0.0 + pool * 0.14;
  crack.visible = leak > 0.02 && sealed < 0.5;
  clamp3.visible = sealed > 0;
  clamp3.position.y = leakAt.y + (1 - out(sealed)) * 1.4;
  floating.forEach((f, i) => {
    f.visible = pool > 0.35;
    f.position.set(leakAt.x - 2.6 + i * 1.35 + Math.sin(t * 2 + i) * 0.25, flood.position.y + 0.05 + Math.sin(t * 5 + i * 2) * 0.03, 1.1 + (i % 3) * 0.45);
    f.rotation.set(Math.sin(t * 4 + i) * 0.08, t * 0.6 + i * 2, Math.cos(t * 4 + i) * 0.08);
  });

  // city life
  beacons.forEach((b, i) => { b.material.opacity = (t * 1.6 + i * 0.37) % 1 < 0.45 ? 0.9 : 0.15; });
  cars.forEach(({ car, dir, at }) => {
    car.position.x = ((((at + t * 3.2 * dir) % 70) + 70) % 70) - 24;
    car.rotation.y = dir > 0 ? 0 : Math.PI;
  });
  clouds.forEach(({ c, x, y, z }) => { c.position.set(x + t * 0.35, y, z); });
}
