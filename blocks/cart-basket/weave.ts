import type { Piece } from "./pile";
import { floor, type Mesh, PER_ROUND, PER_STEP, produce, STRIDE, stakes, wall } from "./produce";
import type { Good } from "./shop";
import { EYE, type View } from "./view";
import { type Rgb, ROWS, STAKES, TAU, WALL } from "./willow";

/* The basket in WebGL2, lit by one lamp with real shadows. */

export type Scene = {
  view: View;
  pieces: Piece[];
  /** How far the weaver has gone round, in radians, and how loose its end is. */
  head: number;
  loose: number;
  /** 0 to 1, the stakes fold over one after the other. */
  fold: number;
  sway: [number, number];
};
export type Painter = {
  size(w: number, h: number): void;
  draw(s: Scene): void;
  end(): void;
};

const LAMP = 1024;
const common = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2DShadow;
const vec3 L = normalize(vec3(-.38, .95, .46));
`;
/* 0 is a loose piece, 1 the weaver, 2 the stakes. */
const shape = `
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 c; layout(location=3) in float q;
uniform int kind; uniform vec4 turn; uniform vec4 at; uniform float head, loose, fold; uniform vec2 sway;
vec3 roll(vec3 v){ return v + 2. * cross(turn.xyz, cross(turn.xyz, v) + turn.w * v); }
float wide(float y){ return .9 + .15 * sin(min(1.25, y / ${WALL.toFixed(4)}) * 1.35); }
void shaped(out vec3 w, out vec3 m){
  if (kind == 0) { w = roll(p) * at.w + at.xyz; m = roll(n); return; }
  if (kind == 1) {
    w = p; m = n;
    float back = max(0., head - q);
    float free = loose * exp(-back * 1.5);
    w.xz *= 1. + free * .24;
    w.y += free * .07 - loose * .03 * exp(-back * .5);
    return;
  }
  float a = n.x * ${(TAU / STAKES).toFixed(6)};
  float s = max(0., p.y - ${WALL.toFixed(4)});
  float f = smoothstep(0., 1., fold * 2. - n.x / ${STAKES}.);
  const float bend = .449;
  float k = max(f * 3.14159 / bend, 1e-3);
  float s1 = min(s, bend), s2 = s - s1;
  float turned = k * s1;
  float side = (1. - cos(turned)) / k + sin(turned) * s2;
  float high = sin(turned) / k + cos(turned) * s2;
  float lean = (1. - f) * s * s;
  side += lean * .22 * sin(n.x * 5.1);
  float r = wide(min(p.y, ${WALL.toFixed(4)})) + f * .052 * smoothstep(0., bend, s) + lean * (.16 + .1 * sin(n.x * 3.3)) + p.z;
  vec3 o = vec3(cos(a), 0., sin(a)), t = vec3(-sin(a), 0., cos(a));
  vec3 across = cos(turned) * t - sin(turned) * vec3(0., 1., 0.);
  w = o * r + t * side + vec3(0., min(p.y, ${WALL.toFixed(4)}) + high, 0.) + across * p.x;
  w.xz += sway * s * s * 1.6 * (1. - f);
  m = across * n.y + o * n.z;
}`;
const vert = `${common}${shape}
uniform mat4 cam, lamp; out vec3 w, m, col, sh; out float along;
void main(){ shaped(w, m); col = c; along = q; vec4 l = lamp * vec4(w + m * .012, 1.); sh = l.xyz * .5 + .5; gl_Position = cam * vec4(w, 1.); }`;
const lookup = `
uniform sampler2DShadow dark;
float lit(vec3 s, float spread){
  if (any(lessThan(s.xy, vec2(0.))) || any(greaterThan(s.xy, vec2(1.)))) return 1.;
  float t = 0.;
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) t += texture(dark, vec3(s.xy + vec2(i, j) * spread / ${LAMP}., s.z - .0025));
  return t / 9.;
}`;
const frag = `${common}${lookup}
in vec3 w, m, col, sh; in float along; uniform int kind; uniform vec3 eye, shade, bounce; out vec4 o;
void main(){
  vec3 v = normalize(eye - w), n = normalize(m);
  vec3 g = normalize(cross(dFdx(w), dFdy(w)));
  if (dot(g, v) < 0.) g = -g;
  if (dot(n, g) < 0.) n = -n;
  float d = max(dot(n, L), 0.) * mix(.12, 1., lit(sh, 1.3));
  /* Deeper in the basket there is less light. */
  float r = length(w.xz);
  float inside = smoothstep(.98, .84, r) * smoothstep(1.35, .0, w.y);
  vec3 c = col;
  if (kind == 1) c *= .95 + .07 * sin(along * 211. + w.y * 60.) * sin(along * 37.);
  vec3 lo = c * shade * (1. - .42 * inside);
  vec3 res = mix(lo, c * 1.06, smoothstep(0., .85, d));
  res += c * bounce * max(-n.y, 0.) * .3 * (1. - inside);
  vec3 h = normalize(L + v);
  float gloss = kind == 0 ? .5 : .1;
  res += pow(max(dot(n, h), 0.), kind == 0 ? 54. : 18.) * gloss * smoothstep(0., .4, d);
  o = vec4(res, 1.);
}`;
const lampVert = `${common}${shape}
uniform mat4 lamp; void main(){ vec3 w, m; shaped(w, m); gl_Position = lamp * vec4(w, 1.); }`;
const lampFrag = `${common}out vec4 o; void main(){ o = vec4(1.); }`;
const groundVert = `${common}layout(location=0) in vec2 p; uniform mat4 cam, lamp; out vec2 g; out vec3 sh;
void main(){ vec3 w = vec3(p.x * 2.6, 0., p.y * 2.3); g = w.xz; vec4 l = lamp * vec4(w, 1.); sh = l.xyz * .5 + .5; gl_Position = cam * vec4(w, 1.); }`;
const groundFrag = `${common}${lookup}
in vec2 g; in vec3 sh; uniform vec3 ink; out vec4 o;
void main(){
  float a = (1. - lit(sh, 2.6)) * .3 * smoothstep(1.52, 1.1, g.x);
  a = max(a, .34 * smoothstep(1.12, .86, length(g)));
  o = vec4(ink * a, a);
}`;

export async function makePainter(
  canvas: HTMLCanvasElement,
  tones: { shade: Rgb; bounce: Rgb; ink: Rgb },
): Promise<Painter | null> {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true });
  if (!gl) return null;
  const build = (v: string, f: string) => {
    const p = gl.createProgram();
    for (const [kind, text] of [
      [gl.VERTEX_SHADER, v],
      [gl.FRAGMENT_SHADER, f],
    ] as const) {
      const s = gl.createShader(kind);
      if (!s) continue;
      gl.shaderSource(s, text);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    const known = new Map<string, WebGLUniformLocation | null>();
    const u = (name: string) => {
      if (!known.has(name)) known.set(name, gl.getUniformLocation(p, name));
      return known.get(name) ?? null;
    };
    return { p, u };
  };
  const main = build(vert, frag);
  const deep = build(lampVert, lampFrag);
  const ground = build(groundVert, groundFrag);
  const ask = gl.getExtension("KHR_parallel_shader_compile");
  const all = [main, deep, ground];
  while (
    ask &&
    !gl.isContextLost() &&
    !all.every(({ p }) => gl.getProgramParameter(p, ask.COMPLETION_STATUS_KHR))
  )
    await new Promise((done) => setTimeout(done, 24));
  if (gl.isContextLost() || !all.every(({ p }) => gl.getProgramParameter(p, gl.LINK_STATUS)))
    return null;

  const upload = (m: Mesh) => {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, m.data, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.index, gl.STATIC_DRAW);
    for (const [slot, n, from] of [
      [0, 3, 0],
      [1, 3, 12],
      [2, 3, 24],
      [3, 1, 36],
    ]) {
      gl.enableVertexAttribArray(slot);
      gl.vertexAttribPointer(slot, n, gl.FLOAT, false, STRIDE * 4, from);
    }
    gl.bindVertexArray(null);
    return { vao, count: m.index.length };
  };
  const weaver = upload(wall());
  const ribs = upload(stakes());
  const bottom = upload(floor());
  const fruit = Object.fromEntries(
    Object.entries(produce).map(([k, p]) => [k, upload(p.mesh())]),
  ) as Record<Good, ReturnType<typeof upload>>;
  const square = gl.createVertexArray();
  gl.bindVertexArray(square);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, LAMP, LAMP);
  const map = gl.getParameter(gl.TEXTURE_BINDING_2D);
  for (const [k, v] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ])
    gl.texParameteri(gl.TEXTURE_2D, k, v);
  const second = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, second);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, map, 0);
  gl.drawBuffers([gl.NONE]);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  /* The lamp sees straight along its own direction. */
  const norm = Math.hypot(0.38, 0.95, 0.46);
  const l = [-0.38 / norm, 0.95 / norm, 0.46 / norm];
  const flat = Math.hypot(l[0], l[2]);
  const right = [l[2] / flat, 0, -l[0] / flat];
  const over = [l[1] * right[2], l[2] * right[0] - l[0] * right[2], -l[1] * right[0]];
  const lamp = new Float32Array(16);
  const reach = 2.05;
  [right, over, l].forEach((axis, i) => {
    const s = i === 2 ? -1 / 4 : 1 / reach;
    for (let k = 0; k < 3; k++) lamp[k * 4 + i] = axis[k] * s;
    lamp[12 + i] = -axis[1] * 0.7 * s;
  });
  lamp[15] = 1;

  const run = gl.useProgram.bind(gl);
  gl.enable(gl.DEPTH_TEST);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  const things = (to: typeof main, s: Scene) => {
    run(to.p);
    gl.uniformMatrix4fv(to.u("lamp"), false, lamp);
    gl.uniform1f(to.u("head"), s.head);
    gl.uniform1f(to.u("loose"), s.loose);
    gl.uniform1f(to.u("fold"), s.fold);
    gl.uniform2fv(to.u("sway"), s.sway);
    gl.uniform1i(to.u("kind"), 1);
    gl.bindVertexArray(weaver.vao);
    const steps = Math.min(ROWS * PER_ROUND, Math.round((s.head / TAU) * PER_ROUND));
    gl.drawElements(gl.TRIANGLES, steps * PER_STEP, gl.UNSIGNED_INT, 0);
    gl.uniform1i(to.u("kind"), 2);
    gl.bindVertexArray(ribs.vao);
    gl.drawElements(gl.TRIANGLES, ribs.count, gl.UNSIGNED_INT, 0);
    gl.uniform1i(to.u("kind"), 0);
    gl.uniform4f(to.u("turn"), 0, 0, 0, 1);
    gl.uniform4f(to.u("at"), 0, 0, 0, 1);
    gl.bindVertexArray(bottom.vao);
    gl.drawElements(gl.TRIANGLES, bottom.count, gl.UNSIGNED_INT, 0);
    for (const b of s.pieces) {
      gl.uniform4fv(to.u("turn"), b.turn);
      gl.uniform4f(to.u("at"), b.p[0], b.p[1], b.p[2], produce[b.id].size * b.size);
      const m = fruit[b.id];
      gl.bindVertexArray(m.vao);
      gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_INT, 0);
    }
  };

  return {
    size(w, h) {
      canvas.width = w;
      canvas.height = h;
    },
    draw(s) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, second);
      gl.viewport(0, 0, LAMP, LAMP);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      things(deep, s);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.depthMask(false);
      run(ground.p);
      gl.uniformMatrix4fv(ground.u("cam"), false, s.view.matrix);
      gl.uniformMatrix4fv(ground.u("lamp"), false, lamp);
      gl.uniform3fv(ground.u("ink"), tones.ink);
      gl.bindVertexArray(square);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.depthMask(true);
      gl.disable(gl.BLEND);

      run(main.p);
      gl.uniformMatrix4fv(main.u("cam"), false, s.view.matrix);
      gl.uniform3fv(main.u("eye"), EYE);
      gl.uniform3fv(main.u("shade"), tones.shade);
      gl.uniform3fv(main.u("bounce"), tones.bounce);
      things(main, s);
      gl.bindVertexArray(null);
    },
    end: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}
