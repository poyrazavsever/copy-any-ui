import { BASE, outline, type Shape, WALL } from "./shape";

/*
 * A hand-written WebGL2 lathe. The mesh is one flat strip of rows and columns; the vertex shader
 * turns it around the axis from a list of profile points. The fragment shader follows the light:
 * through the near wall, across the hollow, out of the far wall, and mirrors a small photo studio.
 */

const ROWS = 150;
const COLS = 144;
const TILT = 0.2;
const FAR = 190;

const vertex = `#version 300 es
precision highp float;
in vec2 cell;
uniform vec4 profile[${ROWS}];
uniform mat4 view;
uniform float spin, high, ribs;
out vec3 p;
out float side;
void main() {
  vec4 q = profile[int(cell.y)];
  float t = clamp(q.y / high, 0., 1.);
  float w = ribs * smoothstep(0., .14, t) * (1. - smoothstep(.8, .97, t));
  float r = q.x + w * cos(14. * (cell.x - spin) + 2.6 * t);
  p = vec3(cos(cell.x) * r, q.y, sin(cell.x) * r);
  side = q.z;
  gl_Position = view * vec4(p, 1.);
}`;

const fragment = `#version 300 es
precision highp float;
in vec3 p;
in float side;
uniform vec4 radii[16];
uniform vec3 eye, page, glass, plate;
uniform float spin, high, ribs, foot;
uniform int part;
out vec4 color;

float rad(float y) {
  float f = clamp(y / high, 0., 1.) * 63.;
  int i = int(min(f, 62.));
  return mix(radii[i >> 2][i & 3], radii[(i + 1) >> 2][(i + 1) & 3], f - float(i));
}

vec3 normal(vec3 q) {
  float t = q.y / high, r = max(length(q.xz), .01), e = high * .012;
  float w = ribs * smoothstep(0., .14, t) * (1. - smoothstep(.8, .97, t));
  float a = 14. * (atan(q.z, q.x) - spin) + 2.6 * t;
  float slope = (rad(q.y + e) - rad(q.y - e)) / (min(q.y + e, high) - max(q.y - e, 0.));
  vec3 out_ = vec3(q.x, 0., q.z) / r, along = vec3(-q.z, 0., q.x) / r;
  return normalize(out_ - vec3(0., slope - w * sin(a) * 2.6 / high, 0.) + along * w * 14. * sin(a) / r);
}

float pane(vec2 q, vec2 c, vec2 h, float s) {
  vec2 d = abs(q - c) - h;
  return (1. - smoothstep(-s, s, d.x)) * (1. - smoothstep(-s, s, d.y));
}

// Two strip lights, one overhead box, a pale wall behind.
vec3 studio(vec3 d) {
  vec3 c = page * mix(.34, .8, smoothstep(-.5, .7, d.y));
  if (d.x < 0.) c += 2.3 * pane(vec2(d.z, d.y) / -d.x, vec2(.62, .3), vec2(.3, 1.), .07);
  if (d.x > 0.) c += 1.5 * pane(vec2(d.z, d.y) / d.x, vec2(.16, .35), vec2(.09, .95), .05);
  if (d.y > 0.) c += 1.1 * pane(vec2(d.x, d.z) / d.y, vec2(.1, .5), vec2(.8, .3), .2);
  return c;
}

float fresnel(float c) { return .045 + .955 * pow(1. - clamp(c, 0., 1.), 5.); }

// What the polished surface mirrors: the lights count for more than the walls.
vec3 gloss(vec3 v, vec3 n, float f) {
  vec3 c = studio(reflect(-v, n));
  float l = max(max(c.r, c.g), c.b);
  return c * f * .7 + vec3(1., .95, .95) * smoothstep(.95, 2.6, l) * (.3 + f * .5);
}

vec3 tone(vec3 c) { return c / (1. + max(vec3(0.), c - .82) * .9); }

void main() {
  if (part == 1) {
    // The wheel: matte plaster with a scale around its rim that shows the turning.
    float r = length(p.xz), a = atan(p.z, p.x) - spin;
    if (side > .5) {
      float l = .74 + .2 * smoothstep(-.9, .6, -p.x / 15.);
      color = vec4(plate * l, 1.);
      return;
    }
    float k = fract(a / 6.2831853 * 72.), five = step(fract(a / 6.2831853 * 12. + .5 / 72.), 1. / 72.);
    float aa = fwidth(r);
    float tick = (1. - smoothstep(.1, .16, abs(k - .5) * r * .0873)) * smoothstep(13.2 - five * .9 - aa, 13.2 - five * .9 + aa, r) * (1. - smoothstep(14.2 - aa, 14.2 + aa, r));
    vec3 c = plate * (.97 + .05 * smoothstep(-12., 12., -p.x));
    c = mix(c, glass * .6, tick * .6);
    vec2 dir = normalize(vec2(.8, -.6));
    float along = dot(p.xz, dir), across = dot(p.xz, vec2(-dir.y, dir.x));
    float width = foot * 1.05 + max(along, 0.) * .3;
    float shadow = (1. - smoothstep(width * .5, width * 1.3, abs(across))) * smoothstep(-foot, foot, along) * (1. - smoothstep(foot, 17., along));
    float near = 1. - smoothstep(foot * .75, foot + 2.6, r);
    c *= mix(vec3(1.), glass * 1.15 + .14, shadow * .75);
    c += glass * pane(vec2(across, along), vec2(0., foot + 3.2), vec2(foot * .12, 2.), 1.6) * .5;
    c *= 1. - near * .55;
    color = vec4(c, 1.);
    return;
  }

  vec3 v = normalize(eye - p), n = normal(p);
  vec3 dye = -log(max(glass, vec3(.004)));
  if (side > .5) {
    // The rounded lip and the inside of the far wall, seen through the mouth.
    float lip = 1. - smoothstep(high - .9, high - .1, p.y);
    n = side > 1.5 ? -n : normalize(mix(vec3(0., 1., 0.), n * sign(1.5 - side), .55));
    if (dot(n, v) < 0.) n = -n;
    float c = max(dot(n, v), .1);
    vec3 through = studio(refract(-v, n, .8)) * exp(-dye * .62 / c * mix(.6, 1., lip));
    color = vec4(tone(through * (1. - fresnel(c)) + gloss(v, n, fresnel(c) * .6) * mix(.5, 1., lip)), 1.);
    return;
  }

  float c = max(dot(n, v), .0);
  float f = fresnel(c);
  vec3 d = refract(-v, n, 1. / 1.16);
  // Walk the hollow until the far wall, then close in on it.
  float stepSize = 27. / 14., t = .5, last = .0;
  float hit = -1.;
  for (int i = 0; i < 15; i++) {
    vec3 q = p + d * t;
    if (length(q.xz) > rad(q.y)) { hit = t; break; }
    last = t; t += stepSize;
  }
  if (hit > 0.) for (int i = 0; i < 6; i++) {
    float m = (last + hit) * .5; vec3 q = p + d * m;
    if (length(q.xz) > rad(q.y)) hit = m; else last = m;
  }
  if (hit < 0.) hit = t;
  vec3 q = p + d * hit;
  float path = .62 / max(c, .2);
  vec3 bg = studio(d);
  if (q.y < high && q.y > 0.) {
    vec3 m = normal(q);
    float k = max(dot(d, m), .0);
    path += .62 / max(k, .2);
    vec3 e = refract(d, -m, 1.16);
    if (dot(e, e) < .1) e = reflect(d, -m);
    bg = mix(studio(e), studio(reflect(d, -m)), fresnel(k) * .8 + .06) ;
  }
  // The solid base: whatever part of the way runs below it goes through glass.
  float low = p.y, lowQ = max(q.y, 0.), floorY = ${BASE.toFixed(1)};
  float share = 1. - smoothstep(-.25, .35, min(low, lowQ) - floorY);
  path += share * min(hit, 9.) * .17;
  if (q.y < 0.) bg = plate * (.5 + .3 * smoothstep(0., 12., length(q.xz)));
  vec3 inside = bg * exp(-dye * path * .5);
  // Light collects where the wall turns away from it.
  inside += glass * .35 * share * smoothstep(-.2, .9, n.x);
  color = vec4(tone(inside * (1. - f) + gloss(v, n, f)), 1.);
}`;

