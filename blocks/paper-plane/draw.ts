import { fold, STRIDE, triangles, VERTICES } from "./fold";
import { matrix, type Q4, type V3 } from "./space";

/** One sheet, somewhere between flat and flying. Places are in pixels, y counted down like the page. */
export type Sheet = {
  p: number;
  at: V3;
  turn: Q4;
  /** Pixels for a millimetre. */
  size: number;
  /** How far it floats above the page, which decides how soft its shadow is. */
  high: number;
  show: number;
};

/** Distance of the eye, in pixels. */
export const EYE = 1700;
const LIGHT: V3 = [-0.42, 0.66, 0.62];
const MAP = 1024;
const SOFT = 160;

const PLACE = `
uniform mat3 turn; uniform vec3 at; uniform float size;
vec3 world(vec3 p) { return turn * p * size + vec3(at.x, -at.y, at.z); }`;

const paperVertex = `#version 300 es
in vec3 p; in vec3 n; in vec3 t;
uniform vec2 view; uniform mat3 sun; uniform vec4 fit;
${PLACE}
out vec3 vn; out vec3 vt; out vec3 vw; out vec3 vs;
void main() {
  vec3 w = world(p);
  vn = turn * n; vt = t; vw = w;
  vs = (sun * (w - vec3(at.x, -at.y, at.z))) * fit.x * .5 + .5;
  vec2 c = vec2(w.x - view.x * .5, w.y + view.y * .5);
  float k = ${EYE.toFixed(1)} - w.z;
  gl_Position = vec4(c * 2. / view * ${EYE.toFixed(1)}, (k * 3500. - 3480000.) / 2300., k);
}`;

