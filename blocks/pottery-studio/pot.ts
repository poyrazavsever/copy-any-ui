import type { Glaze } from "./glazes";

/**
 * A thrown bowl over a bucket of glaze, drawn with WebGL2. The bowl is a turned profile; the glaze
 * is a height for every angle, so the fragment shader can give it an edge, runs and a thickness.
 * Nothing moves in here: `draw` paints one look, whoever calls it owns the time.
 */
export type Look = {
  /** Height of the middle of the bowl over the liquid, in rim radii. */
  y: number;
  /** 0 stands on its foot, 1 hangs rim down. */
  flip: number;
  /** How much of the bowl was under, from the rim: 0 to 1. */
  line: number;
  /** Thickness of the coat, 0 to 1. */
  thick: number;
  /** How far the coat has melted and run, 0 to 1. */
  melt: number;
  /** 0 is a raw coat, 1 is glass. */
  fired: number;
  /** Heat of the bowl in degrees. */
  heat: number;
  /** 1 shows the inside of the kiln, 0 the bucket, -1 only the bowl, -2 the bowl in the dark. */
  kiln: number;
  /** Freshly out of the liquid. */
  wet: number;
  /** Strength of the ripples and their age in seconds. */
  ripple: number;
  time: number;
  /** Height of a falling drop over the liquid, below zero for none. */
  drop: number;
};

export const RIM = 0.86;
/** How many rim radii fit into the height of the picture. */
export const VIEW = 3.4;

const profile: [number, number, number][] = [
  // radius, height, 1 for the inside
  [0, 0.05, 0],
  [0.26, 0.05, 0],
  [0.285, 0, 0],
  [0.36, 0, 0],
  [0.385, 0.075, 0],
  [0.53, 0.13, 0],
  [0.75, 0.28, 0],
  [0.9, 0.49, 0],
  [0.972, 0.7, 0],
  [1.0, 0.838, 0],
  [0.984, RIM, 1],
  [0.958, 0.838, 1],
  [0.918, 0.69, 1],
  [0.84, 0.49, 1],
  [0.68, 0.3, 1],
  [0.44, 0.19, 1],
  [0.2, 0.15, 1],
  [0, 0.14, 1],
];

const pail: [number, number, number][] = [
  [1.27, -1.9, 0],
  [1.392, 0.02, 0],
  [1.4, 0.1, 0],
  [1.402, 0.115, 0],
  [1.445, 0.125, 0],
  [1.462, 0.165, 0],
  [1.45, 0.19, 0],
  [1.36, 0.19, 1],
  [1.345, 0.165, 1],
  [1.335, -0.3, 1],
];

/** Runs of glaze: where on the turn, how wide, how long. */
const drips = [
  [0.1, 0.07, 0.62],
  [0.42, 0.05, 0.34],
  [0.71, 0.085, 0.98],
  [1.12, 0.06, 0.5],
  [1.4, 0.05, 0.24],
  [1.71, 0.075, 0.8],
  [2.06, 0.055, 0.42],
  [2.35, 0.08, 0.66],
  [2.8, 0.06, 0.3],
  [3.2, 0.07, 0.9],
  [3.7, 0.06, 0.4],
  [4.3, 0.08, 0.7],
  [4.9, 0.06, 0.35],
  [5.4, 0.075, 0.85],
  [5.9, 0.055, 0.45],
];

/** How far the longest run (0.98) comes down, as a share of the height of the bowl. */
export const longestRun = (thick: number) => 0.98 * runScale(thick);

const runScale = (thick: number) => 0.52 * thick ** 1.7;

