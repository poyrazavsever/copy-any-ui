import { CURL_FLOATS, extrude, type Mat, mul, rotate, STRIDE, translate } from "./geometry";
import { planeParts } from "./plane-parts";

export const BOARD = { x0: -10, x1: 4.05, h: 0.52, half: 0.66 };
export const CELLS = 512;

export type Loose = {
  mesh: Float32Array;
  floats: number;
  model: Mat;
  thick: number;
  fade: number;
  version: number;
};

export type Frame = {
  planeX: number;
  planeLift: number;
  planeTilt: number;
  boardTurn: number;
  boardLift: number;
  face: number;
  curls: Loose[];
};

export type Layout = {
  w: number;
  h: number;
  /** pixels per world unit at the target, and where the target sits */
  scale: number;
  cx: number;
  cy: number;
  yaw: number;
  pitch: number;
};

const VERT = `#version 300 es
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aT;
uniform mat4 uM, uVP, uL;
out vec3 vW, vN, vO; out vec4 vS; out vec2 vT;
void main(){
  vec4 w = uM * vec4(aP, 1.);
  vW = w.xyz; vO = aP; vT = aT; vN = mat3(uM) * aN; vS = uL * w;
  gl_Position = uVP * w;
}`;

const DEPTH_FRAG = `#version 300 es
precision highp float;
uniform float uHole; in vec2 vT;
void main(){
  if (uHole > 0. && mod(floor(gl_FragCoord.x) + floor(gl_FragCoord.y) * 2., 4.) < uHole) discard;
}`;

