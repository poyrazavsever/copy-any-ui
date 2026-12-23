/*
 * The light ribbon: three long strips of triangles, bent and twisted in the vertex shader.
 * `curl` raises the total bend of the centre line from almost nothing to a full turn, so the strip
 * really rolls up into a ring. `pulse` launches a wave from the middle towards both ends.
 */

const LAYERS = 3;
const PULSES = 8;
const LENGTH = 420;
const ACROSS = 20;

const vertex = `
attribute vec2 a;
uniform float t, layer, curl, aspect, radius, span;
uniform vec2 home, hub;
uniform vec2 pulses[${PULSES}];
varying float v, turn, glow, along;
const float PI = 3.14159265;

void main() {
  float u = a.x;
  v = a.y;
  along = u;
  float c = u - 0.5;
  float open = 1.0 - curl;

  // Centre line: an arc whose total bend goes from a hint to a full circle.
  float bend = mix(0.32, 2.0 * PI, curl);
  float len = mix(span, 2.0 * PI * radius, curl);
  float ang = bend * c;
  vec2 p = len / bend * vec2(sin(ang), 1.0 - cos(ang));
  vec2 n = vec2(-sin(ang), cos(ang));
  p += mix(home, hub - vec2(0.0, radius), curl);

  float wave = 0.24 * sin(u * 5.2 + t * 0.21 + layer * 0.55)
             + 0.10 * sin(u * 10.5 - t * 0.33 + layer * 1.7);
  p += n * wave * open;
  p += n * radius * 0.035 * sin(u * 6.0 * PI + t * 0.9 + layer * 2.1) * curl;

  // Each keystroke is a bump that runs outwards from under the field.
  glow = 0.0;
  float push = 0.0;
  for (int i = 0; i < ${PULSES}; i++) {
    float age = pulses[i].x;
    float d = (abs(c) - age * 0.42) / 0.045;
    float k = exp(-d * d) * exp(-age * 1.5) * pulses[i].y;
    glow += k;
    push += k * (mod(float(i), 2.0) * 2.0 - 1.0);
  }
  glow = min(glow, 1.0);
  p += n * push * mix(0.085, 0.035, curl);

  float flow = 1.1 + u * 5.4 + sin(u * 3.1 + t * 0.24) * 0.9 + layer * 0.42 + t * 0.07;
  float loop = 2.0 * PI * u * 2.0 + t * 0.45 + layer * 2.094;
  turn = mix(flow, loop, curl);

  float taper = pow(max(sin(PI * u), 0.0), 0.75);
  float wide = mix((0.42 - layer * 0.07) * taper, radius * 0.165, curl) * (1.0 + glow * 0.3);
  vec3 q = vec3(p + n * cos(turn) * v * wide, sin(turn) * v * wide);
  q.x += open * v * wide * 0.55 * sin(turn * 0.5);
  float w = 1.0 - q.z * 0.55;
  gl_Position = vec4(q.x / aspect, q.y, 0.0, w);
}`;

const fragment = `
precision highp float;
uniform vec3 warm, cold;
uniform float curl, layer;
varying float v, turn, glow, along;

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main() {
  float face = abs(cos(turn));
  float sheen = pow(0.5 + 0.5 * sin(turn * 2.0 + v * 1.6 + layer), 3.0);
  float body = pow(max(1.0 - v * v, 0.0), 1.3);
  float ends = mix(smoothstep(0.0, 0.22, along) * smoothstep(1.0, 0.78, along), 1.0, smoothstep(0.7, 1.0, curl));

  // Ice: a soft lit veil. Amber: a hot filament along one edge, with its own halo.
  float edge = (1.0 - v) * 0.5;
  float hot = smoothstep(0.12, 0.95, 0.5 + 0.5 * sin(turn * 1.0 + 0.9 + layer * 1.3));
  hot = mix(hot, 0.75, curl);
  float line = smoothstep(0.0, 0.012, edge) * exp(-edge * mix(46.0, 16.0, curl));
  float halo = smoothstep(0.0, 0.10, edge) * exp(-edge * 7.0);
  vec3 col = cold * body * (0.05 + 0.40 * sheen * (0.35 + 0.65 * face)) * mix(1.0, 0.9, curl);
  col += warm * hot * (line * 1.15 + halo * 0.42);
  col += mix(warm, vec3(1.0, 0.93, 0.84), 0.45) * hot * line * 0.55;
  col = mix(col, warm * (body * 0.34 + line * 0.9), glow * 0.8);
  col *= ends;
  col += (hash(gl_FragCoord.xy) - 0.5) / 190.0 * step(0.004, max(col.r, col.b));
  gl_FragColor = vec4(max(col, 0.0), 1.0);
}`;