const vertex = `#version 300 es
in vec4 spot; in vec3 lean;
uniform mat4 view; uniform vec4 pose; uniform float mirror;
out vec3 local; out vec3 world; out vec3 normal; out vec3 tangent; out vec3 along; out float inner;
void main() {
  float a = spot.x, c = cos(a), n = sin(a);
  vec3 p = vec3(spot.y * c, spot.z, spot.y * n);
  vec3 q = vec3(lean.x * c, lean.y, lean.x * n);
  vec3 t = vec3(-n, 0., c);
  vec3 m = vec3(-lean.y * c, lean.x, -lean.y * n) * (spot.w > .5 ? -1. : 1.);
  local = p; inner = spot.w;
  p.y -= pose.y;
  float fc = cos(pose.z), fs = sin(pose.z);
  mat3 turn = mat3(1.,0.,0., 0.,fc,fs, 0.,-fs,fc);
  p = turn * p; q = turn * q; t = turn * t; m = turn * m;
  p.y += pose.x;
  world = p; normal = q; tangent = t; along = m;
  if (mirror > .5) p.y = -p.y;
  gl_Position = view * vec4(p, 1.);
}`;

const light = `
vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
vec3 out8(vec3 c) { c = c * 1.02; return pow(clamp(c / (1. + max(c - .8, 0.) * .55), 0., 1.), vec3(1. / 2.2)); }
float box(vec2 p, vec2 b, float s) { vec2 d = abs(p) - b; return smoothstep(s, -s, max(d.x, d.y)); }
// The room as the glaze sees it: a tall window on the left, a strip on the right, pale walls.
vec3 room(vec3 r, float rough) {
  float up = r.y * .5 + .5;
  vec3 wall = mix(vec3(.12,.15,.19), vec3(.62,.69,.77), smoothstep(.1, .95, up));
  float s = .03 + rough * .5;
  vec3 k = normalize(vec3(-.62, .52, .59));
  vec3 u = normalize(cross(vec3(0.,1.,0.), k)), v = cross(k, u);
  float d = dot(r, k);
  vec2 w = vec2(dot(r, u), dot(r, v)) / max(d, .05);
  float win = d > .05 ? box(w, vec2(.3, .46), s) : 0.;
  vec3 k2 = normalize(vec3(.93, .22, .3));
  vec3 u2 = normalize(cross(vec3(0.,1.,0.), k2)), v2 = cross(k2, u2);
  float d2 = dot(r, k2);
  vec2 w2 = vec2(dot(r, u2), dot(r, v2)) / max(d2, .05);
  float strip = d2 > .05 ? box(w2, vec2(.07, .7), s) : 0.;
  return wall + win * vec3(4.6,4.8,5.) * (1. - rough * .72) + strip * vec3(1.5,1.6,1.8) * (1. - rough * .7);
}
vec3 glow(float t) {
  float k = clamp((t - 480.) / 805., 0., 1.);
  return vec3(smoothstep(0., .35, k) * .9 + k * .5, pow(k, 2.3) * .74, pow(k, 5.) * .42) * (.25 + 1.1 * k);
}
float hash(vec3 p) { p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}`;

