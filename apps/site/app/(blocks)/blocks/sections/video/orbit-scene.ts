/** The WebGL side of the film orbit: ten bent frames spiralling out of a point of light. */

export interface SceneFilm {
  file: string;
  name: string;
  /** Vertical centre of the crop, 0 to 1. */
  focus: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
  roll: number;
}

const TURN = (400 / 180) * Math.PI; // how far the spiral winds from the light to the camera
const END = (-116 / 180) * Math.PI; // where the nearest frame leaves the screen: up and left
const ASPECT = 1.44;
/** The slot whose film names the title when nothing is hovered: large, left of the light. */
export const PRIME = 0.885;

const CARD_VS = `#version 300 es
precision highp float;
layout(location=0) in vec2 a;
uniform vec2 uView, uCentre; uniform float uSize, uRoll, uTilt, uAngle, uBend;
out vec2 vUv; out float vLit;
void main(){
  vUv = a*.5+.5;
  vec2 q = a*vec2(.5, .5/${ASPECT.toFixed(2)});
  // bend round a vertical cylinder, hollow side towards the light
  float t = q.x*uBend;
  vec3 p = vec3(sin(t)/uBend, q.y, (1.-cos(t))/uBend);
  vec3 n = vec3(-sin(t), 0., cos(t));
  float c = cos(uRoll), s = sin(uRoll);
  mat2 r = mat2(c, s, -s, c);
  p.xy = r*p.xy; n.xy = r*n.xy;
  // tip the outer edge towards the camera, like the wall of a tunnel
  vec2 o = vec2(cos(uAngle), sin(uAngle));
  float along = dot(p.xy, o), nd = dot(n.xy, o);
  float ct = cos(uTilt), st = sin(uTilt);
  p.xy += o*(along*ct - p.z*st - along); p.z = along*st + p.z*ct;
  n.xy += o*(nd*ct - n.z*st - nd); n.z = nd*st + n.z*ct;
  vLit = clamp(dot(normalize(n), normalize(vec3(-o, .9))), 0., 1.);
  vec2 px = uCentre + p.xy*uSize/(1. - p.z*.62);
  gl_Position = vec4(px.x/uView.x*2.-1., 1.-px.y/uView.y*2., 0., 1.);
}`;

const CARD_FS = `#version 300 es
precision highp float;
in vec2 vUv; in float vLit; out vec4 o;
uniform sampler2D uTex; uniform float uAlpha, uShade;
void main(){
  vec2 p = (vUv-.5)*vec2(${ASPECT.toFixed(2)}, 1.);
  vec2 b = vec2(${(ASPECT / 2).toFixed(3)}, .5) - .045;
  float d = length(max(abs(p)-b, 0.)) - .045;
  float w = fwidth(d);
  float a = (1.-smoothstep(-w, w*.2, d))*uAlpha;
  vec3 c = texture(uTex, vUv).rgb * uShade * (.62+.46*vLit);
  o = vec4(c*a, a);
}`;

const GLOW_VS = `#version 300 es
layout(location=0) in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;

const GLOW_FS = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 uView, uLight; uniform float uDpr, uTime, uBase, uBloom; uniform vec3 uTint;
float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float rays(float a){
  float v = 0.;
  v += pow(.5+.5*cos(a*3.+1.1), 60.)*.9;
  v += pow(.5+.5*cos(a*4.-.7), 90.)*.7;
  v += pow(.5+.5*cos(a*5.+2.3), 40.)*.35;
  return v;
}
void main(){
  vec2 f = vec2(gl_FragCoord.x, uView.y*uDpr - gl_FragCoord.y)/uDpr;
  vec2 d = (f-uLight)/uBase;
  float r = length(d), a = atan(d.y, d.x);
  float breathe = 1.+.05*sin(uTime*.9);
  float core = exp(-r*r*6500./breathe)*1.25;
  float halo = exp(-r*34.)*.62*breathe;
  float v;
  if (uBloom > .5) v = core*.8 + halo*.45;
  else {
    float beam = rays(a+uTime*.035)*exp(-r*5.2)*.2;
    float ring = exp(-pow((r-.17)*90., 2.))*.018 + exp(-pow((r-.27)*70., 2.))*.014 + exp(-pow((r-.4)*50., 2.))*.01;
    v = core + halo + exp(-r*7.)*.13 + beam + ring;
  }
  vec3 c = uTint*v;
  c = mix(c, vec3(1.), clamp(core*.5, 0., 1.)*.6);
  c += (hash(gl_FragCoord.xy)-.5)/200.*step(uBloom, .5);
  o = vec4(max(c, 0.), 0.);
}`;

function program(gl: WebGL2RenderingContext, vs: string, fs: string) {
  const p = gl.createProgram();
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ] as const) {
    const sh = gl.createShader(type);
    if (!sh) throw new Error("shader");
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(sh) ?? "");
    gl.attachShader(p, sh);
  }
  gl.linkProgram(p);
  const cache: Record<string, WebGLUniformLocation | null> = {};
  return {
    p,
    u: (name: string) => {
      if (!(name in cache)) cache[name] = gl.getUniformLocation(p, name);
      return cache[name] ?? null;
    },
  };
}

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const wrap = (v: number) => v - Math.floor(v);

