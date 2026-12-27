/*
 * Draws the wheels: one folded sheet of paper and one stem, many times over.
 *
 * A square is cut from its corners towards the middle and every second corner is rolled over to the
 * pin. One blade is a triangle O, Q, P with a right angle at the pin O. Along the edge O to Q the
 * paper runs out flat, turns over in a half circle and comes back above itself.
 */

import { papers } from "./wheels";
import type { Spin } from "./wind";

const vertex = /* glsl */ `#version 300 es
precision highp float;
layout(location=0) in vec2 st;      // where on the flat triangle, 0 to 1
layout(location=1) in float blade;
layout(location=2) in vec4 hub;     // x, y, radius, depth
layout(location=3) in vec4 pose;    // turn, yaw, pitch, roll
layout(location=4) in vec4 look;    // paper, haze, stem foot, 0
uniform vec2 size;
uniform highp int what;
out vec2 flat2; out vec3 face; out vec2 lamp; out float over; flat out vec2 kind;
const float ROOT = 1.41421356;
const float ROLL = .115;
const vec3 SUN = vec3(-.46, .62, .64);
mat3 facing(){
  float a = cos(pose.y), b = sin(pose.y), c = cos(pose.z), d = sin(pose.z), e = cos(pose.w), f = sin(pose.w);
  return mat3(e, -f, 0., f, e, 0., 0., 0., 1.) * mat3(a, 0., -b, 0., 1., 0., b, 0., a) * mat3(1., 0., 0., 0., c, d, 0., -d, c);
}
void place(vec3 p, float lift){
  // A little perspective: what comes forward is larger.
  float near = 1. + p.z * .22;
  vec2 at = hub.xy + vec2(p.x, -p.y) * hub.z * .8 * near;
  gl_Position = vec4(at.x / size.x * 2. - 1., 1. - at.y / size.y * 2., hub.w - (p.z * .004 + lift), 1.);
}
void main(){
  kind = look.xy; over = 0.; lamp = vec2(0.); face = vec3(0., 0., 1.); flat2 = st;
  mat3 m = facing();
  if (what == 1) {
    // The stem, from its foot below the picture to the back of the hub.
    float t = st.x;
    vec2 foot = vec2(look.z, size.y + 30.);
    vec2 mid = vec2(mix(look.z, hub.x, .22), mix(foot.y, hub.y, .55));
    vec2 p = mix(mix(foot, mid, t), mix(mid, hub.xy, t), t);
    vec2 d = normalize(mix(mid - foot, hub.xy - mid, t));
    float wide = max(hub.z * mix(.034, .024, t), .7);
    p += vec2(-d.y, d.x) * (st.y - .5) * 2. * wide;
    face = vec3((st.y - .5) * 2., wide, 0.);
    gl_Position = vec4(p.x / size.x * 2. - 1., 1. - p.y / size.y * 2., hub.w + .003, 1.);
    return;
  }
  if (what == 2) {
    float a = st.x * 6.2831853;
    face = vec3(cos(a), sin(a), 0.) * st.y;
    vec3 p = m * vec3(face.xy * .085, .3);
    place(p, .0006);
    return;
  }
  // s runs from the pin to the corner that is folded over, t along the edge that stays.
  float s = st.x * ROOT;
  float t = st.y * (ROOT - s) * .985;
  float roll = ROLL * (1. - .25 * st.y);
  float run = (ROOT - 3.14159265 * roll) / 2.;
  vec3 p; vec3 n; float bend = clamp((s - run) / roll, 0., 3.14159265);
  float back = max(s - run - 3.14159265 * roll, 0.);
  float side = min(s, run);
  p = vec3(side + sin(bend) * roll - back, t, roll - cos(bend) * roll);
  // The folded corner is pinned down, the free edge stands up a little.
  float free = smoothstep(0., .5, t) * .05;
  p.z += (bend > 1.57 ? back * -.05 : 0.) + free * side - .02;
  n = vec3(sin(bend), 0., -cos(bend));
  n = normalize(n + vec3(.0, -.16 * t, 0.));
  over = bend / 3.14159265;
  flat2 = vec2(p.x, p.y);
  float a = -blade * 1.57079633 - pose.x;
  mat3 turn = mat3(cos(a), sin(a), 0., -sin(a), cos(a), 0., 0., 0., 1.);
  p = turn * p; n = turn * n;
  // Where the light comes from, seen by this blade: for the shadow the flap throws.
  vec3 l = transpose(turn) * transpose(m) * SUN;
  lamp = l.xy / max(l.z, .25);
  p = m * p; face = m * n;
  place(p, 0.);
}`;

