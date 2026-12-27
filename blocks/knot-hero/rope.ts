import { type Knot, pegAt, ropesAt } from "./knots";

/** One knot on the belt: which, how tight, where. All lengths are radii of the rope. */
export type Shown = {
  knot: Knot;
  tight: number;
  /** Shift of the whole thing. */
  x: number;
  /** Swing of the free rope beside the knot, right after it bites. */
  swing: number;
};

export type Colors = Record<"rope" | "tracer" | "ink" | "ground", string>;

const RING = 20;
const STEP = 0.8;
const PEG = 3;
const STRIDE = 10;

const hex = (c: string) => {
  const s = c.trim().replace("#", "");
  return [0, 2, 4].map((i) => (Number.parseInt(s.slice(i, i + 2), 16) / 255) ** 2.2);
};

const vertex = `#version 300 es
in vec3 spot; in vec3 lean; in vec2 skin; in vec2 more;
uniform vec4 view; uniform vec2 slant; uniform float casting;
out vec3 world; out vec3 normal; out vec2 yarn; out float shade; out float tip;
void main() {
  world = spot; normal = lean; yarn = skin; shade = more.x; tip = more.y;
  vec2 p = casting > .5 ? spot.xy - slant * spot.z : spot.xy;
  gl_Position = vec4((p + view.zw) * view.xy, -spot.z / 9., 1.);
}`;

const lookup = `
uniform highp sampler2D dark; uniform vec4 view; uniform vec2 slant;
float under(vec2 p, float z, float soft) {
  vec2 at = ((p - slant * z + view.zw) * view.xy) * .5 + .5;
  vec2 r = soft * view.xy * .5;
  float s = 0.;
  for (int i = 0; i < 8; i++) {
    float a = float(i) * 2.399963, k = sqrt((float(i) + .5) / 8.);
    float d = texture(dark, at + vec2(cos(a), sin(a)) * k * r).r;
    float top = -(d * 2. - 1.) * 9.;
    s += smoothstep(.12, .5, top - z);
  }
  return s / 8.;
}`;

const ropeShader = `#version 300 es
precision highp float;
in vec3 world; in vec3 normal; in vec2 yarn; in float shade; in float tip;
uniform vec3 rope, tracer, ink, ground;
out vec4 color;
${lookup}
const float N = 16.;
// Two families of yarn run around the rope in opposite directions, over two and under two.
vec4 weave(vec2 q) {
  float a = q.x + q.y, b = q.x - q.y;
  vec2 cell = floor(vec2(a, b)), f = fract(vec2(a, b)) - .5;
  float over = step(1.5, mod(cell.x + cell.y * 1. + 64., 4.));
  float across = over > .5 ? f.x : f.y, along = over > .5 ? f.y : f.x;
  float high = sqrt(max(0., 1. - across * across * 3.6)) * (.86 + .14 * cos(along * 6.2832));
  return vec4(over > .5 ? cell.x : cell.y, over, high, across);
}
void main() {
  vec3 n = normalize(normal);
  vec2 q = vec2(yarn.x / 6.2831853 * N, yarn.y * 1.55);
  vec4 w = weave(q);
  float e = .04;
  float hx = weave(q + vec2(e, 0.)).z - weave(q - vec2(e, 0.)).z;
  float hy = weave(q + vec2(0., e)).z - weave(q - vec2(0., e)).z;
  float close = 1. - smoothstep(.25, .7, fwidth(q.x + q.y));
  // Directions around and along the rope, from how the skin runs over the screen.
  vec3 dx = dFdx(world), dy = dFdy(world);
  vec2 sx = dFdx(q), sy = dFdy(q);
  float det = sx.x * sy.y - sx.y * sy.x;
  vec3 round = normalize((dx * sy.y - dy * sx.y) * sign(det) + 1e-6);
  vec3 forth = normalize((dy * sx.x - dx * sy.x) * sign(det) + 1e-6);
  vec3 m = normalize(n - (round * clamp(hx, -1., 1.) + forth * clamp(hy, -1., 1.)) * .5 * close);

  float id = mod(w.x, N);
  float blue = w.y > .5 ? step(id, .5) + step(abs(id - 1.), .1) : step(abs(id - 8.), .1);
  blue = clamp(blue, 0., 1.);
  vec3 base = mix(rope, tracer, mix(blue * .5, blue, close));
  float sealed = smoothstep(1.5, 1.42, tip);
  base = mix(base, tracer, sealed);
  float groove = mix(.8, mix(.42, 1., smoothstep(.25, .85, w.z)), close);
  // Fibres in every yarn.
  groove *= 1. - .07 * close * sin(w.w * 44.);
  groove = mix(groove, 1., sealed);
  m = normalize(mix(m, n, sealed));

  vec3 key = normalize(vec3(-.42, .62, .66));
  float lit = max(dot(m, key), 0.);
  float dark = under(world.xy, world.z + .15, .55);
  float sky = .5 + .5 * m.z * .55 + m.y * .22;
  float ao = shade * mix(.55, 1., smoothstep(-.35, .75, n.z));
  vec3 light = vec3(1.2, 1.18, 1.14) * lit * (1. - dark * .88) + vec3(.34, .38, .5) * sky * ao;
  // The page throws its colour back up.
  light += ground * .3 * max(0., .35 - m.z * .3 - m.y * .4) * ao;
  vec3 c = base * light * groove * mix(.62, 1., ao);
  vec3 h = normalize(key + vec3(0., 0., 1.));
  c += .07 * pow(max(dot(m, h), 0.), 22.) * (1. - dark) * groove;
  color = vec4(pow(c / (1. + max(c - .82, 0.) * .5), vec3(1. / 2.2)), 1.);
}`;

