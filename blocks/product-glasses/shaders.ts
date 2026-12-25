const head = `#version 300 es
precision highp float;
`;

/** One triangle that covers everything. */
export const cover = `${head}
void main() {
  gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4.0 - 1.0, 0.0, 1.0);
}`;

/**
 * The view: a salt lake below dry mountains, at noon. It is marched once into a picture. The colours
 * are what you would see without glare; the glare itself is kept apart in the alpha channel.
 */
export const land = `${head}
uniform vec2 size;
uniform float focus;
out vec4 color;

const vec3 sun = vec3(0.331, 0.424, 0.843);
// The rocks are lit a little more from the side than the water, so that they show their shape.
const vec3 lamp = vec3(0.79, 0.55, 0.27);

float hash(vec2 p) {
  uvec2 q = uvec2(ivec2(p) + 32768) * uvec2(1597334673u, 3812015801u);
  uint n = (q.x ^ q.y) * 1597334673u;
  return float(n ^ (n >> 16)) / 4294967295.0;
}
vec3 noised(vec2 x) {
  vec2 p = floor(x), w = fract(x);
  vec2 u = w * w * w * (w * (w * 6.0 - 15.0) + 10.0);
  vec2 du = 30.0 * w * w * (w * (w - 2.0) + 1.0);
  float a = hash(p), b = hash(p + vec2(1, 0)), c = hash(p + vec2(0, 1)), d = hash(p + 1.0);
  return vec3(a + (b - a) * u.x + (c - a) * u.y + (a - b - c + d) * u.x * u.y,
    du * (vec2(b - a, c - a) + (a - b - c + d) * u.yx));
}
const mat2 turn = mat2(0.8, -0.6, 0.6, 0.8);

float ground(vec2 x, int octaves) {
  vec2 p = x * 0.16 + vec2(3.7, 1.9);
  float a = 0.0, b = 1.0;
  vec2 d = vec2(0.0);
  for (int i = 0; i < octaves; i++) {
    vec3 n = noised(p);
    d += n.yz;
    a += b * n.x / (1.0 + dot(d, d));
    b *= 0.5;
    p = turn * p * 2.0;
  }
  // Mountains stand behind the lake and close in on both sides.
  float far = smoothstep(13.0, 34.0, x.y + 0.28 * abs(x.x + 1.0));
  float ridge = a * mix(0.0, 6.4, far) - mix(0.75, 0.9, far);
  // A low spit of land comes in from the left, close by.
  float spit = 0.42 * smoothstep(2.7, 0.3, length((x - vec2(-3.6, 6.4)) * vec2(0.55, 1.5)));
  float shore = 0.95 * smoothstep(3.1, 0.6, length((x - vec2(2.4, 1.2)) * vec2(0.6, 1.25)));
  float low = -0.4 + (a - 0.55) * 0.42 + spit + shore;
  return max(ridge, low);
}
vec3 slope(vec2 p, float t) {
  float e = 0.0022 * t + 0.002;
  return normalize(vec3(ground(p - vec2(e, 0), 10) - ground(p + vec2(e, 0), 10), 2.0 * e,
    ground(p - vec2(0, e), 10) - ground(p + vec2(0, e), 10)));
}
float march(vec3 o, vec3 r, float t, float far, int steps) {
  for (int i = 0; i < steps; i++) {
    vec3 p = o + r * t;
    if (p.y > 7.0 && r.y > 0.0) return far;
    float h = p.y - ground(p.xz, t > 16.0 ? 7 : 8);
    if (h < 0.0012 * t || t > far) break;
    t += max(h * 0.32, 0.0022 * t);
  }
  return min(t, far);
}
float cloud(vec2 p) {
  float s = 0.0, b = 0.5;
  for (int i = 0; i < 6; i++) {
    s += b * noised(p).x;
    p = turn * p * 2.1;
    b *= 0.5;
  }
  return s;
}
vec3 heaven(vec3 r) {
  float up = max(r.y, 0.0);
  vec3 c = mix(vec3(0.62, 0.78, 0.88), vec3(0.13, 0.36, 0.66), pow(up, 0.55) * 1.35);
  float w = cloud(r.xz / (up + 0.12) * vec2(0.42, 0.9) + vec2(5.0, 1.0));
  c = mix(c, vec3(0.97, 0.96, 0.94), smoothstep(0.5, 0.82, w) * 0.82 * smoothstep(0.0, 0.22, up));
  return c;
}
vec3 air(vec3 c, float t) {
  return mix(c, vec3(0.5, 0.67, 0.8), 1.0 - exp(-t * t * 0.00052));
}
vec3 stone(vec3 p, vec3 n, float t) {
  float grain = noised(p.xz * 5.0).x * 0.6 + noised(p.xz * 19.0).x * 0.4;
  vec3 c = mix(vec3(0.42, 0.24, 0.15), vec3(0.62, 0.42, 0.25), grain);
  c = mix(c, vec3(0.72, 0.5, 0.33), smoothstep(0.2, 0.9, noised(vec2(p.y * 7.0, p.x * 0.4)).x) * 0.5);
  // Dry grass and low bushes hold on where it is flat.
  float flat_ = smoothstep(0.66, 0.94, n.y);
  vec3 grass = mix(vec3(0.31, 0.33, 0.12), vec3(0.6, 0.52, 0.22), noised(p.xz * 3.0).x);
  grass *= 0.62 + 0.6 * noised(p.xz * vec2(46.0, 30.0)).x;
  c = mix(c, grass, flat_ * smoothstep(3.6, 0.6, p.y) * 0.85);
  // A crust of salt lies along the water.
  c = mix(c, vec3(0.9, 0.86, 0.8), smoothstep(0.11, 0.02, p.y + 0.05 * (grain - 0.5)));
  float light = clamp(dot(n, lamp), 0.0, 1.0);
  float s = march(p + n * 0.02 * t, lamp, 0.02 * t, 9.0, 30);
  float shade = smoothstep(3.0, 9.0, s);
  vec3 sky = vec3(0.3, 0.42, 0.56) * (0.45 + 0.55 * n.y);
  vec3 back = vec3(0.3, 0.2, 0.13) * clamp(dot(n, normalize(vec3(-lamp.x, 0.1, -lamp.z))), 0.0, 1.0);
  return c * (light * shade * vec3(2.5, 2.2, 1.75) + sky * 1.25 + back * 1.3);
}
void main() {
  vec2 uv = (gl_FragCoord.xy - size * vec2(0.5, 0.46)) / focus;
  vec3 eye = vec3(0.0, 1.15, 0.0);
  vec3 ray = normalize(vec3(uv.x, uv.y - 0.06, 1.35));
  float wet = ray.y < 0.0 ? -eye.y / ray.y : 1e5;
  bool lake = false;
  vec3 from = eye, way = ray, water = vec3(0.0);
  vec3 c = vec3(0.0);
  float glare = 0.0, start = 0.6, done = 0.0, far = min(wet, 74.0), skin = 1.0;
  // Twice at most: the bare view first, then what the lake mirrors.
  for (int turn_ = 0; turn_ < 2; turn_++) {
    float t = march(from, way, start, far, 320);
    if (t < far - 0.01) {
      vec3 p = from + way * t;
      c = air(stone(p, slope(p.xz, t + done), t + done), t + done);
      break;
    }
    if (lake || wet >= 74.0) {
      c = heaven(way);
      if (!lake) {
        float s = max(dot(ray, sun), 0.0);
        glare = pow(s, 220.0) * 0.9 + pow(s, 14.0) * 0.4;
      }
      break;
    }
    lake = true;
    vec3 p = eye + ray * wet;
    float calm = 1.0 / (1.0 + wet * 0.12);
    vec2 w = noised(p.xz * vec2(3.2, 7.0)).yz * 0.5 + noised(p.xz * vec2(9.0, 23.0) + 4.0).yz * 0.35;
    vec3 b = reflect(ray, normalize(vec3(w.x * 0.035 * calm, 1.0, w.y * 0.05 * calm)));
    b.y = abs(b.y) + 0.004;
    skin = 0.72 * (0.12 + 0.88 * pow(1.0 - max(-ray.y, 0.0), 5.0));
    float depth = clamp(-ground(p.xz, 5), 0.0, 1.0);
    water = mix(vec3(0.42, 0.62, 0.52), vec3(0.03, 0.27, 0.34), smoothstep(0.0, 0.34, depth));
    // Light that jumps off the small waves: this is what a polarised lens takes away.
    vec2 k = noised(p.xz * vec2(16.0, 52.0)).yz + noised(p.xz * vec2(41.0, 120.0)).yz * 0.8;
    float g = max(dot(reflect(ray, normalize(vec3(k.x * 0.075, 1.0, k.y * 0.13))), sun), 0.0);
    glare = pow(g, 70.0) * 2.4 + pow(g, 9.0) * 0.36;
    from = p + vec3(0.0, 0.01, 0.0);
    way = b;
    start = 0.3;
    done = wet;
    far = 60.0;
  }
  if (lake) c = air(mix(water, c, skin), wet * 0.8);
  c = pow(clamp(c * 0.92, 0.0, 1.0), vec3(0.4545));
  c = mix(c, c * c * (3.0 - 2.0 * c), 0.45);
  color = vec4(c, clamp(glare, 0.0, 1.0));
}`;

