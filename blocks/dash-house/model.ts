import { BULBS, buildHouse, PLAN, type RoomId } from "./house";

/**
 * Draws the house in WebGL 2, without a library. Every lamp has its own shadow map, baked once
 * because neither lamps nor walls move: six views around the bulb are folded into one square of an
 * atlas. A frame then only asks "how far does this lamp see in that direction", so switching and
 * dimming is free, light falls through doors and windows, and the picture is redrawn on demand.
 */

const TILE = 512;
const GRID = 4;
const REACH = 40;
/** The evening sky: a faint lamp far outside, in the last square of the atlas. */
const SKY: [number, number, number] = [-7, 19, -9];
const LAMPS = BULBS.length + 1;

const PACK = `
vec2 pack(float d) { float v = clamp(d / ${REACH.toFixed(1)}, 0.0, 0.9999) * 255.0; return vec2(floor(v) / 255.0, fract(v)); }
float unpack(vec2 v) { return (floor(v.x * 255.0 + 0.5) + v.y) / 255.0 * ${REACH.toFixed(1)}; }
vec2 fold(vec3 v) {
  v /= abs(v.x) + abs(v.y) + abs(v.z);
  vec2 o = v.y >= 0.0 ? v.xz : (1.0 - abs(v.zx)) * vec2(v.x >= 0.0 ? 1.0 : -1.0, v.z >= 0.0 ? 1.0 : -1.0);
  return o * 0.5 + 0.5;
}
vec3 unfold(vec2 o) {
  o = o * 2.0 - 1.0;
  vec3 v = vec3(o.x, 1.0 - abs(o.x) - abs(o.y), o.y);
  if (v.y < 0.0) v.xz = (1.0 - abs(v.zx)) * vec2(v.x >= 0.0 ? 1.0 : -1.0, v.z >= 0.0 ? 1.0 : -1.0);
  return normalize(v);
}`;

const HEAD = `#version 300 es
precision highp float;
precision highp int;`;

const DISTANCE_V = `${HEAD}
layout(location = 0) in vec3 position;
uniform mat4 view;
out vec3 world;
void main() { world = position; gl_Position = view * vec4(position, 1.0); }`;

const DISTANCE_F = `${HEAD}
${PACK}
in vec3 world;
uniform vec3 eye;
uniform bool top;
out vec4 o;
void main() { o = top ? vec4(world.y / 2.5, 0.0, 0.0, 1.0) : vec4(pack(distance(world, eye)), 0.0, 1.0); }`;

const SCREEN_V = `${HEAD}
out vec2 uv;
void main() { uv = vec2(gl_VertexID & 1, gl_VertexID >> 1); gl_Position = vec4(uv * 2.0 - 1.0, 0.0, 1.0); }`;

const FOLD_F = `${HEAD}
precision highp samplerCube;
${PACK}
in vec2 uv;
uniform samplerCube cube;
out vec4 o;
void main() { o = vec4(texture(cube, unfold(uv)).xy, 0.0, 1.0); }`;

const BLUR_F = `${HEAD}
in vec2 uv;
uniform sampler2D map;
uniform vec2 way;
out vec4 o;
void main() {
  float sum = 0.0, all = 0.0;
  for (int i = -10; i <= 10; i++) {
    float w = exp(-float(i * i) / 40.0);
    sum += texture(map, uv + way * float(i)).r * w;
    all += w;
  }
  o = vec4(sum / all, 0.0, 0.0, 1.0);
}`;

const MODEL_V = `${HEAD}
layout(location = 0) in vec3 position;
layout(location = 1) in vec3 normal;
layout(location = 2) in vec3 color;
layout(location = 3) in vec2 kind;
uniform mat4 view;
out vec3 world, face, paint;
flat out ivec2 what;
void main() {
  world = position;
  face = normal;
  paint = color;
  what = ivec2(round(kind));
  gl_Position = view * vec4(position, 1.0);
}`;

