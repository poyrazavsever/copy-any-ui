import { clothTriangles, FINE, knot, present, STRIDE, shapeCloth } from "./mesh";
import { type ShapeId, shapes } from "./shapes";

const MAP = 1536;
/** Half of what the light looks at. */
const SPAN = 4.7;
/** Where the light comes from when the present is seen from the front. */
const LIGHT = [-0.42, 0.95, 0.3];

const vertex = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec2 t; layout(location=3) in vec3 c;
uniform mat4 view; uniform mat4 sun; uniform vec4 move;
out vec3 vn; out vec2 vt; out vec3 vc; out vec3 vw; out vec3 vs;
void main() {
  vec3 w = p * move.w + move.xyz;
  vn = n; vt = t; vc = c; vw = w;
  vs = (sun * vec4(w + n * .012, 1.)).xyz * .5 + .5;
  gl_Position = view * vec4(w, 1.);
}`;

const fragment = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 vn; in vec2 vt; in vec3 vc; in vec3 vw; in vec3 vs;
uniform sampler2D print; uniform sampler2DShadow map; uniform vec3 eye; uniform vec3 back; uniform vec3 shade; uniform vec3 dusk; uniform int kind; uniform vec3 L;
out vec4 o;
float seen(float wide, float bias) {
  float s = 0.;
  for (int i = 0; i < 12; i++) {
    float r = sqrt((float(i) + .5) / 12.) * wide, a = float(i) * 2.4;
    s += texture(map, vec3(vs.xy + vec2(cos(a), sin(a)) * r, vs.z - bias));
  }
  return s / 12.;
}
void main() {
  if (kind == 2) {
    float d = length(vw.xz);
    float a = (1. - seen(.011, .003)) * .36 * smoothstep(4.7, 3.4, d);
    o = vec4(shade * a, a);
    return;
  }
  vec3 e = normalize(eye - vw), n = normalize(vn);
  bool turned = dot(n, e) < 0.;
  if (turned) n = -n;
  float l = dot(n, L);
  vec3 c = vc;
  float hollow = 0.;
  if (kind == 0 || kind == 3) {
    c = turned && kind == 0 ? back : texture(print, vt).rgb;
    vec2 q = min(vt, 1. - vt) * 6.08;
    float edge = min(q.x, q.y);
    if (kind == 0) c *= 1. - .13 * smoothstep(.012, 0., abs(edge - .085));
    // The weave: two fine sets of threads.
    vec2 weave = sin(vt * 6.2832 * 330.);
    float near = clamp(1.6 - fwidth(vt.x) * 900., 0., 1.);
    c *= 1. + .035 * weave.x * weave.y * near;
    hollow = turned ? -vc.x : vc.x;
  }
  float lit = seen(.0028, .0022) * smoothstep(-.06, .22, l);
  float sky = .5 + .5 * n.y;
  float level = .5 + .15 * sky + .43 * lit * (.35 + .65 * max(l, 0.));
  level -= clamp(hollow, -.05, .2);
  // Light that comes back from the table.
  float low = (1. - sky) * smoothstep(1.6, 0., vw.y) * .16;
  vec3 tone = mix(dusk, vec3(1.), clamp(level, 0., 1.05));
  c = c * tone + c * vec3(1., .5, .3) * low;
  vec3 h = normalize(L + e);
  if (kind == 1) c += pow(max(dot(n, h), 0.), 90.) * .45 * lit * vc.z;
  else c += pow(1. - max(dot(n, e), 0.), 3.) * .07 * sky;
  o = vec4(c, 1.);
}`;

const sunVertex = `#version 300 es
layout(location=0) in vec3 p; uniform mat4 sun; uniform vec4 move;
void main() { gl_Position = sun * vec4(p * move.w + move.xyz, 1.); }`;
const nothing = `#version 300 es
precision mediump float; void main() {}`;

export type View = {
  yaw: number;
  pitch: number;
  /** Half the height of what must be seen, and the height of its middle. */
  wide: number;
  middle: number;
};
export type Scene = {
  frames: Float32Array[];
  at: number;
  /** Size of the knot and of the present, 1 is the real one. */
  knot: number;
  gift: number;
  shape: ShapeId;
};
type Piece = { vao: WebGLVertexArrayObject; buffer: WebGLBuffer; count: number };

