/*
 * Paper with light on it. Every sheet is one textured quad. For each point the shader walks from
 * the paper towards the lamp and looks up the sheets it passes on the way: that is the shadow, and
 * it grows softer with the distance between the two sheets.
 */

import { EYE, type Painter } from "./rail";
import { sheetUrl } from "./sheets";
import { type SetId, sets } from "./story";

const FRONTS = 5;

const vertex = `#version 300 es
in vec2 a;
uniform vec4 m;
uniform vec2 o;
uniform float z;
uniform vec3 eye;
uniform vec4 view;
out vec2 uv;
out vec2 world;
void main() {
  uv = a;
  vec2 p = a * vec2(1800., 1000.);
  p = vec2(m.x * p.x + m.z * p.y, m.y * p.x + m.w * p.y) + o;
  world = vec2(${EYE.x}., ${EYE.y}.) + (p - vec2(${EYE.x}., ${EYE.y}.)) * (eye.z + z) / eye.z;
  vec2 q = eye.xy + (world - eye.xy) * eye.z / (eye.z + z);
  q = q * view.xy + view.zw;
  gl_Position = vec4(q.x * 2. - 1., 1. - q.y * 2., 0., 1.);
}`;

const one = (i: number) => `
  if (count > ${i}) {
    float t = (z - fz[${i}]) / (z + at.z);
    vec2 q = world + (at.xy - world) * t;
    q = home + (q - home) * eye.z / (eye.z + fz[${i}]) - fo[${i}];
    q = vec2(fi[${i}].x * q.x + fi[${i}].z * q.y, fi[${i}].y * q.x + fi[${i}].w * q.y) / vec2(1800., 1000.);
    float gap = z - fz[${i}];
    float soft = 1.2 + gap * .055;
    float lod = log2(max(1., soft * size / 1800.));
    vec2 r = vec2(soft * .8) / vec2(1800., 1000.);
    float s = 0.;
    s += look(f${i}, q + r * vec2(-.9, -.35), lod);
    s += look(f${i}, q + r * vec2(.35, -.9), lod);
    s += look(f${i}, q + r * vec2(.9, .35), lod);
    s += look(f${i}, q + r * vec2(-.35, .9), lod);
    shade *= 1. - s * .25 * mix(.92, .6, smoothstep(40., 520., gap));
  }`;

const fragment = `#version 300 es
precision highp float;
in vec2 uv;
in vec2 world;
uniform sampler2D paper;
${Array.from({ length: FRONTS }, (_, i) => `uniform sampler2D f${i};`).join("\n")}
uniform vec4 fi[${FRONTS}];
uniform vec2 fo[${FRONTS}];
uniform float fz[${FRONTS}];
uniform int count;
uniform float z, size;
uniform vec3 eye, room, lamp, at;
out vec4 ink;
const vec2 home = vec2(${EYE.x}., ${EYE.y}.);
float look(sampler2D s, vec2 q, float lod) {
  vec2 in01 = smoothstep(vec2(-.004), vec2(.004), q) * smoothstep(vec2(1.004), vec2(.996), q);
  return textureLod(s, q, lod).a * in01.x * in01.y;
}
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y);
}
void main() {
  vec4 c = texture(paper, uv);
  if (c.a < .004) discard;
  vec3 col = c.rgb / c.a;
  float shade = 1.;
  ${Array.from({ length: FRONTS }, (_, i) => one(i)).join("")}
  vec3 to = vec3(at.xy - world, at.z + z);
  float near = 1. / (1. + dot(to, to) / 1500000.);
  // Fibres in the paper, and the cut edge that catches the light.
  vec2 g = uv * vec2(1800., 1000.);
  float grain = noise(g * vec2(.5, .16)) * .5 + noise(g * 1.1) * .5 - .5;
  vec2 dir = normalize(to.xy + 1e-3) * vec2(2.6) / vec2(1800., 1000.);
  float edge = clamp(c.a - look(paper, uv + dir, 0.), 0., 1.);
  float under = clamp(c.a - look(paper, uv - dir * 1.4, 0.), 0., 1.);
  vec3 lit = room * mix(.8, 1., shade) + lamp * shade * near * 1.45;
  vec3 paint = col * lit * (1. + grain * .075);
  paint += edge * lamp * near * .75 * shade;
  paint *= 1. - under * .16;
  float glow = smoothstep(.12, .05, distance(col, vec3(1., .941, .612)));
  paint = mix(paint, col * vec3(1.04, 1.02, .98), glow);
  ink = vec4(paint * c.a, c.a);
}`;