const groundVertex = `#version 300 es
in vec3 spot; out vec2 at; uniform vec4 view;
void main() { at = spot.xy / view.xy - view.zw; gl_Position = vec4(spot.xy, .9999, 1.); }`;
const groundShader = `#version 300 es
precision highp float;
in vec2 at; uniform vec3 ink, ground; out vec4 color;
${lookup}
void main() {
  float turn = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))) * .5, s = 0.;
  for (int i = 0; i < 18; i++) {
    float a = (float(i) + turn) * 2.399963, k = sqrt((float(i) + .5) / 18.) * 1.25;
    vec2 p = at + vec2(cos(a), sin(a)) * k;
    float d = texture(dark, ((p + slant * 1.8 + view.zw) * view.xy) * .5 + .5).r;
    s += step(d, .9);
  }
  float a = s / 18.;
  a = a * a * (3. - 2. * a) * .5;
  color = vec4(pow(mix(ground * .14, ink, .3), vec3(1. / 2.2)) * a, a);
}`;

const pegShader = `#version 300 es
precision highp float;
in vec3 world; in vec3 normal; in vec2 yarn; in float shade; in float tip;
uniform vec3 ink; out vec4 color;
${lookup}
void main() {
  vec3 n = normalize(normal);
  float lit = max(dot(n, normalize(vec3(-.42, .62, .66))), 0.) * (1. - under(world.xy, world.z + .1, .4) * .8);
  float edge = pow(1. - max(n.z, 0.), 2.) * max(0., n.y * .7 - n.x * .5);
  vec3 c = ink * (.55 + lit * .9) + vec3(.35, .42, .6) * edge * .5;
  color = vec4(pow(c, vec3(1. / 2.2)), 1.);
}`;

const plainShader = `#version 300 es
precision mediump float;
void main() {}`;

type Program = { id: WebGLProgram; at: Record<string, WebGLUniformLocation | null> };