const MODEL_F = `${HEAD}
#define LAMPS ${LAMPS}
${PACK}
in vec3 world, face, paint;
flat in ivec2 what;
uniform sampler2D atlas, relief;
uniform vec4 ground;
uniform vec3 eye;
uniform vec3 at[LAMPS];
uniform vec3 light[LAMPS];
uniform vec4 home[LAMPS];
uniform vec3 fill;
out vec4 o;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float line(float v, float w) {
  float d = abs(fract(v) - 0.5), a = fwidth(v);
  return smoothstep(0.5 - w - a, 0.5 - w + a, d) * clamp(w * 2.0 / max(a, 1e-4), 0.0, 1.0);
}

float seen(int i, vec3 p, vec3 n, float spin) {
  vec3 to = p + n * (i == LAMPS - 1 ? 0.05 : 0.025) - at[i];
  float d = length(to);
  vec3 dir = to / d;
  vec3 u = normalize(abs(dir.y) > 0.9 ? cross(dir, vec3(1, 0, 0)) : cross(dir, vec3(0, 1, 0)));
  vec3 v = cross(dir, u);
  vec2 corner = vec2(i % ${GRID}, i / ${GRID});
  float wide = i == LAMPS - 1 ? 0.016 : 0.045, lit = 0.0;
  for (int k = 0; k < 16; k++) {
    float a = float(k) * 2.39996 + spin, r = sqrt((float(k) + 0.5) / 16.0) * wide;
    vec2 q = clamp(fold(dir + (u * cos(a) + v * sin(a)) * r), 0.002, 0.998);
    float far = unpack(texture(atlas, (corner + q) / ${GRID.toFixed(1)}).xy);
    lit += smoothstep(-0.05, 0.0, far - d + 0.02 + d * r * 0.7);
  }
  return lit / 16.0;
}

void main() {
  vec3 n = normalize(face);
  vec3 toEye = normalize(eye - world);
  if (dot(n, toEye) < 0.0 && what.y >= 0) n = -n;
  vec3 c = paint;
  float gloss = 0.0;
  bool flat_ = n.y > 0.7;
  if (what.x == 1 && flat_) {
    float row = world.z / 0.19;
    float shift = hash(vec2(floor(row), 3.0)) * 2.0;
    float board = hash(vec2(floor(row), floor(world.x / 1.5 + shift)));
    c *= 0.8 + 0.4 * board + 0.16 * (noise(vec2(world.x * 3.0, world.z * 42.0)) - 0.5);
    c *= 1.0 - 0.5 * max(line(row + 0.5, 0.035), line(world.x / 1.5 + shift + 0.5, 0.004));
    gloss = 0.16;
  } else if (what.x == 2 && flat_) {
    c *= 0.94 + 0.12 * hash(floor(world.xz / 0.3));
    c *= 1.0 - 0.32 * max(line(world.x / 0.3 + 0.5, 0.018), line(world.z / 0.3 + 0.5, 0.018));
    gloss = 0.22;
  } else if (what.x == 3 && flat_) {
    float row = world.x / 0.17;
    c *= (0.82 + 0.36 * hash(vec2(floor(row), 9.0))) * (1.0 - 0.7 * line(row + 0.5, 0.06));
  } else if (what.x == 4) {
    c *= 0.72 + 0.4 * noise(world.xz * 1.7) + 0.4 * noise(world.xz * 24.0);
  } else if (what.x == 5) {
    c *= 0.95 + 0.1 * noise((world.xz + world.y * 1.3) * 60.0);
  } else if (what.x == 6) {
    vec2 s = vec2(atan(n.z, n.x) * 9.0, n.y * 11.0) + world.xz * 9.0;
    vec3 w = vec3(noise(s), noise(s + 17.0), noise(s + 41.0)) - 0.5;
    n = normalize(n + w * 1.5);
    c *= 0.6 + 0.9 * noise(s * 1.4 + 5.0);
  }

  vec2 plan = (world.xz + n.xz * 0.12 - ground.xy) / (ground.zw - ground.xy);
  float around = texture(relief, plan).r * 2.5 - world.y;
  float open = 1.0 - 0.62 * smoothstep(0.0, 0.8, around);
  float spin = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.283;

  vec3 sum = fill * open * (0.6 + 0.4 * n.y);
  vec3 shine = vec3(0.0);
  for (int i = 0; i < LAMPS; i++) {
    if (light[i].r < 0.002) continue;
    vec3 to = at[i] - world;
    float d2 = dot(to, to);
    bool sky = i == LAMPS - 1;
    if (!sky && d2 > 64.0) continue;
    vec3 l = to * inversesqrt(d2);
    float face_ = max(dot(n, l), 0.0);
    float shape = sky ? 1.0 : (0.55 + 0.75 * smoothstep(0.3, 0.85, abs(l.y))) / (d2 + 0.22) * (1.0 - d2 / 64.0);
    if (face_ > 0.0) {
      float s = seen(i, world, n, spin);
      sum += light[i] * face_ * shape * s;
      if (gloss > 0.0) {
        float h = max(dot(n, normalize(l + toEye)), 0.0);
        shine += light[i] * shape * s * gloss * pow(h, 60.0) * 2.0;
      }
    }
    if (!sky) {
      // What the walls of the lamp's own room throw back.
      vec2 q = world.xz + n.xz * 0.1;
      vec2 in_ = smoothstep(home[i].xy - 0.07, home[i].xy + 0.07, q) * smoothstep(-home[i].zw - 0.07, -home[i].zw + 0.07, -q);
      sum += light[i] * 0.155 * open * in_.x * in_.y / (1.0 + d2 * 0.16);
    }
  }
  vec3 col = c * sum + shine;
  if (what.y >= 0) col = paint * 0.05 + c * sum * 0.4 + light[what.y] * vec3(1.0, 0.92, 0.8) * 1.5;

  col *= 1.25;
  col = clamp(col * (2.51 * col + 0.03) / (col * (2.43 * col + 0.59) + 0.14), 0.0, 1.0);
  col = pow(col, vec3(1.0 / 2.2));
  o = vec4(col + (hash(gl_FragCoord.yx) - 0.5) / 255.0, 1.0);
}`;