/** Lays the picture on the page: white outside of the panel, glare still kept apart. */
export const lay = `${head}
uniform sampler2D view;
uniform vec2 size;
uniform vec4 panel;
uniform vec3 blank;
uniform float shown;
out vec4 color;
void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
  vec2 uv = (p - panel.xy) / panel.zw;
  bool on = all(greaterThanEqual(uv, vec2(0.0))) && all(lessThanEqual(uv, vec2(1.0)));
  color = on ? mix(vec4(blank, 0.0), texture(view, vec2(uv.x, 1.0 - uv.y)), shown) : vec4(1.0, 1.0, 1.0, 0.0);
}`;

/** What the bare eye gets: the picture washed out by light, and the shadow of the glasses. */
export const bare = `${head}
uniform sampler2D behind;
uniform vec2 size;
uniform vec4 panel;
uniform vec3 spot;
uniform vec2 lean;
uniform float time;
out vec4 color;
void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
  vec2 uv = (p - panel.xy) / panel.zw;
  vec2 q = (p - spot.xy - vec2(0.5 + lean.x, 1.5) * spot.z) / spot.z;
  float shadow = 0.0;
  for (float s = -1.0; s < 2.0; s += 2.0) {
    vec2 e = (q - vec2(s * 3.28 * cos(lean.x), 0.0)) / vec2(3.0, 2.6);
    float d = pow(pow(abs(e.x), 3.0) + pow(abs(e.y), 3.0), 0.3333);
    shadow = max(shadow, 0.17 * smoothstep(1.3, 0.5, d));
  }
  color = vec4(0.0, 0.0, 0.0, shadow * 0.55);
  if (all(greaterThanEqual(uv, vec2(0.0))) && all(lessThanEqual(uv, vec2(1.0)))) {
    vec4 t = texelFetch(behind, ivec2(gl_FragCoord.xy), 0);
    float spark = 0.82 + 0.36 * sin(time * 2.6 + t.a * 50.0 + dot(p, vec2(0.031, 0.19)));
    vec3 c = mix(t.rgb, vec3(1.0, 0.985, 0.95), 0.4);
    c += vec3(1.0, 0.97, 0.9) * t.a * mix(1.0, spark, smoothstep(0.5, 0.6, uv.y)) * 0.9;
    color = vec4(min(c, 1.0) * (1.0 - shadow), 1.0);
  }
}`;

