/**
 * Interactive point-cloud hero — plain WebGL, no dependencies.
 * (This used three.js, a ~520 KB / ~130 KB-gzipped chunk that had to be
 * downloaded, parsed and compiled just to draw ~3000 dots. The raw version is
 * ~3 KB and does exactly the same job.)
 *
 * Particles drift in space, morph between a scatter, a sphere, and the
 * initials "SM", and are repelled by the cursor. Degrades gracefully:
 *  - no WebGL        → canvas stays hidden, CSS gradient shows through
 *  - reduced motion  → one static sphere frame, no animation loop
 *  - small screens   → fewer particles
 *
 * Returns a cleanup function.
 */

const FOV_DEG = 55;
const TAN_HALF_FOV = Math.tan((FOV_DEG * Math.PI) / 360);
const CAMERA_Z = 8;

const VERT = `
attribute vec3 aPos;
attribute vec3 aColor;
uniform mat3 uRot;
uniform vec2 uScale;   // 1/(tanHalfFov*aspect), 1/tanHalfFov
uniform float uSize;   // world size * (drawing-buffer height / 2)
varying vec3 vColor;
void main() {
  vec3 p = uRot * aPos;
  float depth = ${CAMERA_Z.toFixed(1)} - p.z;
  gl_Position = vec4(p.x * uScale.x, p.y * uScale.y, 0.0, depth);
  gl_PointSize = uSize / depth;
  vColor = aColor;
}`;

// Soft radial sprite (replaces the old canvas-texture): bright core, long fade.
const FRAG = `
precision mediump float;
varying vec3 vColor;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  if (d >= 1.0) discard;
  float a = d < 0.25 ? mix(1.0, 0.85, d / 0.25) : mix(0.85, 0.0, (d - 0.25) / 0.75);
  gl_FragColor = vec4(vColor, a * 0.95);
}`;

function compile(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
}

