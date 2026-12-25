const common = `#version 300 es
precision highp float;
precision highp int;
uniform vec4 u_place;   // x, z, cos and sin of the turn
uniform vec4 u_view;    // cos and sin of the pitch, distance, height looked at
uniform vec4 u_screen;  // scale x, scale y, shift x, shift y
uniform vec4 u_box[13];
uniform vec4 u_half[13];
uniform int u_boxes;
const vec3 SUN = vec3(-.46, .74, .49);

vec3 toRoom(vec3 p) { return vec3(p.x * u_place.z + p.z * u_place.w, p.y, p.z * u_place.z - p.x * u_place.w); }
vec3 fromRoom(vec3 p) { return vec3(p.x * u_place.z - p.z * u_place.w, p.y, p.z * u_place.z + p.x * u_place.w); }

vec4 project(vec3 room) {
  vec3 v = room - vec3(0., u_view.w, 0.);
  float up = v.y * u_view.x - v.z * u_view.y;
  float deep = u_view.z - v.y * u_view.y - v.z * u_view.x;
  return vec4(v.x * u_screen.x + u_screen.z * deep, up * u_screen.y + u_screen.w * deep,
    (deep - 2.) / 12. * 2. * deep - deep, deep);
}
float solid(vec3 p) {
  float least = 9.;
  for (int i = 0; i < u_boxes; i++) {
    vec3 q = p - u_box[i].xyz;
    float c = cos(u_half[i].w), s = sin(u_half[i].w);
    q.yz = vec2(q.y * c - q.z * s, q.z * c + q.y * s);
    vec3 d = abs(q) - u_half[i].xyz + u_box[i].w;
    least = min(least, length(max(d, 0.)) + min(0., max(d.x, max(d.y, d.z))) - u_box[i].w);
  }
  return least;
}
/** 1 in the light, 0 in the shadow, with a soft edge that widens with the distance. */
float sun(vec3 p, float soft) {
  vec3 to = normalize(fromRoom(SUN));
  float light = 1., t = .03;
  for (int i = 0; i < 17; i++) {
    float d = solid(p + to * t);
    light = min(light, .5 + .5 * d * soft / t);
    t += clamp(d * .75, .025, .15);
  }
  light = clamp(light, 0., 1.);
  return light * light * (3. - 2. * light);
}
`;

export const clothVertex = `${common}
layout(location = 0) in vec3 a_at;
layout(location = 1) in vec3 a_normal;
layout(location = 2) in vec3 a_cloth;
layout(location = 3) in vec3 a_part;
uniform vec4 u_press[3];  // where, and how deep
uniform vec4 u_push[3];   // which way, and which part
uniform float u_roll;
uniform float u_pillow;
out float v_other;
out vec3 v_at, v_room, v_normal, v_cloth;
out vec4 v_dent;
out vec3 v_light;
void main() {
  vec3 p = a_at, n = a_normal;
  v_dent = vec4(0.);
  for (int i = 0; i < 3; i++) {
    if (abs(a_part.x - u_push[i].w) > .5 || abs(u_press[i].w) < .0005) continue;
    vec3 d = a_at - u_press[i].xyz;
    float q = dot(d, d) / .05;
    float dent = exp(-q), rim = .2 * q * exp(-q * .62);
    p += u_push[i].xyz * u_press[i].w * (dent - rim);
    n += d * (-2. / .05 * (dent + .1 * exp(-q * .62))) * u_press[i].w;
    v_dent = vec4(d, max(v_dent.w, dent * u_press[i].w));
  }
  // The new cover comes rolling over the old one as a soft fold.
  float sweep = a_at.x + a_at.y * .35 - a_at.z * .12;
  float f = (sweep - u_roll) / .05;
  float fold = exp(-f * f) * (1. - a_part.y);
  p += normalize(a_normal) * .035 * fold;
  n = normalize(normalize(n) + vec3(-1., -.35, .12) * f * fold * -1.1);
  v_at = a_at;
  v_other = abs(a_part.x - u_pillow) < .5 ? 1. : 0.;
  v_cloth = a_cloth;
  v_normal = toRoom(n);
  v_room = toRoom(p) + vec3(u_place.x, 0., u_place.y);
  v_light = vec3(sun(a_at + a_normal * .025, 5.), a_part.z, a_part.y);
  gl_Position = project(v_room);
}`;

