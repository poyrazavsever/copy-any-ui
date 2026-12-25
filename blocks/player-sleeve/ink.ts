/**
 * Letters that turn into other letters like wet ink. Each letter is stored as a distance field (how
 * far is every point from the edge). Mixing two fields gives every shape in between, with counters
 * opening and joints filling by themselves. The words at rest stay plain HTML; this canvas only
 * shows while they change.
 */
const EM = 144;
const [TW, TH] = [Math.round(EM * 1.3), Math.round(EM * 1.12)];
const BASE = Math.round(EM * 0.9);
/** Distances are measured on a drawing twice as fine, so straight edges stay straight. */
const FINE = 2;
const [FW, FH] = [TW * FINE, TH * FINE];
const FAR = 1e9;

type Spot = { char: string; x: number; y: number };
type Slot = {
  from: Float32Array;
  to: Float32Array;
  a: Spot;
  b: Spot;
  wait: number;
  k: number;
};

const soft = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

/** Squared distances along one line (Felzenszwalb and Huttenlocher). */
function line(f: Float64Array, d: Float64Array, v: Int16Array, z: Float64Array, n: number) {
  let k = 0;
  v[0] = 0;
  z[0] = -FAR;
  z[1] = FAR;
  for (let q = 1; q < n; q++) {
    let s = 0;
    do {
      const r = v[k];
      s = (f[q] - f[r] + q * q - r * r) / (2 * (q - r));
    } while (s <= z[k] && --k > -1);
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = FAR;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    d[q] = (q - v[k]) ** 2 + f[v[k]];
  }
}

function spread(grid: Float64Array) {
  const n = Math.max(FW, FH);
  const [f, d] = [new Float64Array(n), new Float64Array(n)];
  const [v, z] = [new Int16Array(n), new Float64Array(n + 1)];
  for (let x = 0; x < FW; x++) {
    for (let y = 0; y < FH; y++) f[y] = grid[y * FW + x];
    line(f, d, v, z, FH);
    for (let y = 0; y < FH; y++) grid[y * FW + x] = d[y];
  }
  for (let y = 0; y < FH; y++) {
    for (let x = 0; x < FW; x++) f[x] = grid[y * FW + x];
    line(f, d, v, z, FW);
    for (let x = 0; x < FW; x++) grid[y * FW + x] = d[x];
  }
}

/** The old letter dries to a thin line while the new one swells, and wet joints fill in between. */
const [THIN, WEB] = [19, 14];
const blend = (a: number, b: number, k: number) => {
  const [x, y] = [a - THIN * k ** 1.85, b - THIN * (1 - k) ** 1.85];
  const r = 0.01 + WEB * Math.sin(k * Math.PI);
  const h = Math.max(r - Math.abs(x - y), 0) / r;
  return Math.max(x, y) + (h * h * r) / 4;
};