const fragment = /* glsl */ `#version 300 es
precision highp float;
in vec2 flat2; in vec3 face; in vec2 lamp; in float over; flat in vec2 kind;
uniform highp int what;
uniform vec3 front[5]; uniform vec3 back[5];
uniform vec3 sky, stem, pin;
out vec4 color;
const vec3 SUN = normalize(vec3(-.46, .62, .64));
const float ROOT = 1.41421356;
void main(){
  vec3 c;
  if (what == 1) {
    float x = face.x;
    float edge = smoothstep(1., 1. - 1.4 / max(face.y, .8), abs(x));
    c = stem * (1.08 - .3 * x);
    c = mix(c, sky, kind.y);
    color = vec4(c, 1.) * edge;
    return;
  }
  if (what == 2) {
    float r = length(face.xy);
    float glint = smoothstep(.55, .1, length(face.xy - vec2(-.3, .34)));
    c = mix(pin * (1.05 - .35 * r), vec3(1.), glint * .55);
    color = vec4(mix(c, sky, kind.y), 1.);
    return;
  }
  int k = int(kind.x + .5);
  vec3 n = normalize(face);
  // The side of the sheet that faces us. Its normal points away from the inside of the roll.
  bool inside = n.z < 0.;
  vec3 paper = inside ? front[k] : back[k];
  if (inside) n = -n;
  float light = dot(n, SUN);
  // Thin paper: some of the light that falls on the back comes through.
  float lit = light > 0. ? light : -light * .42;
  float shade = 1.;
  if (over < .5) {
    // The flap above throws its shadow down on to the flat part.
    vec2 p = flat2 + lamp * .2;
    float under = smoothstep(-.05, .07, p.x + .02 - p.y) * smoothstep(-.02, .06, p.y) * smoothstep(.74, .64, p.x);
    shade = mix(1., .62, under);
    shade *= mix(.8, 1., smoothstep(0., .22, length(flat2)));
  } else {
    shade *= mix(1., .9, smoothstep(.16, .02, flat2.y));
  }
  float sum = (.5 + .62 * lit) * shade;
  vec3 deep = paper * paper * vec3(.72, .74, .9);
  c = mix(deep, paper, clamp(sum, 0., 1.));
  c += vec3(1.) * .16 * pow(max(dot(n, normalize(SUN + vec3(0., 0., 1.))), 0.), 24.) * shade;
  c = mix(c, sky, kind.y);
  color = vec4(min(c, 1.), 1.);
}`;

export const HAZE = [0, 0.1, 0.34] as const;

/** The curled sheet: four blades of a fine triangle net, close together where the paper turns. */
function sheet() {
  const data: number[] = [];
  const index: number[] = [];
  const [nu, nv] = [30, 5];
  for (let b = 0; b < 4; b++) {
    const first = data.length / 3;
    for (let i = 0; i <= nu; i++) {
      const x = i / nu;
      // Rows gather round the roll in the middle.
      const s = x + Math.sin(x * Math.PI * 2) * 0.09;
      for (let j = 0; j <= nv; j++) {
        data.push(Math.min(0.999, s), j / nv, b);
        if (i < nu && j < nv) {
          const k = first + i * (nv + 1) + j;
          index.push(k, k + 1, k + nv + 2, k, k + nv + 2, k + nv + 1);
        }
      }
    }
  }
  return { data, index };
}

function strip() {
  const data: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= 14; i++) {
    data.push(i / 14, 0, 0, i / 14, 1, 0);
    if (i < 14) index.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2);
  }
  return { data, index };
}

function disc() {
  const data = [0, 0, 0];
  const index: number[] = [];
  for (let i = 0; i <= 24; i++) {
    data.push(i / 24, 1, 0);
    if (i < 24) index.push(0, i + 1, i + 2);
  }
  return { data, index };
}

export class Paper {
  private gl: WebGL2RenderingContext;
  private program: WebGLProgram;
  private shapes: { vao: WebGLVertexArrayObject; length: number }[];
  private many: WebGLBuffer;
  private set: Float32Array;

