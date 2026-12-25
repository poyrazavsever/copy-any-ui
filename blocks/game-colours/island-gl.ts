import { program } from "./gl";
import { FOOT, HALF, type Land } from "./land";
import { drawn, linked } from "./ready";

type Rgb = readonly number[];
export type View = {
  /** Turn of the island in radians. */
  yaw: number;
  /** 0: under water, 1: standing. */
  rise: number;
  /** How far the paint has run, 0 to 1.1. */
  flood: number;
  shore: Rgb;
  paint: Rgb;
  /** Seconds, for the lapping of the sea. */
  time: number;
};

const vertex = `
layout(location=0) in vec3 place; layout(location=1) in vec3 normal; layout(location=2) in vec4 facts;
uniform mat4 camera; uniform float rise;
out vec3 n; out vec4 f; out vec3 p;
void main() {
  vec3 q = place; q.y = place.y * rise - (1. - rise) * .1 * step(.0001, place.y);
  n = normalize(vec3(normal.x * rise, normal.y, normal.z * rise)); f = facts; p = q;
  gl_Position = camera * vec4(q, 1.);
}`;

const fragment = `
in vec3 n; in vec4 f; in vec3 p; out vec4 color;
uniform vec3 shore, paint, eye; uniform float flood, time, rise;
const vec3 sun = vec3(-.713, .644, .276);
float line(float v, float at, float wide) { float w = fwidth(v); return 1. - smoothstep(wide * .5 - w * .5, wide * .5 + w, abs(v - at)); }
void main() {
  float out_ = f.x;
  float aa = fwidth(out_);
  float land = 1. - smoothstep(1. - aa, 1. + aa, out_);
  // The sea is the page itself: only light water, foam and shade are laid over it.
  float edge = (1. - smoothstep(${(HALF - 0.45).toFixed(2)}, ${(HALF - 0.05).toFixed(2)}, max(abs(p.x), abs(p.z)))) * rise;
  float lap = sin(time * 1.1 + p.x * 3. + p.z * 2.) * .5 + .5;
  float foam = line(out_, 1.035 + lap * .022, .013) * .95 + line(out_, 1.12 + lap * .02, .007) * .6
    + line(out_, 1.23 + lap * .016, .0055) * .42 + line(out_, 1.37 + lap * .012, .005) * .28 + line(out_, 1.54, .0045) * .16;
  float shallow = smoothstep(1.5, 1., out_) * .26;
  float a = clamp(foam + shallow, 0., 1.) * edge;
  float dark = (1. - f.y) * .16 * edge;
  vec4 sea = vec4(vec3(1.) * a * (1. - dark) + vec3(.16, .12, .4) * dark, a + dark * (1. - a));

  vec3 m = normalize(n);
  float sunny = max(dot(m, sun), 0.) * f.y;
  vec3 light = vec3(.58, .55, .70) * (1. - f.z * 1.1) + vec3(.50, .48, .32) * sunny;
  vec3 plaster = vec3(.985, .975, .985) * light;
  // On level ground the light is exactly 1: there the paint can be judged against the beach.
  float level = dot(vec3(0., 1., 0.), sun);
  float fair = (.62 + .60 * sunny) / (.62 + .60 * level);
  fair = mix(fair, 1., .22) * (1. - max(f.z, 0.) * .5);
  float beach = smoothstep(${FOOT.toFixed(2)} - aa, ${FOOT.toFixed(2)} + aa, out_);
  vec3 sand = shore * mix(1., .8, (1. - f.y) * .7);

  float run = flood - f.w;
  float w = max(fwidth(f.w), .002);
  float wet = smoothstep(-w, w, run) * step(.0001, flood);
  wet = max(wet, smoothstep(1., 1.07, flood));
  float lip = smoothstep(.05, .0, run) * (1. - smoothstep(1., 1.06, flood));
  vec3 look = normalize(eye - p);
  float gloss = pow(max(dot(m, normalize(sun + look)), 0.), 42.) * f.y;
  vec3 coat = paint * fair * (1. - lip * .16) + gloss * .24 + lip * wet * .05;
  vec3 hill = mix(plaster, coat, wet);
  hill *= 1. - (1. - wet) * smoothstep(-.03, 0., run) * .1 * step(.0001, flood);
  vec3 ground = mix(hill, sand, beach);
  color = mix(sea, vec4(ground, 1.), land);
}`;

const pourVertex = `
layout(location=0) in vec2 corner; uniform vec4 from, to; uniform vec2 ends; uniform float wide, aspect, time; out vec2 u;
void main() {
  float t = mix(ends.x, ends.y, corner.y); u = vec2(corner.x, t);
  vec2 q = mix(from.xy, to.xy, t);
  float thick = wide * (1. - .45 * t) * (1. + .1 * sin(t * 16. - time * 16.));
  gl_Position = vec4(q.x + corner.x * thick / aspect, q.y, to.z, 1.);
}`;
const pourFragment = `
in vec2 u; out vec4 color; uniform vec3 paint;
void main() { float s = sqrt(max(0., 1. - u.x * u.x)); color = vec4(paint * (.72 + .3 * s) + .3 * pow(max(0., 1. - abs(u.x + .4) * 2.6), 2.), 1.); }`;

