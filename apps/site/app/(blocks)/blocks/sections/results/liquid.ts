/** Draws up to four glowing columns of liquid in one WebGL canvas. All lengths are CSS pixels. */

const vertex = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";

const fragment = `
precision highp float;
uniform float uDpr, uTime, uHalf, uBase, uSoft;
uniform vec4 uX, uLevel, uTilt, uStir;
uniform vec3 uCool, uHot;

float box(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r;
}

vec4 column(vec2 p, float cx, float level, float tilt, float stir, float seed) {
  if (level < 1.) return vec4(0.);
  float y = p.y - uBase;
  float x = (p.x - cx) / uHalf;
  float wave = sin(x * 2.3 + uTime * 1.7 + seed) * 0.62 + sin(x * 4.4 - uTime * 2.6 + seed * 2.) * 0.38;
  // A shallow puddle barely moves, so the surface never dips below the foot.
  float top = max(level + (wave * stir + tilt * x) * smoothstep(0., 110., level), 1.);
  float up = clamp(y / max(top, 1.), 0., 1.3);
  float bloom = smoothstep(0.2, 1.05, up);
  // The glass is crisp at the foot and dissolves into light towards the surface.
  float half_ = uHalf + 7. * bloom * bloom;
  float r = min(uHalf * 0.46, top * 0.5);
  float d = box(vec2(p.x - cx, y - top * 0.5), vec2(half_, top * 0.5), r);
  float soft = mix(0.8, uSoft, bloom * bloom);
  float body = 1. - smoothstep(-soft, soft, d);

  float across = smoothstep(-1.05, 1.1, x + (up - 0.5) * 0.35);
  vec3 col = mix(uCool, uHot, across);
  // Slow light moving up inside, brighter while the level is moving.
  float drift = sin(x * 2.6 + sin(y * 0.018 - uTime * 0.9 + seed) * 1.6 + seed);
  col += (0.035 + min(stir, 16.) * 0.007) * drift;
  // The surface itself: a bright skin that follows the wave.
  float skin = exp(-pow((y - top + uSoft * 0.75) / (uSoft * 0.42), 2.));
  col = mix(col, mix(uCool, vec3(1.), 0.55), skin * 0.62 * (1. - 0.45 * across));

  float halo = exp(-max(d, 0.) / 30.) * 0.3 * (0.35 + 0.65 * bloom) * smoothstep(-70., 30., y) * (1. - smoothstep(20., 56., d));
  float a = body + (1. - body) * halo;
  vec3 light = mix(uHot, uCool, 0.25);
  return vec4(col * body + light * (1. - body) * halo, a) * smoothstep(1., 26., level);
}

void main() {
  vec2 p = gl_FragCoord.xy / uDpr;
  vec4 o = vec4(0.);
  for (int i = 0; i < 4; i++) {
    vec4 c = i == 0 ? column(p, uX.x, uLevel.x, uTilt.x, uStir.x, 0.)
      : i == 1 ? column(p, uX.y, uLevel.y, uTilt.y, uStir.y, 1.7)
      : i == 2 ? column(p, uX.z, uLevel.z, uTilt.z, uStir.z, 3.1)
      : column(p, uX.w, uLevel.w, uTilt.w, uStir.w, 4.6);
    o = c + o * (1. - c.a);
  }
  // A little dither keeps the long gradients from banding.
  float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  o.rgb += n / 160. * o.a;
  gl_FragColor = o;
}`;

export type Frame = {
  time: number;
  x: number[];
  level: number[];
  tilt: number[];
  stir: number[];
  half: number;
  base: number;
  soft: number;
};

/** Any CSS colour to 0..1 rgb. */
function rgb(color: string) {
  const c = document.createElement("canvas");
  c.width = 1;
  c.height = 1;
  const ctx = c.getContext("2d");
  if (!ctx) return [0, 0.4, 1];
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => v / 255);
}

export function createLiquid(canvas: HTMLCanvasElement, cool: string, hot: string) {
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, "a");
  gl.vertexAttribPointer(gl.getAttribLocation(program, "a"), 2, gl.FLOAT, false, 0, 0);
  const at = (n: string) => gl.getUniformLocation(program, n);
  const u = Object.fromEntries(
    ["uDpr", "uTime", "uHalf", "uBase", "uSoft", "uX", "uLevel", "uTilt", "uStir"].map((n) => [
      n,
      at(n),
    ]),
  );
  gl.uniform3fv(at("uCool"), rgb(cool));
  gl.uniform3fv(at("uHot"), rgb(hot));
  let dpr = 1;

  return {
    resize(w: number, h: number) {
      dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    draw(f: Frame) {
      gl.uniform1f(u.uDpr, dpr);
      gl.uniform1f(u.uTime, f.time);
      gl.uniform1f(u.uHalf, f.half);
      gl.uniform1f(u.uBase, f.base);
      gl.uniform1f(u.uSoft, f.soft);
      gl.uniform4fv(u.uX, f.x);
      gl.uniform4fv(u.uLevel, f.level);
      gl.uniform4fv(u.uTilt, f.tilt);
      gl.uniform4fv(u.uStir, f.stir);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
