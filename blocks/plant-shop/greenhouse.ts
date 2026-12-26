import { grow, type PlantId, type Pose, STRIDE } from "./grow";

/*
 * One WebGL2 context for every plant on the page. It draws a plant to its own hidden canvas, the
 * caller copies the picture to wherever the plant stands. The lens is shifted, not turned, so the
 * sheet stays a true rectangle and one unit is always the same number of pixels.
 */

export type PotShape = "tall" | "round" | "wide";
export type Scene = Pose & {
  plant: PlantId;
  /** Where the light comes from, -1 left to 1 right. */
  sun: number;
  pot: PotShape;
  glaze: string;
  /** What the leaves suffer from, 0 to 1 each: yellow, brown tips, sunburn, pale. */
  ill?: [number, number, number, number];
  /** Pixels; unit is one unit in pixels, left and top are where the soil's middle is. */
  width: number;
  height: number;
  unit: number;
  left: number;
  top: number;
  ratio: number;
};

const MAP = 1536;
const EYE = [0.5, 2.6, 9];
/** How far a standing plant is from its sheet, and the height of a pot. */
export const OUT = 1.05;
export const POT = 0.74;

/** dark, light, vein, stalk and which pattern the leaf has. */
const looks: Record<
  PlantId,
  { deep: string; light: string; vein: string; stalk: string; pattern: number }
> = {
  monstera: { deep: "#11603a", light: "#3f9a4e", vein: "#8cc974", stalk: "#4f9a4a", pattern: 0 },
  pothos: { deep: "#2f8a45", light: "#63b552", vein: "#a9d877", stalk: "#86b45a", pattern: 1 },
  snake: { deep: "#1e5a44", light: "#7fae84", vein: "#e2d873", stalk: "#7fae84", pattern: 2 },
  fern: { deep: "#3f9540", light: "#7cc24f", vein: "#a6d96a", stalk: "#7d8f45", pattern: 3 },
  pilea: { deep: "#237a48", light: "#55ab58", vein: "#b4dd92", stalk: "#9c8f5d", pattern: 4 },
  palm: { deep: "#1f7443", light: "#58a852", vein: "#8cc36c", stalk: "#6fa04f", pattern: 3 },
  lily: { deep: "#0f5637", light: "#2f8550", vein: "#5fae68", stalk: "#4c9150", pattern: 0 },
  aloe: { deep: "#3c8c6c", light: "#83bd95", vein: "#dcebc9", stalk: "#9cc6a0", pattern: 5 },
};

const vs = `#version 300 es
layout(location=0) in vec3 at;
layout(location=1) in vec3 facing;
layout(location=2) in vec2 place;
layout(location=3) in vec3 kind;
uniform mat4 lens;
uniform vec3 move;
out vec3 world;
out vec3 normal;
out vec2 uv;
flat out float paint;
flat out float id;
out float up;
void main() {
  world = at + move * vec3(1.0, 1.0, kind.z);
  normal = facing;
  uv = place;
  paint = kind.x;
  id = kind.y;
  up = kind.z;
  gl_Position = lens * vec4(world, 1.0);
}`;
const none = `#version 300 es
precision highp float;
void main() {}`;