const FRAG = `#version 300 es
precision highp float;
precision highp sampler2DShadow;
uniform int uMat;
uniform vec3 uEye, uKey, uBg;
uniform vec4 uPlane;      // x, lift, dpr, board height
uniform float uThick, uFade, uFace, uBoardLift;
uniform vec2 uBoard;      // x range
uniform sampler2DShadow uShadow;
uniform sampler2D uMask;
in vec3 vW, vN, vO; in vec4 vS; in vec2 vT;
out vec4 o;

float h3(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float noise(vec3 p){
  vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h3(i), h3(i+vec3(1,0,0)), f.x), mix(h3(i+vec3(0,1,0)), h3(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i+vec3(0,0,1)), h3(i+vec3(1,0,1)), f.x), mix(h3(i+vec3(0,1,1)), h3(i+vec3(1,1,1)), f.x), f.y), f.z);
}
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }

// The room: a big window up to the left, a tall strip to the right, a low bounce card in front.
vec3 room(vec3 d, float r){
  float e = .03 + r * .5;
  vec3 c = mix(uBg * .55, uBg * 1.5 + .012, smoothstep(-.4, .9, d.y));
  vec3 k = normalize(vec3(-.62, .7, .42)), u = normalize(cross(vec3(0,1,0), k)), v = cross(k, u);
  float t = dot(d, k);
  vec2 q = vec2(dot(d, u), dot(d, v)) / max(t, .001);
  float win = smoothstep(.62 + e, .62 - e, abs(q.x)) * smoothstep(.5 + e, .5 - e, abs(q.y)) * step(0., t);
  win *= 1. - .55 * smoothstep(.05 + e * .3, .02, abs(q.x)) * (1. - smoothstep(.1, .5, r));
  c += win * vec3(3.3, 3.05, 2.7) / (1. + r * 1.6);
  k = normalize(vec3(.95, .25, .3)); u = normalize(cross(vec3(0,1,0), k)); v = cross(k, u);
  t = dot(d, k); q = vec2(dot(d, u), dot(d, v)) / max(t, .001);
  c += smoothstep(.16 + e, .16 - e, abs(q.x)) * smoothstep(.9 + e, .9 - e, abs(q.y)) * step(0., t) * vec3(1.5, 1.6, 1.55);
  k = normalize(vec3(-.1, .16, 1.)); t = dot(d, k); q = vec2(d.x / max(t,.001), (d.y - .16) / max(t,.001));
  c += smoothstep(1.3 + e, .2, abs(q.x + .1)) * smoothstep(.62 + e, .05, abs(q.y - .1)) * step(0., t) * vec3(1.25, 1.1, .88);
  return c;
}

float shade(vec3 n, float bias){
  vec3 s = vS.xyz / vS.w * .5 + .5;
  if (s.x < 0. || s.y < 0. || s.x > 1. || s.y > 1.) return 1.;
  float a = h3(vec3(floor(gl_FragCoord.xy), 1.)) * 6.283, sum = 0.;
  for (int i = 0; i < 20; i++){
    float r = sqrt((float(i) + .5) / 20.) * .0052, t = a + float(i) * 2.39996;
    sum += texture(uShadow, vec3(s.xy + vec2(cos(t), sin(t)) * r, s.z - bias));
  }
  return sum / 20.;
}

// Growth rings of one log, cut through at any place: top, side and end grain all agree.
// x: how dark the late wood is here, y: fine fibres.
vec2 larch(vec3 p){
  float w = noise(vec3(p.x * .42, p.y * 1.1, p.z * 1.1));
  float r = length(vec2(p.z * .92 + .1 * sin(p.x * .8) + .1, p.y - 1.0 - .085 * p.x)) + w * .2;
  float g = fract(r * 9.5);
  float late = smoothstep(.25, .9, g) * (1. - smoothstep(.93, 1., g));
  float f = noise(vec3(p.x * 2.6, p.y * 62., p.z * 62.)) * .65 + noise(vec3(p.x * 7., p.y * 24., p.z * 24.)) * .35;
  return vec2(late * late, f);
}

vec3 film(vec3 c){ c *= .92; return pow(clamp(c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14), 0., 1.), vec3(1. / 2.2)); }

// Soft contact darkening under a box in plan.
float under(vec2 p, vec2 c, vec2 b, float soft){
  vec2 d = abs(p - c) - b;
  float s = length(max(d, 0.)) + min(max(d.x, d.y), 0.);
  return smoothstep(-soft * .4, soft, s);
}

void main(){
  vec3 V = normalize(uEye - vW), N = normalize(vN), K = normalize(uKey);
  vec3 sun = vec3(3.1, 2.8, 2.35);

  if (uMat == 0){                                   // floor
    float s = shade(N, .0012);
    float pool = exp(-dot((vW.xz - vec2(.2, .4)) * vec2(.2, .3), (vW.xz - vec2(.2, .4)) * vec2(.2, .3)));
    float ao = mix(1., mix(.45, 1., under(vW.xz, vec2((uBoard.x + uBoard.y) * .5, 0.), vec2((uBoard.y - uBoard.x) * .5, .66), .55)), 1. - uBoardLift);
    vec3 bg = pow(uBg, vec3(1. / 2.2));
    vec3 c = bg * (1. + pool * .75 * mix(.0, 1., s)) * mix(1., ao, .8);
    c *= mix(1., mix(.52, 1., s), clamp(pool * 1.6, 0., 1.));
    c += (h3(vec3(gl_FragCoord.xy, 3.)) - .5) / 255.;
    o = vec4(c, 1.); return;
  }

  vec3 c; float a = 1.;
  if (uMat == 1){                                   // board
    vec2 g = larch(vO);
    float top = step(uPlane.w * .5 - .003, abs(vO.y));   // both faces, each with its own row in the mask
    float row = vO.y > 0. ? .25 : .75;
    float x01 = (vO.x - uBoard.x) / (uBoard.y - uBoard.x);
    float m = texture(uMask, vec2(x01, row)).r;
    float edge = abs(vO.z) - .355;
    m *= top * smoothstep(.006, -.006, edge);
    float saw = noise(vec3(vO.x * 26. + vO.z * 5., 0., vO.z * 1.5)) ;
    float fuzz = noise(vO * vec3(9., 70., 70.));
    vec3 rough = mix(lin(vec3(.60, .50, .40)), lin(vec3(.40, .31, .24)), g.x * .75);
    rough *= .62 + .42 * g.y + .22 * (saw - .5) + .3 * (fuzz - .5);
    vec3 fine = mix(lin(vec3(.955, .83, .655)), lin(vec3(.80, .53, .31)), g.x * .8);
    fine *= .93 + .12 * g.y;
    bool endg = abs(vN.x) > .7;
    if (endg) rough = mix(lin(vec3(.70, .54, .39)), lin(vec3(.42, .27, .17)), g.x) * (.78 + .3 * g.y);
    vec3 alb = mix(rough, fine, m);
    float step_ = top * smoothstep(.02, .0, abs(edge)) * smoothstep(.0, .3, texture(uMask, vec2(x01, row)).r);
    alb *= 1. - .45 * step_;
    N = normalize(N + (1. - m) * vec3((saw - .5) * .34, 0., (fuzz - .5) * .4) * top);
    float s = shade(N, .0011);
    vec2 pp = vec2(vW.x - uPlane.x, vW.z);
    float ao = top > .5 ? mix(1., under(pp, vec2(.02, 0.), vec2(1.62, .46), .3), exp(-uPlane.y * 5.) * .75) : 1.;
    float low = mix(.55, 1., smoothstep(-uPlane.w, -uPlane.w + .3, vW.y - uBoardLift * .3));
    ao *= low;
    float nl = max(dot(N, K), 0.);
    c = alb * (sun * nl * s + (room(N, 1.) * .42 + .16) * ao);
    float f = .04 + .5 * pow(1. - max(dot(N, V), 0.), 5.);
    c += m * f * room(reflect(-V, normalize(N + vec3(0., 0., (g.y - .5) * .05))), .28) * ao * .9;
  } else if (uMat == 4){                            // pear wood, oiled
    vec3 p = vO;
    float w = noise(p * vec3(1.6, 3., 3.));
    float r = length(vec2(p.z * 1.2 + .5, p.y * .8 + .12 * p.x)) + w * .1;
    float g = smoothstep(.2, .85, fract(r * 13.)) * (1. - smoothstep(.88, 1., fract(r * 13.)));
    float f = noise(p * vec3(5., 70., 70.));
    vec3 alb = mix(lin(vec3(.70, .42, .30)), lin(vec3(.46, .215, .15)), g * .6) * (.82 + .3 * f);
    float s = shade(N, .0016);
    float ao = mix(.5, 1., smoothstep(.0, .5, vO.y));
    c = alb * (sun * max(dot(N, K), 0.) * s + (room(N, 1.) * .5 + .12) * ao);
    float fr = .045 + .6 * pow(1. - max(dot(N, V), 0.), 5.);
    c += fr * room(reflect(-V, N), .16) * mix(.35, 1., s) * ao;
  } else if (uMat == 5){                            // the shaving
    if (dot(N, V) < 0.) N = -N;
    vec2 g = larch(vec3(vT.x, .26 * uFace, vT.y));
    vec3 alb = mix(lin(vec3(.99, .86, .66)), lin(vec3(.82, .52, .28)), g.x * .85) * (.8 + .3 * g.y);
    float s = mix(.4, 1., shade(N, .004));
    float nl = dot(N, K);
    vec3 T = vec3(1., .80, .52);
    float thin = mix(.85, .4, uThick);
    c = alb * (sun * (max(nl, 0.) * .72 + .1) * s + sun * T * max(-nl, 0.) * thin * s + room(N, 1.) * .34 + .15);
    float fr = .03 + .4 * pow(1. - abs(dot(N, V)), 4.);
    c += fr * room(reflect(-V, N), .3) * .6 * s;
    float graze = pow(1. - abs(dot(N, V)), 2.);
    a = mix(.60, .96, uThick) + graze * .4 + g.x * .16 - (1. - g.y) * .1;
    a *= mix(1., .8, smoothstep(.3, .35, abs(vT.y)));
    a = clamp(a, 0., 1.) * uFade;
  } else {                                          // brass and steel
    vec3 F = uMat == 2 ? vec3(.93, .66, .30) : vec3(.60, .60, .58);
    float line = noise(vec3(vO.x * 5., vO.y * 130., vO.z * 130.)) - .5;
    float blot = noise(vO * vec3(3., 5., 5.));
    float flat_ = smoothstep(.85, .99, abs(vN.z));
    N = normalize(N + vec3(0., line * .05, 0.) * flat_ + vec3(line * .03));
    float s = shade(N, .0016);
    float rough = uMat == 2 ? .2 + .16 * blot : .3;
    vec3 R = reflect(-V, N);
    float ao = mix(.42, 1., smoothstep(-.05, .45, vO.y));
    vec3 F1 = F + (1. - F) * pow(1. - max(dot(N, V), 0.), 5.);
    c = F1 * (room(R, rough) * mix(.45, 1., s) + .05) * ao;
    c += F * F * sun * max(dot(N, K), 0.) * s * .2;
    vec3 H = normalize(K + V);
    c += F1 * sun * pow(max(dot(N, H), 0.), 60.) * s * .7;
  }
  c = film(c);
  o = vec4(c * a, a);
}`;