const bowlShader = `#version 300 es
precision highp float;
in vec3 local; in vec3 world; in vec3 normal; in vec3 tangent; in vec3 along; in float inner;
uniform vec3 eye; uniform float mirror; uniform sampler2D runs, skirts;
uniform float line, thick, melt, fired, heat, wet, kiln, flow, gloss;
uniform vec3 raw, thin, body, deep;
out vec4 color;
${light}
const float H = ${RIM};
// x: thickness of the coat here. y: how far inside its edge, below zero for bare clay.
vec2 coat(float a, float y, float r) {
  if (line < .004) return vec2(0., -1.);
  float u = a / 6.2831853;
  float loose = flow * melt * H;
  float edge = H * (1. - line) + .012 * sin(a * 2. + 1.) + .007 * sin(a * 5. + .4);
  float e = y - edge + texture(skirts, vec2(u, .5)).r * loose;
  // One run: a neck that ends in a bead, joined softly to the sheet above.
  vec4 run = texture(runs, vec2(u, .5));
  float len = run.z * loose;
  float way = clamp((edge - y) / max(len, .001), -.5, 1.);
  float wide = run.y * (.62 + .7 * smoothstep(.35, -.2, way) + .34 * smoothstep(.45, .95, way)) * smoothstep(0., .12, len);
  float x = abs(mod(a - run.x + 9.42477796, 6.2831853) - 3.14159265) * mix(r, 1., .2) / max(wide, .001);
  float down = max(0., 1. - (y - edge + len) / .055);
  float drop = (1. - sqrt(x * x + down * down)) * min(wide, .06);
  float h = max(.05 - abs(e - drop), 0.) / .05;
  if (y < edge + .1) e = max(e, drop) + h * h * .0125 * step(-.02, drop);
  if (inner > .5) e = .6;
  float t = smoothstep(0., .05, e) * (.4 + .5 * thick) + exp(-pow((e - .045) / .04, 2.)) * smoothstep(0., .03, e) * (.08 + .22 * melt * thick);
  // The coat leaves the rim and gathers lower down.
  t *= 1. - melt * .75 * smoothstep(.79, H, y);
  t += step(0., e) * melt * .16 * smoothstep(.7, 0., y);
  return vec2(t, e);
}
float rings(float a, float y) {
  return sin(y * 56.55 + a) * .5 + sin(y * 138.2 + a * 2. + .7) * .16;
}
void main() {
  if (mirror > .5 && world.y < .0) discard;
  float a = atan(local.z, local.x), y = local.y, r = max(length(local.xz), .08);
  vec2 c = coat(a, y, r);
  float ea = .006 / r, ey = .006;
  float ha = coat(a + ea, y, r).x - coat(a - ea, y, r).x;
  float hy = coat(a, y + ey, r).x - coat(a, y - ey, r).x;
  float foot = smoothstep(.05, .14, y);
  float ga = (rings(a + ea, y) - rings(a - ea, y)) * foot, gy = (rings(a, y + ey) - rings(a, y - ey)) * foot;
  float relief = mix(.022, .042, fired);
  vec3 n0 = normalize(normal);
  float bury = 1. - .55 * clamp(c.x * fired, 0., 1.);
  vec3 bump = normalize(tangent) * (ha * relief + ga * .0015 * bury) + normalize(along) * (hy * relief + gy * .0015 * bury);
  vec3 n = normalize(n0 - clamp(bump / .012, -.95, .95));
  vec3 v = normalize(eye - world);
  if (dot(n0, v) < 0.) { n = -n; }

  float grain = noise(local * 46.), fine = noise(local * 130.);
  vec3 biscuit = lin(vec3(.905, .835, .785)) * (.93 + .1 * grain);
  vec3 stone = lin(vec3(.735, .665, .59)) * (.86 + .22 * grain);
  float speck = smoothstep(.87, .92, noise(local * 38. + 7.)) * (.5 + .5 * fine);
  stone *= 1. - .5 * speck;
  vec3 clay = mix(biscuit, stone, fired);

  float t = c.x, on = smoothstep(.0, .006, c.y);
  float edgeThin = smoothstep(.8 + .035 * noise(vec3(a * 9., a * 3., 2.)), H, y) * (inner > .5 ? .7 : 1.);
  float ridge = rings(a, y) * .06 * foot;
  float tt = clamp(t * (1. - edgeThin * .5) - ridge + (noise(local * vec3(5., 2.2, 5.)) - .5) * .16, 0., 1.4);
  vec3 glass = mix(thin, body, smoothstep(.08, .4, tt + .45 * smoothstep(.75, .55, y)));
  glass = mix(glass, deep, smoothstep(.66, 1.15, tt));
  glass *= 1. - .35 * speck * (1. - smoothstep(.5, 1., tt));
  vec3 chalk = raw * (.9 + .12 * grain) * mix(1., .72, wet) * (.94 + .1 * smoothstep(.2, .9, t));
  vec3 base = mix(clay, mix(chalk, glass, fired), on);

  float rough = mix(1., mix(mix(1., .1, wet), 1. - gloss, fired), on);
  float shine = 1. - rough;

  vec3 key = normalize(vec3(-.55, .72, .52));
  float nl = dot(n, key);
  float dif = max(nl * .82 + .18, 0.);
  float sky = n.y * .5 + .5;
  float well = inner > .5 ? mix(.34, 1., smoothstep(.1, H, y)) : mix(.62, 1., smoothstep(0., .3, y));
  float near = kiln > .5 ? 1. : mix(.55, 1., smoothstep(0., .5, world.y));
  vec3 lit = base * (dif * vec3(.92,.93,.92) + mix(vec3(.13,.15,.18), vec3(.34,.38,.43), sky)
    + max(dot(n, normalize(vec3(.9,.1,.25))), 0.) * vec3(.1,.13,.17)) * well * near;
  vec3 ref = reflect(-v, n);
  float nv = max(dot(n, v), dot(n0, v));
  float fr = .045 + .955 * pow(1. - max(nv, 0.), 5.) * (.25 + .75 * shine);
  vec3 seen = room(ref, rough) * mix(.16, 1., smoothstep(-.45, .25, ref.y));
  if (world.y < .6) seen = mix(seen, raw * .45, smoothstep(.1, -.6, ref.y) * (1. - kiln) * .7);
  lit = lit * (1. - fr * shine * .7) + seen * fr * mix(.12, 1., shine * shine) * mix(.45, 1., well);

  if (heat > 420.) {
    vec3 g = glow(heat);
    float face = .62 + .38 * max(dot(n, v), 0.);
    float cover = smoothstep(480., 720., heat);
    vec3 own = g * mix(face, 1.12, inner > .5 ? .8 : 0.) * mix(1., .84, on * fired * .7);
    lit *= kiln < -1.5 ? .22 : 1.;
    lit = mix(lit, lit * .1, cover);
    if (kiln > .5) { lit = base * .05; own *= .74 + .2 * n.y; }
    lit += own;
  }
  if (mirror < .5 && kiln < .5) lit *= mix(.72, 1., smoothstep(0., .025, abs(world.y)));
  color = vec4(out8(lit), 1.);
}`;

