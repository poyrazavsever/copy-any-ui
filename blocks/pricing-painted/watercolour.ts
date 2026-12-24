/**
 * Watercolour in WebGL 2, without a library. A painting is a list of brush marks. Every mark is a
 * shape with a front that creeps along it; pigment multiplies onto the paper the way glazes do.
 * While a mark is wet it is even and a little dark. As it dries, pigment gathers at the rim,
 * settles into the grain of the paper and shows blooms where water pushed it aside.
 */

export type Pigment = "leaf" | "moss" | "lime" | "lemon" | "ochre" | "mist";

export interface Mark {
  /** A stroke follows the curve a, b, c. A pool sits at a with radii b and is turned by c[0]. */
  kind: "stroke" | "pool";
  a: [number, number];
  b: [number, number];
  c: [number, number];
  width: number;
  /** How the brush opens and closes: powers for the start and the end of the stroke. */
  open: number;
  close: number;
  /** 1 is a dry crisp edge, 30 and more is paint on wet paper. */
  soft: number;
  strength: number;
  from: Pigment;
  to: Pigment;
  start: number;
  length: number;
  seed: number;
  /** How far the paper under the mark was kept white, as masking fluid does. */
  reserve: number;
}

export type Pigments = Record<Pigment, [number, number, number]>;

const VERTEX = `#version 300 es
uniform vec4 box;
uniform vec2 size;
out vec2 at;
void main() {
  vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  at = mix(box.xy, box.zw, q);
  gl_Position = vec4(at / size * 2.0 - 1.0, 0.0, 1.0);
}`;

/** Four tileable noises baked into one texture: broad, medium, fine and paper grain. */
const NOISE = `#version 300 es
precision highp float;
in vec2 at;
out vec4 o;
float hash(vec2 p, float s) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.103, 0.0973) + s * 0.137);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float value(vec2 p, float n, float s) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(
    mix(hash(mod(i, n), s), hash(mod(i + vec2(1, 0), n), s), f.x),
    mix(hash(mod(i + vec2(0, 1), n), s), hash(mod(i + vec2(1, 1), n), s), f.x), f.y);
}
float fbm(vec2 uv, float n, float s) {
  float v = 0.0, a = 0.5, t = 0.0;
  for (int i = 0; i < 5; i++) { v += a * value(uv * n, n, s + float(i) * 7.0); t += a; a *= 0.5; n *= 2.0; }
  return v / t;
}
void main() {
  o = vec4(fbm(at, 4.0, 1.0), fbm(at, 4.0, 2.0), fbm(at, 5.0, 3.0), fbm(at, 64.0, 4.0));
}`;