const perspective = (fov: number, aspect: number, near: number, far: number): Mat => {
  const f = 1 / Math.tan(fov / 2);
  const m = new Float32Array(16);
  m[0] = f / aspect;
  m[5] = f;
  m[10] = (far + near) / (near - far);
  m[11] = -1;
  m[14] = (2 * far * near) / (near - far);
  return m;
};

const lookAt = (e: number[], t: number[]): Mat => {
  const norm = (v: number[]) => {
    const l = Math.hypot(v[0], v[1], v[2]);
    return v.map((k) => k / l);
  };
  const cross = (a: number[], b: number[]) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
  const z = norm([e[0] - t[0], e[1] - t[1], e[2] - t[2]]);
  const x = norm(cross([0, 1, 0], z));
  const y = cross(z, x);
  const d = (v: number[]) => -(v[0] * e[0] + v[1] * e[1] + v[2] * e[2]);
  return new Float32Array([
    x[0],
    y[0],
    z[0],
    0,
    x[1],
    y[1],
    z[1],
    0,
    x[2],
    y[2],
    z[2],
    0,
    d(x),
    d(y),
    d(z),
    1,
  ]);
};

const FOV = 0.44;
const TARGET = [0, 0.25, 0];
const SHADOW = 2048;

function program(gl: WebGL2RenderingContext, vs: string, fs: string) {
  const p = gl.createProgram() as WebGLProgram;
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ] as const) {
    const s = gl.createShader(type) as WebGLShader;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(s) ?? "shader");
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  const at = (n: string) => gl.getUniformLocation(p, n);
  return { p, at };
}

