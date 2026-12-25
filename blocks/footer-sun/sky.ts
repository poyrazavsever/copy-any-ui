export type RGB = [number, number, number];
/** The colours of one hour: high sky, low sky, water, land, sun. */
export type Hour = [RGB, RGB, RGB, RGB, RGB];

export type View = {
  w: number;
  h: number;
  sunX: number;
  sunY: number;
  radius: number;
  horizon: number;
  /** top of the headline: the sky is even from here down, so the words stay readable */
  even: number;
  hour: Hour;
  /** 0 noon, 1 night */
  late: number;
  time: number;
  /** pointer: x, y, how strongly it stirs the water */
  hand: [number, number, number];
};

const VERT = `attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;

const FRAG = `precision highp float;
uniform vec2 uSize; uniform float uDpr, uRadius, uHorizon, uEven, uLate, uTime;
uniform vec2 uSun; uniform vec3 uHand;
uniform vec3 uHigh, uLow, uWater, uDisc;

float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float soft(float d){ return smoothstep(.6, -.6, d * min(uDpr, 2.)); }

void main(){
  vec2 p = vec2(gl_FragCoord.x, uSize.y * uDpr - gl_FragCoord.y) / uDpr;
  float up = uHorizon - p.y;
  vec3 o;
  if (up > 0.){
    // The sky keeps one even colour behind the headline and only deepens above it.
    o = mix(uHigh, uLow, smoothstep(uEven - uSize.y * .42, uEven, p.y));
    vec2 cell = floor(p / 60.), at = (cell + .15 + .7 * vec2(hash(cell), hash(cell + 7.))) * 60.;
    float big = hash(cell + 19.);
    float star = smoothstep(.8, -.6, length(p - at) - .4 - 1.2 * big * big) * step(.4, hash(cell + 3.));
    o = mix(o, vec3(1., .96, .88), star * smoothstep(.86 + big * .08, 1., uLate) * (.75 + .25 * sin(uTime * (1. + big) + big * 40.)));

    // The sun, cut into strips. They hang above the water like a blind: whole at the top, thinner
    // and further apart the closer they come to it. The sun slides down behind them.
    float s = uRadius * .034;
    float j = floor((-s + sqrt(s * s + 2. * s * .34 * up)) / (s * .34));
    float y0 = s * j + s * .17 * j * j, tall = s * (1. + .34 * (j + .5));
    float full = clamp((y0 + tall * .5) / (uRadius * 1.15), 0., 1.);
    float breath = .05 * sin(uTime * 1.1 - j * .75) * (1. - full);
    float ink = clamp(mix(.34, 1.02, pow(full, .8)) + breath, .1, 1.02);
    float strip = soft(abs(up - y0 - tall * .5) - tall * .5 * ink);
    if (ink > .985) strip = 1.;
    o = mix(o, uDisc, strip * soft(length(p - uSun) - uRadius));
  } else {
    float down = -up;
    o = mix(uWater, uWater * .72, smoothstep(0., uSize.y * .3, down));
    o = mix(o, uLow, .5 * exp(-down / 9.) * (1. - smoothstep(.86, 1., uLate) * .5));

    // The reflection: rounded strips, close together at the horizon and wider apart near the shore.
    float s = max(uRadius * .02, 4.6);
    float j = floor((-s + sqrt(s * s + 2. * s * .3 * down)) / (s * .3));
    float y0 = s * j + s * .15 * j * j, tall = s * (1. + .3 * (j + .5));
    float mid = y0 + tall * .5;
    float shown = clamp((uHorizon - uSun.y + uRadius) / uRadius, 0., 1.);
    float v = (mid * 1.7 - (uHorizon - uSun.y)) / uRadius;           // the mirrored circle, squeezed
    float half_ = uRadius * sqrt(max(0., 1. - v * v));
    half_ = max(half_, uRadius * .32 * shown * step(v, 1.4)) * (.86 + .16 * sin(j * 2.4 + uTime * .7));
    half_ *= smoothstep(0., .25, shown);
    float stir = uHand.z * exp(-pow((p.x - uHand.x) / 150., 2.) - pow((uHorizon + mid - uHand.y) / 70., 2.));
    float sway = sin(j * 1.9 - uTime * 1.3) * (4. + mid * .09) + stir * 46. * sin(j * 2.1 + uTime * 3.);
    float thick = tall * .5 * mix(.62, .4, clamp(mid / (uSize.y * .24), 0., 1.));
    vec2 q = vec2(abs(p.x - uSun.x - sway) - half_ + thick, down - mid);
    float d = length(vec2(max(q.x, 0.), q.y)) - thick;
    o = mix(o, uDisc, soft(d) * step(2., half_) * .94);

    // A few calm lines of sky on the rest of the water.
    float n = hash(vec2(j, 5.)), wide = 26. + 90. * hash(vec2(j, 8.));
    float x = mod(p.x + n * 900. + uTime * (3. + 5. * n), 430. + 300. * n) - 200.;
    float line = length(vec2(max(abs(x) - wide, 0.), down - mid)) - .8 - mid * .006;
    o = mix(o, uLow, soft(line) * .34 * step(half_, abs(p.x - uSun.x - sway) - 12.));
  }
  o += (hash(gl_FragCoord.xy) - .5) / 90.;
  gl_FragColor = vec4(o, 1.);
}`;

export function createSky(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) return null;
  const p = gl.createProgram() as WebGLProgram;
  for (const [type, src] of [
    [gl.VERTEX_SHADER, VERT],
    [gl.FRAGMENT_SHADER, FRAG],
  ] as const) {
    const s = gl.createShader(type) as WebGLShader;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(s) ?? "shader");
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  const activate = gl.useProgram.bind(gl);
  activate(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(p, "a");
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const at = (n: string) => gl.getUniformLocation(p, n);
  const u = {
    size: at("uSize"),
    dpr: at("uDpr"),
    radius: at("uRadius"),
    horizon: at("uHorizon"),
    even: at("uEven"),
    late: at("uLate"),
    time: at("uTime"),
    sun: at("uSun"),
    hand: at("uHand"),
    high: at("uHigh"),
    low: at("uLow"),
    water: at("uWater"),
    disc: at("uDisc"),
  };
  let dpr = 1;
  return {
    size(w: number, h: number, ratio: number) {
      dpr = ratio;
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    draw(v: View) {
      gl.uniform2f(u.size, v.w, v.h);
      gl.uniform1f(u.dpr, dpr);
      gl.uniform1f(u.radius, v.radius);
      gl.uniform1f(u.horizon, v.horizon);
      gl.uniform1f(u.even, v.even);
      gl.uniform1f(u.late, v.late);
      gl.uniform1f(u.time, v.time);
      gl.uniform2f(u.sun, v.sunX, v.sunY);
      gl.uniform3fv(u.hand, v.hand);
      gl.uniform3fv(u.high, v.hour[0]);
      gl.uniform3fv(u.low, v.hour[1]);
      gl.uniform3fv(u.water, v.hour[2]);
      gl.uniform3fv(u.disc, v.hour[4]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
