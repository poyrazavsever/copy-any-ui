/*
 * The dial, its well and the ring of lamps, lit pixel by pixel. The brushing runs in circles, so the
 * light gathers in two fans; the plate is turned a hair out of true, so the fans sway as it goes round.
 */

/** Radius of the dial as a share of half the canvas. The pointer uses it too. */
export const dialSize = 0.8;

const vertex = `
attribute vec2 p;
varying vec2 at;
void main() { at = p; gl_Position = vec4(p, 0., 1.); }`;

const fragment = `
precision highp float;
varying vec2 at;
uniform float angle, blur, played, px, power;
uniform vec3 metal, hot, warm, well;

const float PI = 3.14159265;
const float LAMPS = 90.;

float hash(vec2 v) { v = fract(v * vec2(123.34, 456.21)); v += dot(v, v + 45.32); return fract(v.x * v.y); }
float noise(vec2 v) {
  vec2 i = floor(v), f = fract(v);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
}
/* The same, but closed into a ring: it repeats after laps steps of y. */
float ringNoise(vec2 v, float laps) {
  vec2 i = floor(v), f = fract(v);
  f = f * f * (3. - 2. * f);
  float a = mod(i.y, laps), b = mod(i.y + 1., laps);
  return mix(mix(hash(vec2(i.x, a)), hash(vec2(i.x + 1., a)), f.x), mix(hash(vec2(i.x, b)), hash(vec2(i.x + 1., b)), f.x), f.y);
}
/* 1 inside, 0 outside, one soft pixel between. */
float disc(float r, float edge) { return smoothstep(edge + px, edge - px, r); }
float band(float r, float a, float b) { return disc(r, b) * (1. - disc(r, a)); }

/* How bright brushed metal is, for a grain direction and a lamp. */
float sheen(vec2 grain, vec3 n, vec3 lamp, float tight) {
  vec3 h = normalize(lamp + vec3(0., 0., 1.));
  vec3 t = normalize(vec3(grain, 0.) - n * dot(vec3(grain, 0.), n));
  float d = dot(t, h);
  return pow(max(0., 1. - d * d), tight) * max(0., dot(n, h));
}

void main() {
  float r = length(at);
  float turn = atan(at.y, at.x);
  vec2 out_ = at / max(r, .0001);
  vec2 round_ = vec2(-out_.y, out_.x);
  float own = turn + angle;
  float lap = fract(own / (2. * PI));
  vec2 spun = vec2(cos(own), sin(own)) * r;
  vec3 key = normalize(vec3(-.62, .92, .62));
  vec3 fill = normalize(vec3(.9, -.55, .8));

  /* Lamps: how far round from twelve o'clock, 0 to 1. */
  float along = fract(.25 - turn / (2. * PI));
  float cell = (floor(along * LAMPS) + .5) / LAMPS;
  float on = smoothstep(cell - .5 / LAMPS, cell + .5 / LAMPS, played);
  vec3 lampTint = mix(hot, warm, smoothstep(0., 1., cell));
  vec2 inLamp = vec2((along - cell) * 2. * PI * r, r - .905);
  float shape = length(max(abs(inLamp) - vec2(.0052, .017), 0.)) - .0042;
  float lamp = smoothstep(px, -px, shape);
  /* Light spilling from the lit part, softer the further it goes. */
  float ends = min(min(abs(along - played), abs(along)), abs(1. - along)) * 2. * PI * .9;
  float inside = step(along, played);
  float spill = inside * (1. - .5 * exp(-ends * 9.)) + (1. - inside) * .5 * exp(-ends * 9.);
  spill *= step(.0005, played);
  vec3 spillTint = mix(hot, warm, inside > .5 ? along : played);

  vec3 c = vec3(0.);
  float a = 0.;

  /* The well: dark, shaded at the upper left, its lower right lip catching light. */
  float lean = dot(out_, normalize(vec2(-.6, .8)));
  float hole = disc(r, .975);
  float rim = band(r, .972, .985);
  vec3 pit = well * (.92 - .5 * lean * smoothstep(.8, .98, r));
  pit = mix(pit, well * .45, smoothstep(.86, .8, r) * .8);
  float far = length(at - vec2(.045, -.075));
  pit *= mix(.38, 1., smoothstep(.76, .95, far));
  pit += spillTint * spill * .2 * exp(-pow((r - .905) / .035, 2.)) * power;
  pit = mix(pit, mix(well * 1.75, lampTint * 1.08, on * power), lamp);
  c = pit * hole;
  a = hole;
  c = mix(c, vec3(.75, .84, .9), rim * max(0., -lean) * .3);
  a = max(a, rim * max(0., -lean) * .3);

  /* The grip: a knurled edge. */
  float teeth = own * 72.;
  float slope = cos(teeth) * (1. - blur * .85);
  vec3 ng = normalize(vec3(out_ * .85 + round_ * slope * .9, .62));
  float g = .13 + .75 * pow(max(0., dot(ng, key)), 2.) + .22 * pow(max(0., dot(ng, fill)), 4.);
  g *= .72 + .28 * smoothstep(-1., .4, sin(teeth + 1.2) * (1. - blur));
  g *= smoothstep(dialSizeV, dialSizeV - .02, r) * .5 + .5;
  vec3 grip = metal * g * 1.05 + spillTint * spill * power * (.2 + .34 * max(0., slope)) * smoothstep(.735, .8, r);
  float isGrip = disc(r, dialSizeV);
  c = mix(c, grip, isGrip);

  /* A polished chamfer between grip and face. */
  float isCut = disc(r, .742);
  float bright = pow(max(0., lean), 3.) * 1.1 + pow(max(0., -lean), 8.) * .5;
  c = mix(c, metal * (.3 + bright * 1.5) + spillTint * spill * power * .16, isCut);

  /* The face: circles of fine scratches. */
  float isFace = disc(r, .728);
  vec2 tilt = .075 * vec2(cos(-angle), sin(-angle));
  float fine = ringNoise(vec2(r * 520., lap * 14.), 14.) - .5;
  float finer = ringNoise(vec2(floor(r / max(px, .0016)), lap * 56.), 56.) - .5;
  float wide = noise(spun * 3.4 + 4.) - .5;
  float drift = fine * .34 + wide * .3;
  vec2 grain = normalize(round_ + out_ * drift);
  vec3 n = normalize(vec3(tilt, 1.));
  float light = sheen(grain, n, key, 15.) * 1.0 + sheen(grain, n, fill, 26.) * .34;
  float base = .27 + .1 * (at.y - at.x * .4);
  vec3 face = metal * (base + light * (.98 + fine * .55 + finer * .22) + finer * .035);
  face += spillTint * spill * power * .13 * smoothstep(.45, .74, r) * (1. + fine);
  face *= 1. - .28 * smoothstep(.41, .355, r);
  c = mix(c, face, isFace);

  /* A thumb rest, ground into the face. It travels with the dial, its shade stays with the lamp. */
  vec2 rest = .555 * vec2(cos(PI * .5 - angle), sin(PI * .5 - angle));
  vec2 d = (at - rest) / .098;
  float dr = length(d);
  float isRest = smoothstep(1. + px * 10., 1. - px * 10., dr);
  vec3 nd = normalize(vec3(-d * .95, .8));
  vec2 ring = vec2(-d.y, d.x) / max(dr, .001);
  float bowl = .11 + .62 * pow(max(0., dot(nd, key)), 2.2) + .4 * sheen(ring, nd, key, 22.);
  bowl *= .92 + .16 * noise(vec2(dr * 60., 2.));
  c = mix(c, metal * bowl, isRest);
  float lip = smoothstep(.09, 0., abs(dr - 1.03));
  c += metal * lip * (.42 * max(0., dot(normalize(d + .0001), vec2(.6, -.8))));

  /* The window in the middle stands still. */
  float isLip = disc(r, .352);
  c = mix(c, metal * (.2 + .9 * pow(max(0., -lean), 4.) + .25 * pow(max(0., lean), 6.)), isLip);
  float isGlass = disc(r, .338);
  vec3 glass = well * (.5 - .22 * lean * smoothstep(.2, .34, r));
  glass += vec3(.6, .72, .8) * .035 * smoothstep(.02, -.02, dot(at, vec2(.5, -.86)) + .07) * smoothstep(.34, .1, r);
  c = mix(c, glass, isGlass);

  c += (hash(at * 311.) - .5) * .012 * a;
  gl_FragColor = vec4(c, a);
}`.replaceAll("dialSizeV", dialSize.toFixed(3));

