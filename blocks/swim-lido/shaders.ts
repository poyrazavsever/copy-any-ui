/*
 * The water in two passes. First a sheet of light is bent by the waves and lands on the pool floor:
 * where the sheet folds over itself the light adds up, and that is the bright net you see in a pool.
 * Then the floor is drawn as you see it from above, through the same waves.
 */

/** Whole numbers of waves across a square of water sixteen tiles wide, so its edges meet: across, down, steepness, phase. */
const swell = [
  [2, 1, 0.36, 0.4],
  [-1, 3, 0.41, 2.1],
  [3, -2, 0.4, 4.4],
  [1, 4, 0.36, 1.2],
  [-4, 1, 0.36, 5.3],
  [4, 3, 0.31, 3.3],
  [-3, -4, 0.3, 0.9],
  [5, -1, 0.26, 2.8],
];

const f = (n: number) => n.toFixed(5);
const waves = swell
  .map(([m, n, steep, phase]) => {
    const long = Math.hypot(m, n);
    const move = steep / (Math.PI * 2 * long) / long;
    return `d += vec2(${f(m * move)}, ${f(n * move)}) * cos(6.28318531 * dot(x, vec2(${f(m)}, ${f(n)})) + ${f(phase)} - t * ${f(1.15 * Math.sqrt(long))});`;
  })
  .join("\n  ");

/** How far the waves push a ray of light sideways, for a place in the square. */
const bend = `vec2 bend(vec2 x, float t) {
  vec2 d = vec2(0.0);
  ${waves}
  return d;
}`;

export const lightVertex = `#version 300 es
precision highp float;
in vec2 spot;
uniform float t;
out vec2 from;
${bend}
void main() {
  from = spot;
  gl_Position = vec4((spot + bend(spot, t)) * 2.0 - 1.0, 0.0, 1.0);
}`;

/** The light in a pixel is the piece of the sheet that landed there. */
export const lightFragment = `#version 300 es
precision highp float;
in vec2 from;
uniform float pixels;
out vec4 colour;
void main() {
  vec2 a = dFdx(from), b = dFdy(from);
  float light = abs(a.x * b.y - a.y * b.x) * pixels * pixels;
  colour = vec4(min(light, 4.5) * 0.16);
}`;

export const waterVertex = `#version 300 es
in vec2 spot;
void main() { gl_Position = vec4(spot, 0.0, 1.0); }`;

