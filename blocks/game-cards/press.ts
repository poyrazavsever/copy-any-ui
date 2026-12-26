/* Bent paper: every card is a small net that is rolled along its bend, lit, and laid over its shadow. */
import { drawn, linked } from "./ready";
import { BACK } from "./rules";
import type { Sheet } from "./table";

const place = `
uniform vec2 view, card, bend, grip;
uniform vec4 pose; /* x, y, height, angle */
uniform float flip, scale;
/* Rolls a flat point along the bend without stretching the paper. */
vec3 roll(vec2 p, out vec3 n) {
  float c = length(bend);
  n = vec3(0, 0, 1);
  vec3 o = vec3(p, 0);
  if (c > 0.00001) {
    vec2 d = bend / c;
    float s = dot(p - grip, d);
    o = vec3(p + d * (sin(c * s) / c - s), (1.0 - cos(c * s)) / c);
    n = vec3(-d * sin(c * s), cos(c * s));
  }
  float k = cos(flip), q = sin(flip);
  o = vec3(o.x * k + o.z * q, o.y, -o.x * q + o.z * k);
  n = vec3(n.x * k + n.z * q, n.y, -n.x * q + n.z * k);
  float a = cos(pose.w), b = sin(pose.w);
  o.xy = vec2(o.x * a - o.y * b, o.x * b + o.y * a);
  n.xy = vec2(n.x * a - n.y * b, n.x * b + n.y * a);
  return o * scale;
}
vec4 seen(vec3 w, float lift) {
  /* A camera straight above the table: what is higher comes closer. */
  vec2 m = view * 0.5;
  float near = 1.0 / max(0.2, 1.0 - w.z / 1500.0);
  /* A slight lean: a raised edge moves away from its shadow, so a bend shows as an arch. */
  vec2 s = m + (w.xy - lift * vec2(0.26, 0.5) - m) * near;
  return vec4(s.x / m.x - 1.0, 1.0 - s.y / m.y, 0.0, 1.0);
}`;

const cardVert = `#version 300 es
layout(location=0) in vec2 at;
${place}
out vec2 uv;
out vec3 nor;
void main() {
  uv = at;
  vec3 o = roll((at - 0.5) * card, nor);
  gl_Position = seen(vec3(pose.xy, pose.z + abs(sin(flip)) * card.x * 0.35) + o, o.z);
}`;

const cardFrag = `#version 300 es
precision highp float;
in vec2 uv;
in vec3 nor;
uniform sampler2D deck;
uniform vec2 card;
uniform float face, back;
out vec4 color;
void main() {
  vec3 n = normalize(nor);
  bool front = n.z >= 0.0;
  float cell = front ? face : back;
  vec2 p = front ? uv : vec2(1.0 - uv.x, uv.y);
  if (!front) n = -n;
  vec2 q = abs(uv - 0.5) * card - card * 0.5 + card.x * 0.062;
  float edge = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - card.x * 0.062;
  float aa = fwidth(edge) * 0.75;
  float a = 1.0 - smoothstep(-aa, aa, edge);
  vec2 inside = clamp(p, 0.004, 0.996);
  vec3 c = texture(deck, (vec2(mod(cell, 5.0), floor(cell / 5.0)) + inside) / 5.0).rgb;
  vec3 sun = normalize(vec3(-0.42, -0.62, 0.9));
  float light = dot(n, sun) / sun.z;
  c *= mix(0.5, 1.0, clamp(light, 0.0, 1.0));
  c += 0.16 * pow(max(dot(reflect(-sun, n), vec3(0, 0, 1)), 0.0), 40.0) * step(1.02, light + abs(n.x) + abs(n.y));
  /* The thin edge of the board. */
  c *= 1.0 - 0.16 * smoothstep(-1.6, 0.0, edge);
  color = vec4(c * a, a);
}`;

