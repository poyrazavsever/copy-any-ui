import { LAND } from "./flight";

/* Everything shares one camera, one sun and one mist. Metres, y up, ahead is minus z. */

const shared = `#version 300 es
precision highp float;
uniform vec3 eye;
uniform vec4 lens; // zoom across, zoom down, shift across, shift down
uniform float time;
uniform vec3 peach, blue, mauve;
const vec3 SUN = vec3(0.2493, 0.1343, -0.9590);

vec4 seen(vec3 p) {
  vec3 q = p - eye;
  float w = max(-q.z, 0.0001);
  float near = 1.0;
  return vec4(q.x * lens.x + lens.z * -q.z, q.y * lens.y + lens.w * -q.z, -q.z - 2.0 * near, -q.z);
}

vec3 skyAt(vec3 way) {
  float up = way.y / max(length(way.xz), 0.001);
  float sun = pow(max(dot(normalize(way), SUN), 0.0), 7.0);
  vec3 rose = mix(peach, mauve, 0.42) + vec3(0.10, 0.07, 0.10);
  vec3 c = mix(peach, rose, smoothstep(0.02, 0.20, up));
  c = mix(c, blue, smoothstep(0.14, 0.46, up));
  return mix(c, vec3(1.0, 0.90, 0.74), sun * 0.62);
}

/** Mist lies in the valley, thick at the river; far away everything turns to air. */
vec3 air(vec3 c, vec3 p) {
  vec3 way = p - eye;
  float far = length(way), deep = 34.0;
  float a = exp(-max(p.y, 0.0) / deep), b = exp(-max(eye.y, 0.0) / deep);
  float dy = (eye.y - p.y) / deep;
  float thick = abs(dy) < 0.02 ? a : (a - b) / dy;
  float patchy = 0.5 + 0.7 * sin(p.x * 0.0031 + time * 0.02 + sin(p.z * 0.0023)) * sin(p.z * 0.0027 - time * 0.013);
  float mist = 1.0 - exp(-far * thick * 0.0062 * max(patchy, 0.1));
  float haze = 1.0 - exp(-pow(far / 8200.0, 1.35));
  vec3 low = skyAt(vec3(way.x, 0.012 * length(way.xz), way.z));
  c = mix(c, mix(low, vec3(1.0, 0.955, 0.93), 0.45), mist * 0.93);
  return mix(c, mix(low, mauve, 0.22), haze);
}`;

const hills = `
const float K = 6.28318531 / ${LAND}.0;
float riverAt(float z) {
  return 900.0 * sin(K * z) + 420.0 * sin(2.0 * K * z + 1.3) + 160.0 * sin(5.0 * K * z + 0.5);
}
float bank(vec2 p) {
  float d = p.x - riverAt(p.y);
  return abs(d - ${LAND}.0 * round(d / ${LAND}.0));
}
float landHeight(vec2 p) {
  float d = bank(p);
  return 110.0 * smoothstep(110.0, 2600.0, d) + smoothstep(180.0, 1000.0, d) *
    (26.0 * sin(3.0 * K * p.x + 1.0) * cos(2.0 * K * p.y + 0.4) + 14.0 * sin(7.0 * K * p.x + 4.0 * K * p.y) +
     10.0 * sin(5.0 * K * p.y - 3.0 * K * p.x + 2.0));
}`;

export const skyVertex = `${shared}
in vec2 spot;
out vec2 on;
void main() { on = spot; gl_Position = vec4(spot, 0.0, 1.0); }`;