const shade = `#version 300 es
precision highp float;
in vec2 cell; out vec2 q; uniform mat4 view;
void main() { q = cell * 30.; gl_Position = view * vec4(q.x, -1.6, q.y, 1.); }`;
const shadeColor = `#version 300 es
precision highp float;
in vec2 q; uniform vec3 plate; out vec4 color;
void main() {
  float a = .34 * (1. - smoothstep(9., 25., length(q - vec2(2.2, .4))));
  color = vec4(plate * .22 * a, a);
}`;

function program(gl: WebGL2RenderingContext, vs: string, fs: string) {
  const p = gl.createProgram();
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ] as const) {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(sh));
    gl.attachShader(p, sh);
  }
  gl.bindAttribLocation(p, 0, "cell");
  gl.linkProgram(p);
  return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
}

export type Camera = { width: number; height: number; tall: number; middle: number };

/** Where the camera stands, and the same projection for the handles in the page. */
function lens({ width, height, tall, middle }: Camera) {
  const c = Math.cos(TILT);
  const s = Math.sin(TILT);
  const zoom = (2 * FAR) / tall;
  const ax = (zoom * height) / width;
  const near = 60;
  const far = 400;
  const k = (far + near) / (near - far);
  const j = (2 * far * near) / (near - far);
  // Column major. Depth is measured along a camera that looks down by TILT at (0, middle, 0).
  const tz = -FAR + middle * -s;
  const matrix = new Float32Array([
    ax,
    0,
    0,
    0,
    0,
    zoom * c,
    s * k,
    -s,
    0,
    -zoom * s,
    c * k,
    -c,
    0,
    -zoom * middle * c,
    tz * k + j,
    -tz,
  ]);
  return { matrix, eye: [0, middle + s * FAR, c * FAR] };
}