export const waterFragment = `#version 300 es
precision highp float;
uniform vec2 size;
uniform float ratio, top, t, page, cell, square;
uniform vec2 grid;
uniform sampler2D light, ripple, words, others;
uniform vec4 wordBox, otherBox;
uniform vec4 ropes[4];
uniform vec2 winter;
uniform vec3 shallow, deep, cold, letter, red, yellow;
out vec4 colour;
${bend}

/** Slope and hollow of the rings, smoothed over sixteen cells so no cell shows. */
vec3 ring(vec2 p) {
  vec2 q = p / cell - 0.5, i = floor(q), f = q - i;
  vec2 a = (1.0 - f) * (1.0 - f) * (1.0 - f) / 6.0;
  vec2 b = (4.0 - 6.0 * f * f + 3.0 * f * f * f) / 6.0;
  vec2 d = f * f * f / 6.0, c = 1.0 - a - b - d;
  vec2 s0 = a + b, s1 = c + d;
  vec2 p0 = (i - 0.5 + b / s0) / grid, p1 = (i + 1.5 + d / s1) / grid;
  return (texture(ripple, p0).xyz * s0.x + texture(ripple, vec2(p1.x, p0.y)).xyz * s1.x) * s0.y +
    (texture(ripple, vec2(p0.x, p1.y)).xyz * s0.x + texture(ripple, p1).xyz * s1.x) * s1.y;
}

float written(sampler2D text, vec4 box, vec2 p) {
  vec2 w = (p - box.xy) / max(box.zw, 0.01);
  if (box.z < 1.0 || w.x < 0.0 || w.y < 0.0 || w.x > 1.0 || w.y > 1.0) return 0.0;
  return smoothstep(0.34, 0.66, texture(text, w).r);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, 0.0) / ratio;
  p.y = top + size.y - gl_FragCoord.y / ratio;

  // The slope of the rings that swimmers and the pointer leave.
  vec3 rings = ring(p);
  vec2 slope = rings.xy;
  float cup = rings.z;

  vec2 swell = bend(p / square, t);
  vec2 floorAt = p + swell * square * 0.5 - slope * square * 0.076;

  // White tiles, no two quite the same.
  vec2 tile = floorAt * 16.0 / square, in1 = abs(fract(tile) - 0.5);
  vec2 id = floor(tile);
  float tone = fract(sin(dot(mod(id, 97.0), vec2(12.99, 78.23))) * 437.5);
  float soft = 12.0 / square / ratio;
  float grout = smoothstep(0.462 - soft, 0.474 + soft, max(in1.x, in1.y));
  float word = max(written(words, wordBox, floorAt), written(others, otherBox, floorAt));
  vec3 ground = mix(vec3(1.0), letter, word) * (0.965 + 0.05 * tone);
  ground = mix(ground, mix(vec3(0.84), letter * 1.9 + 0.05, word), grout * 0.55);

  // Light: the net, with its colours a hair apart, and a second one that hides the repeat.
  vec2 at = floorAt / square;
  vec2 split = swell * 0.10 + 0.0016;
  vec3 net = vec3(texture(light, at - split).r, texture(light, at).r, texture(light, at + split).r) * 6.25;
  vec2 other = mat2(0.79, 0.61, -0.61, 0.79) * at * 0.62 + vec2(0.31, 0.17);
  float wide = texture(light, other).r * 6.25;
  float drift = 0.5 + 0.5 * sin(p.x * 0.0047 + 1.3 * sin(p.y * 0.0031)) * cos(p.y * 0.0053 + sin(p.x * 0.0023));
  vec3 lit = mix(net, vec3(wide), 0.12 + 0.76 * smoothstep(0.25, 0.75, drift));
  lit = max(lit - cup * 5.0, 0.0);
  lit = 0.9 + 0.34 * (1.0 - exp(-max(lit - 0.72, 0.0) * 0.8));

  float far = clamp(p.y / page, 0.0, 1.0);
  vec3 water = mix(shallow, deep, far);
  float night = smoothstep(winter.x - 260.0, winter.x + 60.0, p.y) * (1.0 - smoothstep(winter.y - 60.0, winter.y + 260.0, p.y));
  water = mix(water, cold, night);
  vec3 c = water * ground * lit * 1.06;
  c += vec3(0.95, 1.0, 0.96) * max(lit - 1.02, 0.0) * (1.0 - word * 0.72) * (1.0 - night * 0.7) * 2.1;

  // The ropes float on top, and their shadow lies on the floor.
  for (int i = 0; i < 4; i++) {
    vec4 rope = ropes[i];
    if (rope.w < 1.0) continue;
    vec2 s = floorAt - vec2(rope.x + 20.0, 16.0);
    if (s.y > rope.y && s.y < rope.z)
      c *= 1.0 - 0.26 * (1.0 - smoothstep(rope.w * 0.75, rope.w * 1.35, abs(s.x)));
    vec2 o = p - slope * square * 0.02 - swell * square * 0.29;
    float x = (o.x - rope.x) / rope.w;
    if (abs(x) > 1.15 || p.y < rope.y || p.y > rope.z) continue;
    float y = (o.y - rope.y) / (rope.w * 1.7);
    float piece = floor(y), gap = abs(fract(y) - 0.5);
    float edge = 1.0 / ratio / rope.w;
    float body = (1.0 - smoothstep(0.94 - edge, 0.94 + edge, abs(x))) * (1.0 - smoothstep(0.43, 0.43 + edge, gap));
    float line = 1.0 - smoothstep(0.2, 0.2 + edge, abs(x));
    vec3 paint = mod(floor(piece / 5.0), 2.0) < 0.5 ? red : yellow;
    float round1 = sqrt(max(0.0, 1.0 - x * x * 0.8));
    paint *= 0.62 + 0.42 * round1;
    paint += 0.5 * smoothstep(0.24, 0.0, abs(x + 0.34)) * (1.0 - smoothstep(0.24, 0.36, gap));
    c = mix(c, vec3(0.93), line);
    c = mix(c, paint * (1.0 - night * 0.25), body);
  }

  // Sky on the steep side of a ring.
  float shine = dot(slope, vec2(-0.6, -0.8));
  c += max(shine, 0.0) * 0.30 * (1.0 - night * 0.6);
  c *= 1.0 - clamp(-shine, 0.0, 0.5) * 0.28;
  colour = vec4(c, 1.0);
}`;