const BRUSH = `#version 300 es
precision highp float;
in vec2 at;
out vec4 o;
uniform sampler2D noise;
uniform int pool;
uniform vec2 a, b, c;
uniform vec4 brush;   // width, open, close, soft
uniform vec4 wet;     // progress, dryness, lift, strength
uniform vec3 inkA, inkB;
uniform float seed, unit, reserve;

// Distance to a quadratic curve and the place along it (after Inigo Quilez).
vec2 curve(vec2 p) {
  vec2 ab = b - a, bb = a - 2.0 * b + c, cc = ab * 2.0, d = a - p;
  float kk = 1.0 / max(dot(bb, bb), 1e-4);
  float kx = kk * dot(ab, bb), ky = kk * (2.0 * dot(ab, ab) + dot(d, bb)) / 3.0, kz = kk * dot(d, ab);
  float pp = ky - kx * kx, q = kx * (2.0 * kx * kx - 3.0 * ky) + kz, h = q * q + 4.0 * pp * pp * pp;
  if (h >= 0.0) {
    h = sqrt(h);
    vec2 x = (vec2(h, -h) - q) / 2.0;
    vec2 uv = sign(x) * pow(abs(x), vec2(1.0 / 3.0));
    float t = clamp(uv.x + uv.y - kx, 0.0, 1.0);
    return vec2(length(d + (cc + bb * t) * t), t);
  }
  float z = sqrt(-pp), v = acos(clamp(q / (pp * z * 2.0), -1.0, 1.0)) / 3.0;
  float m = cos(v), n = sin(v) * 1.732050808;
  vec2 t = clamp(vec2(m + m, -n - m) * z - kx, 0.0, 1.0);
  float d1 = length(d + (cc + bb * t.x) * t.x), d2 = length(d + (cc + bb * t.y) * t.y);
  return d1 < d2 ? vec2(d1, t.x) : vec2(d2, t.y);
}

void main() {
  vec2 p = at / unit;
  vec4 broad = texture(noise, p / 420.0 + seed);
  vec4 mid = texture(noise, p / 130.0 + seed * 1.7);
  float grain = texture(noise, p / 210.0).a;
  float loose = pool == 1 ? clamp(min(b.x, b.y) / 60.0, 0.1, 1.0) : clamp(brush.x / 40.0, 0.06, 0.4);
  vec2 q = p + ((broad.xy - 0.5) * 46.0 + (mid.xy - 0.5) * 11.0) * loose + (grain - 0.5) * 1.5;

  float d, along, span;
  if (pool == 1) {
    float cs = cos(c.x), sn = sin(c.x);
    vec2 r = mat2(cs, -sn, sn, cs) * (q - a) / b;
    float l = length(r);
    span = min(b.x, b.y);
    d = (l - 1.0) * span;
    along = l * 0.9;
  } else {
    vec2 k = curve(q);
    along = k.y;
    span = length(c - a);
    d = k.x - brush.x * pow(along + 1e-3, brush.y) * pow(1.0 - along + 1e-3, brush.z);
  }
  // The wet front: it runs ahead where the paper lets it.
  float front = (along - wet.x * 1.3 + (mid.z - 0.5) * 0.32 + 0.12) * span;
  float s = max(d, front);
  float soft = brush.w;
  float inside = smoothstep(soft, -soft, s);
  if (inside < 0.002) discard;

  float hold = broad.y * 0.5 + mid.z * 0.25;
  float gone = smoothstep(hold, hold + 0.36, wet.z * 1.12);
  if (reserve > 0.0) {
    o = vec4(vec3(inside * reserve * (1.0 - gone)), 1.0);
    return;
  }

  float depth = max(-s, 0.0);
  float crisp = 1.0 - smoothstep(4.0, 22.0, soft);
  float reach = min(brush.x > 0.0 ? brush.x * 0.32 : 3.0, 3.0);
  float rim = exp(-depth / max(reach, 0.5)) * crisp * wet.y;

  // A bloom: a second run of water leaves a pale patch with a dark ragged shore.
  float shore = broad.z + (mid.x - 0.5) * 0.35 - 0.56;
  float bloom = shore > 0.0 ? exp(-shore * 26.0) * 0.42 : -0.26 * smoothstep(0.0, -0.16, shore);
  float body = 0.62 + (broad.x - 0.5) * 1.3 + (mid.y - 0.5) * 0.5 + bloom * wet.y * (pool == 1 ? 1.0 : 0.55);
  body = max(body, 0.12) * mix(1.22, 1.0, wet.y);

  float valley = smoothstep(0.7, 0.32, grain);
  float settle = mix(1.0, 0.66 + 0.72 * valley, wet.y * (0.45 + 0.55 * crisp));
  float density = (body + rim * 0.75) * settle * inside;

  // Lifting: clean water takes the body first, the dried rim goes last.
  float late = smoothstep(hold + 0.12, hold + 0.4, wet.z * 1.16);
  density *= mix(1.0 - gone, 1.0 - late, rim);

  float charge = smoothstep(0.2, 0.8, (pool == 1 ? along * 0.8 : along) + (broad.y - 0.5) * 1.1);
  vec3 ink = mix(inkA, inkB, charge);
  o = vec4(exp(-ink * density * wet.w), 1.0);
}`;

function program(gl: WebGL2RenderingContext, fragment: string) {
  const p = gl.createProgram();
  for (const [type, text] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    gl.attachShader(p, shader);
  }
  gl.linkProgram(p);
  return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
}

const NAMES = "box size noise pool a b c brush wet inkA inkB seed unit reserve".split(" ");

export class Watercolour {
  private constructor(
    private gl: WebGL2RenderingContext,
    private brush: WebGLProgram,
    private at: Record<string, WebGLUniformLocation | null>,
  ) {}

