/*
 * Light behind a cloth. First the lamp and the weave, then every dyed piece takes its colour out of
 * the light: two pieces on top of each other are darker, as with real leather. A piece that stands
 * away from the cloth is looked up through a wider and wider disc, which is what a shadow does.
 */
import { PAD, type PartId, parts, partUrl, sizeOf } from "./parts";
import { type Item, VIEW } from "./set";
import type { Painter } from "./theatre";

const light = `
uniform vec3 lamp;
uniform float dawn, flicker;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y);
}
vec3 cloth(vec2 p) {
  float d = length((p - vec2(700., 330.)) * vec2(.72, 1.));
  vec3 c = mix(vec3(1., .955, .875), vec3(1., .80, .565), smoothstep(40., 700., d));
  c = mix(c, vec3(.93, .60, .40), smoothstep(560., 1250., d) * .8);
  c = mix(c, mix(vec3(1., .90, .84), vec3(1., .74, .66), smoothstep(100., 1000., d)), dawn);
  float g = length(p - lamp.xy);
  c = mix(c, vec3(1., .975, .90), .85 * exp(-g * g / 30000.) * flicker);
  float fold = noise(vec2(p.x * .006 + p.y * .0015, p.y * .0012)) - .5;
  return c * (1. + fold * .07);
}`;

const quadVertex = `#version 300 es
in vec2 a;
uniform vec4 m;
uniform vec2 o, box;
uniform vec4 view;
out vec2 uv;
out vec2 world;
void main() {
  uv = a;
  vec2 p = a * box - ${PAD}.;
  world = vec2(m.x * p.x + m.z * p.y, m.y * p.x + m.w * p.y) + o;
  vec2 q = world * view.xy + view.zw;
  gl_Position = vec4(q.x * 2. - 1., 1. - q.y * 2., 0., 1.);
}`;

const pieceFragment = `#version 300 es
precision highp float;
in vec2 uv;
in vec2 world;
uniform sampler2D dye;
uniform vec2 box;
uniform float z, alpha, texel, knock;
out vec4 ink;
${light}
void main() {
  float r = z * 34. + .1;
  float lod = max(0., log2(r * texel * .62));
  vec4 c = vec4(0.);
  for (int i = 0; i < 14; i++) {
    float t = (float(i) + .5) / 14.;
    float a = float(i) * 2.39996;
    c += textureLod(dye, uv + vec2(cos(a), sin(a)) * sqrt(t) * r / box, lod);
  }
  c /= 14.;
  float k = alpha * (1. - .3 * smoothstep(0., 1., z));
  if (knock > 0.) { float a = c.a * knock * alpha; ink = vec4(cloth(world) * a, a); return; }
  ink = vec4(vec3(1. - c.a * k) + c.rgb * k, 1.);
}`;

const fullVertex = `#version 300 es
in vec2 a;
uniform vec4 view;
out vec2 world;
void main() {
  gl_Position = vec4(a.x * 2. - 1., 1. - a.y * 2., 0., 1.);
  world = (a - view.zw) / view.xy;
}`;

const clothFragment = `#version 300 es
precision highp float;
in vec2 world;
out vec4 ink;
${light}
void main() { ink = vec4(cloth(world), 1.); }`;

const weaveFragment = `#version 300 es
precision highp float;
in vec2 world;
uniform float fine;
out vec4 ink;
${light}
void main() {
  vec2 p = world / fine;
  float warp = sin(p.x * 1.571) * sin(p.y * .785) + sin(p.y * 1.571) * sin(p.x * .785);
  float slub = noise(vec2(world.x * .02, world.y * .55)) + noise(vec2(world.x * .55, world.y * .02));
  ink = vec4(vec3(1. - 0.018 * warp - .034 * (slub - 1.)) * vec3(.985, .98, .975), 1.);
}`;

const rodVertex = `#version 300 es
in vec2 a;
uniform vec4 ends;
uniform vec4 view;
uniform float z;
out vec2 p;
out float soft;
void main() {
  vec2 d = ends.zw - ends.xy;
  vec2 n = normalize(vec2(-d.y, d.x));
  soft = 1.2 + (z + a.y * .55) * 26.;
  float w = 3. + soft;
  p = vec2((a.x * 2. - 1.) * w, a.y);
  vec2 q = (ends.xy + d * a.y + n * p.x) * view.xy + view.zw;
  gl_Position = vec4(q.x * 2. - 1., 1. - q.y * 2., 0., 1.);
}`;

const rodFragment = `#version 300 es
precision highp float;
in vec2 p;
in float soft;
out vec4 ink;
void main() {
  float a = smoothstep(3. + soft, max(0., 3. - soft), abs(p.x)) * min(1., 5. / soft) * .62;
  a *= smoothstep(0., .02, p.y) * smoothstep(1., .3, p.y);
  ink = vec4(mix(vec3(1.), vec3(.26, .12, .2), a), 1.);
}`;

const soon = () => new Promise((done) => setTimeout(done, 24));

