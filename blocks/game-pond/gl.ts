import type { Camera, Mat } from "./camera";
import { type Mesh, type Shapes, STRIDE } from "./mesh";
import { CELLS } from "./water";

/* The pond in WebGL2: floats and rod as plain shaded meshes, the water as one disc that bends what is
 * painted on the floor and mirrors what floats on it. */

export type Rgb = [number, number, number];
export type Look = {
  water: Rgb;
  deep: Rgb;
  shade: Rgb;
  /** Paint numbers 1 to 5: white, wood, dark, steel, accent. */
  paints: Rgb[];
};
export type Item = { mesh: keyof Shapes; at: Mat; tint: Rgb; mirror?: boolean };
export type Frame = {
  camera: Camera;
  items: Item[];
  /** The rod and the line, made for this frame. */
  free: Mesh[];
  /** Digits under a hull that is being shown. */
  mark: { at: Mat; digit: number } | null;
  floats: { x: number; z: number; r: number }[];
  hook: { x: number; z: number; y: number };
  high: Float32Array;
  time: number;
};

const head = `#version 300 es
precision highp float;`;
const meshVert = `${head}
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in float m;
uniform mat4 cam, at; uniform float flip;
uniform vec3 tint, paints[5];
out vec3 w, nn, col; out float up; flat out float mat;
void main(){
  vec4 q = at * vec4(p, 1.);
  up = q.y;
  q.y *= flip;
  w = q.xyz;
  nn = mat3(at) * n;
  nn.y *= flip;
  int i = int(m + .5);
  mat = m;
  col = i == 0 ? tint : paints[i - 1];
  gl_Position = cam * q;
}`;
const meshFrag = `${head}
in vec3 w, nn, col; in float up; flat in float mat;
uniform vec3 eye, shade, water; uniform float flip;
out vec4 o;
const vec3 L = normalize(vec3(-.5, .85, .3));
void main(){
  if (flip < 0. && up < 0.) discard;
  vec3 v = normalize(eye - w);
  vec3 g = normalize(cross(dFdx(w), dFdy(w)));
  if (dot(g, v) < 0.) g = -g;
  vec3 n = normalize(nn);
  if (dot(n, g) < 0.) n = -n;
  float d = clamp(dot(n, L) * .62 + .42, 0., 1.);
  vec3 c = mix(col * shade, col, smoothstep(0., .92, d));
  /* Light that comes back up from the water. */
  c = mix(c, col * water * 1.05, clamp(-n.y, 0., 1.) * .45);
  vec3 h = normalize(L + v);
  float gloss = mat == 2. ? .12 : .5;
  c += pow(max(dot(n, h), 0.), mat == 4. ? 28. : 70.) * gloss;
  c += pow(1. - max(dot(n, v), 0.), 4.) * .16;
  o = vec4(c, 1.);
}`;
const waterVert = `${head}
layout(location=0) in vec3 p;
uniform mat4 cam; out vec3 w;
void main(){ w = p; gl_Position = cam * vec4(p, 1.); }`;
const waterFrag = `${head}
in vec3 w;
uniform sampler2D high, floorText, mirror;
uniform vec3 eye, water, deep, white; uniform vec4 floats[11]; uniform vec3 hook; uniform vec2 screen; uniform float time;
out vec4 o;
const vec3 L = normalize(vec3(-.5, .85, .3));
float at(vec2 q){ return texture(high, q * .5 + .5).r; }
void main(){
  vec2 q = w.xz;
  float r = length(q);
  float e = 2. / ${CELLS}.;
  float a = at(q + vec2(e, 0.)), b = at(q - vec2(e, 0.)), c = at(q + vec2(0., e)), d = at(q - vec2(0., e)), m = at(q);
  vec2 slope = vec2(a - b, c - d) / (2. * e);
  /* A breath of wind on top of the real waves. */
  slope += .012 * vec2(cos(q.x * 17. + q.y * 6. + time * 1.3) + cos(q.x * -9. + q.y * 21. - time * 1.1), cos(q.x * 7. - q.y * 19. + time * .9) + cos(q.x * 14. + q.y * 13. + time * 1.6));
  slope = clamp(slope, -.9, .9);
  vec3 n = normalize(vec3(-slope.x, 1., -slope.y));
  float focus = (a + b + c + d - 4. * m) / (e * e);

  vec3 v = normalize(eye - w);
  /* The floor lies a little lower and is seen through the bent surface. */
  vec2 f = q - v.xz / v.y * .1 - slope * .13;
  vec3 col = mix(water, deep, smoothstep(.95, .2, length(f)) * .75);
  /* The kerb throws its shadow in from the side of the light. */
  float in1 = length(f + vec2(-.06, .036) * 1.4);
  col *= 1. - .2 * smoothstep(.93, 1.0, in1);
  vec2 t = f / 1.16 + .5;
  float ink = all(greaterThan(t, vec2(0.))) && all(lessThan(t, vec2(1.))) ? texture(floorText, vec2(t.x * ${(512 / 768).toFixed(5)}, t.y)).a : 0.;
  col = mix(col, white, ink * .92);
  float dark = 0.;
  for (int i = 0; i < 11; i++) {
    vec2 g = floats[i].xy;
    float s = floats[i].z;
    dark = max(dark, s * smoothstep(.17, .04, length(f - g - vec2(.05, -.03))) * .34);
    dark = max(dark, s * smoothstep(.15, .075, length(q - g)) * .22);
  }
  float hang = clamp(hook.z / .5, 0., 1.);
  dark = max(dark, smoothstep(mix(.03, .062, hang), mix(.012, .02, hang), length(q - hook.xy)) * mix(.62, .4, hang));
  col *= 1. - dark;
  /* Where the surface curves like a lens, light gathers. */
  col += vec3(.75, 1., .95) * clamp(-focus * .05, -.08, .3);

  vec2 s = gl_FragCoord.xy / screen;
  vec4 image = texture(mirror, s + vec2(slope.x, -slope.y) * .035);
  float face = .2 + .6 * pow(1. - max(dot(n, v), 0.), 2.);
  col = mix(col, image.rgb, image.a * face);
  vec3 back = reflect(-v, n);
  /* One bright window of sky, kept crisp. */
  float sky = smoothstep(.945, .965, dot(back, normalize(vec3(-.18, .8, -.62))));
  col = mix(col, vec3(1.), sky * .38 * (1. - image.a * .8));
  col = mix(col, vec3(1.), smoothstep(.985, .992, dot(back, normalize(vec3(-.5, .85, -.3)))) * .8);
  /* The thin bright line where water meets the kerb. */
  col = mix(col, white, smoothstep(.972, .98, r + m * .4) * .55);
  o = vec4(col, 1.);
}`;
const shadowFrag = `${head}
in vec3 w; uniform vec3 ink; out vec4 o;
void main(){
  float d = length((w.xz - vec2(.07, .075)));
  float a = .34 * smoothstep(1.27, 1.03, d);
  o = vec4(ink * a, a);
}`;
const markVert = `${head}
layout(location=0) in vec3 p; uniform mat4 cam, at; out vec2 u;
void main(){ u = p.xz * .5 + .5; gl_Position = cam * at * vec4(p.x * .056, 0., p.z * .056, 1.); }`;
const markFrag = `${head}
in vec2 u; uniform sampler2D floorText; uniform float digit; uniform vec3 ink, white; out vec4 o;
void main(){
  float d = length(u - .5) * 2.;
  float e = fwidth(d);
  vec2 t = (u - .5) * .92 + .5;
  float k = texture(floorText, vec2((555. + t.x * 170.) / 768., (digit + 1. - t.y) / 3.)).a;
  float a = smoothstep(1., 1. - e * 1.5, d);
  o = vec4(mix(white, ink, k) * a, a);
}`;