export type Ribbon = { pulse: () => void; curl: (on: boolean) => void; stop: () => void };

function rgb(value: string): [number, number, number] {
  const c = document.createElement("canvas");
  c.width = c.height = 1;
  const x = c.getContext("2d");
  if (!x) return [1, 1, 1];
  x.fillStyle = value;
  x.fillRect(0, 0, 1, 1);
  const [r, g, b] = x.getImageData(0, 0, 1, 1).data;
  return [r / 255, g / 255, b / 255];
}

const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);

export function createRibbon(canvas: HTMLCanvasElement, hub: HTMLElement): Ribbon | null {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: true });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, source);
    gl.compileShader(sh);
    gl.attachShader(program, sh);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program));
    return null;
  }
  // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
  gl.useProgram(program);

  const points: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= LENGTH; i++)
    for (let j = 0; j <= ACROSS; j++) {
      points.push(i / LENGTH, (j / ACROSS) * 2 - 1);
      if (i === LENGTH || j === ACROSS) continue;
      const k = i * (ACROSS + 1) + j;
      index.push(k, k + 1, k + ACROSS + 1, k + 1, k + ACROSS + 2, k + ACROSS + 1);
    }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);

  const at = (name: string) => gl.getUniformLocation(program, name);
  const u = {
    t: at("t"),
    layer: at("layer"),
    curl: at("curl"),
    aspect: at("aspect"),
    radius: at("radius"),
    span: at("span"),
    home: at("home"),
    hub: at("hub"),
    pulses: at("pulses"),
  };
  const css = getComputedStyle(canvas);
  gl.uniform3fv(at("warm"), rgb(css.getPropertyValue("--sec-warm")));
  gl.uniform3fv(at("cold"), rgb(css.getPropertyValue("--sec-cold")));
  gl.clearColor(...rgb(css.getPropertyValue("--sec-bg")), 1);

  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const born = new Float32Array(PULSES).fill(-99);
  const pulses = new Float32Array(PULSES * 2);
  let next = 0;
  let frame = 0;
  let visible = true;
  let last = 0;
  let time = 9;
  let progress = 0;
  let target = 0;

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 1.75);
    const w = Math.round(canvas.clientWidth * dpr);
    const h = Math.round(canvas.clientHeight * dpr);
    if (w === canvas.width && h === canvas.height) return;
    canvas.width = w;
    canvas.height = h;
    gl?.viewport(0, 0, w, h);
  }

  function draw() {
    if (!gl) return;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const aspect = w / h;
    // The ring is drawn around whatever box the page lays out for it.
    const box = hub.getBoundingClientRect();
    const own = canvas.getBoundingClientRect();
    const cx = (((box.left + box.width / 2 - own.left) / w) * 2 - 1) * aspect;
    const cy = 1 - ((box.top + box.height / 2 - own.top) / h) * 2;
    for (let i = 0; i < PULSES; i++) {
      pulses[i * 2] = time - born[i];
      pulses[i * 2 + 1] = time - born[i] < 4 ? 1 : 0;
    }
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(u.t, time);
    gl.uniform1f(u.curl, ease(progress));
    gl.uniform1f(u.aspect, aspect);
    gl.uniform1f(u.radius, box.width / h);
    gl.uniform1f(u.span, Math.max(aspect * 2.25, 2.1));
    gl.uniform2f(u.home, 0, 0.3);
    gl.uniform2f(u.hub, cx, cy);
    gl.uniform2fv(u.pulses, pulses);
    for (let i = 0; i < LAYERS; i++) {
      gl.uniform1f(u.layer, i);
      gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0);
    }
  }

  function tick(now: number) {
    frame = 0;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    time += dt;
    const step = dt / 1.9;
    progress =
      target > progress ? Math.min(target, progress + step) : Math.max(target, progress - step);
    draw();
    run();
  }

  function run() {
    if (frame || !visible) return;
    if (still.matches) {
      progress = target;
      draw();
      return;
    }
    frame = requestAnimationFrame(tick);
  }

  const ro = new ResizeObserver(() => {
    resize();
    draw();
  });
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    last = performance.now();
    if (visible) run();
  });
  io.observe(canvas);

  return {
    pulse() {
      if (still.matches) return;
      born[next] = time;
      next = (next + 1) % PULSES;
    },
    curl(on) {
      target = on ? 1 : 0;
      if (still.matches) run();
    },
    stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      visible = false;
      ro.disconnect();
      io.disconnect();
    },
  };
}