const VERTEX = `#version 300 es
in vec2 p; uniform vec4 box; uniform vec2 size; out vec2 uv;
void main(){ uv = p; vec2 at = (box.xy + p * box.zw) / size * 2. - 1.; gl_Position = vec4(at.x, -at.y, 0., 1.); }`;
const FRAGMENT = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D a, b; uniform float k, scale; uniform vec3 ink;
float wet(vec2 at){
  float x = texture(a, at).r - ${THIN}. * pow(k, 1.85), y = texture(b, at).r - ${THIN}. * pow(1. - k, 1.85);
  float r = .01 + ${WEB}. * sin(k * 3.14159), h = max(r - abs(x - y), 0.) / r;
  return max(x, y) + h * h * r * .25;
}
void main(){
  float d = wet(uv);
  float v = clamp(d / max(length(vec2(dFdx(d), dFdy(d))), .3 / scale) + .5, 0., 1.);
  o = vec4(ink * v, v);
}`;

export function makeInk(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [kind, code] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(kind);
    if (!shader) return null;
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const [box, size, k, scale, color] = ["box", "size", "k", "scale", "ink"].map(at);
  gl.uniform1i(at("a"), 0);
  gl.uniform1i(at("b"), 1);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const pen = document.createElement("canvas");
  pen.width = FW;
  pen.height = FH;
  const g = pen.getContext("2d", { willReadFrequently: true });
  const known = new Map<string, Float32Array>();
  const textures: [WebGLTexture, WebGLTexture][] = [];

  const field = (char: string, font: string) => {
    const old = known.get(char);
    if (old || !g) return old ?? new Float32Array(TW * TH);
    g.clearRect(0, 0, FW, FH);
    g.font = font.replace(/[\d.]+px/, `${EM * FINE}px`);
    g.textAlign = "center";
    g.fillText(char, FW / 2, BASE * FINE);
    const alpha = g.getImageData(0, 0, FW, FH).data;
    const [inside, outside] = [new Float64Array(FW * FH), new Float64Array(FW * FH)];
    for (let i = 0; i < inside.length; i++) {
      const v = alpha[i * 4 + 3] / 255;
      outside[i] = v === 1 ? 0 : v === 0 ? FAR : Math.max(0, 0.5 - v) ** 2;
      inside[i] = v === 0 ? 0 : v === 1 ? FAR : Math.max(0, v - 0.5) ** 2;
    }
    spread(inside);
    spread(outside);
    const made = new Float32Array(TW * TH);
    for (let i = 0; i < inside.length; i++) {
      const to = ((i / FW / FINE) | 0) * TW + (((i % FW) / FINE) | 0);
      made[to] += (Math.sqrt(inside[i]) - Math.sqrt(outside[i])) / FINE ** 3;
    }
    known.set(char, made);
    return made;
  };
  const upload = (texture: WebGLTexture, data: Float32Array) => {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, TW, TH, 0, gl.RED, gl.FLOAT, data);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    for (const way of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D, way, gl.LINEAR);
  };

  let slots: Slot[] = [];
  let em = 100;

  /** Where every letter of the heading stands, in pixels of the canvas box. */
  const spots = (lines: HTMLElement[]) => {
    const home = canvas.getBoundingClientRect();
    const style = getComputedStyle(lines[0]);
    em = Number.parseFloat(style.fontSize);
    const font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    if (g) g.font = font;
    const up = g?.measureText("H").fontBoundingBoxAscent ?? em;
    const range = document.createRange();
    const found = lines.map((el) => {
      const text = el.firstChild as Text;
      return [...text.data].map((c, i): Spot => {
        range.setStart(text, i);
        range.setEnd(text, i + 1);
        const r = range.getBoundingClientRect();
        // Kerning changes the space a letter takes, not where it is drawn.
        const w = g?.measureText(c.toUpperCase()).width ?? r.width;
        return { char: c.toUpperCase(), x: r.left - home.left + w / 2, y: r.top - home.top + up };
      });
    });
    return { found, font };
  };

  return {
    /** Reads the words before they change, and after; everything in between is drawn here. */
    read: spots,
    /** Draws the letters that will be needed in quiet moments. Returns a way to stop. */
    prepare(letters: string, el: HTMLElement) {
      const style = getComputedStyle(el);
      const font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const left = [...new Set(letters.toUpperCase())];
      const next = () => {
        const char = left.pop();
        if (char) field(char, font);
        if (left.length) timer = window.setTimeout(next, 60);
      };
      let timer = window.setTimeout(next, 900);
      return () => clearTimeout(timer);
    },
    morph(before: ReturnType<typeof spots>, after: ReturnType<typeof spots>) {
      const running = slots;
      slots = [];
      let n = 0;
      after.found.forEach((now, row) => {
        const old = before.found[row] ?? [];
        for (let i = 0; i < Math.max(now.length, old.length); i++, n++) {
          const [a, b] = [old[i], now[i]];
          const goal = field((b ?? a).char, after.font);
          const thin = (v: Float32Array) => v.map((d) => d - EM * 0.13);
          const live = running[n];
          let from: Float32Array;
          let start = a ?? b;
          if (live && live.k < 1) {
            // Caught half-way: go on from the shape that is on the paper right now.
            const t = soft(Math.max(0, live.k));
            from = live.from.map((d, j) => blend(d, live.to[j], t));
            start = {
              ...live.a,
              x: live.a.x + (live.b.x - live.a.x) * t,
              y: live.a.y + (live.b.y - live.a.y) * t,
            };
          } else from = a ? field(a.char, before.font) : thin(goal);
          const slot = { from, to: b ? goal : thin(goal), a: start, b: b ?? a, k: 0, wait: n * 46 };
          if (!textures[n]) textures[n] = [gl.createTexture(), gl.createTexture()];
          upload(textures[n][0], slot.from);
          upload(textures[n][1], slot.to);
          slots.push(slot);
        }
      });
    },
    /** Draws one step; false when all letters are dry. */
    step(ms: number, ink: string) {
      const dpr = Math.min(2, devicePixelRatio || 1);
      const [w, h] = [canvas.clientWidth, canvas.clientHeight];
      const [pw, ph] = [Math.round(w * dpr), Math.round(h * dpr)];
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
      gl.viewport(0, 0, pw, ph);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(size, w, h);
      const [r, gr, b] = ink.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0];
      gl.uniform3f(color, r / 255, gr / 255, b / 255);
      const s = em / EM;
      gl.uniform1f(scale, s * dpr);
      let wet = false;
      slots.forEach((slot, i) => {
        if (slot.wait > 0) slot.wait -= ms;
        else slot.k = Math.min(1, slot.k + ms / 640);
        if (slot.k < 1) wet = true;
        const t = soft(slot.k);
        const x = slot.a.x + (slot.b.x - slot.a.x) * t;
        const y = slot.a.y + (slot.b.y - slot.a.y) * t;
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, textures[i][0]);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, textures[i][1]);
        gl.uniform1f(k, t);
        gl.uniform4f(box, x - (TW * s) / 2, y - BASE * s, TW * s, TH * s);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      });
      if (!wet) slots = [];
      return wet;
    },
    stop() {
      slots = [];
    },
  };
}