function program(gl: WebGL2RenderingContext, vert: string, frag: string) {
  const p = gl.createProgram();
  for (const [kind, text] of [
    [gl.VERTEX_SHADER, vert],
    [gl.FRAGMENT_SHADER, frag],
  ] as const) {
    const s = gl.createShader(kind);
    if (!s) continue;
    gl.shaderSource(s, text);
    gl.compileShader(s);
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  const known = new Map<string, WebGLUniformLocation | null>();
  return {
    p,
    at(name: string) {
      if (!known.has(name)) known.set(name, gl.getUniformLocation(p, name));
      return known.get(name) ?? null;
    },
  };
}

/** True once every program is ready, without holding up the page while they are being made. */
async function linked(gl: WebGL2RenderingContext, programs: WebGLProgram[]) {
  const ask = gl.getExtension("KHR_parallel_shader_compile");
  while (
    ask &&
    !gl.isContextLost() &&
    !programs.every((p) => gl.getProgramParameter(p, ask.COMPLETION_STATUS_KHR))
  )
    await new Promise((done) => setTimeout(done, 24));
  return !gl.isContextLost() && programs.every((p) => gl.getProgramParameter(p, gl.LINK_STATUS));
}

export type Painter = {
  size(w: number, h: number): void;
  text(sheet: HTMLCanvasElement): void;
  draw(f: Frame): void;
  end(): void;
};

export async function makePainter(
  canvas: HTMLCanvasElement,
  shapes: Shapes,
  look: Look,
): Promise<Painter | null> {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true });
  if (!gl) return null;
  const solid = program(gl, meshVert, meshFrag);
  const pool = program(gl, waterVert, waterFrag);
  const cast = program(gl, waterVert, shadowFrag);
  const mark = program(gl, markVert, markFrag);
  if (!(await linked(gl, [solid.p, pool.p, cast.p, mark.p]))) return null;

  const upload = (m: Mesh, how: number) => {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const data = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, data);
    gl.bufferData(gl.ARRAY_BUFFER, m.data, how);
    const index = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.index, how);
    for (const [slot, size, from] of [
      [0, 3, 0],
      [1, 3, 12],
      [2, 1, 24],
    ]) {
      gl.enableVertexAttribArray(slot);
      gl.vertexAttribPointer(slot, size, gl.FLOAT, false, STRIDE * 4, from);
    }
    gl.bindVertexArray(null);
    return { vao, data, index, count: m.index.length };
  };
  const ready = Object.fromEntries(
    Object.entries(shapes).map(([k, m]) => [k, upload(m, gl.STATIC_DRAW)]),
  ) as Record<keyof Shapes, ReturnType<typeof upload>>;
  const free: ReturnType<typeof upload>[] = [];

  const flat = (points: number[]) => {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
    return { vao, count: points.length / 3 };
  };
  const disc = flat([
    0,
    0,
    0,
    ...Array.from({ length: 97 }, (_, i) => {
      const a = (i / 96) * Math.PI * 2;
      return [Math.cos(a) * 1.02, 0, Math.sin(a) * 1.02];
    }).flat(),
  ]);
  const ground = flat([-1.5, -0.04, -1.5, 1.6, -0.04, -1.5, -1.5, -0.04, 1.6, 1.6, -0.04, 1.6]);
  const plate = flat([-1, 0, -1, 1, 0, -1, -1, 0, 1, 1, 0, 1]);

  const texture = (unit: number, wrap: number = gl.CLAMP_TO_EDGE) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, wrap],
      [gl.TEXTURE_WRAP_T, wrap],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  };
  texture(0);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, CELLS, CELLS, 0, gl.RED, gl.FLOAT, null);
  texture(1);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const image = texture(2);
  const depth = gl.createRenderbuffer();
  const second = gl.createFramebuffer();
  let [half, tall] = [2, 2];

  const run = gl.useProgram.bind(gl);
  gl.enable(gl.DEPTH_TEST);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const floats = new Float32Array(44);

  return {
    size(w, h) {
      canvas.width = w;
      canvas.height = h;
      half = Math.max(2, w >> 1);
      tall = Math.max(2, h >> 1);
      gl.activeTexture(gl.TEXTURE2);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, half, tall, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, second);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, image, 0);
      gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, half, tall);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    },
    text(sheet) {
      gl.activeTexture(gl.TEXTURE1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
      gl.generateMipmap(gl.TEXTURE_2D);
    },
    draw(f) {
      const cam = f.camera.matrix;
      const solids = (flip: number) => {
        run(solid.p);
        gl.uniformMatrix4fv(solid.at("cam"), false, cam);
        gl.uniform1f(solid.at("flip"), flip);
        gl.uniform3fv(solid.at("eye"), f.camera.eye);
        gl.uniform3fv(solid.at("shade"), look.shade);
        gl.uniform3fv(solid.at("water"), look.water);
        gl.uniform3fv(solid.at("paints"), look.paints.flat());
        for (const it of f.items) {
          if (flip < 0 && !it.mirror) continue;
          gl.uniformMatrix4fv(solid.at("at"), false, it.at);
          gl.uniform3fv(solid.at("tint"), it.tint);
          const m = ready[it.mesh];
          gl.bindVertexArray(m.vao);
          gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0);
        }
      };

      gl.bindFramebuffer(gl.FRAMEBUFFER, second);
      gl.viewport(0, 0, half, tall);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      solids(-1);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      run(cast.p);
      gl.uniformMatrix4fv(cast.at("cam"), false, cam);
      gl.uniform3fv(cast.at("ink"), look.paints[2]);
      gl.bindVertexArray(ground.vao);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, ground.count);
      gl.disable(gl.BLEND);
      gl.depthMask(true);

      gl.activeTexture(gl.TEXTURE0);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, CELLS, CELLS, gl.RED, gl.FLOAT, f.high);
      run(pool.p);
      gl.uniformMatrix4fv(pool.at("cam"), false, cam);
      gl.uniform1i(pool.at("high"), 0);
      gl.uniform1i(pool.at("floorText"), 1);
      gl.uniform1i(pool.at("mirror"), 2);
      gl.uniform3fv(pool.at("eye"), f.camera.eye);
      gl.uniform3fv(pool.at("water"), look.water);
      gl.uniform3fv(pool.at("deep"), look.deep);
      gl.uniform3fv(pool.at("white"), look.paints[0]);
      gl.uniform2f(pool.at("screen"), canvas.width, canvas.height);
      gl.uniform1f(pool.at("time"), f.time);
      gl.uniform3f(pool.at("hook"), f.hook.x, f.hook.z, f.hook.y);
      f.floats.forEach((p, i) => {
        floats.set([p.x, p.z, p.r, 0], i * 4);
      });
      gl.uniform4fv(pool.at("floats"), floats);
      gl.bindVertexArray(disc.vao);
      gl.drawArrays(gl.TRIANGLE_FAN, 0, disc.count);

      solids(1);
      gl.uniformMatrix4fv(
        solid.at("at"),
        false,
        new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]),
      );
      f.free.forEach((m, i) => {
        if (!free[i]) free[i] = upload(m, gl.DYNAMIC_DRAW);
        const b = free[i];
        gl.bindVertexArray(b.vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, b.data);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, m.data);
        gl.drawElements(gl.TRIANGLES, b.count, gl.UNSIGNED_SHORT, 0);
      });
      if (f.mark) {
        gl.enable(gl.BLEND);
        run(mark.p);
        gl.uniformMatrix4fv(mark.at("cam"), false, cam);
        gl.uniformMatrix4fv(mark.at("at"), false, f.mark.at);
        gl.uniform1i(mark.at("floorText"), 1);
        gl.uniform1f(mark.at("digit"), f.mark.digit);
        gl.uniform3fv(mark.at("ink"), look.paints[2]);
        gl.uniform3fv(mark.at("white"), look.paints[0]);
        gl.bindVertexArray(plate.vao);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, plate.count);
        gl.disable(gl.BLEND);
      }
      gl.bindVertexArray(null);
    },
    end() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