/** One unit cube, stretched: outline of the chosen room, air in a room. */
const BLOCK_V = `${HEAD}
uniform mat4 view;
uniform vec3 low, high;
out vec3 world;
void main() {
  int v = gl_VertexID % 6, side = gl_VertexID / 6;
  vec2 q = vec2(v == 1 || v == 3 || v == 4, v == 2 || v == 4 || v == 5);
  int axis = side / 2;
  float s = float(side % 2);
  vec3 p = axis == 0 ? vec3(s, q) : axis == 1 ? vec3(q.x, s, q.y) : vec3(q, s);
  world = mix(low, high, p);
  gl_Position = view * vec4(world, 1.0);
}`;

const BLOCK_F = `${HEAD}
in vec3 world;
uniform vec3 low, high, eye;
uniform vec4 tint;   // colour, strength
uniform float time;
uniform bool air;
out vec4 o;
float hash(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  vec2 e = vec2(0, 1);
  return mix(
    mix(mix(hash(i), hash(i + e.yxx), f.x), mix(hash(i + e.xyx), hash(i + e.yyx), f.x), f.y),
    mix(mix(hash(i + e.xxy), hash(i + e.yxy), f.x), mix(hash(i + e.xyy), hash(i + e.yyy), f.x), f.y), f.z);
}
void main() {
  if (!air) { o = vec4(tint.rgb * tint.a, tint.a); return; }
  vec3 dir = normalize(world - eye);
  vec3 a = (low - world) / dir, b = (high - world) / dir;
  vec3 far = max(a, b);
  float reach = min(far.x, min(far.y, far.z));
  if (reach < 0.01) discard;
  float sum = 0.0, jitter = hash(vec3(gl_FragCoord.xy, 1.0));
  for (int i = 0; i < 6; i++) {
    vec3 p = world + dir * reach * (float(i) + jitter) / 6.0;
    vec3 k = (p - low) / (high - low);
    vec2 edge = smoothstep(vec2(0.0), vec2(0.22), k.xz) * smoothstep(vec2(0.0), vec2(0.22), 1.0 - k.xz);
    float wisp = noise(vec3(p.x * 1.3, p.y * 1.5 - time * 0.55, p.z * 1.3)) + 0.5 * noise(vec3(p.xz * 2.9, p.y * 3.0 - time * 0.9));
    sum += (0.35 + 0.65 * edge.x * edge.y) * smoothstep(0.35, 1.15, wisp) * (1.0 - k.y * 0.75);
  }
  float thick = (1.0 - exp(-sum / 6.0 * reach * 1.1)) * tint.a;
  o = vec4(tint.rgb * thick, thick * 0.35);
}`;