type Mat = number[];
const times = (a: Mat, b: Mat) =>
  Array.from({ length: 16 }, (_, i) => {
    let v = 0;
    for (let k = 0; k < 4; k++) v += a[k * 4 + (i % 4)] * b[Math.floor(i / 4) * 4 + k];
    return v;
  });

export async function islandScene(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", {
    antialias: true,
    alpha: true,
    premultipliedAlpha: true,
  });
  if (!gl) return null;
  const ground = program(gl, vertex, fragment);
  const stream = program(gl, pourVertex, pourFragment);
  if (!ground || !stream || !(await linked(gl, [ground.made, stream.made]))) return null;
  const shape = gl.createVertexArray();
  const strip = gl.createVertexArray();
  const buffers = [0, 1, 2, 3].map(() => gl.createBuffer());
  let amount = 0;
  let crater = [0, 0.4, 0];

  gl.bindVertexArray(strip);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  const corners: number[] = [];
  for (let i = 0; i <= 24; i++) corners.push(-1, i / 24, 1, i / 24);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(corners), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);

  return {
    drawn: () => drawn(gl),
    load(land: Land) {
      gl.bindVertexArray(shape);
      [land.place, land.normal, land.facts].forEach((data, i) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, buffers[i]);
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, i === 2 ? 4 : 3, gl.FLOAT, false, 0, 0);
      });
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers[3]);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, land.index, gl.STATIC_DRAW);
      amount = land.index.length;
      crater = land.crater;
    },
    /** `pour`: start and end of the falling stream, 0 (bowl) to 1 (crater), and the bowl's lip. */
    draw(v: View, pour: { ends: [number, number]; lip: [number, number] } | null) {
      const wide = canvas.width;
      const tall = canvas.height;
      const aspect = wide / tall;
      gl.viewport(0, 0, wide, tall);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      // Far away and a long lens; the island always fits the shorter side.
      const pitch = 0.66;
      const far = 7.4;
      const zoom = 5 * Math.min(1, aspect / 1.16);
      const [cp, sp] = [Math.cos(pitch), Math.sin(pitch)];
      const [cy, sy] = [Math.cos(v.yaw), Math.sin(v.yaw)];
      const eye = [-sy * cp * far, sp * far, cy * cp * far];
      const turn = [
        cy,
        sy * sp,
        -sy * cp,
        0,
        0,
        cp,
        sp,
        0,
        sy,
        -cy * sp,
        cy * cp,
        0,
        0,
        -0.16,
        -far,
        1,
      ];
      const a = 2;
      const b = 14;
      const lens = [
        zoom / aspect,
        0,
        0,
        0,
        0,
        zoom,
        0,
        0,
        0,
        0,
        (a + b) / (a - b),
        -1,
        0,
        0,
        (2 * a * b) / (a - b),
        0,
      ];
      const camera = times(lens, turn);
      ground.use();
      gl.uniformMatrix4fv(ground.at("camera"), false, camera);
      gl.uniform3fv(ground.at("eye"), eye);
      gl.uniform3fv(ground.at("shore"), v.shore);
      gl.uniform3fv(ground.at("paint"), v.paint);
      gl.uniform1f(ground.at("rise"), v.rise);
      gl.uniform1f(ground.at("flood"), v.flood);
      gl.uniform1f(ground.at("time"), v.time);
      gl.bindVertexArray(shape);
      gl.drawElements(gl.TRIANGLES, amount, gl.UNSIGNED_INT, 0);

      const p = [0, 1, 2, 3].map(
        (i) =>
          camera[i] * crater[0] +
          camera[4 + i] * crater[1] * v.rise +
          camera[8 + i] * crater[2] +
          camera[12 + i],
      );
      const hit = [p[0] / p[3], p[1] / p[3], p[2] / p[3] - 0.004];
      if (pour) {
        stream.use();
        gl.uniform4f(stream.at("from"), pour.lip[0], pour.lip[1], 0, 0);
        gl.uniform4f(stream.at("to"), hit[0], hit[1], hit[2], 0);
        gl.uniform2fv(stream.at("ends"), pour.ends);
        gl.uniform1f(stream.at("wide"), 0.026);
        gl.uniform1f(stream.at("aspect"), aspect);
        gl.uniform1f(stream.at("time"), v.time);
        gl.uniform3fv(stream.at("paint"), v.paint);
        gl.bindVertexArray(strip);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, corners.length / 2);
      }
      return hit;
    },
  };
}