const pailShader = `#version 300 es
precision highp float;
in vec3 local; in vec3 world; in vec3 normal; in vec3 tangent; in vec3 along; in float inner;
uniform vec3 eye; uniform vec3 paint, raw;
out vec4 color;
${light}
void main() {
  vec3 n = normalize(normal), v = normalize(eye - world);
  if (dot(n, v) < 0.) n = -n;
  float dif = max(dot(n, normalize(vec3(-.55, .72, .52))) * .8 + .2, 0.);
  vec3 base = paint;
  float a = atan(local.z, local.x);
  // A dried tide mark above the liquid.
  if (inner > .5) base = mix(raw * .95, paint, smoothstep(.05, .075, local.y + .012 * sin(a * 9.) + .01 * sin(a * 23.)));
  vec3 lit = base * (dif * .95 + .22 + .16 * n.y) * (inner > .5 ? .72 : 1.);
  vec3 ref = reflect(-v, n);
  float fr = .04 + .7 * pow(1. - max(dot(n, v), 0.), 5.);
  lit += room(ref, .45) * fr * .8;
  lit *= mix(.55, 1., smoothstep(-1.5, .1, world.y));
  color = vec4(out8(lit), 1.);
}`;

const liquidShader = `#version 300 es
precision highp float;
in vec3 local; in vec3 world; in vec3 normal; in vec3 tangent; in vec3 along; in float inner;
uniform vec3 eye; uniform vec3 raw; uniform vec4 contact; uniform float ripple, time;
out vec4 color;
${light}
void main() {
  float r = length(local.xz);
  vec2 dir = local.xz / max(r, .001);
  float d = r - contact.x;
  // Rings that leave the bowl, bounce off nothing and fade.
  float w = sin(d * 24. - time * 9.) * exp(-abs(d) * 1.9) * ripple * 1.7;
  float men = exp(-abs(d) * 16.) * contact.y;
  float slow = (noise(vec3(local.xz * 2.2, 3.)) - .5) * .05;
  vec3 n = normalize(vec3(dir.x * (w * .16 - men * .35 * sign(d)) + slow, 1., dir.y * (w * .16 - men * .35 * sign(d)) + slow));
  vec3 v = normalize(eye - world), ref = reflect(-v, n);
  float fr = .05 + .75 * pow(1. - max(dot(n, v), 0.), 5.);
  float shade = 1. - .5 * contact.z * smoothstep(1.25, .1, length(local.xz - vec2(.1, -.04)));
  float wall = 1. - .4 * smoothstep(1.02, 1.34, length(local.xz + vec2(-.12, .1)));
  float dif = dot(n, normalize(vec3(-.55, .72, .52))) * .8 + .2;
  vec3 lit = raw * .9 * (dif * .95 + .3) * shade * wall + room(ref, .08) * fr;
  color = vec4(out8(lit), 1. - fr * 1.6 * contact.w);
}`;