const GLOW_V = `${HEAD}
uniform mat4 view;
uniform vec3 at, right, up;
uniform float size;
out vec2 q;
void main() {
  q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0;
  gl_Position = view * vec4(at + (right * q.x + up * q.y) * size, 1.0);
}`;

const GLOW_F = `${HEAD}
in vec2 q;
uniform vec3 tint;
out vec4 o;
void main() {
  float r = length(q);
  float a = pow(max(1.0 - r, 0.0), 3.2) * 0.42 + exp(-r * r * 90.0) * 0.25;
  o = vec4(tint * a, 0.0);
}`;

type V3 = [number, number, number];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (a: V3): V3 => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

function camera(
  eye: V3,
  forward: V3,
  up: V3,
  fov: number,
  aspect: number,
  near: number,
  far: number,
) {
  const f = unit(forward);
  const r = unit(cross(f, up));
  const u = cross(r, f);
  const t = 1 / Math.tan(fov / 2);
  const a = t / aspect;
  const z = (far + near) / (near - far);
  const w = (2 * far * near) / (near - far);
  const x: V3 = [-dot(r, eye), -dot(u, eye), dot(f, eye)];
  return {
    right: r,
    up: u,
    forward: f,
    matrix: new Float32Array([
      r[0] * a,
      u[0] * t,
      -f[0] * z,
      f[0],
      r[1] * a,
      u[1] * t,
      -f[1] * z,
      f[1],
      r[2] * a,
      u[2] * t,
      -f[2] * z,
      f[2],
      x[0] * a,
      x[1] * t,
      x[2] * z + w,
      -x[2],
    ]),
  };
}

export interface Look {
  /** Radians around the house, and above the horizon. */
  turn: number;
  rise: number;
  /** What the eye rests on, and how close it is. */
  focus: V3;
  distance: number;
  /** Level of every bulb, 0 to 1, in the order of BULBS. */
  bulbs: number[];
  /** Per room -1 (cold) to 1 (hot), and how hard the heating works. */
  heat: Record<string, { warmth: number; work: number }>;
  /** Outline: x0, y, z0, x1, z1. */
  outline: number[];
  hover: { room: RoomId; strength: number } | null;
  time: number;
}

const FOV = 0.36;

type Program = { use: WebGLProgram; at: (name: string) => WebGLUniformLocation | null };

export class HouseModel {
  private model: Program;
  private block: Program;
  private glow: Program;
  private shape: WebGLVertexArrayObject;
  private empty: WebGLVertexArrayObject;
  private count = 0;
  private atlas: WebGLTexture;
  private relief: WebGLTexture;

