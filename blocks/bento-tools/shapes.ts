/*
 * The six objects, modelled as distance fields. Each one is about two units tall around its own
 * middle, x to the right, y up, z towards the reader. `uMove` holds the one thing it can do.
 * `tone` is how dark the surface is: everything is matte black, a few parts are a shade lighter.
 */

export const KIT = `
float tone;
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
float ball(vec3 p, float r) { return length(p) - r; }
float rod(vec3 p, vec3 a, vec3 b, float r) {
  vec3 pa = p - a, ba = b - a;
  return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0., 1.)) - r;
}
float slab(vec3 p, vec3 b, float r) {
  vec3 q = abs(p) - b + r;
  return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r;
}
/* A disc that faces the reader. */
float coin(vec3 p, float r, float h, float e) {
  vec2 d = vec2(length(p.xy) - r, abs(p.z) - h) + e;
  return min(max(d.x, d.y), 0.) + length(max(d, 0.)) - e;
}
float ring(vec3 p, float r, float t) { return length(vec2(length(p.xy) - r, p.z)) - t; }
float melt(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.) / k;
  return min(a, b) - h * h * k * .25;
}
void part(inout float d, float e, float t) { if (e < d) { d = e; tone = t; } }
`;

export type Shape = { reach: number; code: string };

export const shapes = {
  bell: {
    reach: 1.45,
    code: `
float map(vec3 p) {
  tone = 1.;
  p.yz *= rot(-.2);
  p.y -= 1.;
  vec3 c = p;
  p.xy *= rot(uMove.x);
  c.xy *= rot(uMove.y);
  p.y += 1.;
  c.y += 1.;
  float t = clamp((p.y + .72) / 1.3, 0., 1.);
  float r = .37 + .43 * exp(-t * 3.6) - .16 * smoothstep(.72, 1., t);
  float side = length(p.xz);
  float body = max(side - r, max(p.y - .52, -.7 - p.y)) * .72;
  body = melt(body, length(p - vec3(0., .5, 0.)) - .2, .16);
  body = max(body, -(max(side - r + .08, p.y - .3)) * .72);
  vec3 lip = vec3(length(p.xz) - .785, p.y + .69, 0.);
  body = melt(body, length(lip) - .065, .06);
  float d = body;
  part(d, length(vec2(length(p.xz) - .5, p.y + .3)) - .022, 1.5);
  part(d, ring(p - vec3(0., .84, 0.), .15, .05), 1.);
  part(d, ball(c - vec3(0., -.84, 0.), .17), 1.5);
  part(d, rod(c, vec3(0., .2, 0.), vec3(0., -.8, 0.), .035), 1.5);
  return d;
}`,
  },
  target: {
    reach: 1.75,
    code: `
float map(vec3 p) {
  tone = 1.;
  p.yz *= rot(.12);
  p.xz *= rot(-.5);
  float r = length(p.xy);
  float band = floor(r * 4.3);
  float light = mod(band, 2.);
  float groove = .022 * smoothstep(.035, .0, abs(fract(r * 4.3) - .5) < .5 ? min(fract(r * 4.3), 1. - fract(r * 4.3)) / 4.3 : 1.);
  float d = coin(p, 1., .15 - groove * step(r, .95), .045);
  tone = r < .96 && p.z > .05 ? mix(.8, 3.4, light) : 1.;
  /* The dart: along its own axis, out of the bull's eye. */
  vec3 n = normalize(vec3(.62, .5, 1.) + vec3(uMove.y, uMove.y * .6, 0.));
  vec3 u = normalize(cross(vec3(0., 1., 0.), n)), v = cross(n, u);
  vec3 q = p - vec3(.02, .03, .13);
  q = vec3(dot(q, u), dot(q, v), dot(q, n) - uMove.x);
  float a = length(q.xy);
  part(d, max(a - .012 - .02 * clamp(q.z / .2, 0., 1.), abs(q.z - .08) - .16), 3.);
  part(d, rod(q, vec3(0., 0., .24), vec3(0., 0., .62), .062), 1.4);
  part(d, rod(q, vec3(0., 0., .6), vec3(0., 0., 1.), .03), 1.);
  q.xy *= rot(.6);
  float wing = .22 * smoothstep(.78, .98, q.z) ;
  vec3 w = q - vec3(0., 0., 1.05);
  float f = min(slab(w, vec3(wing + .01, .014, .25), .012), slab(w, vec3(.014, wing + .01, .25), .012));
  part(d, f * .7, 1.6);
  return d;
}`,
  },
  dial: {
    reach: 1.35,
    code: `
float map(vec3 p) {
  tone = 1.;
  p.yz *= rot(.34);
  p.xz *= rot(.42);
  float d = coin(p + vec3(0., 0., .2), 1.14, .1, .04);
  vec3 m = p - vec3(0., 1.02, -.1);
  if (m.z > -.02 && m.y > -.05 && abs(m.x) < .05 - m.y * .6 && m.y < .07) tone = 5.;
  p.xy *= rot(uMove.x);
  float a = atan(p.x, p.y), r = length(p.xy);
  float turn = coin(p - vec3(0., 0., .02), .93 + .012 * cos(a * 60.), .2, .05);
  float each = 6.2831853 / 40.;
  float id = floor(a / each + .5);
  float off = abs(a - id * each) * r;
  bool big = mod(id, 5.) == 0.;
  float mark = r > (big ? .62 : .7) && r < .83 && off < (big ? .016 : .009) ? 6. : 1.;
  if (id == 0. && r > .55 && r < .83 && off < .03) mark = 9.;
  part(d, turn, p.z > .15 ? mark : 1.);
  float knob = coin(p - vec3(0., 0., .42), .4 - .03 * smoothstep(-.2, .9, cos(a * 9.)), .24, .06);
  part(d, knob * .85, 1.25);
  part(d, coin(p - vec3(0., .24, .665), .028, .01, .004), 7.);
  return d;
}`,
  },
  plumb: {
    reach: 4,
    code: `
float map(vec3 p) {
  tone = 1.;
  p.y -= 3.4;
  p.xy *= rot(uMove.x);
  p.y += 3.4;
  p.xz *= rot(uMove.y);
  float side = length(p.xz);
  float cone = max(dot(vec2(side, p.y + 1.02), normalize(vec2(1.02, -.38))), p.y + .06);
  float body = melt(cone, max(side - .36, abs(p.y - .1) - .2), .05) * .9;
  body = max(body, side - .37) - .012;
  float cut = abs(p.y - .16) < .05 ? .012 : 0.;
  float d = body + cut;
  part(d, max(side - .03, abs(p.y + .98) - .08) - .008, 5.);
  part(d, (max(side - .15 - .01 * cos(atan(p.x, p.z) * 24.), abs(p.y - .4) - .1) - .015) * .8, 1.4);
  part(d, ring(p - vec3(0., .58, 0.), .07, .02), 2.);
  part(d, rod(p, vec3(0., .62, 0.), vec3(0., 5., 0.), .013), 6.);
  return d;
}`,
  },
  bricks: {
    reach: 2.1,
    code: `
float brick(vec3 p) {
  float d = slab(p, vec3(.53, .19, .27), .035);
  /* The hollow on top that holds the mortar. */
  return max(d, -slab(p - vec3(0., .2, 0.), vec3(.36, .07, .14), .03));
}
float map(vec3 p) {
  tone = 1.;
  p.yz *= rot(.36);
  p.xz *= rot(-.48);
  float d = brick(p - vec3(-1.09, -.42, 0.));
  part(d, brick(p - vec3(0., -.42, 0.)), 1.25);
  part(d, brick(p - vec3(1.09, -.42, 0.)), .9);
  part(d, brick(p - vec3(-.54, -.02, 0.)), 1.1);
  part(d, brick(p - vec3(.56, -.02, .015)), 1.4);
  vec3 q = p - vec3(-.08, .38 + uMove.x, 0.);
  q.xz *= rot(-.24 + uMove.y);
  q.xy *= rot(uMove.z);
  part(d, brick(q), 2.2);
  return d;
}`,
  },
  lock: {
    reach: 1.55,
    code: `
float map(vec3 p) {
  tone = 1.;
  p.yz *= rot(.16);
  p.xz *= rot(-.5);
  vec3 b = p - vec3(0., -.42, 0.);
  float body = slab(b, vec3(.68, .56, .25), .13);
  body += .014 * smoothstep(.034, .012, abs(b.y - .36));
  float hole = min(length(b.xy - vec2(0., .04)) - .1, max(abs(b.x) - .045 + b.y * .06, abs(b.y + .12) - .16));
  float plate = coin(b - vec3(0., -.02, .25), .27, .025, .015);
  float d = body;
  part(d, plate, 1.9);
  d = max(d, -max(hole, .1 - b.z));
  /* The shackle lifts and swings around its left leg. */
  vec3 q = p - vec3(-.37, uMove.x, 0.);
  q.xz *= rot(uMove.y);
  q.x -= .37;
  float bow = q.y > .5 ? ring(q - vec3(0., .5, 0.), .37, .095) : length(vec2(abs(q.x) - .37, q.z)) - .095;
  bow = max(bow, (q.x > 0. ? .02 : -.4) - q.y);
  part(d, bow, 2.1);
  return d;
}`,
  },
} satisfies Record<string, Shape>;

export type Tool = keyof typeof shapes;
