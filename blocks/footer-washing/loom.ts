import { type Cloth, COLS, ROWS } from "./cloth";
import type { Garment } from "./garments";

/* Draws the cloths with WebGL: a finer net laid over the points, shaded by its folds. */

const FINE = 2;
const W = COLS * FINE + 1;
const H = ROWS * FINE + 1;

const vert = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec2 u;
uniform vec4 place; uniform vec2 size;
out vec3 nn; out vec2 uv; out float z;
void main(){
  vec2 q = place.xy + p.xy * place.z;
  float d = p.z * place.z;
  q = size * .5 + (q - size * .5) * (1. + d / 1600.);
  nn = n; uv = u; z = p.z;
  gl_Position = vec4(q.x / size.x * 2. - 1., 1. - q.y / size.y * 2., -d / 900., 1.);
}`;
const frag = `#version 300 es
precision highp float;
in vec3 nn; in vec2 uv; in float z;
uniform sampler2D tex; uniform vec3 shade;
out vec4 o;
const vec3 L = normalize(vec3(-.55, -.5, .72));
void main(){
  vec4 t = texture(tex, uv);
  if (t.a < .01) discard;
  vec3 n = normalize(nn);
  float d = dot(n, L);
  /* Thin cloth against the sky: what is turned away still glows a little. */
  float lit = .5 + .5 * d;
  vec3 c = t.rgb / t.a;
  vec3 dark = c * shade;
  if (n.z < 0.) lit = 1. - lit * .6;
  c = mix(dark, c, smoothstep(.34, .84, lit));
  c += smoothstep(.9, 1., lit) * .05;
  c = mix(c, c * shade * 1.06, step(n.z, 0.) * .3);
  o = vec4(c * t.a, t.a);
}`;

/** The drawing of a garment on a sheet that can be laid over the net. */
function sheet(g: Garment, tone: (name: string) => string, scale: number) {
  const c = document.createElement("canvas");
  c.width = Math.round(g.w * scale);
  c.height = Math.round(g.h * scale);
  const pen = c.getContext("2d");
  if (!pen) return c;
  pen.scale(c.width / g.w, c.height / g.h);
  for (const l of g.layers) {
    const p = new Path2D(l.d);
    pen.globalAlpha = l.alpha ?? 1;
    if (l.line) {
      pen.strokeStyle = tone(l.tone);
      pen.lineWidth = l.line;
      pen.setLineDash(l.dash ?? []);
      pen.stroke(p);
    } else {
      pen.fillStyle = tone(l.tone);
      pen.fill(p);
    }
  }
  return c;
}

export function makeLoom(
  canvas: HTMLCanvasElement,
  cloths: Cloth[],
  tone: (name: string) => string,
  shade: [number, number, number],
) {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [kind, text] of [
    [gl.VERTEX_SHADER, vert],
    [gl.FRAGMENT_SHADER, frag],
  ] as const) {
    const s = gl.createShader(kind);
    if (!s) return null;
    gl.shaderSource(s, text);
    gl.compileShader(s);
    gl.attachShader(program, s);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  const place = gl.getUniformLocation(program, "place");
  const size = gl.getUniformLocation(program, "size");
  const tint = gl.getUniformLocation(program, "shade");
  const run = gl.useProgram.bind(gl);

  const faces = new Uint16Array((W - 1) * (H - 1) * 6);
  let q = 0;
  for (let j = 0; j < H - 1; j++)
    for (let i = 0; i < W - 1; i++) {
      const a = j * W + i;
      faces.set([a, a + 1, a + W, a + 1, a + W + 1, a + W], q);
      q += 6;
    }
  const index = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, faces, gl.STATIC_DRAW);

  const points = new Float32Array(W * H * 8);
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) points.set([i / (W - 1), j / (H - 1)], (j * W + i) * 8 + 6);

  const pieces = cloths.map((cloth) => {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const data = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, data);
    gl.bufferData(gl.ARRAY_BUFFER, points, gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index);
    for (const [slot, n, from] of [
      [0, 3, 0],
      [1, 3, 12],
      [2, 2, 24],
    ]) {
      gl.enableVertexAttribArray(slot);
      gl.vertexAttribPointer(slot, n, gl.FLOAT, false, 32, from);
    }
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet(cloth.g, tone, 2.6));
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return { cloth, vao, data, tex };
  });

  /* A smooth curve through every row and column of the net. */
  const spline = (a: number, b: number, c: number, d: number, t: number) =>
    b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
  const wide = new Float32Array(W * (ROWS + 1) * 3);
  const refine = (net: Float32Array) => {
    const n = COLS + 1;
    for (let j = 0; j <= ROWS; j++)
      for (let i = 0; i < W; i++) {
        const c = Math.min(COLS - 1, Math.floor(i / FINE));
        const t = i / FINE - c;
        for (let k = 0; k < 3; k++) {
          const g = (x: number) => net[(j * n + Math.min(COLS, Math.max(0, x))) * 3 + k];
          wide[(j * W + i) * 3 + k] = spline(g(c - 1), g(c), g(c + 1), g(c + 2), t);
        }
      }
    for (let j = 0; j < H; j++) {
      const c = Math.min(ROWS - 1, Math.floor(j / FINE));
      const t = j / FINE - c;
      for (let i = 0; i < W; i++)
        for (let k = 0; k < 3; k++) {
          const g = (y: number) => wide[(Math.min(ROWS, Math.max(0, y)) * W + i) * 3 + k];
          points[(j * W + i) * 8 + k] = spline(g(c - 1), g(c), g(c + 1), g(c + 2), t);
        }
    }
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++) {
        const o = (j * W + i) * 8;
        const l = (j * W + Math.max(0, i - 1)) * 8;
        const r = (j * W + Math.min(W - 1, i + 1)) * 8;
        const u = (Math.max(0, j - 1) * W + i) * 8;
        const d = (Math.min(H - 1, j + 1) * W + i) * 8;
        const [ax, ay, az] = [0, 1, 2].map((k) => points[r + k] - points[l + k]);
        const [bx, by, bz] = [0, 1, 2].map((k) => points[d + k] - points[u + k]);
        points[o + 3] = ay * bz - az * by;
        points[o + 4] = az * bx - ax * bz;
        points[o + 5] = ax * by - ay * bx;
      }
  };

  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  return {
    draw(spots: { x: number; y: number; scale: number }[], w: number, h: number) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      run(program);
      gl.uniform2f(size, w, h);
      gl.uniform3fv(tint, shade);
      pieces.forEach((p, i) => {
        refine(p.cloth.now);
        gl.bindVertexArray(p.vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, p.data);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, points);
        gl.bindTexture(gl.TEXTURE_2D, p.tex);
        gl.uniform4f(place, spots[i].x, spots[i].y, spots[i].scale, 0);
        gl.drawElements(gl.TRIANGLES, faces.length, gl.UNSIGNED_SHORT, 0);
      });
      gl.bindVertexArray(null);
    },
    end: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}