/** Resolves to a painter once everything is loaded, or to null if the drawing should stay. */
export async function glPainter(
  canvas: HTMLCanvasElement,
  giveUp: () => void,
): Promise<Painter | null> {
  const context = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    failIfMajorPerformanceCaveat: true,
  });
  if (!context) return null;
  const gl = context;
  const build = (v: string, f: string) => {
    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, v],
      [gl.FRAGMENT_SHADER, f],
    ] as const) {
      const shader = gl.createShader(type) as WebGLShader;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.bindAttribLocation(program, 0, "a");
    gl.linkProgram(program);
    const places = new Map<string, WebGLUniformLocation | null>();
    return {
      program,
      at: (name: string) => {
        if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name));
        return places.get(name) ?? null;
      },
    };
  };
  const cloth = build(fullVertex, clothFragment);
  const piece = build(quadVertex, pieceFragment);
  const rod = build(rodVertex, rodFragment);
  const weave = build(fullVertex, weaveFragment);
  const all = [cloth, piece, rod, weave];
  const ask = gl.getExtension("KHR_parallel_shader_compile");
  for (const { program } of all) {
    while (
      ask &&
      !gl.isContextLost() &&
      !gl.getProgramParameter(program, ask.COMPLETION_STATUS_KHR)
    )
      await soon();
    if (gl.isContextLost() || !gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  }

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  const dyes = new Map<PartId, { texture: WebGLTexture; texel: number }>();
  let sharp = 1;
  let wide = 1;
  let high = 1;
  let unit = 1;
  let slow = 0;
  let before = 0;
  let painted = 0;

  const resize = () => {
    const dpr = Math.min(2, devicePixelRatio || 1) * sharp;
    wide = canvas.offsetWidth || 1;
    high = canvas.offsetHeight || 1;
    unit = Math.min(high / VIEW.h, wide / VIEW.w);
    canvas.width = Math.round(wide * dpr);
    canvas.height = Math.round(high * dpr);
    const want = unit * dpr;
    if (painted && (want > painted * 1.4 || want < painted * 0.6)) dye(want);
  };

  async function dye(scale: number) {
    painted = scale;
    for (const id of Object.keys(parts) as PartId[]) {
      const { w, h } = sizeOf(id);
      const k = Math.min(scale, 2600 / w);
      const img = new Image();
      img.src = partUrl(id);
      try {
        await img.decode();
      } catch {
        continue;
      }
      if (gl.isContextLost()) return;
      const sheet = document.createElement("canvas");
      sheet.width = Math.max(8, Math.round(w * k));
      sheet.height = Math.max(8, Math.round(h * k));
      sheet.getContext("2d")?.drawImage(img, 0, 0, sheet.width, sheet.height);
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const old = dyes.get(id);
      if (old) gl.deleteTexture(old.texture);
      dyes.set(id, { texture, texel: k });
    }
  }
  resize();
  await dye(unit * Math.min(2, devicePixelRatio || 1));
  if (gl.isContextLost()) return null;

  const lost = (e: Event) => {
    e.preventDefault();
    giveUp();
  };
  canvas.addEventListener("webglcontextlost", lost);

  return {
    resize,
    draw: ({ items, rods, lamp }, { dawn, flicker }) => {
      const now = performance.now();
      const gap = now - before;
      before = now;
      if (gap > 48 && gap < 400) slow++;
      else if (gap < 30) slow = Math.max(0, slow - 0.5);
      if (slow > 14) {
        slow = 0;
        if (sharp < 1) return giveUp();
        sharp = 0.6;
        resize();
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      const view = [
        unit / wide,
        unit / high,
        (wide / 2 - VIEW.x * unit) / wide,
        (high - VIEW.h * unit) / high,
      ] as const;
      const begin = (p: typeof cloth) => {
        // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
        gl.useProgram(p.program);
        gl.uniform4f(p.at("view"), ...view);
        gl.uniform3f(p.at("lamp"), lamp[0], lamp[1], 0);
        gl.uniform1f(p.at("dawn"), dawn);
        gl.uniform1f(p.at("flicker"), flicker);
      };
      const draw = () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      begin(cloth);
      gl.blendFunc(gl.ONE, gl.ZERO);
      draw();

      begin(piece);
      const show = ({ id, m, z, alpha }: Item, knock: number) => {
        const d = dyes.get(id);
        if (!d || alpha < 0.01) return;
        const { w, h } = sizeOf(id);
        gl.bindTexture(gl.TEXTURE_2D, d.texture);
        gl.uniform4f(piece.at("m"), m[0], m[1], m[2], m[3]);
        gl.uniform2f(piece.at("o"), m[4], m[5]);
        gl.uniform2f(piece.at("box"), w, h);
        gl.uniform1f(piece.at("z"), z);
        gl.uniform1f(piece.at("alpha"), alpha);
        gl.uniform1f(piece.at("texel"), d.texel);
        gl.uniform1f(piece.at("knock"), knock);
        draw();
      };
      for (let i = 0; i < items.length; i++) {
        if (items[i].front && !items[i - 1]?.front) {
          gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
          for (let j = i; items[j]?.front; j++) show(items[j], 0.86);
        }
        gl.blendFunc(gl.ZERO, gl.SRC_COLOR);
        show(items[i], 0);
      }

      begin(rod);
      for (const r of rods) {
        gl.uniform4f(rod.at("ends"), ...r.from, ...r.to);
        gl.uniform1f(rod.at("z"), r.z);
        draw();
      }

      begin(weave);
      gl.uniform1f(weave.at("fine"), Math.max(1.5, 1.6 / unit));
      draw();
    },
    destroy: () => {
      canvas.removeEventListener("webglcontextlost", lost);
      for (const { texture } of dyes.values()) gl.deleteTexture(texture);
      for (const { program } of all) gl.deleteProgram(program);
      gl.deleteBuffer(quad);
    },
  };
}
