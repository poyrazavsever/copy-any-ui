import { program } from "./gl";
import { swallow } from "./pigments";
import { drawn, linked } from "./ready";

/** Texels along one side of the paint. */
const SIZE = 420;

export type Swirl = { x: number; y: number; turn: number; wide: number };
export type Drop = { x: number; y: number; wide: number; paint: number[] };

const kept = (p: number[]) => [p[0], p[1], p[2], p[4]];

const square = `layout(location=0) in vec2 corner; out vec2 u; void main() { u = corner; gl_Position = vec4(corner, 0., 1.); }`;

/** One texel holds the shares of blue, red, yellow and black; the rest is white, which hides rounding. */
const step = `
in vec2 u; out vec4 color; uniform sampler2D was; uniform vec4 swirl[8]; uniform vec4 push; uniform float dt, even;
uniform vec4 mean, drop, dropPaint; uniform float reach;
void main() {
  vec2 v = vec2(0.);
  for (int i = 0; i < 8; i++) { vec2 d = u - swirl[i].xy; v += vec2(-d.y, d.x) * swirl[i].z * exp(-dot(d, d) / (swirl[i].w * swirl[i].w + .0001)); }
  vec2 q = u - push.xy; v += push.zw * exp(-dot(q, q) * 26.);
  // Nothing flows through the wall of the bowl.
  float r = length(u); vec2 o = u / max(r, .001);
  v -= o * max(0., dot(v, o)) * smoothstep(reach - .25, reach, r);
  vec4 c = texture(was, (u - v * dt) * .5 + .5);
  if (drop.z > 0.) {
    vec2 d = u - drop.xy; float a = atan(d.y, d.x);
    float w = drop.z * (1. + .08 * sin(a * 3. + drop.w) + .05 * sin(a * 7. + drop.w * 3.));
    c = mix(c, dropPaint, 1. - smoothstep(w - .012, w + .012, length(d)));
  }
  c = mix(c, mean, even);
  color = c;
}`;

const show = `
in vec2 u; out vec4 color; uniform sampler2D was; uniform vec3 eats[5]; uniform float reach;
vec3 paint(vec4 c) {
  vec3 k = c.x * eats[0] + c.y * eats[1] + c.z * eats[2] + c.w * eats[4] + max(0., 1. - dot(c, vec4(1.))) * eats[3];
  vec3 l = 1. + k - sqrt(k * k + 2. * k);
  return mix(l * 12.92, 1.055 * pow(l, vec3(1. / 2.4)) - .055, step(.0031308, l));
}
float bump(vec2 at) { vec4 c = texture(was, at * .5 + .5); return dot(c, vec4(.9, .5, .15, .9)); }
void main() {
  float r = length(u);
  float aa = fwidth(r);
  float a = atan(u.y, u.x);
  float edge = reach * (1. + .006 * sin(a * 3. + 1.) + .004 * sin(a * 5.));
  float inside = (1. - smoothstep(edge - aa, edge + aa, r)) * step(.02, reach);
  vec3 c = paint(texture(was, u * .5 + .5));
  float e = 2.5 / ${SIZE}.;
  vec2 slope = vec2(bump(u + vec2(e, 0.)) - bump(u - vec2(e, 0.)), bump(u + vec2(0., e)) - bump(u - vec2(0., e)));
  // The paint is thick: its edge is round, and seams between two colours stand up a little.
  float wall = smoothstep(edge - .055, edge, r);
  vec3 n = normalize(vec3(-slope * .75 + u / max(r, .001) * wall * 1.1, 1.));
  float lit = dot(n, normalize(vec3(-.5, .7, .9)));
  float flat_ = dot(vec3(0., 0., 1.), normalize(vec3(-.5, .7, .9)));
  c *= 1. + (lit - flat_) * .42;
  float shine = pow(max(0., dot(n, normalize(vec3(-.32, .44, 1.)))), 90.) * wall * .55 + pow(max(0., dot(n, normalize(vec3(-.45, .6, 1.)))), 60.) * .3 * (1. - wall);
  c += shine;
  // The bowl throws its shadow on the paint.
  c *= 1. - .2 * smoothstep(edge * .72, edge, length(u - vec2(.05, -.07))) * (1. - wall * .4);
  color = vec4(c, 1.) * inside;
}`;

export async function bowlScene(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true });
  if (!gl) return null;
  const fine = !!gl.getExtension("EXT_color_buffer_float");
  const move = program(gl, square, step);
  const draw = program(gl, square, show);
  if (!move || !draw || !(await linked(gl, [move.made, draw.made]))) return null;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  let sheets = [0, 1].map(() => {
    const sheet = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, sheet);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      fine ? gl.RGBA16F : gl.RGBA8,
      SIZE,
      SIZE,
      0,
      gl.RGBA,
      fine ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE,
      null,
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const frame = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, sheet, 0);
    return { sheet, frame };
  });

  return {
    drawn: () => drawn(gl),
    step(s: {
      dt: number;
      swirls: Swirl[];
      push: number[];
      drop: (Drop & { seed: number }) | null;
      mean: number[];
      /** How much of the way to one even colour this step goes, 0 to 1. */
      even: number;
      reach: number;
    }) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, sheets[1].frame);
      gl.bindTexture(gl.TEXTURE_2D, sheets[0].sheet);
      gl.viewport(0, 0, SIZE, SIZE);
      move.use();
      gl.uniform4fv(
        move.at("swirl"),
        Array.from({ length: 8 }, (_, i) => {
          const w = s.swirls[i];
          return w ? [w.x, w.y, w.turn, w.wide] : [0, 0, 0, 0];
        }).flat(),
      );
      gl.uniform4fv(move.at("push"), s.push);
      gl.uniform1f(move.at("dt"), s.dt);
      gl.uniform1f(move.at("even"), s.even);
      gl.uniform1f(move.at("reach"), s.reach);
      gl.uniform4fv(move.at("mean"), kept(s.mean));
      gl.uniform4f(
        move.at("drop"),
        s.drop?.x ?? 0,
        s.drop?.y ?? 0,
        s.drop?.wide ?? 0,
        s.drop?.seed ?? 0,
      );
      gl.uniform4fv(move.at("dropPaint"), kept(s.drop?.paint ?? [0, 0, 0, 0, 0]));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      sheets = [sheets[1], sheets[0]];
    },
    draw(reach: number) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.bindTexture(gl.TEXTURE_2D, sheets[0].sheet);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      draw.use();
      gl.uniform3fv(draw.at("eats"), swallow.flat());
      gl.uniform1f(draw.at("reach"), reach);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
