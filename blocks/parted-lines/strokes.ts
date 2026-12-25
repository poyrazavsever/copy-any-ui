/*
 * Draws thousands of torn strokes standing in rows. The rows come in as heights in a small texture,
 * everything else (place along the row, lean, size, brightness) is worked out on the graphics card.
 */

export const POINTS = 128;
export const PAD = 80;

const vertex = `#version 300 es
precision highp float;
layout(location=0) in vec2 corner;
layout(location=1) in vec4 blade; // row, place, seed, variant
uniform sampler2D rows;
uniform vec2 size;
uniform float gap, step1, drift, span;
out vec2 uv;
out float light;
void main() {
  float row = blade.x;
  float x = mod(blade.y * step1 + blade.z * step1 * 0.7 + drift * (0.85 + 0.3 * fract(row * 0.37)), span);
  float f = x / span * ${(POINTS - 1).toFixed(1)};
  int i = int(f);
  float u = f - float(i);
  ivec2 at = ivec2(i, int(row));
  vec4 a = texelFetch(rows, at, 0);
  vec4 b = texelFetch(rows, at + ivec2(1, 0), 0);
  // height, slope and speed of the row at this place
  vec3 r = mix(a.xyz, b.xyz, u);
  float side = mod(row, 2.0) < 1.0 ? 1.0 : -1.0;
  float lean = atan(r.y) + side * 0.5 + (blade.z - 0.5) * 0.34 + clamp(r.z * 0.0011, -0.7, 0.7) * side;
  float len = gap * (1.16 + 0.42 * fract(blade.z * 7.3));
  vec2 p = corner * vec2(len * 0.29, len);
  float c = cos(lean), s = sin(lean);
  p = vec2(p.x * c - p.y * s, p.x * s + p.y * c);
  p += vec2(x - ${PAD.toFixed(1)}, r.x + (fract(blade.z * 13.7) - 0.5) * gap * 0.16);
  gl_Position = vec4(p.x / size.x * 2.0 - 1.0, 1.0 - p.y / size.y * 2.0, 0.0, 1.0);
  uv = vec2((blade.w + corner.x + 0.5) / 8.0, corner.y + 0.5);
  light = 0.76 + 0.24 * fract(blade.z * 3.1);
}`;

const fragment = `#version 300 es
precision mediump float;
uniform sampler2D ink;
uniform vec3 tint;
in vec2 uv;
in float light;
out vec4 color;
void main() {
  // red holds the stroke, alpha the stroke with its dark edge
  vec4 t = texture(ink, uv);
  color = vec4(tint * t.r * light, t.a);
}`;

/** Eight torn strokes, side by side. The numbers are fixed, so every visit gets the same ones. */
function tear() {
  const w = 64;
  const h = 256;
  const el = document.createElement("canvas");
  el.width = w * 8;
  el.height = h;
  const c = el.getContext("2d");
  if (!c) return el;
  let n = 7;
  const rnd = () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
  c.lineJoin = c.lineCap = "round";
  for (let v = 0; v < 8; v++) {
    const mid = w * (v + 0.5);
    const strands = 3;
    for (let k = 0; k < strands; k++) {
      const top = 14 + rnd() * 34 + (k ? 18 : 0);
      const end = h - 14 - rnd() * 34 - (k ? 18 : 0);
      const off = k === 0 ? 0 : (k === 1 ? -1 : 1) * (6 + rnd() * 5);
      const fat = k === 0 ? 6.5 + rnd() * 2.5 : 2.6 + rnd() * 2;
      const bend = (rnd() - 0.5) * 12;
      const left: [number, number][] = [];
      const right: [number, number][] = [];
      const steps = 22;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const y = top + (end - top) * t;
        const x = mid + off * (0.4 + 0.9 * Math.abs(t - 0.45)) + bend * Math.sin(t * Math.PI);
        const half = fat * Math.sin(Math.PI * t ** 0.8) ** 0.7;
        left.push([x - half * (0.6 + rnd() * 0.6), y + rnd() * 4]);
        right.push([x + half * (0.6 + rnd() * 0.6), y + rnd() * 4]);
      }
      c.beginPath();
      for (const [x, y] of [...left, ...right.reverse()]) c.lineTo(x, y);
      c.closePath();
      c.strokeStyle = "rgb(0 0 0 / 0.75)";
      c.lineWidth = 7;
      if (k === 0) c.stroke();
      c.fillStyle = k === 0 ? "#fff" : `rgb(${225 - k * 25} 0 0)`;
      c.fill();
    }
    // A few splits, so the light falls between the fibres.
    c.strokeStyle = "rgb(60 60 60)";
    for (let k = 0; k < 2; k++) {
      const y = 60 + rnd() * 110;
      const x = mid + (rnd() - 0.5) * 9;
      c.lineWidth = 1.4 + rnd() * 1.6;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + (rnd() - 0.5) * 7, y + 26 + rnd() * 34);
      c.stroke();
    }
  }
  return el;
}

export function createStrokes(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    powerPreference: "low-power",
  });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [kind, text] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const sh = gl.createShader(kind);
    if (!sh) return null;
    gl.shaderSource(sh, text);
    gl.compileShader(sh);
    gl.attachShader(program, sh);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  // biome-ignore lint/correctness/useHookAtTopLevel: this is WebGL, not a React hook
  gl.useProgram(program);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const u = {
    size: at("size"),
    gap: at("gap"),
    step: at("step1"),
    drift: at("drift"),
    span: at("span"),
    tint: at("tint"),
  };
  gl.uniform1i(at("rows"), 0);
  gl.uniform1i(at("ink"), 1);

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-0.5, -0.5, 0.5, -0.5, -0.5, 0.5, 0.5, 0.5]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const blades = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, blades);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0);
  gl.vertexAttribDivisor(1, 1);

  const rowTexture = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, rowTexture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);

  const ink = gl.createTexture();
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, ink);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tear());
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let count = 0;
  return {
    /** Call when the size changes: plants every stroke in its row. */
    plant(width: number, height: number, dpr: number, rows: number, gap: number, tint: number[]) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      const span = width + PAD * 2;
      const per = Math.round(span / (gap * 0.158));
      count = per * rows;
      const data = new Float32Array(count * 4);
      let seed = 41;
      for (let i = 0; i < count; i++) {
        seed = (seed * 16807) % 2147483647;
        data.set([Math.floor(i / per), i % per, seed / 2147483647, (seed >> 5) & 7], i * 4);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, blades);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(u.size, width, height);
      gl.uniform1f(u.gap, gap);
      gl.uniform1f(u.step, span / per);
      gl.uniform1f(u.span, span);
      gl.uniform3f(u.tint, tint[0], tint[1], tint[2]);
    },
    draw(heights: Float32Array, rows: number, drift: number) {
      gl.activeTexture(gl.TEXTURE0);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, POINTS, rows, 0, gl.RGBA, gl.FLOAT, heights);
      gl.uniform1f(u.drift, drift);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
    },
    dispose() {
      for (const b of [quad, blades]) gl.deleteBuffer(b);
      for (const t of [rowTexture, ink]) gl.deleteTexture(t);
      gl.deleteProgram(program);
    },
  };
}