export function initPointCloud(canvas: HTMLCanvasElement): () => void {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.innerWidth < 768;
  // Per-frame cost scales with particle count (CPU) and pixels drawn (GPU).
  const COUNT = isMobile ? 1200 : 3000;

  // --- GL setup (guarded: bail cleanly if WebGL is unavailable) ---
  // No MSAA: the particles are soft sprites, so antialiasing buys nothing
  // visible but multiplies fill cost on a full-screen canvas.
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: false,
    powerPreference: 'low-power',
  });
  if (!gl) return () => {};

  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  const program = gl.createProgram();
  if (!vs || !fs || !program) return () => {};
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return () => {};
  gl.useProgram(program);

  const aPos = gl.getAttribLocation(program, 'aPos');
  const aColor = gl.getAttribLocation(program, 'aColor');
  const uRot = gl.getUniformLocation(program, 'uRot');
  const uScale = gl.getUniformLocation(program, 'uScale');
  const uSize = gl.getUniformLocation(program, 'uSize');

  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE); // additive glow
  gl.disable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);

  // Cap the pixel ratio: it multiplies fill cost on a full-screen canvas.
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
  const WORLD_SIZE = isMobile ? 0.06 : 0.05;
  let aspect = 1;

  const resize = () => {
    const w = Math.max(1, Math.round(canvas.clientWidth * pixelRatio));
    const h = Math.max(1, Math.round(canvas.clientHeight * pixelRatio));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    aspect = w / h;
    gl.uniform2f(uScale, 1 / (TAN_HALF_FOV * aspect), 1 / TAN_HALF_FOV);
    gl.uniform1f(uSize, WORLD_SIZE * (h / 2));
  };
  resize();

  // --- Target shapes: each is a flat [x,y,z,...] array of length COUNT*3 ---
  const scatter = new Float32Array(COUNT * 3);
  const sphere = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    // Scatter — random inside a soft box
    scatter[i * 3] = (Math.random() - 0.5) * 12;
    scatter[i * 3 + 1] = (Math.random() - 0.5) * 8;
    scatter[i * 3 + 2] = (Math.random() - 0.5) * 8;
    // Sphere — fibonacci distribution for even coverage
    const t = i / COUNT;
    const phi = Math.acos(1 - 2 * t);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const r = 3.5;
    sphere[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    sphere[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    sphere[i * 3 + 2] = r * Math.cos(phi);
  }

  // "SM" initials are sampled from a 2D canvas once the display font is ready.
  let initials: Float32Array | null = null;

  // --- Buffers: live positions (updated every frame) + static colors ---
  const current = new Float32Array(scatter);
  const posBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, current, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);

  // A warm-amber subset for depth, the rest dim.
  const colors = new Float32Array(COUNT * 3);
  const AMBER = [1.0, 0.706, 0.329]; // #ffb454
  const DIM = [0.353, 0.325, 0.29]; // #5a534a
  for (let i = 0; i < COUNT; i++) {
    const c = Math.random() < 0.32 ? AMBER : DIM;
    colors[i * 3] = c[0];
    colors[i * 3 + 1] = c[1];
    colors[i * 3 + 2] = c[2];
  }
  const colorBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, colors, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(aColor);
  gl.vertexAttribPointer(aColor, 3, gl.FLOAT, false, 0, 0);

  // Whole-field breathing rotation, applied in the vertex shader (Rx * Ry).
  const rot = new Float32Array(9);
  const setRotation = (ax: number, ay: number) => {
    const cx = Math.cos(ax);
    const sx = Math.sin(ax);
    const cy = Math.cos(ay);
    const sy = Math.sin(ay);
    // column-major
    rot[0] = cy;
    rot[1] = sx * sy;
    rot[2] = -cx * sy;
    rot[3] = 0;
    rot[4] = cx;
    rot[5] = sx;
    rot[6] = sy;
    rot[7] = -sx * cy;
    rot[8] = cx * cy;
    gl.uniformMatrix3fv(uRot, false, rot);
  };

  const draw = () => {
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, current);
    gl.drawArrays(gl.POINTS, 0, COUNT);
  };

  // --- Pointer tracking (world position on the z=0 plane) ---
  let pointerX = -10; // NDC; -10 = "no pointer"
  let pointerY = -10;
  const pointerWorld = { x: 9999, y: 9999, z: 9999 };

  const onPointerMove = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  };
  const onPointerLeave = () => {
    pointerX = pointerY = -10;
    pointerWorld.x = pointerWorld.y = pointerWorld.z = 9999;
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerleave', onPointerLeave);

  // --- Morph scheduling ---
  let activeTarget: Float32Array = sphere;
  let targetCycle: Float32Array[] = [sphere, scatter];
  let cycleIndex = 0;
  let elapsed = 0;
  let lastT = 0;
  let nextMorphAt = 4.5;

  const REPEL_RADIUS = isMobile ? 1.1 : 1.6;
  const REPEL_STRENGTH = 1.5;

  const setReady = () => canvas.classList.add('is-ready');

  if (prefersReduced) {
    // Reduced motion: settle straight onto the sphere and draw one frame.
    current.set(sphere);
    setRotation(0, 0);
    draw();
    setReady();
  } else {
    // Build the "SM" target after the font loads, then widen the cycle.
    document.fonts.ready.then(() => {
      initials = sampleInitials(COUNT);
      if (initials) targetCycle = [sphere, initials, scatter];
    });
  }

  let raf = 0;

  const tick = (now: number) => {
    const dt = Math.min((now - lastT) / 1000, 0.1);
    lastT = now;
    elapsed += dt;

    // Advance the morph target on schedule.
    if (elapsed > nextMorphAt) {
      cycleIndex = (cycleIndex + 1) % targetCycle.length;
      activeTarget = targetCycle[cycleIndex];
      nextMorphAt = elapsed + 5;
    }

    // Pointer → z=0 plane (camera ray through the NDC point).
    if (pointerX > -5) {
      pointerWorld.x = pointerX * CAMERA_Z * TAN_HALF_FOV * aspect;
      pointerWorld.y = pointerY * CAMERA_Z * TAN_HALF_FOV;
      pointerWorld.z = 0;
    }

    for (let i = 0; i < COUNT; i++) {
      const ix = i * 3;
      // Ease current position toward the active shape.
      let x = current[ix] + (activeTarget[ix] - current[ix]) * 0.035;
      let y = current[ix + 1] + (activeTarget[ix + 1] - current[ix + 1]) * 0.035;
      let z = current[ix + 2] + (activeTarget[ix + 2] - current[ix + 2]) * 0.035;

      // Organic drift.
      y += Math.sin(elapsed * 0.6 + i) * 0.03;

      // Cursor repel (falls off with distance).
      const dx = x - pointerWorld.x;
      const dy = y - pointerWorld.y;
      const dz = z - pointerWorld.z;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < REPEL_RADIUS * REPEL_RADIUS) {
        const d = Math.sqrt(d2) || 0.0001;
        const f = (1 - d / REPEL_RADIUS) * REPEL_STRENGTH;
        x += (dx / d) * f;
        y += (dy / d) * f;
        z += (dz / d) * f;
      }

      current[ix] = x;
      current[ix + 1] = y;
      current[ix + 2] = z;
    }

    setRotation(Math.cos(elapsed * 0.06) * 0.12, Math.sin(elapsed * 0.08) * 0.35);
    draw();
    raf = requestAnimationFrame(tick);
  };

  // Only animate while the hero is on screen and the tab is visible —
  // otherwise the loop would keep burning CPU/GPU for a canvas nobody sees.
  let inView = true;
  const syncLoop = () => {
    const shouldRun = !prefersReduced && inView && !document.hidden;
    if (shouldRun && raf === 0) {
      lastT = performance.now(); // skip the gap so the morph doesn't jump
      raf = requestAnimationFrame(tick);
    } else if (!shouldRun && raf !== 0) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };

  const io =
    'IntersectionObserver' in window
      ? new IntersectionObserver((entries) => {
          inView = entries[entries.length - 1].isIntersecting;
          syncLoop();
        })
      : null;
  io?.observe(canvas);

  if (!prefersReduced) {
    setReady();
    syncLoop();
  }

  // --- Resize ---
  const onResize = () => {
    resize();
    if (prefersReduced) draw();
  };
  window.addEventListener('resize', onResize);

  const onVisibility = () => syncLoop();
  document.addEventListener('visibilitychange', onVisibility);

  // --- Cleanup ---
  return () => {
    cancelAnimationFrame(raf);
    io?.disconnect();
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerleave', onPointerLeave);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVisibility);
    gl.deleteBuffer(posBuffer);
    gl.deleteBuffer(colorBuffer);
    gl.deleteProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  };
}

/** Sample opaque pixels of "SM" into COUNT world-space points. */
function sampleInitials(count: number): Float32Array | null {
  const w = 320;
  const h = 160;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 120px "Space Mono", ui-monospace, monospace';
  ctx.fillText('SM', w / 2, h / 2 + 4);

  const data = ctx.getImageData(0, 0, w, h).data;
  const hits: number[] = [];
  for (let y = 0; y < h; y += 2) {
    for (let x = 0; x < w; x += 2) {
      if (data[(y * w + x) * 4 + 3] > 128) hits.push(x, y);
    }
  }
  const m = hits.length / 2;
  if (m < 200) return null; // font didn't render — skip initials

  const out = new Float32Array(count * 3);
  const spanX = 8; // world width of the "SM"
  const spanY = 4;
  for (let i = 0; i < count; i++) {
    const j = (i % m) * 2;
    out[i * 3] = (hits[j] / w - 0.5) * spanX;
    out[i * 3 + 1] = -(hits[j + 1] / h - 0.5) * spanY;
    out[i * 3 + 2] = (Math.random() - 0.5) * 0.6;
  }
  return out;
}