const paperFragment = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 vn; in vec3 vt; in vec3 vw; in vec3 vs;
uniform sampler2D print; uniform sampler2DShadow map; uniform vec3 back; uniform vec3 dusk; uniform vec2 view; uniform float show;
const vec3 L = vec3(${LIGHT.map((n) => (n / Math.hypot(...LIGHT)).toFixed(4)).join(",")});
out vec4 o;
void main() {
  vec3 eye = normalize(vec3(view.x * .5, -view.y * .5, ${EYE.toFixed(1)}) - vw);
  vec3 n = normalize(vn);
  bool front = dot(n, eye) > 0.;
  if (!front) n = -n;
  float l = dot(n, L);
  float lit = 0.;
  float r = 2.6 / ${MAP.toFixed(1)};
  float z = vs.z - .004;
  for (int i = 0; i < 9; i++) lit += texture(map, vec3(vs.xy + vec2(float(i % 3) - 1., float(i / 3) - 1.) * r, z));
  lit = lit / 9. * smoothstep(-.05, .3, l);
  vec3 c = front ? texture(print, vt.xy).rgb : back;
  if (vt.z > .5) c = mix(back, vec3(1.), .8);
  float sky = .5 + .5 * n.y;
  float level = .56 + .1 * sky + .4 * lit * (.45 + .55 * max(l, 0.));
  // Paper in shade takes some of the warm air around it.
  vec3 shade = mix(dusk, vec3(1.), clamp(level, 0., 1.));
  c *= shade;
  if (!front) c += pow(max(dot(reflect(-L, n), eye), 0.), 18.) * .1 * lit;
  o = vec4(c, 1.) * show;
}`;

const sunVertex = `#version 300 es
in vec3 p;
uniform mat3 turn; uniform mat3 sun; uniform float size; uniform vec4 fit;
void main() { gl_Position = vec4(sun * (turn * p * size) * fit.x, 1.); }`;
const nothing = `#version 300 es
precision mediump float; void main() {}`;

/* The shadow on the page: the outline, pushed aside by the light, in a small picture that is then blurred. */
const castVertex = `#version 300 es
in vec3 p;
uniform mat3 turn; uniform float size; uniform vec4 fit;
void main() { gl_Position = vec4((turn * p * size).xy * fit.x, 0., 1.); }`;
const solid = `#version 300 es
precision mediump float; out vec4 o; void main() { o = vec4(1.); }`;
const flatVertex = `#version 300 es
in vec2 q; uniform vec4 box; out vec2 uv;
void main() { uv = q * .5 + .5; gl_Position = vec4(box.xy + q * box.zw, 0., 1.); }`;
const blurFragment = `#version 300 es
precision mediump float; in vec2 uv; uniform sampler2D src; uniform vec2 by; out vec4 o;
void main() {
  float s = 0., w = 0.;
  for (int i = -6; i <= 6; i++) { float k = exp(-float(i * i) / 14.); s += texture(src, uv + by * float(i)).r * k; w += k; }
  o = vec4(s / w);
}`;
const layFragment = `#version 300 es
precision mediump float; in vec2 uv; uniform sampler2D src; uniform vec3 dusk; uniform float show; out vec4 o;
void main() { float a = texture(src, uv).r * show; o = vec4(dusk * a, a); }`;

function rgb(css: string): [number, number, number] {
  const c = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!c) return [0, 0, 0];
  c.fillStyle = css;
  c.fillRect(0, 0, 1, 1);
  const [r, g, b] = c.getImageData(0, 0, 1, 1).data;
  return [r / 255, g / 255, b / 255];
}

export type Colors = { paper: string; back: string; dusk: string; ink: string; font: string };

/** The printed side: a few address lines, nothing else. */
function printed({ paper, back, font }: Colors) {
  const c = document.createElement("canvas");
  c.width = 840;
  c.height = 1188;
  const g = c.getContext("2d");
  if (!g) return c;
  g.fillStyle = paper;
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = back;
  g.font = `400 26px ${font}`;
  ["Name", "Street", "Town", "Country"].forEach((word, i) => {
    const y = 800 + i * 84;
    g.globalAlpha = 0.9;
    g.fillText(word, 92, y - 12);
    g.globalAlpha = 0.7;
    g.fillRect(92, y, 656, 2);
  });
  return c;
}

export class Painter {
  private gl: WebGL2RenderingContext;
  private data = new Float32Array(VERTICES * STRIDE);
  private count: number;
  private use: Record<string, { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> }> =
    {};
  private mesh: WebGLVertexArrayObject;
  private quad: WebGLVertexArrayObject;
  private buffer: WebGLBuffer;
  private print: WebGLTexture;
  private sun: { frame: WebGLFramebuffer; map: WebGLTexture };
  private soft: { frame: WebGLFramebuffer; map: WebGLTexture }[];
  private turnToSun: number[];
  private back: number[];
  private dusk: number[];
  private view = [1, 1];
  private folded = Number.NaN;

  constructor(
    private canvas: HTMLCanvasElement,
    colors: Colors,
  ) {
    const gl = canvas.getContext("webgl2", { antialias: true, premultipliedAlpha: true });
    if (!gl) throw new Error("no webgl2");
    this.gl = gl;
    const build = (name: string, vertex: string, fragment: string, names: string[]) => {
      const p = gl.createProgram();
      for (const [kind, text] of [
        [gl.VERTEX_SHADER, vertex],
        [gl.FRAGMENT_SHADER, fragment],
      ] as const) {
        const s = gl.createShader(kind);
        if (!s) throw new Error("no shader");
        gl.shaderSource(s, text);
        gl.compileShader(s);
        gl.attachShader(p, s);
      }
      ["p", "n", "t"].forEach((a, i) => {
        gl.bindAttribLocation(p, i, a);
      });
      gl.bindAttribLocation(p, name === "blur" || name === "lay" ? 0 : 7, "q");
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS))
        throw new Error(gl.getProgramInfoLog(p) ?? "link");
      this.use[name] = {
        p,
        u: Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(p, n)])),
      };
    };
    const body = ["turn", "at", "size", "fit", "sun", "view"];
    build("paper", paperVertex, paperFragment, [...body, "print", "map", "back", "dusk", "show"]);
    build("sun", sunVertex, nothing, body);
    build("cast", castVertex, solid, body);
    build("blur", flatVertex, blurFragment, ["box", "src", "by"]);
    build("lay", flatVertex, layFragment, ["box", "src", "dusk", "show"]);

    this.mesh = gl.createVertexArray();
    gl.bindVertexArray(this.mesh);
    this.buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW);
    for (let i = 0; i < 3; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 3, gl.FLOAT, false, STRIDE * 4, i * 12);
    }
    const list = triangles();
    this.count = list.length;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, list, gl.STATIC_DRAW);

    this.quad = gl.createVertexArray();
    gl.bindVertexArray(this.quad);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    this.print = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.print);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, printed(colors));
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const wide = gl.getExtension("EXT_texture_filter_anisotropic");
    if (wide) gl.texParameterf(gl.TEXTURE_2D, wide.TEXTURE_MAX_ANISOTROPY_EXT, 8);

    const target = (side: number, depth: boolean) => {
      const map = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, map);
      gl.texStorage2D(gl.TEXTURE_2D, 1, depth ? gl.DEPTH_COMPONENT24 : gl.R8, side, side);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (depth)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
      const frame = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        depth ? gl.DEPTH_ATTACHMENT : gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        map,
        0,
      );
      return { frame, map };
    };
    this.sun = target(MAP, true);
    this.soft = [target(SOFT, false), target(SOFT, false)];

    // The view of the light, looking down its own z.
    const l = Math.hypot(...LIGHT);
    const [x, y, z] = LIGHT.map((n) => n / l);
    const flat = Math.hypot(x, z);
    const right = [z / flat, 0, -x / flat];
    const up = [y * right[2], z * right[0] - x * right[2], -y * right[0]];
    this.turnToSun = [right[0], up[0], -x, right[1], up[1], -y, right[2], up[2], -z];
    this.back = rgb(colors.back);
    this.dusk = rgb(colors.dusk);
  }

  fit() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    const sharp = Math.min(2, devicePixelRatio || 1);
    this.view = [w, h];
    this.canvas.width = Math.round(w * sharp);
    this.canvas.height = Math.round(h * sharp);
  }

  private start(name: string) {
    const { p, u } = this.use[name];
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
    this.gl.useProgram(p);
    return u;
  }

  draw(sheets: Sheet[]) {
    const { gl } = this;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    for (const sheet of sheets) this.sheet(sheet);
  }

  private sheet(s: Sheet) {
    const { gl } = this;
    if (s.show <= 0.001) return;
    gl.bindVertexArray(this.mesh);
    if (s.p !== this.folded) {
      fold(s.p, this.data);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.data);
      this.folded = s.p;
    }
    const turn = matrix(s.turn);
    const reach = 205 * s.size;
    const place = (u: Record<string, WebGLUniformLocation | null>, fit: number) => {
      gl.uniformMatrix3fv(u.turn, false, turn);
      gl.uniform3f(u.at, ...s.at);
      gl.uniform1f(u.size, s.size);
      gl.uniform4f(u.fit, fit, 0, 0, 0);
      gl.uniformMatrix3fv(u.sun, false, this.turnToSun);
      gl.uniform2f(u.view, this.view[0], this.view[1]);
    };
    const mesh = () => gl.drawElements(gl.TRIANGLES, this.count, gl.UNSIGNED_SHORT, 0);

    // 1. What the light can see.
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.sun.frame);
    gl.viewport(0, 0, MAP, MAP);
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    place(this.start("sun"), 1 / reach);
    mesh();

    // 2. The shadow on the page, small and blurred twice.
    gl.disable(gl.DEPTH_TEST);
    const blur = 5 + s.high * 0.34;
    const box = reach + blur * 3;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.soft[0].frame);
    gl.viewport(0, 0, SOFT, SOFT);
    gl.clear(gl.COLOR_BUFFER_BIT);
    place(this.start("cast"), 1 / box);
    mesh();
    gl.bindVertexArray(this.quad);
    const b = this.start("blur");
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(b.src, 0);
    gl.uniform4f(b.box, 0, 0, 1, 1);
    const by = blur / (box * 2) / 2.6;
    for (const [to, from, x, y] of [
      [1, 0, by, 0],
      [0, 1, 0, by],
    ]) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.soft[to].frame);
      gl.bindTexture(gl.TEXTURE_2D, this.soft[from].map);
      gl.uniform2f(b.by, x, y);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const k = EYE / (EYE - s.at[2]);
    const [w, h] = this.view;
    const x = w / 2 + (s.at[0] - w / 2) * k + s.high * 0.42;
    const y = h / 2 + (s.at[1] - h / 2) * k + s.high * 0.72;
    const lay = this.start("lay");
    gl.uniform1i(lay.src, 0);
    gl.bindTexture(gl.TEXTURE_2D, this.soft[0].map);
    gl.uniform3f(lay.dusk, this.dusk[0], this.dusk[1], this.dusk[2]);
    gl.uniform1f(lay.show, (s.show * 0.42) / (1 + s.high * 0.006));
    gl.uniform4f(
      lay.box,
      (x / w) * 2 - 1,
      1 - (y / h) * 2,
      ((box * k) / w) * 2,
      ((box * k) / h) * 2,
    );
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    // 3. The paper itself.
    gl.bindVertexArray(this.mesh);
    gl.enable(gl.DEPTH_TEST);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    const u = this.start("paper");
    place(u, 1 / reach);
    gl.uniform1i(u.print, 0);
    gl.uniform1i(u.map, 1);
    gl.bindTexture(gl.TEXTURE_2D, this.print);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.sun.map);
    gl.uniform3f(u.back, this.back[0], this.back[1], this.back[2]);
    gl.uniform3f(u.dusk, this.dusk[0], this.dusk[1], this.dusk[2]);
    gl.uniform1f(u.show, s.show);
    mesh();
    gl.activeTexture(gl.TEXTURE0);
  }

  close() {
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}