/** One frame of film: coloured card, the still, and its name set the way a poster would. */
function paintCard(
  img: HTMLImageElement,
  film: SceneFilm,
  layout: number,
  colour: string,
  ink: string,
  font: string,
) {
  const W = 1008;
  const H = 700;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  if (!g) return c;
  g.fillStyle = colour;
  g.fillRect(0, 0, W, H);
  const m = 30;
  const box =
    layout === 0
      ? { x: 128, y: m, w: W - 128 - m, h: H - m * 2 }
      : layout === 1
        ? { x: m, y: m, w: W - m * 2, h: H - m - 122 }
        : { x: m, y: m, w: W - m * 2, h: H - m * 2 };
  g.save();
  g.beginPath();
  g.roundRect(box.x, box.y, box.w, box.h, 26);
  g.clip();
  const k = Math.max(box.w / img.naturalWidth, box.h / img.naturalHeight);
  const iw = img.naturalWidth * k;
  const ih = img.naturalHeight * k;
  g.drawImage(img, box.x + (box.w - iw) / 2, box.y + (box.h - ih) * film.focus, iw, ih);
  g.restore();
  g.fillStyle = ink;
  g.textBaseline = "middle";
  if (layout === 2) return c;
  g.font = `800 78px ${font}`;
  g.letterSpacing = "-3px";
  if (layout === 0) {
    g.translate(68, H - m);
    g.rotate(-Math.PI / 2);
    g.fillText(film.name, 0, 0, H - m * 2);
  } else g.fillText(film.name, m + 4, H - 60, W - m * 2);
  return c;
}

export class OrbitScene {
  /** Spin of the spiral, in whole turns of the reel. Film i sits at slot wrap(spin - i/n). */
  spin = 0;
  hovered = -1;
  hidden = -1;
  private lift: number[];
  private dim = 0;
  private ready: number[];
  private intro = 0;
  private gl: WebGL2RenderingContext;
  private card: ReturnType<typeof program>;
  private glow: ReturnType<typeof program>;
  private tex: (WebGLTexture | null)[] = [];
  private grid: WebGLVertexArrayObject | null;
  private quad: WebGLVertexArrayObject | null;
  private count = 0;
  private view = { w: 1, h: 1, dpr: 1 };
  private tint: [number, number, number] = [1, 1, 1];

  constructor(
    private canvas: HTMLCanvasElement,
    private n: number,
  ) {
    const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
    if (!gl) throw new Error("no webgl2");
    this.gl = gl;
    this.lift = Array(n).fill(0);
    this.ready = Array(n).fill(0);
    this.card = program(gl, CARD_VS, CARD_FS);
    this.glow = program(gl, GLOW_VS, GLOW_FS);
    const strip: number[] = [];
    const N = 24;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * 2 - 1;
      const b = ((i + 1) / N) * 2 - 1;
      strip.push(a, -1, b, -1, a, 1, a, 1, b, -1, b, 1);
    }
    this.count = strip.length / 2;
    this.grid = this.buffer(strip);
    this.quad = this.buffer([-1, -1, 3, -1, -1, 3]);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  private buffer(data: number[]) {
    const { gl } = this;
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    return vao;
  }

  setLight(css: string) {
    const g = document.createElement("canvas").getContext("2d");
    if (!g) return;
    g.fillStyle = css;
    g.fillRect(0, 0, 1, 1);
    const [r = 255, gg = 255, b = 255] = g.getImageData(0, 0, 1, 1).data;
    this.tint = [r / 255, gg / 255, b / 255];
  }

  setCard(i: number, img: HTMLImageElement, film: SceneFilm, look: [string, string, string]) {
    const { gl } = this;
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    const source = paintCard(img, film, [0, 1, 2, 0, 1][i % 5] ?? 0, ...look);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const ani = gl.getExtension("EXT_texture_filter_anisotropic");
    if (ani) gl.texParameterf(gl.TEXTURE_2D, ani.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    this.tex[i] = t;
  }

  resize() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    const dpr = Math.min(2, devicePixelRatio || 1);
    this.view = { w, h, dpr };
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
  }

  /** The length everything is sized from: the width, but taller screens may push past it. */
  private get base() {
    const { w, h } = this.view;
    return Math.min(Math.max(w, Math.min(h, w * 1.75)), h * 1.7);
  }

  get light() {
    const { w, h } = this.view;
    return w < 720 ? { x: w * 0.54, y: h * 0.42 } : { x: w * 0.535, y: h * 0.52 };
  }

  slot(i: number) {
    return wrap(this.spin - i / this.n);
  }

  nearest() {
    let best = 0;
    let gap = 9;
    for (let i = 0; i < this.n; i++) {
      const g = Math.abs(this.slot(i) - PRIME);
      if (g < gap) {
        gap = g;
        best = i;
      }
    }
    return best;
  }

