// The Lias mark: blurred, warped rings in the app icon's colours, drawn with one
// WebGL fragment shader. The motion borrows from bâtonnage (stirring the lees):
// the centre twists further than the rim, the rings coil one way, settle and
// coil back. Moving the pointer across the mark stirs it a little more, and with
// data-scroll so does scrolling the page.
// No dependencies. Every <canvas data-lees> on the page gets its own instance.

const VERTEX = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAGMENT = `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform float uTwist;   // differential rotation, radians at the centre
uniform float uDrift;   // how far the lees have been lifted
uniform float uRes;     // canvas size in pixels, for the grain

const vec3 BG     = vec3(0.012, 0.102, 0.110); // #031a1c
const vec3 TEAL   = vec3(0.043, 0.357, 0.314); // #0b5b50
const vec3 GREEN  = vec3(0.243, 0.604, 0.294); // #3e9a4b
const vec3 LIME   = vec3(0.639, 0.820, 0.247); // #a3d13f
const vec3 ORANGE = vec3(0.949, 0.651, 0.227); // #f2a63a
const vec3 CREAM  = vec3(0.969, 0.922, 0.776); // #f7ebc6

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float ring(float r, float c, float w) {
  float d = (r - c) / w;
  return exp(-d * d);
}

vec2 rotate(vec2 p, float a) {
  float s = sin(a), c = cos(a);
  return vec2(c * p.x - s * p.y, s * p.x + c * p.y);
}

void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);

  // Stir: the centre turns further than the rim, so the warp below gets sheared into a spiral.
  float falloff = 1.0 - smoothstep(0.0, 1.0, r);
  vec2 q = rotate(p, uTwist * falloff * falloff + uTime * 0.025);

  // Lees: low-frequency noise that pushes the rings off-round, lifted by the stirring.
  vec2 lift = vec2(uTime * 0.018, -uDrift);
  vec2 warp = vec2(noise(q * 1.5 + lift), noise(q * 1.5 + vec2(5.2, 1.3) - lift)) - 0.5;
  warp += 0.5 * (vec2(noise(q * 3.1 - lift * 1.7 + 9.0), noise(q * 3.1 + lift * 1.3 + 3.0)) - 0.5);
  vec2 w = q + warp * 0.17;
  float rw = length(w);

  // Two bright rings and a soft core, as in the icon.
  float h = ring(rw, 0.7, 0.15) + 0.92 * ring(rw, 0.33, 0.13) + 0.45 * ring(rw, 0.0, 0.17);
  h = clamp(h, 0.0, 1.0);

  vec3 col = mix(BG, TEAL, smoothstep(0.14, 0.44, h));
  col = mix(col, GREEN, smoothstep(0.38, 0.62, h));
  col = mix(col, LIME, smoothstep(0.7, 0.98, h));

  // Warmth gathers on one side, like the orange and cream in the icon, and turns with the stir.
  vec2 dir = normalize(w + 1e-4);
  float side = dot(dir, normalize(vec2(0.55, -0.85)));
  float heat = smoothstep(-0.1, 0.9, side + (noise(w * 2.2 - lift) - 0.5) * 0.9);
  heat *= smoothstep(0.45, 0.85, h);
  col = mix(col, ORANGE, heat * 0.95);
  col = mix(col, CREAM, smoothstep(0.55, 1.0, heat) * smoothstep(0.55, 0.85, rw) * 0.9);

  // Grain, then fade into the page at the rim.
  col += (hash(floor(vUv * uRes)) - 0.5) * 0.045; // still grain: no flicker
  float alpha = 1.0 - smoothstep(0.84, 1.0, r);
  gl_FragColor = vec4(col * alpha, alpha);
}`;

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader));
  }
  return shader;
}