const sub = (a: number[], b: number[]) => a.map((n, i) => n - b[i]);
const cross = (a: number[], b: number[]) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (a: number[]) => {
  const l = Math.hypot(...a);
  return a.map((n) => n / l);
};
const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** A camera at `eye` that looks at `to`; `lens` is 1 / tan(half the angle), 0 means without perspective. */
function look(eye: number[], to: number[], lens: number, near: number, far: number, span = 1) {
  const z = unit(sub(eye, to));
  const x = unit(cross([0, 1, 0], z));
  const y = cross(z, x);
  const [dx, dy, dz] = [-dot(x, eye), -dot(y, eye), -dot(z, eye)];
  if (!lens) {
    const [k, d] = [1 / span, 2 / (far - near)];
    return [
      ...[x[0] * k, y[0] * k, -z[0] * d, 0, x[1] * k, y[1] * k, -z[1] * d, 0],
      ...[
        x[2] * k,
        y[2] * k,
        -z[2] * d,
        0,
        dx * k,
        dy * k,
        -dz * d - (far + near) / (far - near),
        1,
      ],
    ];
  }
  const [a, b] = [(far + near) / (near - far), (2 * far * near) / (near - far)];
  return [
    ...[x[0] * lens, y[0] * lens, z[0] * a, -z[0], x[1] * lens, y[1] * lens, z[1] * a, -z[1]],
    ...[x[2] * lens, y[2] * lens, z[2] * a, -z[2], dx * lens, dy * lens, dz * a + b, -dz],
  ];
}

export class Painter {
  private gl: WebGL2RenderingContext;
  private main: WebGLProgram;
  private sun: WebGLProgram;
  private at: Record<string, WebGLUniformLocation | null> = {};
  private atSun: Record<string, WebGLUniformLocation | null> = {};
  private cloth: Piece;
  private knots: Piece[];
  private floor: Piece;
  private presents = new Map<ShapeId, Piece>();
  private data = new Float32Array(FINE * STRIDE);
  private print: WebGLTexture;
  private map: WebGLTexture;
  private frame: WebGLFramebuffer;
  private back = [1, 1, 1];