const fs = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec3 world;
in vec3 normal;
in vec2 uv;
flat in float paint;
flat in float id;
in float up;
uniform mat4 keyLens;
uniform vec3 keySpan, keyWay, eye, deep, light, vein, stalk, glaze, shade, strap;
uniform sampler2D map;
uniform float pattern, stage;
uniform vec4 ill;
out vec4 ink;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * .1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float over(vec3 at, vec2 aside) {
  float d = texture(map, at.xy + aside).r;
  return d < 1.0 ? (at.z - d) * keySpan.z : 0.0;
}
float lit(vec3 p, float soft, float least) {
  vec3 at = (keyLens * vec4(p, 1.0)).xyz * .5 + .5;
  float a = 6.2832 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
  float gap = 0.0, found = 0.0;
  for (int i = 0; i < 12; i++) {
    float r = sqrt((float(i) + .5) / 12.0), t = float(i) * 2.39996 + a;
    float d = over(at, r * vec2(cos(t), sin(t)) * soft * .7 / keySpan.xy);
    if (d > .015) { gap += d; found += 1.0; }
  }
  float wide = found < .5 ? soft * .5 : clamp(gap / found * .16, least, soft);
  float open = 0.0;
  for (int i = 0; i < 32; i++) {
    float r = sqrt((float(i) + .5) / 32.0), t = float(i) * 2.39996 + a;
    open += 1.0 - smoothstep(0.0, .012 + wide * .3, over(at, r * vec2(cos(t), sin(t)) * wide / keySpan.xy) - .008);
  }
  return open / 32.0;
}
/* Pigment of a leaf, and in w how proud the surface stands there: that is what the light feels. */
vec4 leaf(vec2 p) {
  float s = p.x, v = p.y, a = abs(v);
  float mid = 1.0 - smoothstep(.0, .055, a);
  vec3 c = mix(deep, light, .16 + .3 * noise(vec2(s * 5.0 + id, v * 2.0 + id * 3.1)));
  float h = 0.0;
  if (pattern < .5) {
    float f = abs(fract(s * 11.0 + .5) - .5);
    float side = (1.0 - smoothstep(.0, .09, f)) * smoothstep(1.0, .55, a);
    c = mix(c, vein, max(mid * .75, side * .32));
    h = f * 1.1 - mid * .5;
  } else if (pattern < 1.5) {
    float splash = noise(vec2(s * 5.0 + id * 1.7, v * 2.6 + id * 5.3)) * .6 + noise(vec2(s * 15.0 + id, v * 7.0)) * .4;
    c = mix(c, vec3(.78, .84, .30), smoothstep(.58, .64, splash) * .75);
    c = mix(c, vein, mid * .55);
    h = abs(fract(s * 7.0 + .5) - .5) * .7 - mid * .4;
  } else if (pattern < 2.5) {
    float band = noise(vec2(s * 30.0 + noise(vec2(v * 5.0, s * 24.0)) * 1.6, id * 4.0 + v * .8));
    c = mix(deep, light, smoothstep(.42, .62, band));
    c = mix(c, vein, smoothstep(.74, .8, a));
    h = noise(vec2(v * 26.0, s * 3.0)) * .25;
  } else if (pattern < 3.5) {
    c = mix(c, vein, mid * .4);
    c *= .9 + .2 * hash(vec2(id, 3.0));
    h = -mid * .5;
  } else if (pattern < 4.5) {
    vec2 q = vec2(s - .4, v * .5);
    float ray = abs(fract(atan(q.y, q.x) / 6.2832 * 9.0 + .5) - .5);
    float r = length(q);
    c = mix(c, vein, (1.0 - smoothstep(.02, .055, r)) * .95);
    c = mix(c, vein, (1.0 - smoothstep(.0, .05, ray)) * .3 * smoothstep(.55, .1, r));
    h = ray * .5;
  } else {
    float fleck = smoothstep(.77, .84, noise(vec2(s * 34.0, v * 9.0 + id * 9.0))) * smoothstep(.6, .1, s);
    c = mix(mix(deep, light, .3 + s * .5), vein, fleck * .4);
    c = mix(c, vein, smoothstep(.93, 1.0, a) * .5);
    c = mix(c, vec3(.72, .42, .36), smoothstep(.93, 1.0, s) * .6);
    h = noise(vec2(v * 8.0, s * 5.0)) * .2;
  }
  return vec4(c, h);
}
void main() {
  if (stage > 1.5) {
    // The sheet and the ledge only take shadows.
    float a = (1.0 - lit(world + normal * .01, .5, .012)) * .34;
    if (normal.y > .5) a *= smoothstep(3.2, 1.4, world.z) * .8;
    ink = vec4(shade * a, a);
    return;
  }
  vec3 n = normalize(normal);
  vec3 seen = normalize(eye - world);
  bool back = dot(n, seen) < 0.0;
  if (back) n = -n;
  vec3 base;
  float gloss = .5, thin = 0.0, h = 0.0;
  if (stage > .5) {
    // The pot, and its soil.
    base = paint > 5.5 ? vec3(.055, .04, .032) * (.6 + noise(world.xz * 60.0)) : glaze;
    gloss = paint > 5.5 ? 0.0 : 1.0;
  } else {
    if (paint < 1.5) { vec4 l = leaf(uv); base = l.rgb; h = l.w; thin = 1.0; }
    else if (paint < 2.5) { base = .86 * mix(vec3(.93, .95, .9), vec3(.62, .8, .52), smoothstep(.75, 1.0, uv.x) * .7 + (1.0 - smoothstep(.0, .05, abs(uv.y))) * .25); h = abs(fract(uv.x * 9.0) - .5) * .2; thin = .8; }
    else if (paint < 3.5) { base = vec3(.9, .85, .55) * (.75 + .35 * noise(uv * vec2(60.0, 16.0))); gloss = .1; }
    else if (paint > 6.5) { base = strap; gloss = 0.0; }
    else base = mix(stalk, stalk * vec3(1.06, .95, .7), noise(vec2(uv.x * 9.0, id)));
    if (paint < 1.5) {
      float old = 1.0 - abs(mod(id * 5.0, 13.0) / 12.0 - .5) * 2.0;
      vec3 yellow = vec3(.78, .62, .09) * (.8 + .4 * noise(uv * vec2(6.0, 3.0) + id));
      base = mix(base, yellow, ill.x * smoothstep(.55, .4, old) * (.55 + .45 * smoothstep(.1, .8, abs(uv.y))));
      float edge = uv.x + .16 * abs(uv.y) + .1 * noise(uv * vec2(9.0, 7.0) + id);
      base = mix(base, vec3(.26, .13, .05), ill.y * smoothstep(.86, .92, edge) * smoothstep(.2, .3, fract(id * .73)));
      float burn = noise(uv * vec2(5.0, 2.4) + id * 3.7) * smoothstep(.12, .3, uv.x);
      base = mix(base, mix(vec3(.5, .33, .16), vec3(.78, .7, .5), smoothstep(.56, .68, burn)), ill.z * smoothstep(.52, .56, burn) * step(.35, fract(id * .57)));
      base = mix(base, base * vec3(2.0, 1.45, 1.2) + vec3(.06, .08, .0), ill.w);
    }
    if (back && thin > .5) base = mix(base, vec3(dot(base, vec3(.3, .6, .1))), .25) * 1.18 + .02;
    // Pressed plants lose water and some colour, never their veins.
    if (paint < 6.5) {
    vec3 dry = mix(vec3(dot(base, vec3(.3, .55, .15))), base, .5) * vec3(.98, .96, .82) + vec3(.012, .02, .012);
    base = mix(dry, base, smoothstep(.0, .8, up));
    }
    gloss *= smoothstep(.2, 1.0, up);
    // Let the light feel the veins.
    vec3 px = dFdx(world), py = dFdy(world);
    float hx = dFdx(h), hy = dFdy(h);
    vec3 r1 = cross(py, n), r2 = cross(n, px);
    float det = dot(px, r1);
    vec3 grad = sign(det) * (hx * r1 + hy * r2);
    float bump = .024 * mix(.35, 1.0, up);
    if (thin > .5) n = normalize(abs(det) * n - clamp(grad * bump, -abs(det) * .5, abs(det) * .5));
  }
  float open = lit(world + n * .024 + keyWay * .014, .16, .012);
  float key = max(dot(n, keyWay), 0.0);
  float through = max(dot(-n, keyWay), 0.0) * thin * mix(.25, 1.0, up);
  float sky = n.y * .5 + .5;
  float down = stage > .5 ? 1.0 : mix(1.0, smoothstep(-.35, .9, world.y + abs(world.x) * .5) * .5 + .5, up);
  vec3 c = base * (mix(vec3(.55, .6, .58), vec3(.86, .95, 1.06), sky) * .62 * down);
  c += base * key * open * vec3(1.12, 1.05, .92) * .98;
  c += base * vec3(1.15, 1.25, .45) * through * (open * .6 + .25) * .85;
  vec3 mid = normalize(keyWay + seen);
  float shine = pow(max(dot(n, mid), 0.0), stage > .5 ? 60.0 : 22.0);
  c += shine * open * gloss * (stage > .5 ? .5 : .17);
  c += pow(1.0 - max(dot(n, seen), 0.0), 4.0) * gloss * .1;
  ink = vec4(pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
}`;

const linear = (hex: string) => {
  const v = Number.parseInt(hex.trim().slice(1), 16);
  return [v >> 16, (v >> 8) & 255, v & 255].map((c) => (c / 255) ** 2.2);
};
const unit = (v: number[]) => {
  const l = Math.hypot(...v);
  return v.map((c) => c / l);
};
const cross = (a: number[], b: number[]) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

function lamp(way: number[], low: number[], high: number[]) {
  const right = unit(cross([0, 1, 0.01], way));
  const axes = [right, cross(way, right), way.map((c) => -c)];
  const m = new Float32Array(16);
  const span = axes.map((axis, r) => {
    let [a, b] = [Infinity, -Infinity];
    for (let i = 0; i < 8; i++) {
      const d = axis.reduce((sum, c, j) => sum + c * ((i >> j) & 1 ? high[j] : low[j]), 0);
      a = Math.min(a, d);
      b = Math.max(b, d);
    }
    axis.forEach((c, j) => {
      m[j * 4 + r] = (2 * c) / (b - a);
    });
    m[12 + r] = -(a + b) / (b - a);
    return b - a;
  });
  m[15] = 1;
  return { matrix: m, span };
}

/** Outer wall from foot to rim, then down the inside: radius and height. */
const pots: Record<PotShape, [number, number][]> = {
  tall: [
    [0, 0],
    [0.36, 0],
    [0.375, 0.015],
    [0.46, 0.71],
    [0.462, 0.73],
    [0.45, 0.74],
    [0.43, 0.725],
    [0.42, 0.66],
  ],
  round: [
    [0, 0],
    [0.27, 0],
    [0.36, 0.05],
    [0.47, 0.18],
    [0.52, 0.34],
    [0.51, 0.5],
    [0.45, 0.64],
    [0.41, 0.71],
    [0.415, 0.735],
    [0.4, 0.74],
    [0.38, 0.72],
    [0.38, 0.66],
  ],
  wide: [
    [0, 0.12],
    [0.3, 0.12],
    [0.3, 0],
    [0.34, 0],
    [0.36, 0.1],
    [0.52, 0.3],
    [0.565, 0.52],
    [0.57, 0.72],
    [0.56, 0.74],
    [0.54, 0.73],
    [0.53, 0.66],
  ],
};

/** Draws a soft line through the few points of a profile. */
function smooth(points: [number, number][]) {
  const at = (i: number) => points[Math.min(points.length - 1, Math.max(0, i))];
  return points.flatMap((p, i): [number, number][] => {
    if (i === points.length - 1) return [p];
    const [a, b, c, d] = [at(i - 1), p, at(i + 1), at(i + 2)];
    const parts = Math.hypot(c[0] - b[0], c[1] - b[1]) > 0.08 ? 5 : 1;
    return Array.from({ length: parts }, (_, k) => {
      const t = k / parts;
      const mix = (j: 0 | 1) =>
        0.5 *
        (2 * b[j] +
          (c[j] - a[j]) * t +
          (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
          (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3);
      return [mix(0), mix(1)];
    });
  });
}

function potMesh(shape: PotShape) {
  const rows = shape === "tall" ? pots.tall : smooth(pots[shape]);
  const v: number[] = [];
  const parts = 56;
  const at = (j: number, k: number) => {
    const [a, b] = [rows[Math.max(0, j - 1)], rows[Math.min(rows.length - 1, j + 1)]];
    const [dr, dy] = [b[0] - a[0], b[1] - a[1]];
    const l = Math.hypot(dr, dy) || 1;
    const t = (k / parts) * Math.PI * 2;
    const [s, c] = [Math.sin(t), Math.cos(t)];
    const [r, y] = rows[j];
    return [r * s, y - POT, r * c, (dy / l) * s, -dr / l, (dy / l) * c, 0, 0, 5, 0, 1];
  };
  for (let j = 0; j + 1 < rows.length; j++)
    for (let k = 0; k < parts; k++)
      v.push(
        ...at(j, k),
        ...at(j, k + 1),
        ...at(j + 1, k + 1),
        ...at(j, k),
        ...at(j + 1, k + 1),
        ...at(j + 1, k),
      );
  const [r, y] = [rows[rows.length - 1][0] + 0.01, -0.055];
  for (let k = 0; k < parts; k++) {
    const p = (i: number) => {
      const t = (i / parts) * Math.PI * 2;
      return [Math.sin(t) * r, y, Math.cos(t) * r, 0, 1, 0, 0, 0, 6, 0, 1];
    };
    v.push(0, y + 0.02, 0, 0, 1, 0, 0, 0, 6, 0, 1, ...p(k), ...p(k + 1));
  }
  return new Float32Array(v);
}

export class Greenhouse {
  readonly canvas = document.createElement("canvas");
  private gl: WebGL2RenderingContext;
  private main: WebGLProgram;
  private depth: WebGLProgram;
  private places = new Map<string, WebGLUniformLocation | null>();
  private leaves: { vao: WebGLVertexArrayObject; buffer: WebGLBuffer };
  private ground: { vao: WebGLVertexArrayObject; buffer: WebGLBuffer };
  private pots = new Map<PotShape, { vao: WebGLVertexArrayObject; count: number }>();
  private map: WebGLTexture;
  private frame: WebGLFramebuffer;

  constructor(
    private shade: string,
    private strap: string,
  ) {
    const gl = this.canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
      preserveDrawingBuffer: true,
      powerPreference: "low-power",
    });
    if (!gl) throw new Error("no WebGL2");
    this.gl = gl;
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const chip = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    if (/swiftshader|llvmpipe|basic render/i.test(chip)) {
      this.close();
      throw new Error("a processor playing graphics chip is too slow");
    }
    this.main = this.program(vs, fs);
    this.depth = this.program(vs, none);
    this.leaves = this.buffer();
    this.ground = this.buffer();
    this.map = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.map);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, MAP, MAP);
    for (const [key, value] of [
      [gl.TEXTURE_MIN_FILTER, gl.NEAREST],
      [gl.TEXTURE_MAG_FILTER, gl.NEAREST],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, key, value);
    this.frame = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.map, 0);
    gl.drawBuffers([gl.NONE]);
    gl.enable(gl.DEPTH_TEST);
  }

  get lost() {
    return this.gl.isContextLost();
  }

  close() {
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }

  /** Draws the scene and copies it to the canvas on the page. */
  show(scene: Scene, target: HTMLCanvasElement) {
    this.draw(scene);
    const pen = target.getContext("2d");
    if (!pen) return;
    const [w, h] = [this.canvas.width, this.canvas.height];
    if (target.width !== w || target.height !== h) {
      target.width = w;
      target.height = h;
    } else pen.clearRect(0, 0, w, h);
    pen.drawImage(this.canvas, 0, 0);
  }

  draw(scene: Scene) {
    const { gl } = this;
    const w = Math.round(scene.width * scene.ratio);
    const h = Math.round(scene.height * scene.ratio);
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    const plant = grow(scene.plant, scene);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.leaves.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, plant.data, gl.DYNAMIC_DRAW);
    let pot = this.pots.get(scene.pot);
    if (!pot) {
      const mesh = potMesh(scene.pot);
      const made = this.buffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, made.buffer);
      gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.STATIC_DRAW);
      pot = { vao: made.vao, count: mesh.length / STRIDE };
      this.pots.set(scene.pot, pot);
    }
    // The pot comes up from below while the plant leaves the sheet.
    const rise = Math.min(1, Math.max(0, (scene.up - 0.12) / 0.6));
    const sunk = (1 - rise) ** 3 * -(POT + (scene.height - scene.top) / scene.unit + 0.4);
    const keyWay = unit([scene.sun * 0.95, 0.72 + 0.1 * scene.up, 1.15]);
    const key = lamp(keyWay, [-2.2, -1.1, -0.05], [2.2, 2.7, 2.4]);

    const scenery = (p: WebGLProgram) => {
      gl.uniform3f(this.at(p, "move"), 0, 0, OUT);
      gl.uniform1f(this.at(p, "stage"), 0);
      gl.bindVertexArray(this.leaves.vao);
      gl.drawArrays(gl.TRIANGLES, 0, plant.count);
      if (rise > 0) {
        gl.uniform3f(this.at(p, "move"), 0, sunk, OUT);
        gl.uniform1f(this.at(p, "stage"), 1);
        gl.bindVertexArray(pot.vao);
        gl.drawArrays(gl.TRIANGLES, 0, pot.count);
      }
    };

    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
    gl.useProgram(this.depth);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.frame);
    gl.viewport(0, 0, MAP, MAP);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(this.at(this.depth, "lens"), false, key.matrix);
    scenery(this.depth);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const p = this.main;
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
    gl.useProgram(p);
    const look = looks[scene.plant];
    gl.uniformMatrix4fv(this.at(p, "lens"), false, this.lens(scene));
    gl.uniformMatrix4fv(this.at(p, "keyLens"), false, key.matrix);
    gl.uniform3fv(this.at(p, "keySpan"), key.span);
    gl.uniform3fv(this.at(p, "keyWay"), keyWay);
    gl.uniform3fv(this.at(p, "eye"), EYE);
    gl.uniform3fv(this.at(p, "deep"), linear(look.deep));
    gl.uniform3fv(this.at(p, "light"), linear(look.light));
    gl.uniform3fv(this.at(p, "vein"), linear(look.vein));
    gl.uniform3fv(this.at(p, "stalk"), linear(look.stalk));
    gl.uniform3fv(this.at(p, "strap"), linear(this.strap));
    gl.uniform3fv(this.at(p, "glaze"), linear(scene.glaze));
    gl.uniform3fv(
      this.at(p, "shade"),
      linear(this.shade).map((c) => c ** (1 / 2.2)),
    );
    gl.uniform1f(this.at(p, "pattern"), look.pattern);
    gl.uniform4fv(this.at(p, "ill"), scene.ill ?? [0, 0, 0, 0]);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.map);
    gl.uniform1i(this.at(p, "map"), 0);
    scenery(p);

    // Sheet at the back, ledge under the pot.
    const far = 6;
    const low = -POT;
    const quad = (a: number[], b: number[], c: number[], d: number[], q: number[]) =>
      [a, b, c, a, c, d].flatMap((v) => [...v, ...q, 0, 0, 0, 0, 0]);
    const planes = new Float32Array([
      ...quad([-far, low, 0], [far, low, 0], [far, far, 0], [-far, far, 0], [0, 0, 1]),
      ...quad([-far, low, 4], [far, low, 4], [far, low, 0], [-far, low, 0], [0, 1, 0]),
    ]);
    gl.bindVertexArray(this.ground.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.ground.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, planes, gl.DYNAMIC_DRAW);
    gl.uniform3f(this.at(p, "move"), 0, 0, 0);
    gl.uniform1f(this.at(p, "stage"), 2);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.drawArrays(gl.TRIANGLES, 0, 12);
    gl.disable(gl.BLEND);
  }

  /** The sheet, at depth 0, is drawn to scale; what stands in front of it looks a little larger. */
  private lens({ width, height, unit: u, left, top }: Scene) {
    const [ex, ey, ez] = EYE;
    const [near, far] = [ez - 4.5, ez + 1];
    const cx = (2 * (left + u * ex)) / width - 1;
    const cy = 1 - (2 * (top - u * ey)) / height;
    const kx = (2 * u * ez) / width;
    const ky = (2 * u * ez) / height;
    const depth = (far + near) / (far - near);
    return new Float32Array([
      ...[kx, 0, 0, 0],
      ...[0, ky, 0, 0],
      ...[-cx, -cy, -depth, -1],
      ...[cx * ez - kx * ex, cy * ez - ky * ey, depth * ez - (2 * far * near) / (far - near), ez],
    ]);
  }

  private buffer() {
    const { gl } = this;
    const [vao, buffer] = [gl.createVertexArray(), gl.createBuffer()];
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    [
      [3, 0],
      [3, 3],
      [2, 6],
      [3, 8],
    ].forEach(([size, from], i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, size, gl.FLOAT, false, STRIDE * 4, from * 4);
    });
    return { vao, buffer };
  }

  private at(p: WebGLProgram, name: string) {
    const key = `${p === this.main ? "m" : "d"}${name}`;
    let place = this.places.get(key);
    if (place === undefined) {
      place = this.gl.getUniformLocation(p, name);
      this.places.set(key, place);
    }
    return place;
  }

  private program(vertex: string, fragment: string) {
    const { gl } = this;
    const p = gl.createProgram();
    for (const [type, text] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type);
      if (!shader) throw new Error("context lost");
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      gl.attachShader(p, shader);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS))
      throw new Error(gl.getProgramInfoLog(p) ?? "a shader did not compile");
    return p;
  }
}