  static create(canvas: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
    });
    if (!gl) return null;
    try {
      return new HouseModel(gl, canvas);
    } catch {
      return null;
    }
  }

  private constructor(
    private gl: WebGL2RenderingContext,
    private canvas: HTMLCanvasElement,
  ) {
    const mesh = buildHouse();
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.vertices, gl.STATIC_DRAW);
    const shape = (index: Uint32Array) => {
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      for (const [slot, size, offset] of [
        [0, 3, 0],
        [1, 3, 3],
        [2, 3, 6],
        [3, 2, 9],
      ]) {
        gl.enableVertexAttribArray(slot);
        gl.vertexAttribPointer(slot, size, gl.FLOAT, false, mesh.stride * 4, offset * 4);
      }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
      return vao;
    };
    this.shape = shape(mesh.index.see);
    this.count = mesh.index.see.length;
    this.empty = gl.createVertexArray();
    this.model = this.program(MODEL_V, MODEL_F);
    this.block = this.program(BLOCK_V, BLOCK_F);
    this.glow = this.program(GLOW_V, GLOW_F);
    this.atlas = this.texture(TILE * GRID, gl.RG8, gl.RG, gl.NEAREST);
    this.relief = this.texture(512, gl.R8, gl.RED, gl.LINEAR);
    this.bakeShadows(
      shape(mesh.index.lamp),
      mesh.index.lamp.length,
      shape(mesh.index.sky),
      mesh.index.sky.length,
    );
  }

  private program(vertex: string, fragment: string): Program {
    const { gl } = this;
    const use = gl.createProgram();
    for (const [type, text] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type);
      if (!shader) throw new Error("no shader");
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      gl.attachShader(use, shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) {
        throw new Error(gl.getShaderInfoLog(shader) ?? "shader");
      }
    }
    gl.linkProgram(use);
    if (!gl.getProgramParameter(use, gl.LINK_STATUS) && !gl.isContextLost()) {
      throw new Error(gl.getProgramInfoLog(use) ?? "program");
    }
    const found = new Map<string, WebGLUniformLocation | null>();
    return {
      use,
      at: (name) => {
        if (!found.has(name)) found.set(name, gl.getUniformLocation(use, name));
        return found.get(name) ?? null;
      },
    };
  }

  private activate(program: Program) {
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
    this.gl.useProgram(program.use);
  }

  private texture(size: number, inside: number, format: number, filter: number) {
    const { gl } = this;
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, inside, size, size, 0, format, gl.UNSIGNED_BYTE, null);
    for (const [key, value] of [
      [gl.TEXTURE_MIN_FILTER, filter],
      [gl.TEXTURE_MAG_FILTER, filter],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ]) {
      gl.texParameteri(gl.TEXTURE_2D, key, value);
    }
    return t;
  }

  private bakeShadows(
    lamp: WebGLVertexArrayObject,
    lampCount: number,
    sky: WebGLVertexArrayObject,
    skyCount: number,
  ) {
    const { gl } = this;
    const far = this.program(DISTANCE_V, DISTANCE_F);
    const fold = this.program(SCREEN_V, FOLD_F);
    const blur = this.program(SCREEN_V, BLUR_F);
    const cube = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, cube);
    for (let i = 0; i < 6; i++) {
      const face = gl.TEXTURE_CUBE_MAP_POSITIVE_X + i;
      gl.texImage2D(face, 0, gl.RG8, TILE, TILE, 0, gl.RG, gl.UNSIGNED_BYTE, null);
    }
    gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    const depth = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, TILE, TILE);
    const draw = gl.createFramebuffer();
    const into = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, draw);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);

    const sides: [V3, V3][] = [
      [
        [1, 0, 0],
        [0, -1, 0],
      ],
      [
        [-1, 0, 0],
        [0, -1, 0],
      ],
      [
        [0, 1, 0],
        [0, 0, 1],
      ],
      [
        [0, -1, 0],
        [0, 0, -1],
      ],
      [
        [0, 0, 1],
        [0, -1, 0],
      ],
      [
        [0, 0, -1],
        [0, -1, 0],
      ],
    ];
    for (let i = 0; i < LAMPS; i++) {
      const eye = i < BULBS.length ? BULBS[i].at : SKY;
      gl.bindFramebuffer(gl.FRAMEBUFFER, draw);
      gl.enable(gl.DEPTH_TEST);
      gl.viewport(0, 0, TILE, TILE);
      gl.clearColor(1, 1, 0, 1);
      this.activate(far);
      gl.uniform3fv(far.at("eye"), eye);
      gl.uniform1i(far.at("top"), 0);
      gl.bindVertexArray(i < BULBS.length ? lamp : sky);
      sides.forEach(([forward, up], side) => {
        const face = gl.TEXTURE_CUBE_MAP_POSITIVE_X + side;
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, face, cube, 0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        const { matrix } = camera(eye, forward, up, Math.PI / 2, 1, 0.02, REACH);
        gl.uniformMatrix4fv(far.at("view"), false, matrix);
        const count = i < BULBS.length ? lampCount : skyCount;
        gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, 0);
      });
      gl.bindFramebuffer(gl.FRAMEBUFFER, into);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.atlas, 0);
      gl.disable(gl.DEPTH_TEST);
      gl.viewport((i % GRID) * TILE, Math.floor(i / GRID) * TILE, TILE, TILE);
      this.activate(fold);
      gl.bindVertexArray(this.empty);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_CUBE_MAP, cube);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    // Heights seen from above, blurred: how closed in a point is.
    const [x0, z0, x1, z1] = PLAN.garden;
    const spare = this.texture(512, gl.R8, gl.RED, gl.LINEAR);
    gl.bindFramebuffer(gl.FRAMEBUFFER, draw);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.relief, 0);
    gl.enable(gl.DEPTH_TEST);
    gl.viewport(0, 0, 512, 512);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    this.activate(far);
    gl.uniform1i(far.at("top"), 1);
    const w = x1 - x0;
    const h = z1 - z0;
    gl.uniformMatrix4fv(far.at("view"), false, [
      2 / w,
      0,
      0,
      0,
      0,
      0,
      -0.1,
      0,
      0,
      2 / h,
      0,
      0,
      -(x0 + x1) / w,
      -(z0 + z1) / h,
      0,
      1,
    ]);
    gl.bindVertexArray(sky);
    gl.drawElements(gl.TRIANGLES, skyCount, gl.UNSIGNED_INT, 0);
    gl.disable(gl.DEPTH_TEST);
    this.activate(blur);
    gl.bindVertexArray(this.empty);
    gl.bindFramebuffer(gl.FRAMEBUFFER, into);
    for (const [from, to, way] of [
      [this.relief, spare, [0.055 / w, 0]],
      [spare, this.relief, [0, 0.055 / h]],
    ] as const) {
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, to, 0);
      gl.bindTexture(gl.TEXTURE_2D, from);
      gl.uniform2fv(blur.at("way"), way);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteTexture(cube);
    gl.deleteTexture(spare);
    gl.deleteRenderbuffer(depth);
    gl.deleteFramebuffer(draw);
    gl.deleteFramebuffer(into);
  }

  private eye(look: Look) {
    const { turn, rise, focus, distance } = look;
    const eye: V3 = [
      focus[0] + Math.sin(turn) * Math.cos(rise) * distance,
      focus[1] + Math.sin(rise) * distance,
      focus[2] + Math.cos(turn) * Math.cos(rise) * distance,
    ];
    const aspect = this.canvas.width / Math.max(1, this.canvas.height);
    return { eye, ...camera(eye, sub(focus, eye), [0, 1, 0], FOV, aspect, 4, 120) };
  }

  draw(look: Look, accent: V3) {
    const { gl } = this;
    if (gl.isContextLost()) return;
    const view = this.eye(look);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    const m = this.model;
    this.activate(m);
    gl.uniformMatrix4fv(m.at("view"), false, view.matrix);
    gl.uniform3fv(m.at("eye"), view.eye);
    gl.uniform4fv(m.at("ground"), PLAN.garden);
    gl.uniform3f(m.at("fill"), 0.058, 0.048, 0.044);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.atlas);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.relief);
    gl.uniform1i(m.at("atlas"), 0);
    gl.uniform1i(m.at("relief"), 1);
    const at = new Float32Array(LAMPS * 3);
    const light = new Float32Array(LAMPS * 3);
    const home = new Float32Array(LAMPS * 4);
    BULBS.forEach((bulb, i) => {
      at.set(bulb.at, i * 3);
      // A dimmed filament is redder.
      const level = look.bulbs[i];
      const power = bulb.power * level ** 1.4 * 1.9;
      light.set([power, power * (0.5 + 0.12 * level), power * (0.17 + 0.13 * level)], i * 3);
      home.set(PLAN[bulb.room], i * 4);
    });
    at.set(SKY, BULBS.length * 3);
    light.set([0.155, 0.137, 0.135], BULBS.length * 3);
    gl.uniform3fv(m.at("at"), at);
    gl.uniform3fv(m.at("light"), light);
    gl.uniform4fv(m.at("home"), home);
    gl.bindVertexArray(this.shape);
    gl.drawElements(gl.TRIANGLES, this.count, gl.UNSIGNED_INT, 0);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    const b = this.block;
    this.activate(b);
    gl.bindVertexArray(this.empty);
    gl.uniformMatrix4fv(b.at("view"), false, view.matrix);
    gl.uniform3fv(b.at("eye"), view.eye);
    gl.uniform1f(b.at("time"), look.time);
    const block = (low: V3, high: V3, tint: V3, strength: number, air: boolean) => {
      gl.uniform3fv(b.at("low"), low);
      gl.uniform3fv(b.at("high"), high);
      gl.uniform4f(b.at("tint"), ...tint, strength);
      gl.uniform1i(b.at("air"), air ? 1 : 0);
    };
    const bar = (low: V3, high: V3, strength: number) => {
      block(low, high, accent, strength, false);
      gl.drawArrays(gl.TRIANGLES, 18, 6);
    };

    // Warm or cool air. Only the sides that face the eye, so no part is counted twice.
    for (const [id, { warmth, work }] of Object.entries(look.heat)) {
      const strength = Math.min(0.85, Math.abs(warmth) * 0.5 + work * 0.35);
      if (strength < 0.01) continue;
      const [x0, z0, x1, z1] = PLAN[id as RoomId];
      const tint: V3 = warmth + work > 0 ? [1, 0.27, 0.07] : [0.2, 0.42, 0.75];
      const low: V3 = [x0 + 0.09, 0.02, z0 + 0.09];
      const high: V3 = [x1 - 0.09, 1.7, z1 - 0.09];
      block(low, high, tint, strength, true);
      for (let side = 0; side < 6; side++) {
        const axis = side >> 1;
        const faces = side % 2 ? view.eye[axis] > high[axis] : view.eye[axis] < low[axis];
        if (faces) gl.drawArrays(gl.TRIANGLES, side * 6, 6);
      }
    }

    const ring = (box: number[], strength: number, wide: number) => {
      const [x0, y, z0, x1, z1] = box;
      const t = wide / 2;
      bar([x0 - t, y, z0 - t], [x1 + t, y, z0 + t], strength);
      bar([x0 - t, y, z1 - t], [x1 + t, y, z1 + t], strength);
      bar([x0 - t, y, z0 + t], [x0 + t, y, z1 - t], strength);
      bar([x1 - t, y, z0 + t], [x1 + t, y, z1 - t], strength);
    };
    if (look.hover && look.hover.strength > 0.01) {
      ring(outlineOf(look.hover.room), look.hover.strength * 0.4, 0.05);
    }
    ring(look.outline, 0.95, 0.055);

    const g = this.glow;
    gl.disable(gl.DEPTH_TEST);
    this.activate(g);
    gl.uniformMatrix4fv(g.at("view"), false, view.matrix);
    gl.uniform3fv(g.at("right"), view.right);
    gl.uniform3fv(g.at("up"), view.up);
    BULBS.forEach((bulb, i) => {
      const level = look.bulbs[i];
      if (level < 0.01) return;
      const power = level * (0.5 + bulb.power * 0.4);
      gl.uniform3fv(g.at("at"), bulb.at);
      gl.uniform1f(g.at("size"), 0.8 + bulb.power * 0.75);
      gl.uniform3f(g.at("tint"), power, power * 0.58, power * 0.24);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    });
  }

  /** Which room lies under a point of the canvas; x and y run from 0 to 1. */
  pick(look: Look, x: number, y: number): RoomId | null {
    const view = this.eye(look);
    const t = Math.tan(FOV / 2);
    const aspect = this.canvas.width / Math.max(1, this.canvas.height);
    const across = (x * 2 - 1) * t * aspect;
    const upward = (1 - y * 2) * t;
    const ray = [0, 1, 2].map(
      (i) => view.forward[i] + view.right[i] * across + view.up[i] * upward,
    ) as V3;
    const hit = (height: number) => {
      const d = (height - view.eye[1]) / ray[1];
      return [view.eye[0] + ray[0] * d, view.eye[2] + ray[2] * d];
    };
    const inside = ([px, pz]: number[], [x0, z0, x1, z1]: number[]) =>
      px > x0 && px < x1 && pz > z0 && pz < z1;
    // Aim a little above the floor: that is where the furniture is.
    const point = hit(0.35);
    for (const [id, rect] of Object.entries(PLAN)) {
      if (id !== "garden" && inside(point, rect)) return id as RoomId;
    }
    return inside(hit(0), PLAN.garden) ? "garden" : null;
  }

  /** Lets go of the graphics memory. */
  dispose() {
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}

export function outlineOf(room: RoomId) {
  const [x0, z0, x1, z1] = PLAN[room];
  return room === "garden"
    ? [x0 + 0.02, -0.07, z0 + 0.02, x1 - 0.02, z1 - 0.02]
    : [x0, 1.215, z0, x1, z1];
}