export function project(cam: Camera, x: number, y: number) {
  const { matrix: m } = lens(cam);
  const w = m[7] * y + m[15];
  return {
    x: ((m[0] * x) / w / 2 + 0.5) * cam.width,
    y: (0.5 - (m[5] * y + m[13]) / w / 2) * cam.height,
    scale: (m[0] / w / 2) * cam.width,
  };
}

/** Rows of (radius, height, side): outside, rounded lip, inside. */
function rows({ r, h }: Shape) {
  const at = outline(r);
  const list = new Float32Array(ROWS * 4);
  const put = (i: number, x: number, y: number, side: number) => list.set([x, y, side, 0], i * 4);
  const outer = 88;
  const lip = 12;
  const mid = r[3] - WALL / 2;
  const top = h - WALL / 2;
  for (let i = 0; i < outer; i++) {
    const t = i / (outer - 1);
    // A small bevel, so the foot meets the wheel softly.
    const round = Math.min(t * h, 0.5) / 0.5;
    put(i, at(t * (top / h)) - 0.35 * (1 - Math.sqrt(1 - (1 - round) ** 2)), t * top, 0);
  }
  for (let i = 0; i < lip; i++) {
    const a = (i / (lip - 1)) * Math.PI;
    put(outer + i, mid + (Math.cos(a) * WALL) / 2, top + (Math.sin(a) * WALL) / 2, 1);
  }
  const inner = ROWS - outer - lip;
  for (let i = 0; i < inner; i++) {
    const t = 1 - i / (inner - 2);
    const y = BASE + (top - BASE) * Math.max(t, 0);
    put(outer + lip + i, i === inner - 1 ? 0.01 : at(y / h) - WALL, y, 2);
  }
  return list;
}

const wheel = (() => {
  const list = new Float32Array(ROWS * 4);
  for (let i = 0; i < ROWS; i++) {
    const side = i < 2;
    list.set(
      [side ? 15 : 15 * (1 - (i - 2) / (ROWS - 3)), i === 0 ? -1.6 : 0, side ? 1 : 0, 0],
      i * 4,
    );
  }
  return list;
})();

export type Paint = { page: number[]; glass: number[]; plate: number[] };

export function createLathe(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { antialias: true, premultipliedAlpha: true });
  if (!gl) return null;
  const body = program(gl, vertex, fragment);
  const ground = program(gl, shade, shadeColor);
  if (!body || !ground) return null;

  const cells = new Float32Array(ROWS * (COLS + 1) * 2);
  const index = new Uint16Array((ROWS - 1) * COLS * 6);
  for (let y = 0, i = 0, k = 0; y < ROWS; y++)
    for (let x = 0; x <= COLS; x++) {
      cells[i++] = (x / COLS) * Math.PI * 2;
      cells[i++] = y;
      if (y === ROWS - 1 || x === COLS) continue;
      const a = y * (COLS + 1) + x;
      const b = a + COLS + 1;
      for (const v of [a, b, a + 1, a + 1, b, b + 1]) index[k++] = v;
    }
  const strip = gl.createVertexArray();
  gl.bindVertexArray(strip);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, cells, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
  const quad = gl.createVertexArray();
  gl.bindVertexArray(quad);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const at = (p: WebGLProgram, name: string) => gl.getUniformLocation(p, name);
  const pick = gl.useProgram.bind(gl);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  return {
    draw(shape: Shape, spin: number, cam: Camera, paint: Paint, stage = true) {
      const { matrix, eye } = lens(cam);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (stage) {
        gl.disable(gl.DEPTH_TEST);
        pick(ground);
        gl.bindVertexArray(quad);
        gl.uniformMatrix4fv(at(ground, "view"), false, matrix);
        gl.uniform3fv(at(ground, "plate"), paint.plate);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      gl.enable(gl.DEPTH_TEST);
      pick(body);
      gl.bindVertexArray(strip);
      gl.uniformMatrix4fv(at(body, "view"), false, matrix);
      gl.uniform3fv(at(body, "eye"), eye);
      gl.uniform3fv(at(body, "page"), paint.page);
      gl.uniform3fv(at(body, "glass"), paint.glass);
      gl.uniform3fv(at(body, "plate"), paint.plate);
      gl.uniform1f(at(body, "spin"), spin);
      gl.uniform1f(at(body, "high"), shape.h);
      gl.uniform1f(at(body, "foot"), shape.r[0]);
      const radius = outline(shape.r);
      gl.uniform4fv(
        at(body, "radii"),
        Float32Array.from({ length: 64 }, (_, i) => radius(i / 63)),
      );
      const pass = (part: number, profile: Float32Array, ribs: number) => {
        gl.uniform1i(at(body, "part"), part);
        gl.uniform1f(at(body, "ribs"), ribs);
        gl.uniform4fv(at(body, "profile"), profile);
        gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0);
      };
      if (stage) pass(1, wheel, 0);
      pass(0, rows(shape), 0.26);
    },
  };
}