export const body = `${head}
layout(location = 0) in vec3 at;
layout(location = 1) in vec3 normal;
uniform vec2 size;
uniform vec3 spot;
uniform mat3 pose;
out vec3 n;
out vec3 local;
out vec3 view;
void main() {
  vec3 p = pose * (at + vec3(0.0, 0.0, 1.2));
  float w = 1.0 - p.z / 40.0;
  vec2 s = spot.xy + vec2(p.x, -p.y) * spot.z / w;
  vec2 ndc = vec2(s.x, size.y - s.y) / size * 2.0 - 1.0;
  gl_Position = vec4(ndc * w, -p.z / 24.0 * w, w);
  n = pose * normal;
  local = at;
  view = normalize(vec3(-p.xy, 40.0 - p.z));
}`;

/** A photo studio with two long lamps and a white floor. */
const studio = `
float lamp(vec3 r, vec3 at, vec2 half_, float soft) {
  vec3 z = normalize(at), x = normalize(cross(vec3(0.0, 1.0, 0.0), z)), y = cross(z, x);
  float f = dot(r, z);
  if (f <= 0.0) return 0.0;
  vec2 q = abs(vec2(dot(r, x), dot(r, y)) / f) - half_;
  return smoothstep(soft, -soft, max(q.x, q.y));
}
vec3 studio(vec3 r) {
  vec3 c = mix(vec3(0.16, 0.16, 0.17), vec3(0.015), smoothstep(-0.7, 0.3, r.y));
  c += vec3(2.6, 2.64, 2.7) * lamp(r, vec3(-0.6, 1.0, 0.95), vec2(0.8, 0.2), 0.07);
  c += vec3(1.6, 1.58, 1.5) * lamp(r, vec3(1.5, 0.35, 0.45), vec2(0.16, 0.9), 0.06);
  c += vec3(0.3) * lamp(r, vec3(0.1, -1.0, 0.5), vec2(0.9, 0.12), 0.2);
  return c;
}`;

