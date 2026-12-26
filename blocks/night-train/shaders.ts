/* Three small programs: the land outside, the rain on the glass, and the compartment around both. */

const NOISE = `
float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float wave(float x) {
  float i = floor(x), f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(hash(i), hash(i + 1.0), f);
}
float line(float x, int rounds) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < rounds; i++) { v += a * wave(x); x = x * 2.03 + 17.3; a *= 0.5; }
  return v;
}`;

export const fullVert = `#version 300 es
layout(location=0) in vec2 pos;
out vec2 uv;
void main() { uv = pos * 0.5 + 0.5; gl_Position = vec4(pos, 0.0, 1.0); }`;

/** Everything is measured in window heights; the horizon lies at 0.34. */
export const landFrag = `#version 300 es
precision highp float;
in vec2 uv;
uniform float aspect, pixel;
uniform vec3 top, mid, low, land, lampLight;
uniform float stars, peaks, forest, water, day, sunlight, moonlight;
uniform vec2 moon, sun;
uniform float way[6];   /* how far each layer has moved: 20 km, 5 km, 1.6 km, 450 m, 110 m, 9 m away */
uniform float smear;    /* how far the nearest layer moves while the eye is open */
uniform float station;  /* where the platform sign is, in window heights from the middle; 99 is none */
uniform sampler2D board;
uniform float time;
out vec4 color;
const float HOR = 0.34;
${NOISE}
float edge(float d, float soft) { return smoothstep(soft, -soft, d); }

float mirrored = 0.0; /* the sea shows the light of the sun, not a second sun */
vec3 sky(vec2 p) {
  float h = clamp((p.y - HOR) / (1.0 - HOR), 0.0, 1.0);
  vec3 c = mix(low, mid, smoothstep(0.0, 0.42, h));
  c = mix(c, top, smoothstep(0.3, 1.0, h));
  /* long thin clouds near the horizon take the last and the first light */
  float x = p.x + way[0] * 0.4;
  float cloud = line(x * 0.9 + p.y * 1.5, 3) * line(p.y * 15.0 + x * 0.5 + 4.0, 3);
  float band = smoothstep(0.02, 0.2, h) * smoothstep(0.75, 0.25, h);
  c = mix(c, mix(low, vec3(1.0, 0.86, 0.8), 0.35 * day), smoothstep(0.24, 0.44, cloud) * band * 0.55);
  vec2 m = p - moon;
  c += vec3(0.62, 0.72, 1.0) * moonlight * (0.05 / (0.06 + dot(m, m) * 9.0)) * 0.24;
  vec2 g = p * 46.0;
  vec2 cell = floor(g);
  float s = hash2(cell);
  vec2 at = vec2(hash2(cell + 7.0), hash2(cell + 13.0)) * 0.7 + 0.15;
  float size = 0.03 + 0.085 * pow(hash2(cell + 3.0), 3.0);
  float star = step(0.9, s) * smoothstep(size + pixel * 46.0, size * 0.3, length(fract(g) - at));
  c += star * stars * vec3(0.85, 0.92, 1.0) * smoothstep(0.1, 0.55, h) * (0.2 + 1.1 * pow(hash2(cell + 21.0), 2.0));
  vec2 q = p - sun;
  float d2 = dot(q, q);
  c += sunlight * (vec3(1.0, 0.62, 0.36) * 0.05 / (0.05 + d2 * 3.0) + (1.0 - mirrored) * vec3(1.0, 0.8, 0.6) * 0.004 / (0.004 + d2 * 2.0));
  c = mix(c, vec3(1.0, 0.93, 0.78) * 1.6, (1.0 - mirrored) * sunlight * edge(length(q) - 0.062, 0.003));
  float disc = edge(length(m) - 0.046, pixel * 1.5);
  float dark = edge(length(m - vec2(-0.022, 0.012)) - 0.043, pixel * 2.0);
  c = mix(c, vec3(1.0, 0.97, 0.86) * 1.25, disc * (1.0 - dark) * moonlight * (1.0 - mirrored));
  return c;
}
/* A clump of trees: pointed ones in the hills, round ones in the plain. */
float trees(vec2 p, float ground, float tall, float many, float seed) {
  float d = 1.0;
  float x = p.x * many;
  for (float k = -1.0; k <= 1.0; k++) {
    float i = floor(x) + k;
    float r = hash(i + seed);
    if (r > 0.25 + forest * 0.75) continue;
    float cx = i + 0.5 + (hash(i * 1.7 + seed) - 0.5) * 0.7;
    float h = tall * (0.55 + 0.6 * hash(i * 2.3 + seed));
    float y = (p.y - ground) / h;
    float dx = abs(x - cx) / many;
    if (hash(i * 3.1 + seed) < 0.15 + forest * 0.8) {
      float tier = fract(y * 5.0);
      float w = h * 0.21 * (1.0 - y) * (0.72 + 0.5 * (1.0 - tier));
      d = min(d, max(dx - w, (y - 1.0) * h));
    } else {
      vec2 q = vec2((x - cx) / many, p.y - ground);
      float lean = hash(i * 5.7 + seed) - 0.5;
      d = min(d, length(q - vec2(lean * 0.1, 0.62) * h) - h * 0.3);
      d = min(d, length(q - vec2(-0.19, 0.47 + lean * 0.12) * h) - h * 0.21);
      d = min(d, length(q - vec2(0.2, 0.45 - lean * 0.12) * h) - h * 0.2);
      d = min(d, max(dx - 0.028 * h, q.y - h * 0.5));
    }
  }
  return d;
}
void over(inout vec3 c, vec3 paint, float a) { c = mix(c, paint, clamp(a, 0.0, 1.0)); }

void main() {
  vec2 p = vec2(uv.x * aspect, uv.y);
  vec3 c = sky(p);
  float soft = pixel * 1.2;
  vec3 haze = mix(low, mid, 0.25);

  /* mountains, twenty kilometres away */
  float x = p.x + way[0];
  float m = HOR + 0.02 + peaks * 0.4 * pow(line(x * 1.15 + 3.0, 5), 1.35) - 0.08 * smoothstep(0.5, 1.0, water) * day;
  float under = m - p.y;
  vec3 rock = mix(haze, land * 1.7 + mid * 0.1, 0.55);
  float facet = line(x * 6.0 + p.y * 9.0, 3) - line(x * 6.0 - p.y * 11.0 + 40.0, 3);
  vec3 snow = mix(mid, vec3(0.75, 0.85, 1.0), 0.42) * (0.75 + 0.5 * smoothstep(-0.1, 0.15, facet));
  rock = mix(rock, snow, smoothstep(0.44, 0.52, p.y + facet * 0.06) * smoothstep(0.3, 0.8, peaks));
  rock = mix(haze, rock, smoothstep(0.0, 0.2, p.y - HOR));
  over(c, rock, edge(-under, soft));

  /* hills, five kilometres away */
  x = p.x + way[1];
  float hill = HOR + 0.008 + (0.04 + 0.1 * peaks + 0.03 * forest) * line(x * 0.8 + 30.0, 4) * (1.0 - 0.9 * water * day) - 0.08 * smoothstep(0.5, 1.0, water) * day;
  over(c, mix(haze, land, 0.42), edge(p.y - hill, soft));

  /* nearer hills with their villages, sixteen hundred metres away */
  x = p.x + way[2];
  float up = 0.055 * line(x * 0.9 + 71.0, 4) - 0.02 - 0.09 * water;
  float ridge = HOR + up + 0.012 * forest * line(x * 26.0, 2);
  vec3 shade = mix(haze, land, 0.72);
  over(c, shade, edge(p.y - ridge, soft));
  float night = 1.0 - day;
  vec2 g = vec2(x * 17.0, (p.y - HOR + 0.055) * 44.0);
  vec2 id = floor(g);
  float town = smoothstep(0.56, 0.72, wave(id.x * 0.09 + 5.0));
  if (hash2(id) < town * 0.62 && id.y >= 0.0 && g.y < (up + 0.045) * 44.0) {
    vec2 q = fract(g) - vec2(hash2(id + 4.0), hash2(id + 9.0)) * 0.6 - 0.2;
    q /= vec2(17.0, 44.0) / 20.0;
    float d = length(q);
    c += lampLight * night * (0.9 * smoothstep(0.075, 0.03, d) + 0.05 / (0.05 + d * d * 26.0));
  }

  /* a lake at midnight, the sea in the morning */
  float shore = HOR - 0.02 - 0.035 * wave(x * 0.7) * (1.0 - day);
  if (water > 0.01 && p.y < HOR) {
    float deep = (HOR - p.y) / HOR;
    float ripple = line(p.x * 5.0 + way[3] * 0.4 + sin(p.y * 160.0 / (0.25 + deep) + time * 1.4) * 0.5, 2);
    vec2 r = vec2(p.x + (ripple - 0.4) * 0.05 * deep, 2.0 * HOR - p.y + deep * 0.1);
    mirrored = 1.0;
    vec3 w = sky(r) * mix(0.62, 0.86, day) + land * 0.12;
    float path = exp(-pow((p.x - moon.x) / (0.035 + deep * 0.26), 2.0)) * moonlight;
    float glint = smoothstep(0.46, 0.8, line(p.x * 24.0 + way[3], 2) * 0.5 + 0.5 * wave(p.y * 190.0 / (0.3 + deep) + time * 1.6 + 3.0 * wave(p.x * 6.0)));
    w += vec3(0.8, 0.88, 1.0) * path * glint * 0.8;
    float road = exp(-pow((p.x - sun.x) / (0.05 + deep * 0.34), 2.0)) * sunlight;
    w += vec3(1.0, 0.76, 0.52) * road * (glint * 1.1 + 0.14);
    w = mix(w, w * 1.12, smoothstep(0.004, 0.0, HOR - p.y));
    over(c, w, smoothstep(0.35, 0.65, water) * edge(p.y - mix(shore, HOR, smoothstep(0.6, 1.0, water)), soft));
  }

  /* fields and single houses, four hundred and fifty metres away */
  x = p.x + way[3];
  float low3 = 0.255 - 0.16 * water;
  float field = low3 + 0.05 * line(x * 0.7 + 11.0, 3);
  vec3 near = mix(mix(haze, land, 0.86), land, 0.4 * night);
  vec3 grass = near * (1.0 + 0.5 * smoothstep(0.03, 0.0, field - p.y));
  grass = mix(grass, near * 0.8, step(0.5, fract((x + (p.y - field) * 4.0) * 1.1)) * 0.5);
  over(c, grass, edge(p.y - field, soft));
  over(c, near * 0.86, edge(trees(vec2(x, p.y), field - 0.012, 0.075, 15.0, 3.0), soft));
  float lot = floor(x * 1.6);
  float lone = hash(lot + 0.5);
  if (lone < 0.34 * (1.0 - 0.75 * water * day)) {
    float cx = (lot + 0.5) / 1.6;
    float gy = low3 + 0.05 * line(cx * 0.7 + 11.0, 3) - 0.01;
    vec2 q = vec2(abs(x - cx), p.y - gy);
    float w = 0.05 + 0.03 * hash(lot + 2.0), h = 0.042;
    float house = max(q.x - w, abs(q.y - h * 0.5) - h * 0.5);
    float roof = max(q.x + (q.y - h) * 1.3 - w - 0.012, h - q.y);
    over(c, near * 0.62, edge(min(house, roof), soft));
    vec2 k = vec2(mod(x - cx + w, 0.03) - 0.015, q.y - 0.023);
    float pane = max(abs(k.x) - 0.0065, abs(k.y) - 0.0095);
    float on = step(q.x, w - 0.008) * step(hash(floor((x - cx + w) / 0.03) + lot * 7.0), 0.62);
    vec2 far = vec2(max(q.x - w * 0.7, 0.0), q.y - 0.02);
    c += lampLight * night * 0.16 * exp(-dot(far, far) * 380.0);
    over(c, lampLight * 1.7, edge(pane, soft) * on * night);
  }

  /* a hedge and trees, a hundred metres away */
  x = p.x + way[4];
  float bank = 0.12 - 0.05 * water + 0.05 * line(x * 1.1 + 50.0, 3);
  vec3 dark = land * mix(0.62, 0.8, day);
  float wood = smoothstep(0.35, 0.6, wave(x * 0.35 + 9.0) + forest * 0.45 - 0.28);
  float t4 = min(trees(vec2(x, p.y), bank - 0.01, 0.2 * wood + 0.03, 7.6, 21.0), trees(vec2(x, p.y), bank - 0.02, 0.13 * wood + 0.03, 11.0, 57.0));
  over(c, dark, edge(min(t4, p.y - bank), soft * 1.3));

  /* poles and wires, nine metres away: they pass as streaks */
  x = p.x + way[5];
  float gap = 6.6;
  float u = fract(x / gap);
  float sag = 4.0 * (u - 0.5) * (u - 0.5);
  float blur = 0.012 + smear;
  float pole = smoothstep(0.022 + blur, max(0.022 - blur, 0.0), abs(u - 0.5) * gap - 0.0);
  vec3 ink = land * mix(0.34, 0.5, day);
  float wires = 0.0;
  for (float k = 0.0; k < 3.0; k++) {
    float y = 0.94 - k * 0.055 - 0.1 * (1.0 - 4.0 * pow(fract(u + 0.5) - 0.5, 2.0));
    wires += edge(abs(p.y - y) - 0.0016, soft);
  }
  float sx = p.x - aspect * 0.5 - station;
  float plain = step(3.3, abs(sx));
  over(c, ink, wires * 0.8 * smoothstep(1.2, 3.0, abs(sx)));
  over(c, ink, pole * (0.022 / (0.022 + blur * 0.6)) * plain);
  float scrub = 0.045 + 0.035 * mix(line(x * 3.0, 3), 0.45, clamp(smear * 9.0, 0.0, 1.0));
  over(c, ink, edge(p.y - scrub, 0.004 + smear * 0.05) * plain);

  if (plain < 0.5) {
    /* a platform with two lamps and the name of the town */
    float slope = max(abs(sx) - 2.3, 0.0) * 0.17;
    float top_ = p.y - 0.16 + slope;
    float pools = exp(-pow((abs(sx) - 0.62) / 0.45, 2.0));
    vec3 stone = mix(ink, lampLight, night * (0.03 + 0.12 * pools * smoothstep(-0.18, 0.0, top_)));
    float joint = edge(abs(fract(sx * 3.2 + 0.5) - 0.5) / 3.2 - 0.0012, soft) * step(top_, -0.03);
    over(c, stone * (1.0 - 0.3 * joint), edge(top_, soft));
    over(c, stone * 0.55, edge(abs(top_ + 0.03) - 0.0025, soft));
    over(c, mix(ink * 2.0, lampLight, night * (0.12 + 0.3 * pools) + 0.12), edge(abs(top_ + 0.004) - 0.005, soft));
    for (float k = -1.0; k <= 1.0; k += 2.0) {
      vec2 q = vec2(sx - k * 0.62, p.y);
      over(c, ink, edge(max(abs(q.x) - 0.007, abs(q.y - 0.45) - 0.33), soft));
      vec2 b = q - vec2(0.0, 0.8);
      float bulb = length(b * vec2(0.8, 1.0)) - 0.03;
      over(c, mix(vec3(0.8), lampLight * 2.4, night), edge(bulb, soft));
      c += lampLight * night * 0.3 / (1.0 + dot(b, b) * 46.0);
      float cone = exp(-pow(q.x / 0.32, 2.0)) * smoothstep(0.012, 0.0, abs(p.y - 0.152));
      c += lampLight * night * cone * 0.4;
    }
    vec2 q = vec2(sx, p.y - 0.5);
    over(c, ink, edge(max(abs(abs(q.x) - 0.3) - 0.006, abs(p.y - 0.33) - 0.17), soft));
    vec2 box = abs(q) - vec2(0.44, 0.085);
    float sign_ = length(max(box, 0.0)) + min(max(box.x, box.y), 0.0) - 0.012;
    vec4 word = texture(board, vec2(q.x / 0.88 + 0.5, 0.5 - q.y / 0.17));
    vec3 plate = mix(vec3(0.02, 0.09, 0.5), vec3(1.0, 0.97, 0.9), word.a) * mix(1.0, 0.9, day);
    over(c, plate, edge(sign_, soft));
  }
  color = vec4(c, 1.0);
}`;

