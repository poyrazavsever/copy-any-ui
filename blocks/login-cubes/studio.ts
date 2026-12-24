import type { Body, World } from "./bodies";

/**
 * The room and its light. Two sheets are painted: one under the card with the shadows on the wall,
 * and one above it for the few solids that float in front.
 */

const EYE = 17;
const TALL = 10;
const WALL = -4.6;
const SOFT = 256;

const solidVertex = `#version 300 es
layout(location=0) in vec3 at;
layout(location=1) in vec3 normal;
uniform vec4 spin;
uniform vec3 place;
uniform float size, wide;
uniform vec4 flat_;
out vec3 world, n;
vec3 turn(vec3 v) { return v + 2.0 * cross(spin.xyz, cross(spin.xyz, v) + spin.w * v); }
void main() {
  world = turn(at * size) + place;
  n = turn(normal);
  vec3 p = world;
  // For the shadow: slide along the light until the wall.
  if (flat_.w > 0.5) p = vec3(p.xy + flat_.xy * (p.z - flat_.z), flat_.z);
  float w = ${EYE.toFixed(1)} - p.z;
  float k = ${((2 * EYE) / TALL).toFixed(4)};
  gl_Position = vec4(p.x * k / wide, p.y * k, (0.5 - (p.z + 8.0) / 16.0) * w, w);
}`;

const solidFragment = `#version 300 es
precision highp float;
in vec3 world, n;
uniform vec4 others[10];
uniform int self;
uniform float apart;
uniform vec3 deep, sheen, room;
uniform vec4 flat_;
out vec4 paint;
float grain(vec2 p) { return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5); }
void main() {
  if (flat_.w > 0.5) { paint = vec4(1.0); return; }
  vec3 m = normalize(n);
  vec3 eye = normalize(vec3(0.0, 0.0, ${EYE.toFixed(1)}) - world);
  // One large lamp, up on the left and not far away, so light falls off along every face.
  vec3 lamp = vec3(-5.5, 8.5, 8.0) - world;
  vec3 sun = normalize(lamp);
  float open = 1.0, lit = 1.0;
  for (int i = 0; i < 10; i++) {
    if (i == self) continue;
    vec3 to = others[i].xyz - world;
    float r = others[i].w, l = length(to);
    open *= 1.0 - 0.85 * apart * clamp(dot(m, to / l) * 0.7 + 0.3, 0.0, 1.0) * clamp(r * r / (l * l), 0.0, 1.0);
    float b = dot(to, sun);
    if (b > 0.0) lit *= mix(1.0, smoothstep(r * 0.55, r * 1.55, length(to - sun * b)), 0.8 * apart);
  }
  float d = dot(m, sun);
  float key = pow(clamp(d * 0.85 + 0.15, 0.0, 1.0), 1.7) * lit * 125.0 / dot(lamp, lamp);
  float side = pow(1.0 - clamp(dot(m, eye), 0.0, 1.0), 4.0);
  // The lamp seen in the matte surface: wide on faces, a thin line along the edges.
  vec3 bounce = reflect(-eye, m);
  float glow = pow(clamp(dot(bounce, sun), 0.0, 1.0), 5.0);
  float line = smoothstep(0.80, 0.98, dot(bounce, sun));
  float up = m.y * 0.5 + 0.5;
  vec3 c = deep * (0.30 + 0.70 * up) * open;
  c += sheen * key * 0.55;
  c += sheen * (glow * 0.22 + line * 0.34) * lit;
  c += room * side * 0.16 * open * (0.35 + 0.65 * up);
  // Pale floor light from below right keeps the dark sides from closing.
  c += room * pow(max(0.0, dot(m, normalize(vec3(0.8, -0.5, 0.25)))), 2.0) * 0.022 * open;
  c = sqrt(max(c, 0.0));
  c += (grain(gl_FragCoord.xy) - 0.5) * 0.010;
  paint = vec4(c, 1.0);
}`;

