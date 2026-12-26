/* A small renderer: one light with a shadow map, a lacquered finish, a lamp inside the box. */

import { STRIDE, type V3 } from "./mesh";
import { linked } from "./ready";

const vertex = `#version 300 es
layout(location=0) in vec3 aPlace;
layout(location=1) in vec3 aNormal;
layout(location=2) in vec2 aSpot;
layout(location=3) in vec4 aColour;
uniform mat4 uModel, uView, uSun;
out vec3 vWorld, vNormal, vOwn;
out vec2 vSpot;
out vec4 vColour, vSun;
void main() {
  vec4 w = uModel * vec4(aPlace, 1.);
  vWorld = w.xyz;
  vOwn = aPlace;
  vNormal = mat3(uModel) * aNormal;
  vSpot = aSpot;
  vColour = aColour;
  vSun = uSun * w;
  gl_Position = uView * w;
}`;

const fragment = `#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 vWorld, vNormal, vOwn;
in vec2 vSpot;
in vec4 vColour, vSun;
uniform int uKind;
uniform sampler2D uSheet;
uniform sampler2DShadow uShade;
uniform vec3 uEye, uSunWay, uLamp, uDark, uLit, uSky;
uniform float uGlow, uTurn, uMark, uFade, uTime;
out vec4 oInk;

float shade(float spread) {
  vec3 p = vSun.xyz / vSun.w * .5 + .5;
  float s = 0.;
  for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++)
    s += texture(uShade, vec3(p.xy + vec2(i, j) * spread, p.z - .0022));
  return s / 25.;
}
float pane(float a, float b, float w, float h, vec2 at) {
  vec2 d = abs(at - vec2(a, b)) - vec2(w, h);
  return smoothstep(.06, -.06, max(d.x, d.y));
}
vec3 room(vec3 d, float blur) {
  vec2 at = vec2(atan(d.x, d.z), asin(clamp(d.y, -1., 1.)));
  float k = pane(-.75, .72, .42, .34, at) * 2.6;
  k *= 1. - .8 * max(smoothstep(.035, .015, abs(at.x + .75)), smoothstep(.035, .015, abs(at.y - .72)));
  k += pane(1.5, .4, .16, .6, at) * 1.1;
  return mix(uLit * .35, uSky, smoothstep(-.2, .7, d.y)) * .8 + k * (1. - blur * .6);
}
void main() {
  if (uKind == 1) {
    float c = cos(uTurn), s = sin(uTurn);
    vec2 q = vec2(c * vWorld.x - s * vWorld.z, s * vWorld.x + c * vWorld.z);
    vec2 d = abs(q) - vec2(1.27, .82);
    float gap = length(max(d, 0.)) + min(max(d.x, d.y), 0.);
    float a = (1. - shade(.0042)) * .36 * smoothstep(3.4, 1.2, length(vWorld.xz));
    a = max(a, .62 * exp(-max(gap, 0.) * 11.)) + .16 * exp(-max(gap, 0.) * 2.2);
    a = min(a, .72) * uFade;
    oInk = vec4(uDark * a, a);
    return;
  }
  if (uKind == 2) {
    float up = vSpot.y, x = vSpot.x;
    float a = smoothstep(1., .1, abs(x)) * pow(1. - up, 1.1) * smoothstep(0., .04, up);
    a *= .82 + .18 * sin(x * 9. + uTime * .7) * sin(x * 23. - uTime * .43);
    a *= uGlow * .95;
    oInk = vec4(vec3(1., .98, .66) * a, a);
    return;
  }
  vec3 n = normalize(vNormal), e = normalize(uEye - vWorld);
  if (dot(n, e) < 0.) n = -n;
  bool own = vColour.a > .5;
  float shine = own ? vColour.a - 1. : .42;
  vec3 wood = pow(texture(uSheet, vSpot).rgb, vec3(2.2));
  vec3 base = own ? vColour.rgb : wood;
  bool metal = shine > 1.5;
  float sun = max(dot(n, uSunWay), 0.) * shade(.0011);
  float low = smoothstep(0., .5, vWorld.y);
  vec3 sky = mix(uLit * .42, vec3(.98, 1., 1.02), n.y * .5 + .5) * mix(.55, 1., low);
  vec3 light = sky * .52 + sun * vec3(1.32, 1.22, 1.04);
  vec3 to = uLamp - vWorld;
  float near = dot(to, to);
  light += uGlow * vec3(3.4, 2.5, 1.) * (max(dot(n, normalize(to)), 0.) * .8 + .2) * .6 / (.24 + near) * step(.5, uGlow + float(uKind == 3));
  vec3 r = reflect(-e, n);
  float edge = pow(1. - max(dot(n, e), 0.), 5.);
  vec3 seen = room(r, own ? 0. : .45);
  vec3 ink;
  if (metal) ink = base * (seen * .95 + light * .28);
  else ink = base * light + seen * (.045 + .5 * edge) * shine * mix(.4, 1., low);
  ink = ink * (1. + uMark * .5) + uMark * vec3(1., .86, .5) * .07;
  ink = ink * (1. + ink * .12) / (1. + ink * .42);
  oInk = vec4(pow(ink, vec3(1. / 2.2)), 1.);
}`;

const shadowOnly = "#version 300 es\nprecision mediump float;\nvoid main() {}";

export type Mat = Float32Array;
export type Part = { from: number; count: number };
export type Drawn = { part: Part; model: Mat; mark?: number; item?: boolean };
export type Scene = {
  drawn: Drawn[];
  view: Mat;
  eye: V3;
  turn: number;
  glow: number;
  lamp: V3;
  beam: Mat;
  time: number;
};

const SUN: V3 = (() => {
  const v = [-0.5, 1, 0.55];
  const l = Math.hypot(...v);
  return v.map((q) => q / l) as V3;
})();
const MAP = 1024;

