import type { Shape } from "./shape";
import { type Dough, KNOT } from "./sim";

/* Draws the dough: shape and height from one texture, pull and dents from another. */

const VERTEX = `#version 300 es
in vec2 aAt;
uniform vec2 uPage;
out vec2 vAt;
void main() {
  vAt = (aAt * vec2(.5, -.5) + .5) * uPage;
  gl_Position = vec4(aAt, 0., 1.);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 vAt;
out vec4 color;
uniform sampler2D uShape;
uniform sampler2D uField;
uniform vec2 uSpan;
uniform vec2 uNet;
uniform float uSize;
uniform float uDot;
uniform vec3 uDough;
uniform vec3 uShade;
uniform vec3 uCrust;
uniform vec3 uTable;

vec3 field(vec2 p) { return texture(uField, (p / ${KNOT}. + .5) / uNet).xyz; }
/* x: distance to the edge, y: height, z: how flat. */
vec3 dough(vec2 p) {
  vec3 k = field(p);
  vec2 s = texture(uShape, (p - k.xy) / uSpan).rg;
  float far = s.x + k.z * uSize * .034;
  float edge = clamp(far / (uSize * .03), 0., 1.);
  edge = sqrt(1. - (1. - edge) * (1. - edge));
  float puff = 1.75 * tanh(s.y / 1.75) * .8 + .2 * edge;
  float flat_ = .26 * edge;
  float h = mix(min(puff, edge * 1.6), flat_, clamp(k.z, -.35, 1.));
  return vec3(far, max(h, 0.), k.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  vec4 h = fract(sin(vec4(dot(i, vec2(12.99, 78.23)), dot(i + vec2(1., 0.), vec2(12.99, 78.23)), dot(i + vec2(0., 1.), vec2(12.99, 78.23)), dot(i + 1., vec2(12.99, 78.23)))) * 43758.5453);
  return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y);
}
void main() {
  vec3 d = dough(vAt);
  float cover = clamp(d.x / uDot + .5, 0., 1.);
  /* The shadow falls down and to the right and is longer where the dough is high. */
  vec2 fall = vec2(.028, .042) * uSize;
  float under = dough(vAt - fall).x;
  float close = dough(vAt - fall * .3).x;
  float shadow = .5 * smoothstep(-.045 * uSize, .03 * uSize, under) + .36 * smoothstep(-.02 * uSize, .012 * uSize, close);
  vec3 table = mix(uTable, uTable * .18, clamp(shadow, 0., 1.));
  if (cover <= 0.) { color = vec4(table, shadow > .002 ? 1. : 0.); return; }

  float e = uSize * .007;
  float hx = dough(vAt + vec2(e, 0.)).y - dough(vAt - vec2(e, 0.)).y;
  float hy = dough(vAt + vec2(0., e)).y - dough(vAt - vec2(0., e)).y;
  vec2 lump = vAt - field(vAt).xy;
  float bump = (noise(lump * .045) + noise(lump * .11) * .5) * .035;
  float bx = (noise((lump + vec2(3., 0.)) * .045) + noise((lump + vec2(3., 0.)) * .11) * .5) * .035 - bump;
  float by = (noise((lump + vec2(0., 3.)) * .045) + noise((lump + vec2(0., 3.)) * .11) * .5) * .035 - bump;
  float tall = uSize * .13;
  vec3 n = normalize(vec3(-hx * tall / (2. * e) - bx * tall / 6., -hy * tall / (2. * e) - by * tall / 6., 1.));

  vec3 key = normalize(vec3(-.5, -.72, .74));
  float lit = dot(n, key);
  /* Light gets a little way into dough, so the dark side starts late and stays warm. */
  float soft = smoothstep(-.42, .92, lit);
  vec3 c = mix(uShade, uDough, soft);
  c = mix(c, uCrust, .75 * smoothstep(.1, -.75, lit) + .3 * smoothstep(.035 * uSize, 0., d.x) * (1. - soft));
  c += (vec3(1., .985, .95) - c) * (.6 * pow(max(dot(n, normalize(key + vec3(0., 0., 1.))), 0.), 26.));
  /* Flour stays where the pin and the fingers have been. */
  float dust = smoothstep(.5, .78, noise(lump * .55) * .55 + noise(lump * .21) * .6);
  c = mix(c, vec3(1., .975, .93), clamp(d.z, 0., 1.) * (.16 + .42 * dust) * soft);
  c *= 1. + (noise(vAt * 1.7) - .5) * .022;
  color = vec4(mix(table, c, cover), max(cover, shadow > .002 ? 1. : 0.));
}`;

export type Skin = {
  shape: (s: Shape, page: [number, number], sharp: number) => void;
  draw: (d: Dough) => void;
};

export function makeSkin(
  canvas: HTMLCanvasElement,
  colors: (name: string) => number[],
): Skin | null {
  const gl = canvas.getContext("webgl2", {
    antialias: false,
    alpha: true,
    premultipliedAlpha: false,
  });
  if (!gl) return null;
  const take = gl.useProgram.bind(gl);
  const program = gl.createProgram();
  for (const [type, code] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  take(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, "aAt");
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const u = (name: string) => gl.getUniformLocation(program, name);
  for (const unit of [0, 1]) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  gl.uniform1i(u("uShape"), 0);
  gl.uniform1i(u("uField"), 1);
  for (const [name, color] of [
    ["uDough", "--sec-dough"],
    ["uShade", "--sec-shade"],
    ["uCrust", "--sec-crust"],
    ["uTable", "--sec-bg"],
  ])
    gl.uniform3fv(u(name), colors(color));

  return {
    shape(s, page, sharp) {
      canvas.width = Math.round(page[0] * sharp);
      canvas.height = Math.round(page[1] * sharp);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(u("uPage"), page[0], page[1]);
      gl.uniform2f(u("uSpan"), s.w * 2, s.h * 2);
      gl.uniform1f(u("uSize"), s.size);
      gl.uniform1f(u("uDot"), 1 / sharp);
      gl.activeTexture(gl.TEXTURE0);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, s.w, s.h, 0, gl.RG, gl.FLOAT, s.data);
    },
    draw(d) {
      gl.uniform2f(u("uNet"), d.w, d.h);
      gl.activeTexture(gl.TEXTURE1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, d.w, d.h, 0, gl.RGBA, gl.FLOAT, d.now);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
  };
}