const names = ["angle", "blur", "played", "px", "power", "metal", "hot", "warm", "well"] as const;
type Tints = Record<"metal" | "hot" | "warm" | "well", number[]>;

export function dialPainter(canvas: HTMLCanvasElement, tints: Tints) {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
  });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [kind, text] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(kind);
    if (!shader) return null;
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      if (!gl.isContextLost()) console.error(gl.getShaderInfoLog(shader));
      return null;
    }
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, "p");
  gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
  const spot = Object.fromEntries(names.map((x) => [x, gl.getUniformLocation(program, x)]));
  for (const x of ["metal", "hot", "warm", "well"] as const) gl.uniform3fv(spot[x], tints[x]);

  return {
    resize(size: number) {
      const side = Math.round(size * Math.min(devicePixelRatio || 1, 2));
      if (canvas.width === side) return;
      canvas.width = side;
      canvas.height = side;
      gl.viewport(0, 0, side, side);
      gl.uniform1f(spot.px, 1.6 / side);
    },
    draw(angle: number, speed: number, played: number, power: number) {
      gl.uniform1f(spot.angle, angle % (Math.PI * 2));
      gl.uniform1f(spot.blur, Math.min(1, Math.abs(speed) / 14));
      gl.uniform1f(spot.played, played);
      gl.uniform1f(spot.power, power);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