/** Looks along the light at everything within three units of the box. */
const sunMatrix = () => {
  const [x, y, z] = SUN;
  const l = Math.hypot(x, z);
  const u = [z / l, 0, -x / l];
  const v = [y * u[2], z * u[0] - x * u[2], -y * u[0]];
  const s = 1 / 2.9;
  const mid = [0, 0.9, 0];
  const o = (a: number[]) => -(a[0] * mid[0] + a[1] * mid[1] + a[2] * mid[2]) * s;
  return new Float32Array([
    u[0] * s,
    v[0] * s,
    -x * s * 0.6,
    0,
    u[1] * s,
    v[1] * s,
    -y * s * 0.6,
    0,
    u[2] * s,
    v[2] * s,
    -z * s * 0.6,
    0,
    o(u),
    o(v),
    -o([x, y, z]) * 0.6,
    1,
  ]);
};

export async function makeRenderer(
  canvas: HTMLCanvasElement,
  data: Float32Array,
  sheet: HTMLCanvasElement,
  colour: { dark: V3; lit: V3; sky: V3 },
  gone: AbortSignal,
) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
  });
  if (!gl) return null;
  const program = (vs: string, fs: string) => {
    const p = gl.createProgram() as WebGLProgram;
    for (const [type, text] of [
      [gl.VERTEX_SHADER, vs],
      [gl.FRAGMENT_SHADER, fs],
    ] as const) {
      const one = gl.createShader(type) as WebGLShader;
      gl.shaderSource(one, text);
      gl.compileShader(one);
      gl.attachShader(p, one);
    }
    gl.linkProgram(p);
    return p;
  };
  const main = program(vertex, fragment);
  const dark = program(vertex, shadowOnly);
  if (!(await linked(gl, [main, dark])) || gone.aborted) return null;

  const names =
    "uModel uView uSun uKind uSheet uShade uEye uSunWay uLamp uDark uLit uSky uGlow uTurn uMark uFade uTime";
  const at = Object.fromEntries(names.split(" ").map((n) => [n, gl.getUniformLocation(main, n)]));
  const dm = gl.getUniformLocation(dark, "uModel");
  const dv = gl.getUniformLocation(dark, "uView");

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  let off = 0;
  [3, 3, 2, 4].forEach((n, i) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, n, gl.FLOAT, false, STRIDE * 4, off * 4);
    off += n;
  });

  const wood = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, wood);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const fine = gl.getExtension("EXT_texture_filter_anisotropic");
  if (fine) gl.texParameterf(gl.TEXTURE_2D, fine.TEXTURE_MAX_ANISOTROPY_EXT, 8);

  const map = gl.createTexture();
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, map);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, MAP, MAP);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  const target = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, target);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, map, 0);
  gl.drawBuffers([gl.NONE]);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  const sun = sunMatrix();
  const still = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  gl.enable(gl.DEPTH_TEST);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  return {
    gl,
    /** `flat` holds the ground and the beam, the two parts that are not things. */
    draw: (s: Scene, flat: { ground: Part; beam: Part }) => {
      gl.useProgram(dark);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      gl.viewport(0, 0, MAP, MAP);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(1.5, 2);
      gl.uniformMatrix4fv(dv, false, sun);
      for (const d of s.drawn) {
        gl.uniformMatrix4fv(dm, false, d.model);
        gl.drawArrays(gl.TRIANGLES, d.part.from, d.part.count);
      }
      gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      gl.useProgram(main);
      gl.uniformMatrix4fv(at.uView, false, s.view);
      gl.uniformMatrix4fv(at.uSun, false, sun);
      gl.uniform1i(at.uSheet, 0);
      gl.uniform1i(at.uShade, 1);
      gl.uniform3fv(at.uEye, s.eye);
      gl.uniform3fv(at.uSunWay, SUN);
      gl.uniform3fv(at.uLamp, s.lamp);
      gl.uniform3fv(at.uDark, colour.dark);
      gl.uniform3fv(at.uLit, colour.lit);
      gl.uniform3fv(at.uSky, colour.sky);
      gl.uniform1f(at.uGlow, s.glow);
      gl.uniform1f(at.uTurn, s.turn);
      gl.uniform1f(at.uTime, s.time);
      gl.uniform1f(at.uFade, 1);

      gl.uniform1f(at.uMark, 0);
      gl.uniform1i(at.uKind, 1);
      gl.uniformMatrix4fv(at.uModel, false, still);
      gl.enable(gl.BLEND);
      gl.depthMask(false);
      gl.drawArrays(gl.TRIANGLES, flat.ground.from, flat.ground.count);
      gl.disable(gl.BLEND);
      gl.depthMask(true);
      for (const d of s.drawn) {
        gl.uniform1i(at.uKind, d.item ? 3 : 0);
        gl.uniform1f(at.uMark, d.mark ?? 0);
        gl.uniformMatrix4fv(at.uModel, false, d.model);
        gl.drawArrays(gl.TRIANGLES, d.part.from, d.part.count);
      }
      if (s.glow > 0.01) {
        gl.uniform1i(at.uKind, 2);
        gl.uniformMatrix4fv(at.uModel, false, s.beam);
        gl.enable(gl.BLEND);
        gl.depthMask(false);
        gl.drawArrays(gl.TRIANGLES, flat.beam.from, flat.beam.count);
        gl.disable(gl.BLEND);
        gl.depthMask(true);
      }
    },
    /* The canvas stays with React, so its context must survive: only the heavy things go. */
    stop: () => {
      gl.deleteTexture(wood);
      gl.deleteTexture(map);
      gl.deleteFramebuffer(target);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(main);
      gl.deleteProgram(dark);
    },
  };
}