export function createScene(canvas: HTMLCanvasElement, background: [number, number, number]) {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: false });
  if (!gl) return null;
  const activate = gl.useProgram.bind(gl);
  const main = program(gl, VERT, FRAG);
  const depth = program(gl, VERT, DEPTH_FRAG);
  const u = Object.fromEntries(
    [
      "uM",
      "uVP",
      "uL",
      "uMat",
      "uEye",
      "uKey",
      "uBg",
      "uPlane",
      "uThick",
      "uFade",
      "uFace",
      "uBoardLift",
      "uBoard",
      "uShadow",
      "uMask",
    ].map((n) => [n, main.at(n)]),
  );
  const ud = { uM: depth.at("uM"), uVP: depth.at("uVP"), uHole: depth.at("uHole") };

  const makeVao = (size: number | Float32Array, usage: number) => {
    const vao = gl.createVertexArray();
    const buf = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    if (typeof size === "number") gl.bufferData(gl.ARRAY_BUFFER, size, usage);
    else gl.bufferData(gl.ARRAY_BUFFER, size, usage);
    for (const [i, n, off] of [
      [0, 3, 0],
      [1, 3, 12],
      [2, 2, 24],
    ]) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, gl.FLOAT, false, STRIDE * 4, off);
    }
    return { vao, buf };
  };
  const solid = (m: number[]) => {
    const { vao } = makeVao(new Float32Array(m), gl.STATIC_DRAW);
    return { vao, count: m.length / STRIDE };
  };
  const parts = planeParts();
  const brass = solid(parts.brass);
  const steel = solid(parts.steel);
  const pear = solid(parts.pear);
  // The board is drawn in its own space, centred on its axis, so it can turn over.
  const hb = BOARD.h / 2;
  const board = solid(
    extrude(
      [
        [BOARD.x0, -hb],
        [BOARD.x1, -hb],
        [BOARD.x1, hb],
        [BOARD.x0, hb],
      ],
      -BOARD.half,
      BOARD.half,
      0.016,
      2,
    ),
  );
  const F = 60;
  const up = [0, 1, 0, 0, 0];
  const floor = solid(
    [
      [-F, -F],
      [F, -F],
      [F, F],
      [-F, -F],
      [F, F],
      [-F, F],
    ].flatMap(([x, z]) => [x, -BOARD.h, z, ...up]),
  );
  const curlVaos: (ReturnType<typeof makeVao> & { mesh?: Float32Array; version?: number })[] = [];

  const shadowTex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, shadowTex);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHADOW, SHADOW);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  const fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowTex, 0);
  gl.drawBuffers([gl.NONE]);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  const maskTex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, maskTex);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, CELLS, 2, 0, gl.RED, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const key = [-0.6, 1, 0.34];
  // Light box: x and y from -7.5..7.5 around the bench.
  const lv = lookAt(
    key.map((k) => k * 12),
    [0, 0, 0],
  );
  const lp = new Float32Array(16);
  lp[0] = 1 / 7.5;
  lp[5] = 1 / 5.5;
  lp[10] = -2 / 30;
  lp[14] = -0.95;
  lp[15] = 1;
  const light = mul(lp, lv);

  let vp: Mat = new Float32Array(16);
  let eye = [0, 0, 1];
  let lay: Layout = { w: 1, h: 1, scale: 1, cx: 0, cy: 0, yaw: 0, pitch: 0 };
  let dpr = 1;

  const boardModel = (f: Frame) =>
    mul(translate(0, -BOARD.h / 2 + f.boardLift, 0), rotate("x", f.boardTurn));
  const planeModel = (f: Frame) =>
    mul(translate(f.planeX, f.planeLift, 0), rotate("z", f.planeTilt));

  const syncCurls = (f: Frame) => {
    f.curls.forEach((c, i) => {
      if (!curlVaos[i]) curlVaos[i] = makeVao(CURL_FLOATS * 4, gl.DYNAMIC_DRAW);
      const slot = curlVaos[i];
      if (slot.mesh === c.mesh && slot.version === c.version) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, slot.buf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, c.mesh, 0, c.floats);
      slot.mesh = c.mesh;
      slot.version = c.version;
    });
  };

  return {
    resize(next: Layout, ratio: number) {
      lay = next;
      dpr = ratio;
      canvas.width = Math.round(next.w * ratio);
      canvas.height = Math.round(next.h * ratio);
      const dist = next.h / 2 / (Math.tan(FOV / 2) * next.scale);
      const cp = Math.cos(next.pitch);
      const dir = [Math.sin(next.yaw) * cp, Math.sin(next.pitch), Math.cos(next.yaw) * cp];
      eye = TARGET.map((t, i) => t + dir[i] * dist);
      const p = perspective(FOV, next.w / next.h, dist * 0.2, dist * 6);
      p[8] = 1 - (2 * next.cx) / next.w;
      p[9] = (2 * next.cy) / next.h - 1;
      vp = mul(p, lookAt(eye, TARGET));
    },
    /** Which way is "towards the viewer", for sorting the curl. */
    view(): [number, number, number] {
      const d = TARGET.map((t, i) => eye[i] - t);
      const l = Math.hypot(d[0], d[1], d[2]);
      return [d[0] / l, d[1] / l, d[2] / l];
    },
    project(x: number, y: number, z: number): [number, number] {
      const q = [0, 1, 3].map((r) => vp[r] * x + vp[4 + r] * y + vp[8 + r] * z + vp[12 + r]);
      return [((q[0] / q[2]) * 0.5 + 0.5) * lay.w, (0.5 - (q[1] / q[2]) * 0.5) * lay.h];
    },
    mask(row: number, data: Uint8Array<ArrayBuffer>) {
      gl.bindTexture(gl.TEXTURE_2D, maskTex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, row, CELLS, 1, gl.RED, gl.UNSIGNED_BYTE, data);
    },
    render(f: Frame) {
      const bm = boardModel(f);
      const pm = planeModel(f);
      const id = translate(0, 0, 0);
      syncCurls(f);

      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.viewport(0, 0, SHADOW, SHADOW);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      activate(depth.p);
      gl.uniformMatrix4fv(ud.uVP, false, light);
      const cast = (g: { vao: WebGLVertexArrayObject | null; count: number }, m: Mat) => {
        gl.uniformMatrix4fv(ud.uM, false, m);
        gl.bindVertexArray(g.vao);
        gl.drawArrays(gl.TRIANGLES, 0, g.count);
      };
      gl.uniform1f(ud.uHole, 0);
      cast(board, bm);
      for (const g of [brass, steel, pear]) cast(g, pm);
      f.curls.forEach((c, i) => {
        if (c.fade < 0.3) return;
        gl.uniform1f(ud.uHole, 2 - c.thick);
        cast({ vao: curlVaos[i].vao, count: c.floats / STRIDE }, c.model);
      });

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(
        background[0] ** (1 / 2.2),
        background[1] ** (1 / 2.2),
        background[2] ** (1 / 2.2),
        1,
      );
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      activate(main.p);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, maskTex);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, shadowTex);
      gl.uniform1i(u.uShadow, 0);
      gl.uniform1i(u.uMask, 1);
      gl.uniformMatrix4fv(u.uVP, false, vp);
      gl.uniformMatrix4fv(u.uL, false, light);
      gl.uniform3fv(u.uEye, eye);
      gl.uniform3fv(u.uKey, key);
      gl.uniform3fv(u.uBg, background);
      gl.uniform2f(u.uBoard, BOARD.x0, BOARD.x1);
      gl.uniform1f(u.uFace, f.face);
      gl.uniform1f(u.uBoardLift, Math.min(1, f.boardLift));
      gl.uniform4f(u.uPlane, f.planeX, f.planeLift, dpr, BOARD.h);
      gl.uniform1f(u.uFade, 1);
      const draw = (
        g: { vao: WebGLVertexArrayObject | null; count: number },
        m: Mat,
        mat: number,
      ) => {
        gl.uniform1i(u.uMat, mat);
        gl.uniformMatrix4fv(u.uM, false, m);
        gl.bindVertexArray(g.vao);
        gl.drawArrays(gl.TRIANGLES, 0, g.count);
      };
      draw(brass, pm, 2);
      draw(steel, pm, 3);
      draw(pear, pm, 4);
      draw(board, bm, 1);
      draw(floor, id, 0);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      f.curls.forEach((c, i) => {
        gl.uniform1f(u.uThick, c.thick);
        gl.uniform1f(u.uFade, c.fade);
        draw({ vao: curlVaos[i].vao, count: c.floats / STRIDE }, c.model, 5);
      });
      gl.bindVertexArray(null);
    },
  };
}

export type Scene = NonNullable<ReturnType<typeof createScene>>;