export const dropVert = `#version 300 es
layout(location=0) in vec2 pos;
layout(location=1) in vec4 drop; /* x, y in window heights, radius, how long it is drawn out */
uniform float aspect;
uniform vec2 wind;
out vec2 p;
out float r;
void main() {
  p = pos; r = drop.z;
  vec2 along = normalize(wind), side = vec2(-along.y, along.x);
  vec2 q = drop.xy + (along * pos.y * drop.w + side * pos.x) * drop.z;
  gl_Position = vec4(q.x / aspect * 2.0 - 1.0, q.y * 2.0 - 1.0, 0.0, 1.0);
}`;
/** Writes which way the glass bends the light, and how much water there is. */
export const dropFrag = `#version 300 es
precision highp float;
in vec2 p;
in float r;
uniform vec2 wind;
out vec4 color;
void main() {
  float d = dot(p, p);
  if (d > 1.0) discard;
  vec2 along = normalize(wind), side = vec2(-along.y, along.x);
  vec2 n = side * p.x + along * p.y;
  float body = smoothstep(1.0, 0.72, d);
  color = vec4(n * 0.5 + 0.5, clamp(r * 40.0, 0.0, 1.0), body);
}`;

/** Pixels here; the origin is the top left corner, like in CSS. */
export const roomFrag = `#version 300 es
precision highp float;
in vec2 uv;
uniform vec2 size;
uniform float dpr;
uniform vec4 pane;      /* the glass: left, top, width, height */
uniform float round_;
uniform vec3 shelf;     /* top edge, depth, front height */
uniform vec3 lamp;      /* foot of the lamp: x, y, height of the lamp */
uniform sampler2D view, drops, cloth;
uniform vec3 wall, brass, glow, linen;
uniform float power, day, sunlight, blind, flutter, time, wet;
uniform vec2 sun;
out vec4 color;
${NOISE}
float box(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
float edge(float d) { return clamp(0.5 - d * dpr, 0.0, 1.0); }
vec3 outside(vec2 q, float blur) { return textureLod(view, clamp(q, 0.002, 0.998), blur).rgb; }

void main() {
  vec2 p = vec2(uv.x, 1.0 - uv.y) * size;
  vec2 mid = pane.xy + pane.zw * 0.5;
  float unit = pane.w;
  float glass = box(p - mid, pane.zw * 0.5, round_);
  vec3 sky = outside(vec2(0.5, 0.6), 7.0);
  float open = 1.0 - 0.86 * smoothstep(0.0, 1.0, blind);
  vec2 bulb = lamp.xy - vec2(0.0, lamp.z * 0.7);
  vec2 far = (p - bulb) / unit;
  float near = 1.0 / (1.0 + dot(far, far) * 3.4);
  vec3 warm = glow * power;

  /* ---- the wall: lacquered boards with a soft groove between them ---- */
  float board = pane.w * 0.36;
  float bx = (p.x - pane.x) / board;
  float groove = abs(fract(bx) - 0.5) * board;
  groove = board * 0.5 - groove;
  float cut = exp(-pow(groove / 1.6, 2.0));
  float lip = exp(-pow((groove - 3.0) / 2.2, 2.0)) * (fract(bx) < 0.5 ? 1.0 : -0.6);
  float grain = 0.96 + 0.08 * wave(p.x * 0.35 + hash(floor(bx)) * 90.0);
  vec3 c = wall * grain;
  vec3 light = warm * (near * 1.75 + 0.3) + sky * 0.5 * open + vec3(0.1, 0.12, 0.14);
  /* sunrise reaches the wall as a slanted patch */
  vec2 patch_ = (p - vec2(pane.x - pane.z * 0.55, pane.y + pane.w * 0.62)) / vec2(pane.z * 0.32, pane.w * 0.46);
  patch_.x += patch_.y * 0.22;
  float ray = box(patch_, vec2(1.0), 0.12);
  float beam = sunlight * open * smoothstep(0.2, -0.2, ray);
  light += vec3(1.0, 0.8, 0.55) * beam * 0.7;
  c *= light;
  c += (warm * near * near * 0.05 + sky * 0.02) * lip;
  c += vec3(1.0, 0.42, 0.36) * beam * 0.014;
  c *= 1.0 - 0.55 * cut;

  /* ---- shelf ---- */
  float sy = p.y - shelf.x;
  if (sy > 0.0) {
    if (sy < shelf.y) {
      float t = sy / shelf.y;
      vec3 top = wall * 1.25;
      vec2 r = vec2((p.x - pane.x) / pane.z, 0.02 + t * 0.55);
      float in_ = smoothstep(-0.02, 0.02, r.x) * smoothstep(1.02, 0.98, r.x);
      vec3 mirror = outside(r, 3.5) * in_ * open;
      float fx = (p.x - bulb.x) / unit;
      vec3 spot = warm * (1.7 * exp(-fx * fx * 9.0) + 0.5 * exp(-fx * fx * 1.4));
      c = top * (light * 0.7 + spot * (1.0 - 0.45 * t)) + mirror * mix(0.42, 0.16, t);
      c += warm * exp(-pow(fx / 0.05, 2.0)) * 0.24 * (1.0 - t);
      c *= mix(0.72, 1.0, smoothstep(0.0, 0.22, t));
      vec2 foot = vec2((p.x - lamp.x) / (lamp.z * 0.26), (p.y - lamp.y) / (lamp.z * 0.055));
      c *= 1.0 - 0.6 * exp(-dot(foot, foot) * 1.1);
    } else if (sy < shelf.y + shelf.z) {
      float t = (sy - shelf.y) / shelf.z;
      float bright = exp(-pow((t - 0.3) / 0.2, 2.0));
      float fx = (p.x - bulb.x) / unit;
      c = brass * (light * 0.55 + (0.25 + 0.75 * bright) * (warm * (0.25 + 1.3 * exp(-fx * fx * 2.2)) + sky * 0.75 * open));
    } else {
      float t = (sy - shelf.y - shelf.z) / (unit * 0.3);
      c *= mix(0.5, 0.86, smoothstep(0.0, 1.0, t));
    }
  }

  /* ---- frame: brass ring, wooden reveal, glass ---- */
  float rim = unit * 0.05;
  float out_ = glass - rim;
  c *= 1.0 - 0.45 * smoothstep(unit * 0.09, 0.0, out_) * step(0.0, out_) * smoothstep(-0.4, 0.4, (p.y - mid.y) / unit + 0.3);
  vec2 n = normalize(p - mid + vec2(0.001));
  if (out_ < 1.0) {
    float t = clamp(-out_ / rim, 0.0, 1.0);
    vec2 to = normalize(bulb - p);
    float face = dot(-n, to);
    vec3 frame = wall * 0.95 * (light * (0.8 + 0.5 * face) + sky * 0.5 * open * t);
    float ring = exp(-pow((out_ + rim * 0.13) / (rim * 0.1), 2.0));
    vec3 metal = brass * (warm * (0.3 + 2.2 * near * (0.6 + 0.4 * face)) + sky * 0.8 * open * (0.5 - 0.5 * n.y) + 0.05);
    frame = mix(frame, metal, smoothstep(0.26, 0.22, t));
    frame += metal * ring * 0.7;
    frame *= 1.0 - 0.6 * smoothstep(0.7, 1.0, t);
    if (p.y < shelf.x) c = mix(c, frame, edge(out_));
  }
  if (glass < 1.0) {
    vec2 q = (p - pane.xy) / pane.zw;
    q.y = 1.0 - q.y;
    vec4 drop = texture(drops, q);
    vec2 bend = (drop.xy - 0.5) * 2.0;
    vec2 s = q;
    float body = drop.a * wet;
    s -= bend * vec2(unit / pane.z, 1.0) * 0.085 * body;
    if (body > 0.3) s.y = mix(s.y, 1.0 - s.y, 0.22);
    vec3 g = outside(s, body * 1.5);
    g *= 1.0 - 0.45 * body * smoothstep(0.35, 0.95, length(bend));
    g += vec3(0.7, 0.8, 1.0) * body * 0.5 * smoothstep(0.16, 0.0, length(bend - vec2(-0.35, 0.5))) * (0.3 + sky);
    /* the lamp sees itself in the dark glass */
    vec2 twin = (p - bulb - vec2(unit * 0.17, -unit * 0.03)) / unit;
    float dark = clamp(1.0 - dot(sky, vec3(0.8)), 0.0, 1.0);
    g += warm * dark * (0.05 / (0.05 + dot(twin, twin) * 7.0)) * 0.1;
    g += warm * dark * 0.22 * smoothstep(0.052, 0.02, length(twin * vec2(0.72, 1.15)));
    /* ---- blind ---- */
    float hang = blind * 1.02;
    float down = 1.0 - q.y;
    float billow = sin(q.x * 9.0 + time * 15.0) * flutter * 0.012;
    float d = (down - hang - billow) * unit;
    if (d < 1.0) {
      float folds = sin(q.x * 21.0 + time * 9.0 + down * 6.0) * flutter;
      vec2 tile = vec2(p.x - pane.x, (down - hang) * unit) / (unit * 0.2);
      vec4 moth = texture(cloth, vec2(tile.x + floor(tile.y) * 0.5, tile.y));
      float weave = 0.95 + 0.05 * sin(p.x * dpr * 1.9) * sin(p.y * dpr * 1.9);
      vec3 dye = linen * mix(1.0, 0.7, moth.a);
      vec3 cloth_ = dye * weave * (warm * (0.25 + 1.5 * near) + sky * 0.42 + 0.03) * (1.0 + folds * 0.3);
      cloth_ += dye * outside(vec2(q.x, q.y), 6.0) * 0.55;
      cloth_ *= mix(0.55, 1.0, smoothstep(0.0, unit * 0.04, glass * -1.0));
      float bar = -d / (unit * 0.026);
      if (bar < 1.0) {
        float k = exp(-pow((bar - 0.35) / 0.28, 2.0));
        cloth_ = brass * (0.2 + 0.8 * k) * (warm * (0.3 + 1.6 * near) + sky * 0.8 + 0.04);
      }
      g = mix(g, cloth_, edge(d));
    } else g *= 1.0 - 0.35 * exp(-d / (unit * 0.03)) * step(0.01, blind);
    float depth = -glass;
    g *= mix(0.45, 1.0, smoothstep(0.0, unit * 0.035, depth + unit * 0.012 * n.y));
    c = mix(c, g, edge(glass));
  }

  /* ---- the lamp ---- */
  vec2 l = (p - lamp.xy) / lamp.z;
  l.y = -l.y;
  float soft = 1.0 / (lamp.z * dpr);
  float stem = max(abs(l.x) - 0.016, abs(l.y - 0.35) - 0.3);
  float foot = max(length(vec2(l.x, (l.y - 0.0) * 3.1)) - 0.15, -l.y);
  float metal_ = min(stem, foot);
  float a = smoothstep(soft, -soft, metal_);
  if (a > 0.0) {
    float side = foot < stem ? l.x / 0.15 : l.x / 0.016;
    float shine = exp(-pow((side + 0.35) / 0.3, 2.0)) + 0.35 * exp(-pow((side - 0.6) / 0.25, 2.0));
    vec3 m = brass * (warm * (0.35 + 1.4 * shine) + sky * (0.25 + 0.8 * shine) + 0.03);
    c = mix(c, m, a);
  }
  /* a shade of opal glass, like a mushroom */
  vec2 h = l - vec2(0.0, 0.62);
  float cap = length(h * vec2(1.0, 1.42)) - 0.36;
  float sill = -h.y - 0.012 * (1.0 - pow(h.x / 0.36, 2.0));
  float round2 = max(0.03 - abs(cap - sill), 0.0) / 0.03;
  float shade = max(cap, sill) + round2 * round2 * 0.0075;
  a = smoothstep(soft, -soft, shade);
  vec3 halo = warm * 0.2 / (1.0 + dot(h, h) * 9.0);
  if (a > 0.0) {
    float up = clamp(h.y / 0.25, 0.0, 1.0);
    float rim2 = length(h * vec2(1.0, 1.42)) / 0.36;
    vec3 lit = glow * power * (2.1 - 1.15 * up - 0.45 * rim2 * rim2);
    vec3 opal = vec3(0.86, 0.84, 0.78) * (sky * (0.6 + 0.5 * up) + warm * 0.2 + 0.03);
    opal += vec3(1.0, 0.6, 0.45) * sunlight * open * 0.35 * smoothstep(-0.2, 0.4, h.x);
    vec3 g = opal * (1.0 - 0.25 * rim2 * rim2) + lit;
    g += (sky + 0.1) * 0.5 * smoothstep(0.075, 0.03, length((h - vec2(-0.13, 0.155)) * vec2(0.55, 1.4)));
    g += glow * power * 1.1 * smoothstep(0.03, 0.0, h.y);
    c = mix(c, g, a);
  } else c += halo * 0.32;

  c = c / (1.0 + max(max(c.r, max(c.g, c.b)) - 0.8, 0.0) * 0.55);
  c = pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
  c += (hash2(p + fract(time)) - 0.5) / 255.0;
  color = vec4(c, 1.0);
}`;