function mount(canvas) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false });
  if (!gl) {
    canvas.parentElement.classList.add('no-webgl');
    return;
  }

  const program = gl.createProgram();
  try {
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
  } catch (error) {
    console.error(error);
    canvas.parentElement.classList.add('no-webgl');
    return;
  }
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(program, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const u = {
    time: gl.getUniformLocation(program, 'uTime'),
    twist: gl.getUniformLocation(program, 'uTwist'),
    drift: gl.getUniformLocation(program, 'uDrift'),
    res: gl.getUniformLocation(program, 'uRes'),
  };

  // Slower marks (the small one in the privacy header) set data-speed below 1.
  const speed = parseFloat(canvas.dataset.speed || '1');
  const state = { time: 7, twist: 0, velocity: 0, drift: 0, visible: true, frame: 0, last: 0 };
  const follows = 'scroll' in canvas.dataset;
  const scroll = { target: window.scrollY, eased: window.scrollY, push: 0 };

  function resize() {
    const size = canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2);
    const px = Math.max(1, Math.round(size));
    if (canvas.width !== px) {
      canvas.width = canvas.height = px;
      gl.viewport(0, 0, px, px);
    }
    gl.uniform1f(u.res, px);
  }

  function draw() {
    gl.uniform1f(u.time, state.time);
    gl.uniform1f(u.twist, state.twist);
    gl.uniform1f(u.drift, state.drift);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // The stick goes round one way, rests, and comes back: a slow target the twist follows on a spring.
  function step(dt) {
    state.time += dt * speed;
    const t = state.time;
    const target = 1.7 * Math.sin(t * 0.3) * (0.65 + 0.35 * Math.sin(t * 0.11));
    const accel = (target - state.twist) * 0.8 - state.velocity * 1.6; // soft spring, no overshoot
    state.velocity += accel * dt;
    state.twist += state.velocity * dt;
    state.drift += Math.abs(state.velocity) * dt * 0.05 + dt * 0.006;
    if (follows) stirWithScroll(dt);
  }

  // Bâtonnage on scroll (data-scroll). The stick lags behind the page: an eased copy of
  // the scroll position catches up over about half a second. Its speed stirs the lees
  // (a soft push on the twist) and turns the whole mark, like the bâton going round.
  function stirWithScroll(dt) {
    const before = scroll.eased;
    scroll.eased += (scroll.target - scroll.eased) * (1 - Math.exp(-dt * 2.4));
    const speedPx = (scroll.eased - before) / Math.max(dt, 1e-3); // px per second, already smoothed
    scroll.push += (Math.min(Math.abs(speedPx) / 1800, 1) - scroll.push) * (1 - Math.exp(-dt * 4));
    state.velocity += Math.max(-1, Math.min(1, speedPx / 1500)) * dt * 3.5;
    const mark = canvas.parentElement;
    mark.style.setProperty('--spin', `${(scroll.eased * 0.06).toFixed(2)}deg`);
    mark.style.setProperty('--stir', scroll.push.toFixed(3));
  }

  function loop(now) {
    state.frame = 0;
    if (!state.visible || document.hidden || reduceMotion.matches) return;
    const dt = state.last ? Math.min((now - state.last) / 1000, 1 / 20) : 1 / 60;
    state.last = now;
    step(dt);
    resize();
    draw();
    state.frame = requestAnimationFrame(loop);
  }

  function start() {
    if (state.frame || reduceMotion.matches) return;
    state.last = 0;
    state.frame = requestAnimationFrame(loop);
  }

  function still() {
    resize();
    draw();
  }

  // Stirring by hand: the tangential part of the pointer's movement around the centre.
  let previous = null;
  canvas.addEventListener('pointermove', (event) => {
    const box = canvas.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = 0.5 - (event.clientY - box.top) / box.height;
    if (previous) {
      const dx = x - previous.x;
      const dy = y - previous.y;
      const cross = x * dy - y * dx; // > 0 when moving anticlockwise
      state.velocity += Math.max(-1, Math.min(1, cross * 60)) * 0.45;
    }
    previous = { x, y };
  });
  canvas.addEventListener('pointerleave', () => { previous = null; });

  if (follows) {
    window.addEventListener('scroll', () => { scroll.target = window.scrollY; }, { passive: true });
  }

  new IntersectionObserver(([entry]) => {
    state.visible = entry.isIntersecting;
    if (state.visible) start();
  }).observe(canvas);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  window.addEventListener('resize', () => { if (reduceMotion.matches) still(); });
  reduceMotion.addEventListener('change', () => (reduceMotion.matches ? still() : start()));

  still();
  start();
}

document.querySelectorAll('canvas[data-lees]').forEach(mount);
