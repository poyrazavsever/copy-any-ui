import type { Dab } from "./stroke";

const quad = `#version 300 es
in vec4 a; in vec4 b; uniform vec2 size; out vec2 p; flat out vec4 A; flat out vec4 B;
void main() {
  vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  float m = max(a.z, b.z) + 26.;
  p = mix(min(a.xy, b.xy) - m, max(a.xy, b.xy) + m, c);
  A = a; B = b;
  gl_Position = vec4(p / size * 2. - 1., 0, 1);
}`;

// Each piece of the line writes how deep a pixel lies in the ink, and when it got wet.
const lay = `#version 300 es
precision highp float;
in vec2 p; flat in vec4 A; flat in vec4 B; out vec4 o;
void main() {
  vec2 d = B.xy - A.xy;
  float k = clamp(dot(p - A.xy, d) / max(dot(d, d), 1e-4), 0., 1.);
  float deep = mix(A.z, B.z, k) - distance(p, A.xy + d * k);
  o = vec4(deep, deep > -4. ? mix(A.w, B.w, k) : 0., 0, 1);
}`;

const page = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0, 1); }`;

const look = `#version 300 es
precision highp float;
uniform sampler2D name, own;
uniform vec2 size; uniform float dpr, now, live, scale; uniform vec3 ink; uniform vec3 tip;
out vec4 o;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
}
// Averaged over a small ring: inner corners fill up the way wet ink does.
float deep(sampler2D s, vec2 p, float ring) {
  float v = texture(s, p / size).r * 2.;
  for (int i = 0; i < 8; i++) {
    float a = float(i) * .7854;
    v += texture(s, (p + ring * vec2(cos(a), sin(a))) / size).r;
  }
  return v / 10. + ring * .06;
}
vec4 paint(sampler2D s, vec2 p, bool dries) {
  float ring = 7. * scale;
  float d = deep(s, p, ring);
  if (d < -9.) return vec4(0);
  float age = max(0., now - texture(s, p / size).g);
  // Not quite a clean edge: a brush, not a font.
  d += (noise(p * .02 / scale) - .5) * 2.4 * scale;
  float wet = exp(-age * .85);
  float cover = smoothstep(-.6, .6, d * dpr);
  if (dries) {
    float gone = smoothstep(live * .45, live, age);
    float grain = noise(p * .55) * .55 + noise(p * .07) * .45;
    d -= gone * 9. * scale;
    cover = smoothstep(-.6, .6, d * dpr) * (1. - smoothstep(grain * .75, grain * .75 + .3, gone * 1.05));
  }
  wet = max(wet, .95 * smoothstep(tip.z * 2.1, tip.z * .4, distance(p, tip.xy)) * (dries ? 0. : 1.));
  vec2 e = vec2(1.6, 0);
  vec2 g = vec2(deep(s, p + e.xy, ring) - deep(s, p - e.xy, ring), deep(s, p + e.yx, ring) - deep(s, p - e.yx, ring)) / 3.2;
  float in_ = max(0., d);
  float slope = exp(-in_ / (8. * scale)) * smoothstep(0., 3. * scale, in_);
  vec3 n = normalize(vec3(-g * slope * 1.7, 1.));
  float lamp = pow(max(0., dot(n, normalize(vec3(-.48, -.62, .62)))), 26.);
  float sky = pow(max(0., dot(n, normalize(vec3(.5, .7, .5)))), 9.) * .16;
  vec3 c = ink + wet * (lamp * vec3(1., .97, .9) * 1.05 + sky * vec3(1., .8, .35));
  return vec4(c, 1) * cover;
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, gl_FragCoord.y) / dpr;
  p.y = size.y - p.y;
  vec4 a = paint(name, p, false), b = paint(own, p, true);
  o = a + b * (1. - a.a);
}`;

/** Wet ink on WebGL2. Gives nothing back where that is not there. */
export function createInk(canvas: HTMLCanvasElement, ink: number[]) {
  const gl = canvas.getContext("webgl2", { antialias: false, premultipliedAlpha: true });
  if (
    !gl?.getExtension("EXT_color_buffer_float") &&
    !gl?.getExtension("EXT_color_buffer_half_float")
  )
    return null;

  const program = (vs: string, fs: string) => {
    const p = gl.createProgram();
    for (const [kind, src] of [
      [gl.VERTEX_SHADER, vs],
      [gl.FRAGMENT_SHADER, fs],
    ] as const) {
      const sh = gl.createShader(kind);
      if (!sh) continue;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      gl.attachShader(p, sh);
    }
    gl.linkProgram(p);
    return p;
  };
  const layer = program(quad, lay);
  const final = program(page, look);
  if (
    !gl.getProgramParameter(layer, gl.LINK_STATUS) ||
    !gl.getProgramParameter(final, gl.LINK_STATUS)
  )
    return null;
  const u = (p: WebGLProgram, n: string) => gl.getUniformLocation(p, n);

  const strip = gl.createVertexArray();
  const none = gl.createVertexArray();
  const buffer = gl.createBuffer();
  gl.bindVertexArray(strip);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  for (const [n, at] of [
    ["a", 0],
    ["b", 16],
  ] as const) {
    const loc = gl.getAttribLocation(layer, n);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 16, at);
    gl.vertexAttribDivisor(loc, 1);
  }

  let w = 1;
  let h = 1;
  let dpr = 1;
  const sheet = () => ({ tex: gl.createTexture(), fbo: gl.createFramebuffer() });
  const sheets = { name: sheet(), own: sheet() };
  const clear = (which: keyof typeof sheets) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, sheets[which].fbo);
    gl.clearBufferfv(gl.COLOR, 0, [-400, 0, 0, 1]);
  };

  return {
    clear,
    resize(cssW: number, cssH: number) {
      w = cssW;
      h = cssH;
      dpr = Math.min(2, devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      for (const k of ["name", "own"] as const) {
        gl.bindTexture(gl.TEXTURE_2D, sheets[k].tex);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RG16F,
          canvas.width,
          canvas.height,
          0,
          gl.RG,
          gl.HALF_FLOAT,
          null,
        );
        for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
          gl.texParameteri(gl.TEXTURE_2D, p, gl.LINEAR);
        for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
          gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
        gl.bindFramebuffer(gl.FRAMEBUFFER, sheets[k].fbo);
        gl.framebufferTexture2D(
          gl.FRAMEBUFFER,
          gl.COLOR_ATTACHMENT0,
          gl.TEXTURE_2D,
          sheets[k].tex,
          0,
        );
        clear(k);
      }
    },
    /** Adds the line through these points to a sheet. */
    lay(which: keyof typeof sheets, dabs: Dab[]) {
      if (dabs.length < 2) return;
      gl.bindFramebuffer(gl.FRAMEBUFFER, sheets[which].fbo);
      gl.viewport(0, 0, canvas.width, canvas.height);
      // biome-ignore lint/correctness/useHookAtTopLevel: WebGL, not React
      gl.useProgram(layer);
      gl.uniform2f(u(layer, "size"), w, h);
      gl.enable(gl.BLEND);
      gl.blendEquation(gl.MAX);
      gl.bindVertexArray(strip);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array(dabs.flatMap((d) => [d.x, d.y, d.r, d.t])),
        gl.DYNAMIC_DRAW,
      );
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, dabs.length - 1);
      gl.disable(gl.BLEND);
    },
    draw(now: number, live: number, scale: number, tip: [number, number, number]) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      // biome-ignore lint/correctness/useHookAtTopLevel: WebGL, not React
      gl.useProgram(final);
      gl.bindVertexArray(none);
      (["name", "own"] as const).forEach((k, i) => {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, sheets[k].tex);
        gl.uniform1i(u(final, k), i);
      });
      gl.activeTexture(gl.TEXTURE0);
      gl.uniform2f(u(final, "size"), w, h);
      gl.uniform1f(u(final, "dpr"), dpr);
      gl.uniform1f(u(final, "now"), now);
      gl.uniform1f(u(final, "live"), live);
      gl.uniform1f(u(final, "scale"), scale);
      gl.uniform3fv(u(final, "ink"), ink);
      gl.uniform3fv(u(final, "tip"), tip);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