const shadeVert = `#version 300 es
layout(location=0) in vec2 at;
uniform vec2 view, card;
uniform vec4 pose;
uniform float flip, scale;
out vec2 p;
out float soft;
void main() {
  float lift = max(pose.z, 0.0);
  soft = 5.0 + lift * 0.34;
  vec2 half_ = card * 0.5 * scale * vec2(max(abs(cos(flip)), 0.08), 1.0);
  p = (at - 0.5) * 2.0 * (half_ + soft * 1.6);
  float a = cos(pose.w), b = sin(pose.w);
  vec2 w = pose.xy + vec2(2.0, 3.5) + lift * vec2(0.26, 0.44) + vec2(p.x * a - p.y * b, p.x * b + p.y * a);
  gl_Position = vec4(w.x / view.x * 2.0 - 1.0, 1.0 - w.y / view.y * 2.0, 0.0, 1.0);
}`;

const shadeFrag = `#version 300 es
precision highp float;
in vec2 p;
in float soft;
uniform vec2 card;
uniform vec4 pose;
uniform float flip, scale;
uniform vec3 dark;
out vec4 color;
void main() {
  vec2 half_ = card * 0.5 * scale * vec2(max(abs(cos(flip)), 0.08), 1.0);
  vec2 q = abs(p) - half_ + 10.0;
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 10.0;
  float a = smoothstep(soft, -soft, d) * (0.42 / (1.0 + max(pose.z, 0.0) * 0.011));
  color = vec4(dark * a, a);
}`;

const COLS = 14;
const ROWS = 18;

export async function makePress(canvas: HTMLCanvasElement, picture: string) {
  const found = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
  });
  if (!found) return null;
  const gl = found;
  const build = (vs: string, fs: string) => {
    const p = gl.createProgram();
    for (const [type, text] of [
      [gl.VERTEX_SHADER, vs],
      [gl.FRAGMENT_SHADER, fs],
    ] as const) {
      const s = gl.createShader(type);
      if (!s) continue;
      gl.shaderSource(s, text);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    return p;
  };
  const paper = build(cardVert, cardFrag);
  const shade = build(shadeVert, shadeFrag);
  const image = new Image();
  image.src = picture;
  try {
    await image.decode();
  } catch {
    return null;
  }
  if (!(await linked(gl, [paper, shade]))) return null;

  const deck = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, deck);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
  if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 4);

  const points: number[] = [];
  const index: number[] = [];
  for (let y = 0; y <= ROWS; y++) for (let x = 0; x <= COLS; x++) points.push(x / COLS, y / ROWS);
  for (let y = 0; y < ROWS; y++)
    for (let x = 0; x < COLS; x++) {
      const n = y * (COLS + 1) + x;
      index.push(n, n + 1, n + COLS + 1, n + 1, n + COLS + 2, n + COLS + 1);
    }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const spots = [paper, shade].map((p) => {
    const l: Record<string, WebGLUniformLocation | null> = {};
    for (const n of [
      "view",
      "card",
      "bend",
      "grip",
      "pose",
      "flip",
      "scale",
      "face",
      "back",
      "dark",
    ])
      l[n] = gl.getUniformLocation(p, n);
    return l;
  });
  const enter = (p: WebGLProgram) => gl.useProgram.call(gl, p);

  return {
    ready: true,
    resize(w: number, h: number) {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    },
    draw(list: Sheet[], size: { w: number; h: number; cw: number; ch: number }) {
      if (gl.isContextLost()) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      for (const c of list) {
        [shade, paper].forEach((p, k) => {
          /* In a pile only the lowest card throws a shadow worth drawing. */
          if (k === 0 && c.item.zone === "pile" && c.item.i > 0 && !c.flight) return;
          const l = spots[k ? 0 : 1];
          enter(p);
          gl.uniform2f(l.view, size.w, size.h);
          gl.uniform2f(l.card, size.cw, size.ch);
          gl.uniform4f(l.pose, c.x, c.y, c.z, c.a);
          gl.uniform1f(l.flip, c.f);
          gl.uniform1f(l.scale, c.s);
          if (k) {
            gl.uniform2f(l.bend, c.bx / size.cw, c.by / size.cw);
            gl.uniform2f(l.grip, c.gx * 0.4, c.gy * 0.4);
            gl.uniform1f(l.face, c.item.card);
            gl.uniform1f(l.back, BACK);
          } else gl.uniform3f(l.dark, 0.13, 0.06, 0.36);
          gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0);
        });
      }
    },
    shown: () => drawn(gl),
    stop() {
      gl.deleteTexture(deck);
    },
  };
}

export type Press = NonNullable<Awaited<ReturnType<typeof makePress>>>;