export const skyFragment = `${shared}
in vec2 on;
out vec4 colour;
float hump(float a, float s) {
  return 0.5 + 0.28 * sin(a * 3.1 + s) + 0.16 * sin(a * 7.3 + s * 2.1) + 0.07 * sin(a * 17.0 + s * 3.7) + 0.03 * sin(a * 41.0 + s);
}
void main() {
  vec3 way = vec3((on - lens.zw) / lens.xy, -1.0);
  vec3 c = skyAt(way);
  float up = way.y;
  // Thin bars of cloud, lit from below.
  float bar = sin(way.x * 2.3 + sin(up * 31.0) * 0.6 + time * 0.004) * sin(up * 46.0 + way.x * 1.7 + 0.8 * sin(way.x * 5.0));
  c = mix(c, vec3(1.0, 0.93, 0.88), smoothstep(0.35, 1.0, bar) * smoothstep(0.03, 0.10, up) * smoothstep(0.42, 0.16, up) * 0.5);
  float disc = length(way.xy - vec2(-SUN.x / SUN.z, 0.105 - eye.y * 0.000018));
  c = mix(c, vec3(1.0, 0.97, 0.88), smoothstep(0.034, 0.030, disc));
  c += vec3(0.20, 0.12, 0.03) * exp(-disc * 9.0);
  // Three ranges behind each other. They sink as you rise.
  for (int i = 0; i < 3; i++) {
    float n = float(i), far = 34000.0 - n * 8000.0;
    float top = (hump(way.x * (1.0 + n * 0.35), 1.7 + n * 2.3) * (2100.0 - n * 480.0) - eye.y) / far;
    float in1 = smoothstep(0.0012, -0.0012, up - top);
    vec3 range = mix(skyAt(vec3(way.x, 0.03, -1.0)), mauve, 0.30 + 0.2 * n);
    range = mix(range, peach, 0.55 * smoothstep(0.05, 0.0, up));
    c = mix(c, range, in1);
  }
  colour = vec4(c, 1.0);
}`;

export const landVertex = `${shared}
${hills}
in vec2 spot;
out vec3 at;
void main() {
  // A fan in front of the eye, finer where it is near.
  float a = spot.x, r = spot.y;
  vec2 p = eye.xz + vec2(sin(a), -cos(a)) * r;
  at = vec3(p.x, landHeight(p), p.y);
  gl_Position = seen(at);
}`;

export const landFragment = `${shared}
${hills}
in vec3 at;
uniform sampler2D colours, furrows;
uniform vec4 under; // where the balloon is over the land, and how dark its shadow
out vec4 colour;
void main() {
  vec2 p = at.xz, uv = p / ${LAND}.0;
  vec3 c = texture(colours, uv).rgb;
  vec2 row = texture(furrows, uv).rg;
  vec2 e = vec2(9.0, 0.0);
  float h = landHeight(p);
  vec3 n = normalize(vec3(h - landHeight(p + e.xy), 9.0, h - landHeight(p + e.yx)));
  float far = length(at - eye);
  // Furrows, as long as they are wide enough to see.
  float turn = row.x * 3.14159;
  float line = dot(p, vec2(cos(turn), sin(turn)));
  float fine = 1.0 - smoothstep(0.25, 0.9, fwidth(line) / 5.0);
  c *= 1.0 - 0.13 * row.y * fine * smoothstep(-0.2, 0.7, sin(line * 6.28318 / 11.0));
  float grass = sin(p.x * 0.9 + sin(p.y * 0.7) * 2.0) * sin(p.y * 1.1 + sin(p.x * 0.5));
  c *= 1.0 + 0.05 * grass * (1.0 - smoothstep(60.0, 420.0, far));
  float lit = max(dot(n, SUN), 0.0);
  c *= vec3(0.86, 0.88, 0.96) + vec3(0.95, 0.70, 0.40) * lit * 1.35;
  // The river carries the sky.
  float wet = 1.0 - smoothstep(37.0, 40.0, bank(p));
  vec3 mirror = reflect(normalize(at - eye), normalize(vec3(sin(p.x * 0.11 + time) * 0.012, 1.0, sin(p.y * 0.13 - time) * 0.012)));
  c = mix(c, skyAt(mirror) * 0.97 + 0.5 * pow(max(dot(mirror, SUN), 0.0), 60.0), wet * 0.92);
  float shade = length((p - under.xy) * vec2(1.0, 0.85)) / under.w;
  c *= 1.0 - under.z * (1.0 - smoothstep(0.72, 1.06, shade));
  colour = vec4(air(c, at), 1.0);
}`;

