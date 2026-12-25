// Rooms inside rooms. Every room is the one before it, shrunk by STEP and set behind its far wall, so all of them
// share one far point. Walking is nothing but growing the whole world out of that point.

const STEP = 0.72;
const AHEAD = 7;

const VERT = `
attribute vec2 at;
uniform vec3 o, u, v;
uniform vec4 lens; // look right, look up, focal length, roll
uniform vec2 half_;
uniform vec3 eye;
varying vec2 uv;
varying float deep;
void main() {
  uv = at;
  vec3 p = o + u * at.x + v * at.y - eye;
  float a = lens.x, b = lens.y, r = lens.w;
  p = vec3(p.x * cos(a) + p.z * sin(a), p.y, -p.x * sin(a) + p.z * cos(a));
  p = vec3(p.x, p.y * cos(b) + p.z * sin(b), -p.y * sin(b) + p.z * cos(b));
  p.xy = vec2(p.x * cos(r) - p.y * sin(r), p.x * sin(r) + p.y * cos(r));
  deep = -p.z / lens.z;
  float n = 2.0, f = 60000.0;
  gl_Position = vec4(p.xy * lens.z / half_, (-p.z * (f + n) - 2.0 * f * n) / (f - n), -p.z);
}`;

const FRAG = `
precision highp float;
uniform vec3 wall, ink;
uniform sampler2D word;
uniform vec4 set; // margin x, margin y, how much of the wall the word fills, anchor
uniform float tone, hasWord;
varying vec2 uv;
varying float deep;
void main() {
  vec3 c = wall;
  if (hasWord > 0.5) {
    vec2 q = (uv - set.xy) / (1.0 - 2.0 * set.xy);
    q.y = (q.y - set.w) / set.z + set.w;
    float inside = step(0.0, q.x) * step(q.x, 1.0) * step(0.0, q.y) * step(q.y, 1.0);
    vec2 t = clamp(q, 0.0, 1.0);
    c = mix(wall, ink, texture2D(word, vec2(t.x, 1.0 - t.y)).a * inside);
  }
  float light = tone * mix(1.0, 0.74, clamp((deep - 1.0) / 5.0, 0.0, 1.0));
  gl_FragColor = vec4(c * light, 1.0);
}`;