const kilnShader = `#version 300 es
precision highp float;
in vec2 at; uniform float heat; out vec4 color;
${light}
void main() {
  vec3 g = glow(heat) * (1.08 - .42 * dot(at, at) * .6);
  vec3 cold = vec3(.012, .015, .02);
  color = vec4(out8(cold + g), 1.);
}`;
const kilnVertex = `#version 300 es
in vec4 spot; in vec3 lean; out vec2 at;
void main() { at = spot.xy; gl_Position = vec4(spot.xy, .999, 1.); }`;

const hex = (c: string) =>
  [1, 3, 5].map((i) => (Number.parseInt(c.slice(i, i + 2), 16) / 255) ** 2.2);

/** Smooth points along a turned profile, with normals. */
function turned(points: [number, number, number][], steps: number, turns: number) {
  const line: number[][] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, d] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[i + 2]];
    const last = d ?? c;
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      const mix = (j: number) => {
        const [p, q, r, s] = [a[j], b[j], c[j], last[j]];
        return q + 0.5 * t * (r - p + t * (2 * p - 5 * q + 4 * r - s + t * (3 * (q - r) + s - p)));
      };
      line.push([Math.max(0, mix(0)), mix(1), b[2] && c[2] ? 1 : 0]);
    }
  }
  line.push([...points[points.length - 1]]);
  const data: number[] = [];
  const order: number[] = [];
  const n = line.length;
  for (let j = 0; j <= turns; j++) {
    const angle = (j / turns) * Math.PI * 2;
    for (let i = 0; i < n; i++) {
      const [p, q] = [line[Math.max(0, i - 1)], line[Math.min(n - 1, i + 1)]];
      const [dx, dy] = [q[0] - p[0], q[1] - p[1]];
      const l = Math.hypot(dx, dy) || 1;
      data.push(angle, line[i][0], line[i][1], line[i][2], dy / l, -dx / l, 0);
      if (j < turns && i < n - 1) {
        const o = j * n + i;
        order.push(o, o + 1, o + n, o + 1, o + n + 1, o + n);
      }
    }
  }
  return { data: new Float32Array(data), order: new Uint16Array(order) };
}