const sheetVertex = `#version 300 es
layout(location=0) in vec2 at;
out vec2 uv;
void main() { uv = at * 0.5 + 0.5; gl_Position = vec4(at, 0.0, 1.0); }`;

const blurFragment = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D from;
uniform vec2 way;
out vec4 paint;
void main() {
  float a = 0.0, sum = 0.0;
  for (int i = -10; i <= 10; i++) {
    float f = float(i);
    float w = exp(-f * f / 42.0);
    a += texture(from, uv + way * f).r * w;
    sum += w;
  }
  paint = vec4(a / sum);
}`;

const wallFragment = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D from;
uniform vec3 shade;
out vec4 paint;
float grain(vec2 p) { return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5); }
void main() {
  float a = texture(from, uv).r * 0.42 + (grain(gl_FragCoord.xy) - 0.5) * 0.006;
  a = max(a, 0.0);
  paint = vec4(shade * a, a);
}`;

function program(gl: WebGL2RenderingContext, vertex: string, fragment: string) {
  const p = gl.createProgram();
  for (const [kind, text] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(kind);
    if (!shader) throw new Error("no shader");
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    gl.attachShader(p, shader);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "");
  const seen = new Map<string, WebGLUniformLocation | null>();
  const at = (name: string) => {
    if (!seen.has(name)) seen.set(name, gl.getUniformLocation(p, name));
    return seen.get(name) ?? null;
  };
  return { use: () => gl.useProgram(p), at };
}

export type Tints = Record<"deep" | "sheen" | "room" | "shade", number[]>;