type Vec = [number, number, number];
const rgb = (css: string): Vec => {
  const hex = css.replace("#", "");
  const v = Number.parseInt(hex.length === 3 ? hex.replace(/./g, "$&$&") : hex, 16);
  return [(v >> 16) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
};

export type View = { at: number; yaw: number; pitch: number; roll: number };

export class Space {
  private gl: WebGLRenderingContext;
  private loc: Record<string, WebGLUniformLocation | null> = {};
  private words: WebGLTexture[][] = [];
  private w = 1;
  private h = 1;
  private ink: Vec;
  private paper: Vec;

  constructor(
    private canvas: HTMLCanvasElement,
    ink: string,
    paper: string,
  ) {
    const gl = canvas.getContext("webgl", { antialias: true, alpha: false });
    if (!gl) throw new Error("no webgl");
    this.gl = gl;
    this.ink = rgb(ink);
    this.paper = rgb(paper);
    const prog = gl.createProgram() as WebGLProgram;
    for (const [type, src] of [
      [gl.VERTEX_SHADER, VERT],
      [gl.FRAGMENT_SHADER, FRAG],
    ] as const) {
      const sh = gl.createShader(type) as WebGLShader;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      gl.attachShader(prog, sh);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("shader");
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
    gl.useProgram(prog);
    for (const n of [
      "o",
      "u",
      "v",
      "lens",
      "half_",
      "eye",
      "wall",
      "ink",
      "word",
      "set",
      "tone",
      "hasWord",
    ])
      this.loc[n] = gl.getUniformLocation(prog, n);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(prog, 0, "at");
    gl.vertexAttribPointer(gl.getAttribLocation(prog, "at"), 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.DEPTH_TEST);
  }

  /** Each word is drawn once, pulled to the edges of its own picture. */
  setWords(rooms: string[][], font: string) {
    const { gl } = this;
    const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    this.words = rooms.map((room) =>
      room.map((word) => {
        const c = document.createElement("canvas");
        c.width = 2048;
        c.height = 1024;
        const x = c.getContext("2d") as CanvasRenderingContext2D;
        x.font = `400 700px ${font}`;
        const m = x.measureText(word);
        const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
        const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
        x.setTransform((c.width - 8) / w, 0, 0, (c.height - 8) / h, 4, 4);
        x.fillText(word, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent);
        const t = gl.createTexture() as WebGLTexture;
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.ALPHA, gl.ALPHA, gl.UNSIGNED_BYTE, c);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        if (aniso)
          gl.texParameterf(
            gl.TEXTURE_2D,
            aniso.TEXTURE_MAX_ANISOTROPY_EXT,
            gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT),
          );
        return t;
      }),
    );
  }

  resize(w: number, h: number, ratio: number) {
    this.w = w;
    this.h = h;
    // Always painted at double size: a flat picture this cheap can afford perfectly clean edges.
    const r = Math.min(Math.max(ratio, 2), 3, Math.sqrt(9_000_000 / (w * h)));
    this.canvas.width = Math.round(w * r);
    this.canvas.height = Math.round(h * r);
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  draw(from: View) {
    // Turning takes a small step into the room, so the edges of the picture stay inside it.
    const view = { ...from, at: from.at + 0.0001 + Math.hypot(from.yaw, from.pitch) * 0.6 };
    const { gl, loc, w, h } = this;
    if (!this.words.length) return;
    const size = Math.sqrt(w * h);
    const focal = size * 0.72;
    const D = size * 0.92;
    const far = D / (1 - STEP);
    gl.clearColor(...this.ink, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(loc.half_, w / 2, h / 2);
    gl.uniform4f(loc.lens, view.yaw, view.pitch, focal, view.roll);
    // Leaning towards what you look at gives the near walls their weight.
    gl.uniform3f(loc.eye, view.yaw * size * 0.22, -view.pitch * size * 0.22, focal);
    gl.uniform1i(loc.word, 0);

    const first = Math.floor(view.at);
    const quad = (
      o: Vec,
      u: Vec,
      v: Vec,
      wall: Vec,
      tone: number,
      word?: WebGLTexture,
      ink?: Vec,
      set?: number[],
    ) => {
      gl.uniform3fv(loc.o, o);
      gl.uniform3fv(loc.u, u);
      gl.uniform3fv(loc.v, v);
      gl.uniform3fv(loc.wall, wall);
      gl.uniform1f(loc.tone, tone);
      gl.uniform1f(loc.hasWord, word ? 1 : 0);
      if (word && ink && set) {
        gl.bindTexture(gl.TEXTURE_2D, word);
        gl.uniform3fv(loc.ink, ink);
        gl.uniform4fv(loc.set, set);
      }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    for (let n = first - 1; n < first + AHEAD; n++) {
      const rel = n - view.at;
      const k = STEP ** rel;
      const z0 = -far + far * k;
      const z1 = -far + far * k * STEP;
      const X = (w / 2) * k;
      const Y = (h / 2) * k;
      const x = X * STEP;
      const y = Y * STEP;
      const depth = z1 - z0;
      const odd = ((n % 2) + 2) % 2 === 1;
      const dark = odd ? this.paper : this.ink;
      const pale = odd ? this.ink : this.paper;
      const tex = this.words[((n % 4) + 4) % 4];
      const gap = Math.min(w, h) * 0.045;
      const along = gap / D;
      // The words swell to the edges of their wall as you step in, one after the other, in reading order.
      const fill = (i: number) => {
        const t = Math.min(1, Math.max(0, (1 - rel) * 1.45 - i * 0.15));
        return 0.7 + 0.3 * t * t * (3 - 2 * t);
      };
      if (n >= first) {
        quad([-X, -Y, z0], [0, 0, depth], [0, 2 * Y, 0], dark, 0.96, tex[0], pale, [
          along,
          gap / h,
          fill(0),
          0,
        ]);
        quad([-X, Y, z1], [2 * X, 0, 0], [0, 0, -depth], pale, 1, tex[1], dark, [
          gap / w,
          along,
          fill(1),
          0,
        ]);
        quad([X, -Y, z1], [0, 0, -depth], [0, 2 * Y, 0], dark, 0.96, tex[2], pale, [
          along,
          gap / h,
          fill(2),
          0,
        ]);
        quad([-X, -Y, z0], [2 * X, 0, 0], [0, 0, depth], pale, 0.93, tex[3], dark, [
          gap / w,
          along,
          fill(3),
          1,
        ]);
      }
      // The far wall, four pieces around the way through.
      quad([-X, -Y, z1], [X - x, 0, 0], [0, 2 * Y, 0], pale, 0.8);
      quad([x, -Y, z1], [X - x, 0, 0], [0, 2 * Y, 0], pale, 0.8);
      quad([-x, y, z1], [2 * x, 0, 0], [0, Y - y, 0], pale, 0.8);
      quad([-x, -Y, z1], [2 * x, 0, 0], [0, Y - y, 0], pale, 0.8);
      if (n === first + AHEAD - 1) quad([-x, -y, z1], [2 * x, 0, 0], [0, 2 * y, 0], dark, 0.8);
    }
  }
}