/** Trees and houses: one small body, drawn many times. */
export const standVertex = `${shared}
${hills}
in vec3 spot;
in vec3 face;
in vec4 place;
uniform float house;
out vec3 at;
out vec3 normal;
out vec4 kind;
void main() {
  vec2 p = place.xy;
  p += ${LAND}.0 * round((eye.xz - p) / ${LAND}.0);
  float size = place.z;
  vec3 b = spot;
  normal = face;
  if (house > 0.5) {
    float c = cos(place.z), s = sin(place.z);
    mat2 m = mat2(c, s, -s, c);
    b.xz = m * b.xz;
    normal.xz = m * normal.xz;
    size = place.w * 1.5;
  } else {
    b.y = b.y * (1.05 + 0.5 * place.w) + 0.75;
    b *= 1.0 + 0.09 * sin(spot.x * 5.0 + place.w * 40.0) * sin(spot.y * 4.0 + place.w * 17.0) * sin(spot.z * 5.0);
    b.xz *= 0.9 + 0.2 * fract(place.w * 7.0);
  }
  // Nothing stands in the way of the eye.
  float gap = length(p - eye.xz);
  size *= smoothstep(45.0, 90.0, gap) * smoothstep(${LAND}.0 * 0.5, ${LAND}.0 * 0.42, gap);
  at = vec3(p.x, landHeight(p), p.y) + b * size;
  kind = vec4(spot, place.w);
  gl_Position = seen(at);
}`;

export const standFragment = `${shared}
in vec3 at;
in vec3 normal;
in vec4 kind;
uniform float house;
out vec4 colour;
void main() {
  vec3 n = normalize(normal);
  float lit = max(dot(n, SUN), 0.0), sky = 0.5 + 0.5 * n.y;
  vec3 c;
  if (house > 0.5) {
    c = kind.y > 5.9 ? mix(vec3(0.80, 0.42, 0.34), vec3(0.62, 0.43, 0.48), step(0.95, kind.w)) : vec3(0.97, 0.92, 0.88);
    c *= 0.72 + 0.18 * sky + 0.45 * lit;
  } else {
    c = mix(vec3(0.33, 0.52, 0.43), vec3(0.58, 0.68, 0.42), kind.w);
    c = mix(c, vec3(0.78, 0.60, 0.46), step(0.93, kind.w) * 0.6);
    c *= 0.55 + 0.42 * sky;
    c += vec3(0.55, 0.36, 0.18) * pow(lit, 1.5) * 0.7;
  }
  colour = vec4(air(c, at), 1.0);
}`;

export const clothVertex = `${shared}
in vec3 spot;
in vec3 face;
in vec4 place; // round, up, part, side
uniform vec3 hang;
uniform vec3 mood; // turn, breath, lean
out vec3 normal;
out vec4 kind;
out vec3 look;
void main() {
  vec3 b = spot, n = face;
  if (place.z < 0.5) {
    float high = place.y;
    float live = sin(place.x * 12.0 + time * 1.3) * sin(high * 9.0 - time * 1.1);
    b += n * live * 0.05 * (1.2 - high);
    b.y = b.y * (1.0 + 0.012 * mood.y) - 0.1 * mood.y;
    b.xz *= 1.0 - 0.014 * mood.y;
  }
  float c = cos(mood.x), s = sin(mood.x);
  b.xz = mat2(c, s, -s, c) * b.xz;
  n.xz = mat2(c, s, -s, c) * n.xz;
  float l = mood.z;
  b.xy = mat2(cos(l), sin(l), -sin(l), cos(l)) * (b.xy - vec2(0.0, 14.0)) + vec2(0.0, 14.0);
  normal = n;
  kind = place;
  vec3 at = hang + b;
  look = eye - at;
  gl_Position = seen(at);
}`;