function sheet(canvas: HTMLCanvasElement, meshes: Float32Array[], tints: Tints, wall: boolean) {
  const gl = canvas.getContext("webgl2", { antialias: true, premultipliedAlpha: true });
  if (!gl) throw new Error("no WebGL");
  const solid = program(gl, solidVertex, solidFragment);
  const made = new Map<Float32Array, WebGLVertexArrayObject>();
  const shapes = meshes.map((data) => {
    const old = made.get(data);
    if (old) return { vao: old, count: data.length / 6 };
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    for (const i of [0, 1]) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12);
    }
    made.set(data, vao);
    return { vao, count: data.length / 6 };
  });

  const paper = gl.createVertexArray();
  gl.bindVertexArray(paper);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const soft = wall && {
    blur: program(gl, sheetVertex, blurFragment),
    wall: program(gl, sheetVertex, wallFragment),
    layers: [0, 1].map(() => {
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, SOFT, SOFT, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
        gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      const frame = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
      return { texture, frame };
    }),
  };

  const draw = (
    bodies: Body[],
    which: (b: Body) => boolean,
    shadow: boolean,
    wide: number,
    apart = 1,
  ) => {
    solid.use();
    gl.uniform1f(solid.at("wide"), wide);
    gl.uniform4f(solid.at("flat_"), 0.34, -0.5, WALL, shadow ? 1 : 0);
    if (!shadow) {
      gl.uniform4fv(
        solid.at("others"),
        bodies.flatMap((b) => [...b.at, b.round]),
      );
      gl.uniform1f(solid.at("apart"), apart);
      gl.uniform3fv(solid.at("deep"), tints.deep);
      gl.uniform3fv(solid.at("sheen"), tints.sheen);
      gl.uniform3fv(solid.at("room"), tints.room);
    }
    bodies.forEach((b, i) => {
      if (!which(b)) return;
      gl.uniform1i(solid.at("self"), i);
      gl.uniform4fv(solid.at("spin"), b.spin);
      gl.uniform3fv(solid.at("place"), b.at);
      gl.uniform1f(solid.at("size"), b.size);
      gl.bindVertexArray(shapes[i].vao);
      gl.drawArrays(gl.TRIANGLES, 0, shapes[i].count);
    });
  };

  return (bodies: Body[], which: (b: Body) => boolean, apart: number) => {
    const wide = canvas.width / canvas.height;
    if (soft) {
      gl.disable(gl.DEPTH_TEST);
      gl.viewport(0, 0, SOFT, SOFT);
      gl.bindFramebuffer(gl.FRAMEBUFFER, soft.layers[0].frame);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      draw(bodies, () => true, true, wide);
      soft.blur.use();
      gl.uniform1i(soft.blur.at("from"), 0);
      gl.bindVertexArray(paper);
      for (let pass = 0; pass < 4; pass++) {
        const from = soft.layers[pass % 2];
        gl.bindFramebuffer(gl.FRAMEBUFFER, soft.layers[1 - (pass % 2)].frame);
        gl.bindTexture(gl.TEXTURE_2D, from.texture);
        const k = (pass < 2 ? 1 : 2.1) / SOFT;
        gl.uniform2f(soft.blur.at("way"), pass % 2 ? 0 : k / wide, pass % 2 ? k : 0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (soft) {
      gl.bindTexture(gl.TEXTURE_2D, soft.layers[0].texture);
      soft.wall.use();
      gl.uniform1i(soft.wall.at("from"), 0);
      gl.uniform3fv(soft.wall.at("shade"), tints.shade);
      gl.bindVertexArray(paper);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.enable(gl.DEPTH_TEST);
    draw(bodies, which, false, wide, apart);
  };
}

export function makeStudio(
  back: HTMLCanvasElement,
  front: HTMLCanvasElement,
  meshes: Float32Array[],
  world: World,
  tints: Tints,
  calm: boolean,
) {
  const behind = sheet(back, meshes, tints, true);
  const before = sheet(front, meshes, tints, false);
  let frame = 0;
  let then = 0;
  let seen = false;
  let ratio = 1;
  let slow = 0;
  let clean = false;

  const paint = () => {
    const bodies = world.view();
    // Close together, their rough round shades would show as stains.
    const apart = world.state.locked ? Math.max(0.12, 1 - world.state.lockTime / 1.2) : 1;
    const over = !world.state.locked && bodies.some((b) => b.front);
    behind(bodies, (b) => !over || !b.front, apart);
    if (over || !clean) before(bodies, (b) => over && b.front, apart);
    clean = !over;
  };

  const size = () => {
    for (const c of [back, front]) {
      c.width = Math.max(1, Math.round(c.clientWidth * ratio));
      c.height = Math.max(1, Math.round(c.clientHeight * ratio));
    }
    world.state.half = (TALL / 2) * (back.clientWidth / Math.max(1, back.clientHeight));
    world.state.spread = Math.min(1.2, Math.max(0.8, 900 / Math.max(1, back.clientHeight)));
    clean = false;
  };

  const step = (now: number) => {
    frame = requestAnimationFrame(step);
    const gap = now - then;
    then = now;
    // A weak graphics card gets fewer pixels rather than fewer frames.
    slow = gap > 40 && gap < 1000 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 8 && ratio > 0.6) {
      ratio *= 0.75;
      slow = 0;
      size();
    }
    const dt = Math.min(0.05, gap / 1000);
    for (let k = 0; k < 2; k++) world.step(dt / 2);
    paint();
  };

  return {
    paint,
    resize(first = false) {
      ratio = Math.min(
        2,
        devicePixelRatio || 1,
        Math.sqrt(5e6 / (back.clientWidth * back.clientHeight || 1)),
      );
      const was = world.state.half > 4;
      size();
      if (first || was !== world.state.half > 4) world.place();
      if (calm && world.state.locked) world.settle();
      paint();
    },
    run(on: boolean) {
      if (calm) return;
      if (on && !seen) {
        then = performance.now();
        frame = requestAnimationFrame(step);
      } else if (!on) cancelAnimationFrame(frame);
      seen = on;
    },
    toWorld: (x: number, y: number) => ({
      x: ((x / back.clientWidth) * 2 - 1) * world.state.half,
      y: (1 - (y / back.clientHeight) * 2) * (TALL / 2),
    }),
  };
}

export type Studio = ReturnType<typeof makeStudio>;