  static create(): Watercolour | null {
    const gl = document.createElement("canvas").getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
    });
    if (!gl) return null;
    const bake = program(gl, NOISE);
    const brush = program(gl, BRUSH);
    if (!bake || !brush) return null;

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 512, 512, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    const target = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    gl.viewport(0, 0, 512, 512);
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
    gl.useProgram(bake);
    gl.uniform4f(gl.getUniformLocation(bake, "box"), 0, 0, 1, 1);
    gl.uniform2f(gl.getUniformLocation(bake, "size"), 1, 1);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(target);
    gl.deleteProgram(bake);

    const at: Record<string, WebGLUniformLocation | null> = {};
    for (const n of NAMES) at[n] = gl.getUniformLocation(brush, n);
    return new Watercolour(gl, brush, at);
  }

  /**
   * Paints `marks` as they look after `time` seconds onto a 2D canvas. Marks are placed from the
   * right and bottom edge; `unit` is how many pixels one step of the painting takes. `lift` washes
   * the marks out again. `aside` pushes the painting out over the right edge on narrow sheets.
   */
  paint(
    to: HTMLCanvasElement,
    marks: Mark[],
    ink: Pigments,
    unit: number,
    time: number,
    lift: number,
    aside = 0,
  ) {
    const { gl, at } = this;
    const w = to.width;
    const h = to.height;
    const page = to.getContext("2d");
    if (!page || !w || !h || gl.isContextLost()) return;
    if (gl.canvas.width < w) gl.canvas.width = w;
    if (gl.canvas.height < h) gl.canvas.height = h;
    const right = w / unit + aside;

    gl.viewport(0, 0, w, h);
    gl.disable(gl.BLEND);
    gl.clearColor(1, 1, 1, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
    gl.useProgram(this.brush);
    gl.enable(gl.BLEND);
    gl.uniform2f(at.size, w, h);
    gl.uniform1f(at.unit, unit);

    for (const m of marks) {
      const run = Math.min(1, (time - m.start) / m.length);
      if (run <= 0 || lift >= 1) continue;
      const pool = m.kind === "pool";
      const x = pool ? [m.a[0]] : [m.a[0], m.b[0], m.c[0]];
      const y = pool ? [m.a[1]] : [m.a[1], m.b[1], m.c[1]];
      const pad = (pool ? Math.max(...m.b) : m.width) + m.soft + (pool ? 36 : 16);
      const box = [
        (right - Math.max(...x) - pad) * unit,
        (Math.min(...y) - pad) * unit,
        (right - Math.min(...x) + pad) * unit,
        (Math.max(...y) + pad) * unit,
      ];
      // Capillary flow: quick at first, then slower and slower.
      const progress = 1 - (1 - run) ** 2.4;
      const dry = Math.min(1, Math.max(0, (time - m.start - m.length * 0.5) / 1.3));
      const peak = m.open / (m.open + m.close || 1);
      const full = peak ** m.open * (1 - peak) ** m.close;
      gl.uniform4f(at.box, box[0], box[1], box[2], box[3]);
      gl.uniform1i(at.pool, pool ? 1 : 0);
      gl.uniform2f(at.a, right - m.a[0], m.a[1]);
      if (pool) gl.uniform2f(at.b, m.b[0], m.b[1]);
      else gl.uniform2f(at.b, right - m.b[0], m.b[1]);
      if (pool) gl.uniform2f(at.c, m.c[0], 0);
      else gl.uniform2f(at.c, right - m.c[0], m.c[1]);
      gl.uniform4f(at.brush, m.width / full, m.open, m.close, m.soft);
      gl.uniform4f(at.wet, progress, dry * dry * (3 - 2 * dry), lift, m.strength);
      gl.uniform3fv(at.inkA, ink[m.from]);
      gl.uniform3fv(at.inkB, ink[m.to]);
      gl.uniform1f(at.seed, m.seed);
      if (m.reserve) {
        gl.blendFunc(gl.ONE_MINUS_DST_COLOR, gl.ONE);
        gl.uniform1f(at.reserve, m.reserve);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      gl.blendFunc(gl.DST_COLOR, gl.ZERO);
      gl.uniform1f(at.reserve, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    const top = gl.canvas.height - h;
    page.drawImage(gl.canvas, 0, top, w, h, 0, 0, w, h);
  }
}

/** Reads the pigments from the custom properties on the block and turns them into absorbance. */
export function readPigments(from: Element): Pigments {
  const css = getComputedStyle(from);
  const read = (name: Pigment): [number, number, number] => {
    const hex = Number.parseInt(css.getPropertyValue(`--paint-${name}`).trim().slice(1), 16);
    const part = (shift: number) => -Math.log(Math.max(0.02, ((hex >> shift) & 255) / 255));
    return [part(16), part(8), part(0)];
  };
  return {
    leaf: read("leaf"),
    moss: read("moss"),
    lime: read("lime"),
    lemon: read("lemon"),
    ochre: read("ochre"),
    mist: read("mist"),
  };
}

let shared: Watercolour | null | undefined;

/** One GL context serves every sheet on the page. */
export function getWatercolour() {
  if (shared === undefined) shared = Watercolour.create();
  return shared;
}