export const clothFragment = `${shared}
in vec3 normal;
in vec4 kind;
in vec3 look;
uniform float flame;
uniform vec3 red, white, navy;
out vec4 colour;
const float PI = 3.14159265;

void main() {
  vec3 n = normalize(normal), v = normalize(look);
  float up = kind.y;
  if (kind.z > 1.5) {
    // The flame: a bright heart with a blue foot.
    float core = 1.0 - abs(kind.x);
    vec3 fire = mix(vec3(0.45, 0.62, 1.0), mix(vec3(1.0, 0.55, 0.16), vec3(1.0, 0.95, 0.72), core), smoothstep(0.02, 0.22, up));
    float a = smoothstep(0.0, 0.5, core) * (1.0 - up * up) * min(1.0, flame * 1.4);
    colour = vec4(fire * a, a * 0.9);
    return;
  }
  if (kind.z > 0.5) {
    // Basket, ropes and crew bring their colour along.
    float lit = max(dot(n, SUN), 0.0);
    vec3 c = kind.w < 0.5 ? vec3(0.66, 0.44, 0.29) : kind.w < 1.5 ? navy : kind.w < 2.5 ? red : kind.w < 3.5 ? white : vec3(0.88, 0.66, 0.52);
    if (kind.w < 0.5) c *= 0.88 + 0.16 * step(0.0, sin(kind.x * 60.0) * sin(up * 40.0));
    c *= 0.68 + 0.2 * n.y + 0.5 * lit;
    c += vec3(1.0, 0.55, 0.2) * flame * 0.22 * (0.6 + n.y);
    colour = vec4(c, 1.0);
    return;
  }
  // Eight petals climb out of the mouth, a second row of eight stands between them.
  float part = kind.x * 8.0 / (2.0 * PI);
  float t = abs(fract(part) - 0.5) * 2.0, s = 1.0 - t;
  float front = 0.60 * pow(max(1.0 - t, 0.0), 0.62);
  float heart = 0.40 * pow(max(1.0 - t * 1.75, 0.0), 0.62);
  float behind = 0.30 + 0.50 * pow(max(1.0 - s, 0.0), 0.62);
  float e = max(fwidth(up), 0.0015);
  float et = max(fwidth(part) * 1.4, e);
  vec3 c = red;
  c = mix(c, navy, 1.0 - smoothstep(-et, et, up - behind));
  c = mix(c, white, 1.0 - smoothstep(-et, et, up - behind + 0.055));
  c = mix(c, navy, 1.0 - smoothstep(-et, et, up - front - 0.045));
  c = mix(c, red, 1.0 - smoothstep(-et, et, up - front));
  c = mix(c, white, 1.0 - smoothstep(-et, et, up - heart));
  c = mix(c, white, smoothstep(-e, e, up - 0.90));
  c = mix(c, navy, smoothstep(-e, e, up - 0.93));

  // Twenty-four strips of cloth, sewn and puffed.
  float strip = abs(fract(kind.x * 24.0 / (2.0 * PI)) - 0.5) * 2.0;
  c *= 1.0 - 0.17 * smoothstep(0.80, 1.0, strip);
  float ring = abs(fract(up * 17.0) - 0.5) * 2.0;
  c *= 1.0 - 0.06 * smoothstep(0.93, 1.0, ring);
  float lit = max(dot(n, SUN), 0.0), side = max(dot(n, normalize(vec3(0.95, 0.25, 0.1))), 0.0);
  float sky = 0.5 + 0.5 * n.y;
  float edge = pow(1.0 - max(dot(n, v), 0.0), 2.6);
  vec3 through = c * vec3(1.0, 0.86, 0.72);
  vec3 lightOn = vec3(0.60, 0.62, 0.72) + vec3(0.10, 0.12, 0.16) * sky + vec3(0.52, 0.36, 0.20) * side + vec3(0.7, 0.45, 0.24) * lit;
  vec3 paint = c * lightOn + through * 0.12;
  paint += vec3(1.0, 0.74, 0.50) * edge * (0.12 + 0.55 * side);
  // From inside: strongest above the mouth, and the seams stay dark.
  float reach = exp(-pow((up - 0.30) / 0.36, 2.0));
  float glow = flame * reach * (0.75 + 0.25 * max(dot(n, v), 0.0));
  paint = mix(paint, c * vec3(1.30, 1.02, 0.66) + vec3(0.34, 0.15, 0.02), glow * 0.85 * (1.0 - 0.35 * smoothstep(0.85, 1.0, strip)));
  colour = vec4(paint, 1.0);
}`;