  constructor(
    private canvas: HTMLCanvasElement,
    private colors: Record<string, number[]>,
  ) {
    const gl = canvas.getContext("webgl2", { antialias: true, premultipliedAlpha: true });
    if (!gl) throw new Error("no webgl2");
    this.gl = gl;
    const build = (texts: [string, string]) => {
      const program = gl.createProgram();
      [gl.VERTEX_SHADER, gl.FRAGMENT_SHADER].forEach((type, i) => {
        const shader = gl.createShader(type);
        if (!shader) throw new Error("no shader");
        gl.shaderSource(shader, texts[i]);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
      });
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS))
        throw new Error(gl.getProgramInfoLog(program) ?? "link");
      return program;
    };
    this.main = build([vertex, fragment]);
    this.sun = build([sunVertex, nothing]);
    for (const n of [
      "view",
      "sun",
      "move",
      "print",
      "map",
      "eye",
      "back",
      "shade",
      "dusk",
      "kind",
      "L",
    ])
      this.at[n] = gl.getUniformLocation(this.main, n);
    for (const n of ["sun", "move"]) this.atSun[n] = gl.getUniformLocation(this.sun, n);

    this.cloth = this.piece(this.data, clothTriangles(), gl.DYNAMIC_DRAW);
    this.knots = knot().map((k) => this.piece(k.data, k.list));
    const corners = [-1, -1, 1, -1, 1, 1, -1, 1];
    const plate = new Float32Array(4 * STRIDE);
    for (let i = 0; i < 4; i++)
      plate.set([corners[i * 2] * 5, 0, corners[i * 2 + 1] * 5, 0, 1, 0], i * STRIDE);
    this.floor = this.piece(plate, new Uint16Array([0, 1, 2, 0, 2, 3]));

    this.print = gl.createTexture();
    this.map = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.map);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, MAP, MAP);
    for (const [name, value] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, name, value);
    this.frame = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.map, 0);
    gl.enable(gl.DEPTH_TEST);
  }

  private piece(data: Float32Array, list: Uint16Array, use?: number): Piece {
    const { gl } = this;
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, use ?? gl.STATIC_DRAW);
    [3, 3, 2, 3].forEach((size, i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, size, gl.FLOAT, false, STRIDE * 4, [0, 12, 24, 32][i]);
    });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, list, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return { vao, buffer, count: list.length };
  }

  /** Puts another print on the cloth. */
  dress(picture: HTMLCanvasElement, back: number[]) {
    const { gl } = this;
    gl.bindTexture(gl.TEXTURE_2D, this.print);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
    if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    this.back = back;
  }

  draw(scene: Scene, view: View) {
    const { gl, canvas } = this;
    shapeCloth(scene.frames, scene.at, this.data);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.cloth.buffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.data);
    let gift = this.presents.get(scene.shape);
    if (!gift) {
      const { data, list } = present(scene.shape, this.colors);
      gift = this.piece(data, list);
      this.presents.set(scene.shape, gift);
    }
    /* The present turns, the lamp stays where it is for the person looking. */
    const [s, c] = [Math.sin(view.yaw), Math.cos(view.yaw)];
    const lamp = unit([LIGHT[0] * c + LIGHT[2] * s, LIGHT[1], LIGHT[2] * c - LIGHT[0] * s]);
    const light = look(
      lamp.map((n) => n * 10),
      [0, 0, 0],
      0,
      2,
      18,
      SPAN,
    );
    const still = [0, 0, 0, 1];
    const tied = [
      0,
      shapes[scene.shape].knot + 0.06,
      0,
      scene.knot * (scene.shape === "bottle" ? 0.72 : 1.08),
    ];
    const parts: [Piece, number[], number][] = [[this.cloth, still, 0]];
    // Once the sides are up nothing of it can be seen any more.
    if (scene.at < 0.8) parts.push([gift, [0, 0.03, 0, scene.gift], 1]);
    if (scene.knot > 0.02) for (const k of this.knots) parts.push([k, tied, 3]);

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.frame);
    gl.viewport(0, 0, MAP, MAP);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.BLEND);
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
    gl.useProgram(this.sun);
    gl.uniformMatrix4fv(this.atSun.sun, false, light);
    for (const [piece, move] of parts) {
      gl.uniform4fv(this.atSun.move, move);
      gl.bindVertexArray(piece.vao);
      gl.drawElements(gl.TRIANGLES, piece.count, gl.UNSIGNED_SHORT, 0);
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const lens = 4.2;
    const away = view.wide * lens;
    const to = [0, view.middle, 0];
    const eye = [
      Math.sin(view.yaw) * Math.cos(view.pitch) * away,
      view.middle + Math.sin(view.pitch) * away,
      Math.cos(view.yaw) * Math.cos(view.pitch) * away,
    ];
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
    gl.useProgram(this.main);
    const { at } = this;
    gl.uniformMatrix4fv(at.view, false, look(eye, to, lens, away - 6, away + 6));
    gl.uniformMatrix4fv(at.sun, false, light);
    gl.uniform3fv(at.L, lamp);
    gl.uniform3fv(at.eye, eye);
    gl.uniform3fv(at.back, this.back);
    gl.uniform3fv(at.shade, this.colors.shade);
    gl.uniform3fv(at.dusk, this.colors.dusk);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.print);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.map);
    gl.uniform1i(at.print, 0);
    gl.uniform1i(at.map, 1);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    for (const [piece, move, kind] of [[this.floor, still, 2] as const, ...parts]) {
      gl.uniform4fv(at.move, move);
      gl.uniform1i(at.kind, kind);
      gl.bindVertexArray(piece.vao);
      gl.drawElements(gl.TRIANGLES, piece.count, gl.UNSIGNED_SHORT, 0);
      gl.depthMask(true);
    }
    gl.activeTexture(gl.TEXTURE0);
  }

  close() {
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}