/** The points of one rope with straight rope added where it leaves the window, twice as dense. */
function smooth(whole: Float32Array, left: number | null, right: number | null) {
  // Rope that lies past the window is left out.
  const out = (i: number) =>
    (left !== null && whole[i * 3] < left) || (right !== null && whole[i * 3] > right);
  let from = 0;
  let to = whole.length / 3;
  while (from < to - 2 && out(from + 1)) from++;
  while (to > from + 2 && out(to - 2)) to--;
  const points = whole.subarray(from * 3, to * 3);
  const n = to - from;
  const first = points[0];
  const last = points[(n - 1) * 3];
  const flip = first > last ? -1 : 1;
  const missing = (from: number, to: number | null) =>
    to === null ? 0 : Math.max(0, Math.ceil(Math.abs(to) - Math.abs(from)) / STEP);
  const before = Math.ceil(missing(first, flip > 0 ? left : right));
  const after = Math.ceil(missing(last, flip > 0 ? right : left));
  const total = before + n + after;
  const raw = new Float32Array(total * 3);
  for (let i = 0; i < total; i++) {
    const k = i - before;
    if (k < 0) raw.set([first + k * STEP * flip, points[1], points[2]], i * 3);
    else if (k >= n)
      raw.set([last + (k - n + 1) * STEP * flip, points[n * 3 - 2], points[n * 3 - 1]], i * 3);
    else raw.set(points.subarray(k * 3, k * 3 + 3), i * 3);
  }
  const line: number[] = [];
  /** Way along the rope of every point. */
  const way: number[] = [];
  const put = (i: number, u: number) => {
    const [a, b, c, d] = [Math.max(0, i - 1), i, i + 1, Math.min(total - 1, i + 2)];
    for (let j = 0; j < 3; j++) {
      const [p, q, r, t] = [raw[a * 3 + j], raw[b * 3 + j], raw[c * 3 + j], raw[d * 3 + j]];
      line.push(
        q + 0.5 * u * (r - p + u * (2 * p - 5 * q + 4 * r - t + u * (3 * (q - r) + t - p))),
      );
    }
    way.push((i + u) * STEP);
  };
  for (let i = 0; i < total - 1; i++) {
    // More rings where the end of the rope is rounded off.
    const steps =
      i === 0
        ? [0, 0.04, 0.12, 0.26, 0.5]
        : i === total - 2
          ? [0, 0.5, 0.74, 0.88, 0.96]
          : [0, 0.5];
    for (const u of steps) put(i, u);
  }
  put(total - 2, 1);
  return { points: new Float32Array(line), way, start: (from - before) * STEP };
}

export class Rope {
  private gl: WebGL2RenderingContext;
  private rope: Program;
  private ground: Program;
  private peg: Program;
  private plain: Program;
  private data = new Float32Array(1400 * (RING + 1) * STRIDE);
  private buffer: WebGLBuffer;
  private vao: WebGLVertexArrayObject;
  private sheet: WebGLVertexArrayObject;
  private post: { vao: WebGLVertexArrayObject; buffer: WebGLBuffer };
  private depth: WebGLFramebuffer;
  private paint: Record<keyof Colors, number[]>;
  private size = [1, 1];