  constructor(
    private canvas: HTMLCanvasElement,
    private count: number,
  ) {
    const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
    if (!gl) throw new Error("no WebGL");
    this.gl = gl;
    this.set = new Float32Array(count * 12);
    this.program = gl.createProgram();
    for (const [kind, text] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(kind) as WebGLShader;
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      gl.attachShader(this.program, shader);
    }
    gl.linkProgram(this.program);
    this.many = gl.createBuffer();
    this.shapes = [strip(), sheet(), disc()].map(({ data, index }) => {
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 12, 0);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 12, 8);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.many);
      for (let i = 0; i < 3; i++) {
        gl.enableVertexAttribArray(2 + i);
        gl.vertexAttribPointer(2 + i, 4, gl.FLOAT, false, 48, i * 16);
        gl.vertexAttribDivisor(2 + i, 1);
      }
      return { vao, length: index.length };
    });
    gl.bindVertexArray(null);
  }

  /** Waits for the graphics chip without holding up the page. False if it cannot do it. */
  async ready() {
    const { gl, program } = this;
    const soon = () => new Promise((done) => setTimeout(done, 24));
    const ask = gl.getExtension("KHR_parallel_shader_compile");
    if (ask)
      while (!gl.isContextLost() && !gl.getProgramParameter(program, ask.COMPLETION_STATUS_KHR))
        await soon();
    if (gl.isContextLost() || !gl.getProgramParameter(program, gl.LINK_STATUS)) return false;

    const style = getComputedStyle(this.canvas);
    const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const read = (name: string) => {
      if (!probe) return [1, 1, 1];
      probe.fillStyle = style.getPropertyValue(name).trim();
      probe.fillRect(0, 0, 1, 1);
      return [...probe.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => v / 255);
    };
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
    gl.useProgram(program);
    const at = (name: string) => gl.getUniformLocation(program, name);
    gl.uniform3fv(
      at("front[0]"),
      papers.flatMap(([a]) => read(a)),
    );
    gl.uniform3fv(
      at("back[0]"),
      papers.flatMap(([, b]) => read(b)),
    );
    gl.uniform3fv(at("sky"), read("--hero-bg"));
    gl.uniform3fv(at("stem"), read("--hero-stem"));
    gl.uniform3fv(at("pin"), read("--hero-fg"));
    return true;
  }

  draw(spins: Spin[], unit: number) {
    const { gl, canvas, program, set } = this;
    const [w, h] = [canvas.clientWidth, canvas.clientHeight];
    const sharp = Math.min(2, Math.max(1.25, devicePixelRatio));
    const [pw, ph] = [Math.round(w * sharp), Math.round(h * sharp)];
    if (!pw || !ph) return;
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    spins.forEach((s, i) => {
      const { wheel } = s;
      const tall = h - s.y + 30;
      // A bent stem is no longer: the hub sinks as it leans.
      const sink = Math.min((s.lean * s.lean) / (2 * tall), tall * 0.4);
      const roll = -Math.atan2(s.lean, tall) * 1.5;
      set.set(
        [
          s.x + s.lean,
          s.y + sink,
          s.r,
          0.96 - i * 0.03,
          s.angle,
          wheel.yaw + (s.lean / unit) * 0.0016,
          wheel.pitch,
          roll,
          wheel.paper,
          HAZE[wheel.depth],
          s.x + (wheel.yaw * s.r) / 2,
          0,
        ],
        i * 12,
      );
    });
    gl.viewport(0, 0, pw, ph);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
    gl.useProgram(program);
    gl.uniform2f(gl.getUniformLocation(program, "size"), w, h);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.many);
    gl.bufferData(gl.ARRAY_BUFFER, set, gl.DYNAMIC_DRAW);
    const what = gl.getUniformLocation(program, "what");
    // One wheel after the other, stem first, so that soft edges lie on what is behind them.
    for (let i = 0; i < this.count; i++)
      [1, 0, 2].forEach((kind, n) => {
        const shape = this.shapes[n];
        gl.bindVertexArray(shape.vao);
        for (let a = 0; a < 3; a++)
          gl.vertexAttribPointer(2 + a, 4, gl.FLOAT, false, 48, i * 48 + a * 16);
        gl.uniform1i(what, kind);
        gl.drawElementsInstanced(gl.TRIANGLES, shape.length, gl.UNSIGNED_SHORT, 0, 1);
      });
    gl.bindVertexArray(null);
  }
}