export const clothFragment = `${common}
in vec3 v_at, v_room, v_normal, v_cloth;
in vec4 v_dent;
in vec3 v_light;
in float v_other;
uniform int u_kind[4];
uniform vec3 u_colour[4];
uniform vec3 u_second[4];
uniform float u_roll;
uniform float u_texel;
out vec4 ink;

float hash(vec2 p) { p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
}
float clouds(vec2 p) {
  float sum = 0., much = .55;
  for (int i = 0; i < 4; i++) { sum += noise(p) * much; p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.7; much *= .5; }
  return sum;
}
float curls(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  float least = 1.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 c = vec2(x, y);
    vec2 o = c + vec2(hash(i + c), hash(i + c + 7.7)) * .8 - f + .1;
    least = min(least, dot(o, o));
  }
  return least;
}
/** Yarn that curls back on itself. */
float loops(vec2 q) { return curls(q * 74. + vec2(noise(q * 60.), noise(q * 60. + 9.)) * 1.5); }
/** Height of the cloth in millimetres. */
float weave(int kind, vec2 q) {
  if (kind == 0) return noise(q * vec2(300., 190.)) * .8 + noise(q * 70.) * 1.2;
  if (kind == 1) return 5. * sqrt(abs(sin(q.x * 118.))) + noise(q * vec2(260., 120.)) * .7;
  if (kind == 2) return noise(q * vec2(150., 34.)) * .5;
  if (kind == 3) return 8. * (1. - loops(q)) + noise(q * 280.) * 2.2;
  return (sin(q.x * 640.) + sin(q.y * 640.)) * .28 + noise(q * vec2(220., 60.)) * .8;
}
vec3 dye(int side, int kind, vec2 q) {
  vec3 a = u_colour[side], b = u_second[side];
  if (kind == 0) return mix(a, b, noise(q * 150.) * .34 + noise(q * 9.) * .16);
  if (kind == 1) return mix(a * .62, b, sqrt(abs(sin(q.x * 118.)))) ;
  if (kind == 2) return mix(a * .72, a * 1.35, smoothstep(.2, .85, clouds(q * 5.)));
  if (kind == 3) return mix(a * .74, b, smoothstep(.8, .0, loops(q)) * .75 + noise(q * 230.) * .3);
  vec2 c = abs(fract(q / .105) - .5);
  vec2 band = smoothstep(.25 - .02, .25 + .02, c);
  return mix(a, b, (band.x + band.y) * .5 * (.9 + .1 * noise(q * 300.)));
}
void main() {
  vec3 n = normalize(v_normal);
  float sweep = v_at.x + v_at.y * .35 - v_at.z * .12 + (noise(v_at.xy * 9.) - .5) * .02;
  int side = (sweep < u_roll ? 1 : 0) + (v_other > .5 ? 2 : 0);
  int kind = u_kind[side];
  vec2 q = v_cloth.xy;
  float wood = v_light.z;
  vec3 eye = normalize(vec3(0., u_view.w, 0.) + u_view.z * vec3(0., u_view.y, u_view.x) - v_room);
  vec3 base; float bloom, shine = 0.;
  if (wood > .5) {
    base = mix(vec3(.33, .16, .075), vec3(.5, .27, .13), noise(vec2(v_at.x * 160., v_at.y * 14.)));
    bloom = 0.; shine = .25;
  } else {
    // A frame along the threads, from the way the picture changes from dot to dot.
    vec3 px = dFdx(v_room), py = dFdy(v_room);
    vec2 qx = dFdx(q), qy = dFdy(q);
    float turned = sign(qx.x * qy.y - qx.y * qy.x);
    vec3 t = normalize((px * qy.y - py * qx.y) * turned + 1e-7);
    vec3 b = normalize((py * qx.x - px * qy.x) * turned + 1e-7);
    float e = max(.0006, u_texel * .7);
    float h = weave(kind, q);
    vec2 slope = vec2(weave(kind, q + vec2(e, 0.)) - h, weave(kind, q + vec2(0., e)) - h) * .001 / e;
    // Creases run out from a pressed place.
    float around = atan(v_dent.x + v_dent.z, v_dent.y + v_dent.x * .5);
    float crease = v_dent.w * 5. * sin(around * 9. + length(v_dent.xyz) * 22.);
    n = normalize(n - (t * slope.x + b * slope.y) * .62 + t * crease * .35);
    base = dye(side, kind, q);
    // Piping: a round cord along the edge, with a shadow on both sides of it.
    float pipe = v_cloth.z / .0095;
    if (abs(pipe) < 2.6) {
      float cord = sqrt(max(0., 1. - pipe * pipe));
      base = mix(base, u_colour[side] * (kind == 4 ? .92 : .95), step(abs(pipe), 1.));
      base *= mix(.66, 1.08, max(cord, smoothstep(1., 2.6, abs(pipe))));
    }
    bloom = kind == 2 ? 1. : kind == 1 ? .42 : kind == 3 ? .3 : .24;
  }
  float ao = v_light.y, sunny = v_light.x;
  float toSun = dot(n, normalize(SUN));
  float lit = max(0., (toSun + .22) / 1.22) * mix(.12, 1., sunny);
  float edge = 1. - max(0., dot(n, eye));
  vec3 sky = mix(vec3(.24, .2, .18), vec3(.62, .63, .69), n.y * .5 + .5);
  vec3 c = base * (sky * ao * .74 + vec3(1.09, 1.03, .95) * lit * mix(.6, 1., ao));
  c += u_second[side] * bloom * pow(edge, 2.6) * (.3 + .7 * lit) * ao * (1. - step(.5, wood));
  c += shine * pow(max(0., dot(reflect(-eye, n), normalize(SUN))), 24.);
  // A dark line under the fold.
  c *= 1. - .5 * exp(-pow((sweep - u_roll - .06) / .035, 2.)) * (1. - wood);
  c = c / (1. + .16 * c);
  ink = vec4(pow(max(c, 0.), vec3(1. / 2.2)), 1.);
}`;

export const floorVertex = `${common}
layout(location = 0) in vec2 a_at;
out float v_dark;
out vec2 v_edge;
void main() {
  vec3 room = vec3(a_at.x * 2.2, 0., a_at.y * 1.7);
  vec3 p = fromRoom(room);
  float under = 0.;
  under += max(0., .1 - solid(p + vec3(0., .05, 0.))) * 3.2;
  under += max(0., .3 - solid(p + vec3(0., .16, 0.))) * 1.5;
  v_dark = (1. - sun(p, 2.6)) * .3 + under * .5;
  v_edge = a_at;
  gl_Position = project(room + vec3(u_place.x, 0., u_place.y));
}`;

export const floorFragment = `#version 300 es
precision highp float;
precision highp int;
in float v_dark;
in vec2 v_edge;
uniform vec3 u_shade;
out vec4 ink;
void main() {
  vec2 e = smoothstep(1., .72, abs(v_edge));
  float a = clamp(v_dark, 0., .8) * e.x * e.y;
  ink = vec4(u_shade * a, a);
}`;