  constructor(
    private canvas: HTMLCanvasElement,
    colors: Colors,
  ) {
    const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
    if (!gl) throw new Error("No WebGL2");
    this.gl = gl;
    this.paint = {
      rope: hex(colors.rope),
      tracer: hex(colors.tracer),
      ink: hex(colors.ink),
      ground: hex(colors.ground),
    };
    this.rope = this.program(vertex, ropeShader);
    this.ground = this.program(groundVertex, groundShader);
    this.peg = this.program(vertex, pegShader);
    this.plain = this.program(vertex, plainShader);
    this.buffer = gl.createBuffer();
    this.vao = this.array(this.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    const order = new Uint16Array(1399 * RING * 6);
    let o = 0;
    for (let i = 0; i < 1399; i++)
      for (let j = 0; j < RING; j++) {
        const a = i * (RING + 1) + j;
        const b = a + RING + 1;
        order.set([a, b, a + 1, b, b + 1, a + 1], o);
        o += 6;
      }
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, order, gl.STATIC_DRAW);

    const sheet = gl.createBuffer();
    this.sheet = this.array(sheet);
    const corners = new Float32Array(3 * STRIDE);
    corners.set([-1, -1, 0], 0);
    corners.set([3, -1, 0], STRIDE);
    corners.set([-1, 3, 0], STRIDE * 2);
    gl.bufferData(gl.ARRAY_BUFFER, corners, gl.STATIC_DRAW);
    const post = gl.createBuffer();
    this.post = { vao: this.array(post), buffer: post };
    gl.bufferData(gl.ARRAY_BUFFER, 64 * 6 * STRIDE * 4, gl.DYNAMIC_DRAW);

    const map = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, map);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 1536, 768);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.depth = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.depth);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, map, 0);
    gl.drawBuffers([gl.NONE]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.fit();
  }

  private array(buffer: WebGLBuffer) {
    const gl = this.gl;
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    for (const [i, size, at] of [
      [0, 3, 0],
      [1, 3, 3],
      [2, 2, 6],
      [3, 2, 8],
    ]) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, size, gl.FLOAT, false, STRIDE * 4, at * 4);
    }
    return vao;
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
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost())
        throw new Error(gl.getShaderInfoLog(shader) ?? "Shader");
      gl.attachShader(id, shader);
    }
    ["spot", "lean", "skin", "more"].forEach((name, i) => {
      gl.bindAttribLocation(id, i, name);
    });
    gl.linkProgram(id);
    const at: Program["at"] = {};
    for (const name of ["view", "slant", "casting", "dark", "rope", "tracer", "ink", "ground"])
      at[name] = gl.getUniformLocation(id, name);
    return { id, at };
  }

  fit() {
    const sharp = Math.min(2, devicePixelRatio || 1);
    const w = Math.max(1, Math.round(this.canvas.clientWidth * sharp));
    const h = Math.max(1, Math.round(this.canvas.clientHeight * sharp));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    this.size = [w / sharp, h / sharp];
  }

  /** Fills the buffer with the skin of all ropes and returns where each one starts. */
  private skin(shown: Shown[], half: number) {
    const parts: { points: Float32Array; way: number[]; start: number }[] = [];
    for (const one of shown) {
      const { knot, tight, x, swing } = one;
      const ropes = ropesAt(knot, tight);
      const reach = half + 3;
      ropes.forEach((raw, r) => {
        // Where the rope goes on past the window: both sides, the outer one of two, or the left.
        const flip = raw[0] > raw[raw.length - 3];
        const goesLeft = !flip;
        const goesRight = flip || (ropes.length === 1 && !knot.tie.peg);
        const rope = smooth(raw, goesLeft ? -reach : null, goesRight ? reach : null);
        const keep = rope.points;
        for (let i = 0; i < keep.length; i += 3) {
          if (swing) {
            const far = Math.max(0, Math.abs(keep[i]) - 4.5) / Math.max(1, half - 4.5);
            keep[i + 1] += swing * Math.sin(Math.min(1, far) * Math.PI);
          }
          keep[i] += x;
          keep[i + 1] += knot.up;
        }
        parts.push({ points: keep, way: rope.way, start: rope.start + r * 7.3 });
      });
    }

    // How closed in every point is, in eight directions around the rope.
    const all: number[] = [];
    for (const { points } of parts)
      for (let i = 0; i < points.length; i += 6) all.push(points[i], points[i + 1], points[i + 2]);
    const spans: [number, number][] = [];
    let v = 0;
    let row = 0;
    for (const { points: p, way, start } of parts) {
      const n = p.length / 3;
      const from = row;
      let [ux, uy, uz] = [0, 0, 1];
      for (let i = 0; i < n && row < 1400; i++, row++) {
        const [a, b] = [Math.max(0, i - 1) * 3, Math.min(n - 1, i + 1) * 3];
        let [tx, ty, tz] = [p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2]];
        const l = Math.hypot(tx, ty, tz) || 1;
        tx /= l;
        ty /= l;
        tz /= l;
        // Carry the frame along without twisting it.
        const d = ux * tx + uy * ty + uz * tz;
        ux -= d * tx;
        uy -= d * ty;
        uz -= d * tz;
        const m = Math.hypot(ux, uy, uz) || 1;
        ux /= m;
        uy /= m;
        uz /= m;
        const [wx, wy, wz] = [ty * uz - tz * uy, tz * ux - tx * uz, tx * uy - ty * ux];
        const [x, y, z] = [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]];
        // The strands around this point, as directions with a weight.
        const near: number[] = [];
        for (let k = 0; k < all.length; k += 3) {
          const [ex, ey, ez] = [all[k] - x, all[k + 1] - y, all[k + 2] - z];
          const dd = ex * ex + ey * ey + ez * ez;
          if (dd > 12 || dd < 2.6) continue;
          const len = Math.sqrt(dd);
          // Rope that simply goes on does not count.
          if (Math.abs(ex * tx + ey * ty + ez * tz) > len * 0.86) continue;
          near.push(ex / len, ey / len, ez / len, (1 - len / 3.47) * 0.62);
        }
        const tip = Math.min(way[i], way[n - 1] - way[i]);
        const round = tip < 0.3 ? 0.76 + 0.24 * Math.sqrt(1 - (1 - tip / 0.3) ** 2) : 1;
        const closed = tip < 0.02 ? 0 : round;
        for (let j = 0; j <= RING; j++) {
          const g = (j / RING) * Math.PI * 2;
          const [c, s] = [Math.cos(g), Math.sin(g)];
          const [nx, ny, nz] = [ux * c + wx * s, uy * c + wy * s, uz * c + wz * s];
          let hid = 0;
          for (let k = 0; k < near.length; k += 4) {
            const f = near[k] * nx + near[k + 1] * ny + near[k + 2] * nz;
            if (f > 0.1) hid += f * near[k + 3];
          }
          const e = this.data;
          e[v] = x + nx * closed;
          e[v + 1] = y + ny * closed;
          e[v + 2] = z + nz * closed;
          e[v + 3] = nx;
          e[v + 4] = ny;
          e[v + 5] = nz;
          e[v + 6] = g;
          e[v + 7] = start + way[i];
          e[v + 8] = Math.max(0.25, 1 - hid);
          e[v + 9] = tip;
          v += STRIDE;
        }
      }
      spans.push([from, row - from]);
    }
    return { spans, floats: v };
  }

  private posts(shown: Shown[]) {
    const out: number[] = [];
    for (const { knot, tight, x } of shown) {
      const at = pegAt(knot, tight);
      if (at === undefined) continue;
      const put = (r: number, z: number, g: number, tilt: number) => {
        const [c, s] = [Math.cos(g), Math.sin(g)];
        const l = Math.hypot(1, tilt);
        out.push(at + x + r * c, knot.up + r * s, z);
        out.push((c * tilt) / l, (s * tilt) / l, 1 / l, 0, 0, 1, 9);
      };
      for (let j = 0; j < 32; j++) {
        const [a, b] = [(j / 32) * Math.PI * 2, ((j + 1) / 32) * Math.PI * 2];
        put(0, 1.5, a, 0);
        put(PEG - 0.35, 1.5, a, 0);
        put(PEG - 0.35, 1.5, b, 0);
        for (const [r, z, g] of [
          [PEG - 0.35, 1.5, a],
          [PEG - 0.02, 1.1, a],
          [PEG - 0.02, 1.1, b],
          [PEG - 0.35, 1.5, a],
          [PEG - 0.02, 1.1, b],
          [PEG - 0.35, 1.5, b],
        ])
          put(r, z, g, 1);
      }
    }
    return new Float32Array(out);
  }

  draw(shown: Shown[], unit: number) {
    const { gl } = this;
    const [w, h] = this.size;
    const { spans, floats } = this.skin(shown, w / unit / 2);
    const posts = this.posts(shown);
    const view = [(2 * unit) / w, (2 * unit) / h, 0, 0];
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.data, 0, floats);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.post.buffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, posts);

    const use = (p: Program, cast: number) => {
      // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
      gl.useProgram(p.id);
      gl.uniform4fv(p.at.view, view);
      gl.uniform2f(p.at.slant, -0.5, 0.72);
      gl.uniform1f(p.at.casting, cast);
      for (const name of ["rope", "tracer", "ink", "ground"] as const)
        if (p.at[name]) gl.uniform3fv(p.at[name], this.paint[name]);
    };
    const ropes = () => {
      gl.bindVertexArray(this.vao);
      for (const [from, rows] of spans)
        gl.drawElements(
          gl.TRIANGLES,
          (rows - 1) * RING * 6,
          gl.UNSIGNED_SHORT,
          from * RING * 6 * 2,
        );
    };
    const pegs = () => {
      if (!posts.length) return;
      gl.bindVertexArray(this.post.vao);
      gl.drawArrays(gl.TRIANGLES, 0, posts.length / STRIDE);
    };

    gl.enable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.depth);
    gl.viewport(0, 0, 1536, 768);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    use(this.plain, 1);
    ropes();
    pegs();

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST);
    use(this.ground, 0);
    gl.bindVertexArray(this.sheet);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.DEPTH_TEST);
    use(this.rope, 0);
    ropes();
    if (posts.length) {
      use(this.peg, 0);
      pegs();
    }
  }

  close() {
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}