export const acetate = `${head}
in vec3 n;
in vec3 local;
in vec3 view;
uniform vec4 was;
uniform vec4 now;
uniform float turned;
uniform float steel;
uniform float solid;
out vec4 color;
${studio}
float hash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  vec2 e = vec2(0.0, 1.0);
  return mix(
    mix(mix(hash(i), hash(i + e.yxx), f.x), mix(hash(i + e.xyx), hash(i + e.yyx), f.x), f.y),
    mix(mix(hash(i + e.xxy), hash(i + e.yxy), f.x), mix(hash(i + e.xyy), hash(i + e.yyy), f.x), f.y),
    f.z);
}
/** rgb is the colour, w says how much it is mottled like tortoiseshell. */
vec3 plate(vec4 k) {
  if (k.w < 0.01) return k.rgb;
  float m = noise(local * 1.1 + 4.0) * 0.65 + noise(local * 2.7) * 0.35;
  return mix(k.rgb, vec3(0.035, 0.018, 0.012), smoothstep(0.62, 0.34, m) * k.w);
}
void main() {
  vec3 v = normalize(view), m = normalize(n);
  if (dot(m, v) < 0.0) m = -m;
  // A new colour runs through the frame from one ear to the other.
  float run = smoothstep(-0.7, 0.7, turned * 17.0 - 8.5 - local.x);
  vec3 base = mix(plate(was), plate(now), run);
  vec3 r = reflect(-v, m);
  float skin = 0.045 + 0.955 * pow(1.0 - max(dot(m, v), 0.0), 5.0);
  float day = 0.5 + 0.5 * m.y;
  float key = max(dot(m, normalize(vec3(-0.5, 0.8, 0.7))), 0.0);
  vec3 c = base * (0.34 + 0.4 * day + 0.95 * key) + studio(r) * mix(skin * 1.5, 0.75, steel) * (1.0 - 0.3 * steel);
  if (steel > 0.5) c = studio(r) * 0.8 + 0.2;
  color = vec4(pow(c, vec3(0.4545)), solid);
}`;

export const glass = `${head}
in vec3 n;
in vec3 local;
in vec3 view;
uniform sampler2D behind;
uniform vec2 size;
uniform vec4 panel;
uniform vec3 spot;
uniform vec3 was;
uniform vec3 now;
uniform float turned;
out vec4 color;
${studio}
void main() {
  vec3 v = normalize(view), m = normalize(n);
  if (dot(m, v) < 0.0) m = -m;
  vec2 q = vec2(abs(local.x) - 3.28, local.y) / vec2(2.62, 2.24);
  float rim = dot(q, q);
  // Bent light: the world shifts a little at the centre and more towards the edge.
  vec2 push = (m.xy * 0.62 + q * vec2(sign(local.x), 1.0) * rim * 0.26) * spot.z;
  vec2 at = (gl_FragCoord.xy - push) / size;
  vec4 t = texture(behind, at);
  // Red and blue part ways by a hair at the edge.
  t.r = mix(t.r, texture(behind, at - push * 0.018 / size).r, smoothstep(0.3, 1.0, rim));
  t.b = mix(t.b, texture(behind, at + push * 0.018 / size).b, smoothstep(0.3, 1.0, rim));
  vec2 p = vec2(at.x * size.x, size.y - at.y * size.y);
  vec2 uv = (p - panel.xy) / panel.zw;
  vec2 in2 = smoothstep(vec2(-0.0015), vec2(0.0015), uv) * smoothstep(vec2(1.0015), vec2(0.9985), uv);
  float on = in2.x * in2.y;

  float run = smoothstep(-0.7, 0.7, turned * 15.0 - 7.5 - local.x);
  vec3 tint = mix(was, now, run);
  float fade = mix(0.78, 1.12, smoothstep(1.0, -1.0, q.y));
  // Over the picture: more contrast, more colour, the hue of the glass, next to no glare.
  float grey = dot(t.rgb, vec3(0.3, 0.59, 0.11));
  vec3 rich = max(mix(vec3(grey), t.rgb, 1.22), 0.0);
  rich = mix(rich, rich * rich * (3.0 - 2.0 * rich), 0.55);
  vec3 scene = rich * mix(vec3(1.0), tint * 1.45, 0.66) * fade + t.a * 0.05;
  // Over the white page: plain dark glass, and the words below stay readable through it.
  vec3 page = t.rgb * pow(tint, vec3(1.5)) * 0.74 * fade;
  float low = min(page.r, min(page.g, page.b));

  vec3 r = reflect(-v, m);
  float skin = 0.05 + 0.95 * pow(1.0 - max(dot(m, v), 0.0), 5.0);
  vec3 shine = studio(r) * skin * 0.95;
  float edge = smoothstep(0.7, 1.05, rim) * 0.22;
  vec4 over = vec4(page - low, 1.0 - low);
  vec4 c = mix(over, vec4(scene, 1.0), on);
  c.rgb = c.rgb * (1.0 - edge) + shine;
  color = vec4(min(c.rgb, 1.0), max(c.a, min(1.0, max(shine.r, shine.b))));
}`;