  private pose(i: number) {
    const u = this.slot(i);
    const B = this.base;
    const { x: lx, y: ly } = this.light;
    const f = this.lift[i] ?? 0;
    const open = mix(0.15, 1, this.intro);
    const angle = END - (1 - u) * TURN - (1 - this.intro) * 1.5;
    const grow = smooth(0.94, 1, u);
    const radius = B * (0.076 + 0.2 * u - 0.035 * u * u + grow * 0.05) * open;
    const far = B * (0.05 + 0.1 * u + 0.125 * u ** 6 + grow * 0.05) * mix(0.4, 1, this.intro);
    const size = mix(far, Math.max(far * 1.16, B * 0.2), f);
    const out = 1 + (0.1 + (1 - u) * 0.35) * f;
    return {
      i,
      u,
      angle,
      size,
      x: lx + Math.cos(angle) * radius * out,
      y: ly + Math.sin(angle) * radius * out,
      roll: 0.2 * Math.sin(angle * 2 + 0.5) * (1 - f * 0.85),
      tilt: mix(0.62, 0.12, f),
      bend: mix(1.15, 0.45, f),
      alpha:
        smooth(0, 0.07, u) *
        (1 - smooth(0.965, 1, u)) *
        (this.ready[i] ?? 0) *
        (i === this.hidden ? 0 : 1),
      shade: mix(mix(0.2, 1, smooth(0, 0.55, u)) * (1 - this.dim * 0.5), 1.04, f),
    };
  }

  rect(i: number): Rect {
    const p = this.pose(i);
    return { x: p.x, y: p.y, w: p.size, h: p.size / ASPECT, roll: p.roll };
  }

  /** Frame under the pointer; the one already lifted keeps it while the pointer stays inside. */
  pick(x: number, y: number) {
    const inside = (i: number) => {
      const p = this.pose(i);
      if (p.alpha < 0.5) return false;
      const dx = x - p.x;
      const dy = y - p.y;
      const c = Math.cos(-p.roll);
      const s = Math.sin(-p.roll);
      return (
        Math.abs(dx * c - dy * s) < p.size * 0.5 &&
        Math.abs(dx * s + dy * c) < (p.size * 0.5) / ASPECT
      );
    };
    if (this.hovered >= 0 && inside(this.hovered)) return this.hovered;
    const order = Array.from({ length: this.n }, (_, i) => i).sort(
      (a, b) => this.slot(b) - this.slot(a),
    );
    return order.find(inside) ?? -1;
  }

  draw(dt: number, time: number, instant = false) {
    const { gl, view } = this;
    const ease = (k: number) => (instant ? 1 : 1 - Math.exp(-dt * k));
    for (let i = 0; i < this.n; i++) {
      const up = i === this.hovered ? 1 : 0;
      this.lift[i] = mix(this.lift[i] ?? 0, up, ease(up ? 9 : 6));
      if (this.tex[i]) this.ready[i] = mix(this.ready[i] ?? 0, 1, ease(5));
    }
    this.dim = mix(this.dim, this.hovered >= 0 ? 1 : 0, ease(6));
    if (this.tex.filter(Boolean).length > this.n / 2) this.intro = mix(this.intro, 1, ease(2.4));

    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    this.drawGlow(time, 0);

    const { p, u } = this.card;
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
    gl.useProgram(p);
    gl.uniform2f(u("uView"), view.w, view.h);
    gl.bindVertexArray(this.grid);
    const poses = Array.from({ length: this.n }, (_, i) => this.pose(i)).sort(
      (a, b) => a.u + (this.lift[a.i] ?? 0) * 2 - (b.u + (this.lift[b.i] ?? 0) * 2),
    );
    for (const c of poses) {
      const t = this.tex[c.i];
      if (!t || c.alpha < 0.004) continue;
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.uniform2f(u("uCentre"), c.x, c.y);
      gl.uniform1f(u("uSize"), c.size);
      gl.uniform1f(u("uRoll"), c.roll);
      gl.uniform1f(u("uTilt"), c.tilt);
      gl.uniform1f(u("uAngle"), c.angle);
      gl.uniform1f(u("uBend"), c.bend);
      gl.uniform1f(u("uAlpha"), c.alpha);
      gl.uniform1f(u("uShade"), c.shade);
      gl.drawArrays(gl.TRIANGLES, 0, this.count);
    }
    this.drawGlow(time, 1);
  }

  private drawGlow(time: number, bloom: number) {
    const { gl, view, light, glow } = this;
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
    gl.useProgram(glow.p);
    gl.uniform2f(glow.u("uView"), view.w, view.h);
    gl.uniform2f(glow.u("uLight"), light.x, light.y);
    gl.uniform1f(glow.u("uDpr"), view.dpr);
    gl.uniform1f(glow.u("uTime"), time);
    gl.uniform1f(glow.u("uBase"), this.base);
    gl.uniform1f(glow.u("uBloom"), bloom);
    gl.uniform3f(glow.u("uTint"), ...this.tint);
    gl.bindVertexArray(this.quad);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