const haloVertex = `#version 300 es
in vec2 a;
uniform vec4 spot;
uniform vec3 eye;
uniform vec4 view;
out vec2 p;
void main() {
  p = a * 2. - 1.;
  vec2 w = vec2(${EYE.x}., ${EYE.y}.) + (spot.xy + p * spot.z - vec2(${EYE.x}., ${EYE.y}.)) * (eye.z + spot.w) / eye.z;
  vec2 q = (eye.xy + (w - eye.xy) * eye.z / (eye.z + spot.w)) * view.xy + view.zw;
  gl_Position = vec4(q.x * 2. - 1., 1. - q.y * 2., 0., 1.);
}`;

const haloFragment = `#version 300 es
precision highp float;
in vec2 p;
uniform vec3 colour;
uniform float power;
out vec4 ink;
void main() {
  float d = max(0., 1. - length(p));
  ink = vec4(colour * d * d * (.35 + .65 * d) * power, 0.);
}`;

const soon = () => new Promise((done) => setTimeout(done, 24));

/** Resolves to a painter, or to null when this machine is better off with the pictures. */
export async function glPainter(
  canvas: HTMLCanvasElement,
  box: HTMLElement,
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
    return program;
  };
  const paper = build(vertex, fragment);
  const halos = build(haloVertex, haloFragment);
  const ask = gl.getExtension("KHR_parallel_shader_compile");
  for (const p of [paper, halos]) {
    while (ask && !gl.isContextLost() && !gl.getProgramParameter(p, ask.COMPLETION_STATUS_KHR))
      await soon();
    if (gl.isContextLost() || !gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
  }
  const places = new Map<string, WebGLUniformLocation | null>();
  const at = (p: WebGLProgram, name: string) => {
    const key = `${p === paper ? "p" : "h"}${name}`;
    if (!places.has(key)) places.set(key, gl.getUniformLocation(p, name));
    return places.get(key) ?? null;
  };

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.disable(gl.DEPTH_TEST);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  const textures = new Map<string, WebGLTexture>();
  const used: SetId[] = [];
  let sharp = 1;
  let unit = 1;
  let size = 1024;
  let slow = 0;
  let before = 0;

  const resize = () => {
    const dpr = Math.min(2, devicePixelRatio || 1) * sharp;
    const w = box.offsetWidth;
    const h = box.offsetHeight;
    unit = Math.max(h / 1000, w / 1500);
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    const want = Math.min(3000, Math.round(1800 * unit * dpr));
    if (want > size * 1.35 || size > want * 1.8) {
      const again = textures.size ? [...used] : [];
      size = want;
      for (const t of textures.values()) gl.deleteTexture(t);
      textures.clear();
      used.length = 0;
      for (const id of again.slice(-2)) ready(id);
    }
  };

  async function ready(set: SetId) {
    const i = used.indexOf(set);
    if (i >= 0) used.splice(i, 1);
    used.push(set);
    for (const { id } of sets[set].layers) {
      if (textures.has(id) || gl.isContextLost()) continue;
      const made = size;
      const img = new Image();
      img.src = sheetUrl(id);
      try {
        await img.decode();
      } catch {
        continue;
      }
      if (textures.has(id) || made !== size) continue;
      const sheet = document.createElement("canvas");
      sheet.width = size;
      sheet.height = Math.round(size / 1.8);
      sheet.getContext("2d")?.drawImage(img, 0, 0, sheet.width, sheet.height);
      const texture = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      textures.set(id, texture);
      sheet.width = 0;
    }
    // Four sets are enough to remember; older ones are painted again when needed.
    while (used.length > 4) {
      const old = used.shift() as SetId;
      for (const { id } of sets[old].layers) {
        const t = textures.get(id);
        if (t) gl.deleteTexture(t);
        textures.delete(id);
      }
    }
  }
  resize();

  const lost = (e: Event) => {
    e.preventDefault();
    giveUp();
  };
  canvas.addEventListener("webglcontextlost", lost);

  return {
    ready,
    resize,
    draw: ({ sheets, eye, light, halo }) => {
      const now = performance.now();
      const gap = now - before;
      before = now;
      if (gap > 48 && gap < 400) slow++;
      else if (gap < 30) slow = Math.max(0, slow - 0.5);
      if (slow > 14) {
        slow = 0;
        if (sharp > 0.7) {
          sharp = 0.62;
          resize();
        } else return giveUp();
      }
      const w = box.offsetWidth;
      const h = box.offsetHeight;
      const view = [unit / w, unit / h, (w / 2 - 900 * unit) / w, (h - 1000 * unit) / h] as const;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const shown = sheets.filter((s) => textures.has(s.layer.id));
      shown.forEach((s, i) => {
        const z = s.layer.depth;
        gl.useProgram(paper);
        gl.uniform4f(at(paper, "m"), s.m[0], s.m[1], s.m[2], s.m[3]);
        gl.uniform2f(at(paper, "o"), s.m[4], s.m[5]);
        gl.uniform1f(at(paper, "z"), z);
        gl.uniform1f(at(paper, "size"), size);
        gl.uniform3f(at(paper, "eye"), eye.x, eye.y, EYE.far);
        gl.uniform4f(at(paper, "view"), ...view);
        gl.uniform3fv(at(paper, "room"), light.room);
        gl.uniform3fv(at(paper, "lamp"), light.lamp);
        gl.uniform3fv(at(paper, "at"), light.at);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, textures.get(s.layer.id) ?? null);
        gl.uniform1i(at(paper, "paper"), 0);
        const fronts = shown.slice(i + 1, i + 1 + FRONTS);
        gl.uniform1i(at(paper, "count"), fronts.length);
        for (let j = 0; j < FRONTS; j++) {
          const f = fronts[j] ?? s;
          const [a, b, c, d, e, g] = f.m;
          const det = a * d - b * c || 1;
          gl.activeTexture(gl.TEXTURE1 + j);
          gl.bindTexture(gl.TEXTURE_2D, textures.get(f.layer.id) ?? null);
          gl.uniform1i(at(paper, `f${j}`), 1 + j);
          gl.uniform4f(at(paper, `fi[${j}]`), d / det, -b / det, -c / det, a / det);
          gl.uniform2f(at(paper, `fo[${j}]`), e, g);
          gl.uniform1f(at(paper, `fz[${j}]`), Math.min(z, f.layer.depth));
        }
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

        // Halos hang just in front of the sheet they belong to and are covered by the next ones.
        const power = halo[s.set] ?? 0;
        gl.useProgram(halos);
        gl.blendFunc(gl.ONE, gl.ONE);
        for (const [x, y, r, depth] of power < 0.01 ? [] : sets[s.set].halos) {
          if (Math.abs(depth - z) > 30) continue;
          const [a, b, c, d, e, g] = s.m;
          gl.uniform4f(at(halos, "spot"), a * x + c * y + e, b * x + d * y + g, r, z);
          gl.uniform3f(at(halos, "eye"), eye.x, eye.y, EYE.far);
          gl.uniform4f(at(halos, "view"), ...view);
          gl.uniform3f(at(halos, "colour"), 1, 0.82, 0.45);
          gl.uniform1f(at(halos, "power"), power * (r > 200 ? 0.34 : 0.26));
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      });
    },
    destroy: () => {
      canvas.removeEventListener("webglcontextlost", lost);
      for (const t of textures.values()) gl.deleteTexture(t);
      gl.deleteProgram(paper);
      gl.deleteProgram(halos);
      gl.deleteBuffer(quad);
    },
  };
}