/** For every angle the nearest run, and the soft edge that gathers above it. */
function runs() {
  const size = 1024;
  const near = new Float32Array(size * 4);
  const skirt = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    const a = ((i + 0.5) / size) * Math.PI * 2;
    let best = 9;
    for (const [at, wide, long] of drips) {
      const d = Math.abs(((a - at + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      skirt[i] = Math.max(skirt[i], 0.24 * long * Math.exp(-((d / wide / 2) ** 2)));
      if (d < best) {
        best = d;
        near.set([at, wide, long, 0], i * 4);
      }
    }
  }
  return { near, skirt };
}

type Mesh = { vao: WebGLVertexArrayObject; count: number };
type Program = { id: WebGLProgram; at: (name: string) => WebGLUniformLocation | null };

export class Pot {
  private gl: WebGL2RenderingContext;
  private meshes: Record<"bowl" | "pail" | "disc" | "sheet" | "bead", Mesh>;
  private programs: Record<"bowl" | "pail" | "liquid" | "kiln", Program>;
  private paint = [0.05, 0.08, 0.12];
  private wide = 1;

  constructor(
    private canvas: HTMLCanvasElement,
    paint?: string,
  ) {
    const gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
    });
    if (!gl) throw new Error("No WebGL2");
    this.gl = gl;
    if (paint && /^#[\da-f]{6}$/i.test(paint)) this.paint = hex(paint);
    this.programs = {
      bowl: this.program(vertex, bowlShader),
      pail: this.program(vertex, pailShader),
      liquid: this.program(vertex, liquidShader),
      kiln: this.program(kilnVertex, kilnShader),
    };
    this.meshes = {
      bowl: this.mesh(turned(profile, 5, 144)),
      pail: this.mesh(turned(pail, 3, 96)),
      disc: this.mesh(
        turned(
          [
            [1.337, 0, 0],
            [0.7, 0, 0],
            [0, 0, 0],
          ],
          4,
          96,
        ),
      ),
      bead: this.mesh(
        turned(
          [
            [0, -0.03, 0],
            [0.022, -0.018, 0],
            [0.026, 0, 0],
            [0.014, 0.03, 0],
            [0, 0.06, 0],
          ],
          3,
          16,
        ),
      ),
      sheet: this.mesh({
        data: new Float32Array(
          [-1, -1, 3, -1, -1, 3].flatMap((v, i) =>
            i % 2 ? [] : [v, [-1, -1, 3][i / 2], 0, 0, 0, 0, 0],
          ),
        ),
        order: new Uint16Array([0, 1, 2]),
      }),
    };
    const { near, skirt } = runs();
    for (const [unit, inside, format, filter, data] of [
      [0, gl.RGBA16F, gl.RGBA, gl.NEAREST, near],
      [1, gl.R16F, gl.RED, gl.LINEAR, skirt],
    ] as const) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, inside, 1024, 1, 0, format, gl.FLOAT, data);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }
    this.fit();
  }

  private program(v: string, f: string): Program {
    const gl = this.gl;
    const id = gl.createProgram();
    for (const [kind, source] of [
      [gl.VERTEX_SHADER, v],
      [gl.FRAGMENT_SHADER, f],
    ] as const) {
      const shader = gl.createShader(kind);
      if (!shader) throw new Error("No shader");
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(id, shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost())
        throw new Error(gl.getShaderInfoLog(shader) ?? "Shader");
    }
    gl.bindAttribLocation(id, 0, "spot");
    gl.bindAttribLocation(id, 1, "lean");
    gl.linkProgram(id);
    const places = new Map<string, WebGLUniformLocation | null>();
    return {
      id,
      at(name) {
        if (!places.has(name)) places.set(name, gl.getUniformLocation(id, name));
        return places.get(name) ?? null;
      },
    };
  }

  private mesh({ data, order }: { data: Float32Array; order: Uint16Array }): Mesh {
    const gl = this.gl;
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, order, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 28, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 16);
    return { vao, count: order.length };
  }

  /** Matches the drawing buffer to the box on the page. */
  fit() {
    const sharp = Math.min(2, devicePixelRatio || 1);
    const w = Math.max(1, Math.round(this.canvas.clientWidth * sharp));
    const h = Math.max(1, Math.round(this.canvas.clientHeight * sharp));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    this.wide = w / h;
  }

  draw(look: Look, glaze: Glaze) {
    const { gl, meshes, programs } = this;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.disable(gl.BLEND);

    // A long lens looking down by 19 degrees at a point over the liquid.
    const tilt = 0.33;
    const far = 11;
    const aim = 0.86;
    const eye = [0, aim + Math.sin(tilt) * far, Math.cos(tilt) * far];
    const f = (far / (VIEW / 2)) * (look.kiln > 0.5 ? 0.66 : 1);
    const [c, n] = [Math.cos(tilt), Math.sin(tilt)];
    const [a, b] = [-(20 + 5) / (20 - 5), (-2 * 20 * 5) / (20 - 5)];
    // projection * view, column by column
    const col = (x: number, y: number, z: number, w: number) => {
      const vy = c * y - n * z;
      const vz = n * y + c * z;
      const [ty, tz] = [w * -(c * eye[1] - n * eye[2]), w * -(n * eye[1] + c * eye[2])];
      const [py, pz] = [vy + ty, vz + tz];
      return [(f / this.wide) * x, f * py, a * pz + b * w, -pz];
    };
    const view = new Float32Array([
      ...col(1, 0, 0, 0),
      ...col(0, 1, 0, 0),
      ...col(0, 0, 1, 0),
      ...col(0, 0, 0, 1),
    ]);
    const raw = hex(glaze.raw);

    const use = (p: Program, mesh: Mesh, pose: number[], mirror = 0) => {
      // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
      gl.useProgram(p.id);
      gl.uniformMatrix4fv(p.at("view"), false, view);
      gl.uniform4fv(p.at("pose"), pose);
      gl.uniform1f(p.at("mirror"), mirror);
      gl.uniform3fv(p.at("eye"), eye);
      gl.uniform3fv(p.at("raw"), raw);
      gl.bindVertexArray(mesh.vao);
    };
    const paint = (mesh: Mesh) => gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);

    const pose = [look.y, RIM / 2, look.flip * Math.PI, 0];
    const bowl = (mirror: number) => {
      const p = programs.bowl;
      use(p, meshes.bowl, pose, mirror);
      for (const name of ["line", "thick", "melt", "fired", "heat", "wet", "kiln"] as const)
        gl.uniform1f(p.at(name), look[name]);
      gl.uniform1f(p.at("flow"), runScale(look.thick));
      gl.uniform1f(p.at("gloss"), glaze.gloss);
      gl.uniform1i(p.at("skirts"), 1);
      for (const name of ["thin", "body", "deep"] as const)
        gl.uniform3fv(p.at(name), hex(glaze[name]));
      paint(meshes.bowl);
    };

    if (look.kiln > 0.5) {
      // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
      gl.useProgram(programs.kiln.id);
      gl.uniform1f(programs.kiln.at("heat"), look.heat);
      gl.bindVertexArray(meshes.sheet.vao);
      gl.depthMask(false);
      paint(meshes.sheet);
      gl.depthMask(true);
      bowl(0);
      return;
    }
    if (look.kiln < 0) {
      bowl(0);
      return;
    }

    // First the bowl upside down in the liquid, then the liquid over it, then the real things.
    bowl(1);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE);
    const flat = [0, 0, 0, 0];
    use(programs.liquid, meshes.disc, flat);
    const under = Math.max(0, RIM / 2 - look.y);
    const touching = under > 0 ? 1 : 0;
    // The outside of the bowl where the liquid meets it, rim down.
    const at = look.flip > 0.5 ? this.radius(RIM - under) : this.radius(under);
    const high = Math.max(0, look.y - RIM / 2);
    gl.uniform4f(
      programs.liquid.at("contact"),
      touching ? at : 0.95,
      touching,
      Math.exp(-high * 1.3),
      1,
    );
    gl.uniform1f(programs.liquid.at("ripple"), look.ripple);
    gl.uniform1f(programs.liquid.at("time"), look.time);
    paint(meshes.disc);
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.clear(gl.DEPTH_BUFFER_BIT);

    gl.colorMask(false, false, false, false);
    use(programs.liquid, meshes.disc, flat);
    paint(meshes.disc);
    gl.colorMask(true, true, true, true);
    use(programs.pail, meshes.pail, flat);
    gl.uniform3fv(programs.pail.at("paint"), this.paint);
    paint(meshes.pail);
    bowl(0);
    if (look.drop > 0) {
      use(programs.pail, meshes.bead, [look.drop, 0, 0, 0]);
      gl.uniform3fv(programs.pail.at("paint"), raw);
      paint(meshes.bead);
    }
  }

  /** Outer radius of the bowl at a height over its foot. */
  private radius(y: number) {
    for (let i = 3; i < 10; i++) {
      const [[r0, y0], [r1, y1]] = [profile[i], profile[i + 1]];
      if (y <= y1) return r0 + ((r1 - r0) * Math.max(0, y - y0)) / Math.max(0.001, y1 - y0);
    }
    return 1;
  }

  close() {
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}
