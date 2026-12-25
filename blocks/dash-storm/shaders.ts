/** The weather, in five small programs: noise, clouds, land, the scene and the wet window. */

const head = `#version 300 es
precision highp float;
precision highp sampler3D;
out vec4 o;
`;

export const corner = `#version 300 es
in vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

/** One slice of a repeating block of noise: billows in red, three sizes of cells beside it. */
export const noise = `${head}
uniform float uSlice;
uniform float uSize;
vec3 hash(vec3 p) {
  uvec3 q = uvec3(ivec3(p)) * uvec3(1597334673u, 3812015801u, 2798796415u);
  uint n = q.x ^ q.y ^ q.z;
  q = n * uvec3(1597334673u, 3812015801u, 2798796415u);
  return vec3(q) / 4294967295.0;
}
float perlin(vec3 p, float f) {
  p *= f;
  vec3 i = floor(p), g = fract(p), u = g * g * g * (g * (g * 6.0 - 15.0) + 10.0);
  float r = 0.0;
  for (int k = 0; k < 8; k++) {
    vec3 c = vec3(k & 1, (k >> 1) & 1, (k >> 2) & 1);
    vec3 way = hash(mod(i + c, f)) * 2.0 - 1.0;
    vec3 w = mix(1.0 - u, u, c);
    r += dot(way, g - c) * w.x * w.y * w.z;
  }
  return r;
}
float cells(vec3 p, float f) {
  p *= f;
  vec3 i = floor(p), g = fract(p);
  float d = 9.0;
  for (int x = -1; x < 2; x++) for (int y = -1; y < 2; y++) for (int z = -1; z < 2; z++) {
    vec3 c = vec3(x, y, z);
    vec3 v = c + hash(mod(i + c, f)) - g;
    d = min(d, dot(v, v));
  }
  return 1.0 - clamp(d, 0.0, 1.0);
}
void main() {
  vec3 p = vec3(gl_FragCoord.xy, uSlice + 0.5) / uSize;
  float a = perlin(p, 4.0) + perlin(p, 8.0) * 0.5 + perlin(p, 16.0) * 0.25;
  a = clamp(a * 0.75 + 0.5, 0.0, 1.0);
  float w1 = cells(p, 4.0), w2 = cells(p, 8.0), w3 = cells(p, 16.0);
  float w = w1 * 0.625 + w2 * 0.25 + w3 * 0.125;
  o = vec4(clamp((a - (w - 1.0) * 0.6) / 1.6 + w * 0.12, 0.0, 1.0), w1, w2, w3);
}`;

const eye = `
uniform vec2 uView;
uniform float uHorizon;
uniform float uFocal;
vec3 rayAt(vec2 px) {
  return vec3((px.x - uView.x * 0.5) / uFocal, (uHorizon - px.y) / uFocal, 1.0);
}`;

/** Clouds, walked through step by step. Colour is ready multiplied, alpha is what still shines through. */
export const clouds = `${head}${eye}
uniform sampler3D uNoise;
uniform sampler2D uPast;
uniform vec2 uSize;
uniform float uTime, uTurn, uKeep, uCover, uDark, uFlash;
uniform vec3 uSun, uLamp, uSunlight, uSkylight, uHaze, uBolt;
uniform vec3 uDrift;
const float LOW = 1.0;
const float TOP = 4.2;
float fold = 0.5;
float density(vec3 p, bool fine) {
  float h = (p.y - LOW) / (TOP - LOW);
  if (h < 0.0 || h > 1.0) return 0.0;
  vec3 q = p + uDrift;
  float wide = texture(uNoise, vec3(q.xz * 0.028, 0.37).xzy).r;
  vec4 n = texture(uNoise, q * vec3(0.092, 0.075, 0.092));
  float body = n.r * 0.8 + n.g * 0.28;
  float tall = mix(0.42, 1.0, smoothstep(0.42, 0.66, wide));
  float shape = smoothstep(0.0, 0.07, h) * (1.0 - smoothstep(tall * 0.45, tall, h));
  // The front stands ahead of you: open above, tall in the distance, tallest left of the middle.
  float ahead = smoothstep(2.4, 6.0, p.z);
  float tower = exp(-pow((p.x / max(p.z, 1.0) + 0.02) * 2.6, 2.0)) * smoothstep(0.3, 0.9, uCover);
  float cover = clamp(uCover * mix(0.5, 1.0, ahead) + (wide - 0.5) * (0.5 + uCover * 1.3) + tower * 0.2, 0.0, 1.0);
  float d = body * shape - (1.0 - cover) * 0.82;
  if (d <= 0.0) return 0.0;
  if (fine) {
    vec3 r = q * 0.41 + vec3(0.0, uTime * 0.006, 0.0);
    vec4 e = texture(uNoise, r);
    float frill = e.g * 0.55 + e.b * 0.3 + texture(uNoise, r * 2.7).g * 0.22;
    fold = frill;
    d -= (1.0 - frill) * 0.4 * (1.0 - smoothstep(0.0, 0.62, d)) - 0.05;
  }
  return clamp(d * 5.5, 0.0, 1.0);
}
float grain(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
void main() {
  vec2 px = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y) / uSize * uView;
  vec3 ray = rayAt(px);
  vec4 was = texture(uPast, gl_FragCoord.xy / uSize);
  if (ray.y < 0.012) { o = vec4(0.0, 0.0, 0.0, 1.0); return; }
  float far = 26.0;
  float a = LOW / ray.y, b = min(TOP / ray.y, far);
  if (a > far) { o = vec4(0.0, 0.0, 0.0, 1.0); return; }
  const int STEPS = 44;
  float dt = min((b - a) / float(STEPS), 0.24);
  float t = a + dt * fract(grain(gl_FragCoord.xy) + uTurn * 0.61803);
  float size = length(ray);
  vec3 light = vec3(0.0);
  float left = 1.0;
  float toSun = dot(normalize(ray), uSun);
  float glow = mix(0.7, 1.05, 0.5 + 0.5 * toSun) + 1.5 * pow(max(toSun, 0.0), 8.0);
  for (int i = 0; i < STEPS; i++) {
    if (t > b || left < 0.02) break;
    vec3 p = ray * t;
    float d = density(p, true);
    if (d > 0.004) {
      float crease = smoothstep(0.3, 0.8, fold);
      float shade = density(p + uLamp * 0.12, true) * 0.42 + density(p + uLamp * 0.4, false) * 0.34
        + density(p + uLamp * 0.95, false) * 0.6 + density(p + uLamp * 1.9, false) * 0.9;
      float lit = exp(-shade * (2.0 + uDark * 2.4)) + 0.13 * exp(-shade * 0.9);
      lit *= 1.0 - 0.55 * exp(-d * 6.0);
      float h = (p.y - LOW) / (TOP - LOW);
      vec3 c = uSunlight * lit * glow + uSkylight * (0.2 + 1.0 * h * h + 0.5 * h);
      vec3 v = (p - uBolt) * vec3(0.8, 1.0, 0.8);
      c += vec3(0.66, 0.9, 1.0) * uFlash * (1.5 / (1.0 + dot(v, v) * 1.5)) * (0.25 + 0.75 * (1.0 - d));
      c *= 0.38 - 0.16 * uDark + (0.98 + 0.3 * uDark) * crease;
      float air = 1.0 - exp(-max(0.0, t - 5.0) * 0.06);
      c = mix(c, uHaze, air * 0.7);
      float pass = exp(-d * dt * size * (6.5 + uDark * 4.0));
      light += c * (1.0 - pass) * left;
      left *= pass;
    }
    t += dt * (d > 0.004 ? 1.0 : 1.45);
  }
  float edge = 1.0 - smoothstep(0.55, 1.0, a / far);
  vec4 now = vec4(light * edge, mix(1.0, left, edge));
  o = mix(now, was, uKeep);
}`;

/** The land, painted once per size: a field in flower, far strips, hedges and trees. Alpha cuts it from the sky. */
export const land = `${head}${eye}
uniform float uScale;
float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float h2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n2(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y);
}
float f2(vec2 p) { return n2(p) * 0.5 + n2(p * 2.1 + 7.0) * 0.28 + n2(p * 4.3 + 3.0) * 0.15 + n2(p * 8.9) * 0.07; }
float crowns(float x, float cell, float seed, float fill) {
  float top = 0.0, i = floor(x / cell);
  for (float k = -1.0; k < 2.0; k++) {
    float id = i + k + seed * 57.0;
    if (h1(id + 0.7) > fill) continue;
    float c = (i + k + 0.5 + (h1(id) - 0.5) * 0.6) * cell, r = cell * (0.42 + 0.4 * h1(id + 3.1));
    float dx = (x - c) / r;
    if (abs(dx) < 1.0) top = max(top, r * (0.55 + 0.75 * h1(id + 9.0)) * pow(1.0 - dx * dx, 0.42));
  }
  return top;
}
vec4 trees(vec2 px, float y) {
  vec4 c = vec4(0.0);
  float s = uView.y > uView.x ? 0.72 : clamp(uFocal / 1100.0, 0.7, 1.5);
  for (int k = 0; k < 3; k++) {
    float z = float(k);
    float x = px.x / s + z * 311.0;
    float rough = (f2(vec2(x, y / s) * (0.42 - z * 0.07)) - 0.5) * (4.0 + z * 4.0);
    float up = 0.0;
    if (k == 0) up = 5.0 + 3.0 * f2(vec2(x * 0.012, 1.0)) + crowns(x, 17.0, 1.0, 0.85) * 0.42;
    if (k == 1) up = 1.0 + crowns(x, 31.0, 2.0, 0.42) * smoothstep(0.42, 0.6, n2(vec2(x * 0.0043, 4.0)));
    if (k == 2) up = -4.0 + crowns(x, 48.0, 3.0, 0.5) * 1.05 * smoothstep(0.55, 0.68, n2(vec2(x * 0.0031 + 2.2, 9.0)));
    up *= s;
    if (y + rough * s < up) {
      float body = clamp(y / max(up, 1.0), 0.0, 1.0);
      float leaf = f2(vec2(x * 0.3, y * 0.34) + z * 9.0);
      vec3 tone = mix(vec3(0.16, 0.25, 0.23), vec3(0.075, 0.125, 0.07), z * 0.5);
      tone *= 0.5 + 0.75 * body + (leaf - 0.5) * 1.5;
      c = vec4(max(tone, 0.012), 1.0);
    }
  }
  return c;
}
vec3 field(vec3 ray, float grainy) {
  float eyeH = 2.6;
  float t = eyeH / ray.y;
  vec2 g = vec2(ray.x, 1.0) * t;
  float border = 62.0 + 5.0 * sin(g.x * 0.04);
  vec3 bloom = vec3(0.86, 0.68, 0.07);
  if (g.y > border) {
    float far = (g.y - border) / 34.0 + 0.7 * sin(g.x * 0.013 + 1.0);
    float strip = floor(far), line = fract(far);
    float pick = h1(strip + 6.0);
    vec3 c = pick < 0.4 ? bloom * 0.92 : pick < 0.7 ? vec3(0.22, 0.33, 0.13) : vec3(0.40, 0.42, 0.20);
    c *= 0.84 + 0.34 * f2(vec2(g.x * 0.4, g.y * 0.12));
    return c * (1.0 - 0.6 * smoothstep(0.09, 0.0, line) * (0.4 + 0.6 * n2(vec2(g.x * 0.9, strip))));
  }
  for (int i = 0; i < 26; i++) {
    float h = 0.95 * (1.0 - float(i) / 26.0);
    float d = (eyeH - h) / ray.y;
    vec2 q = vec2(ray.x, 1.0) * d;
    // One closed crop, opened only by the two wheel tracks of the sprayer.
    float lane = q.x + 1.4 * sin(q.y * 0.07 + 0.4) + q.y * 0.42;
    float pair = abs(abs(fract(lane / 13.0) - 0.5) * 13.0 - 0.95);
    float open = smoothstep(0.2, 0.42, pair + (n2(q * 3.0) - 0.5) * 0.12);
    float leaf = f2(q * vec2(4.6, 3.4) + h * 1.5);
    float tall = (0.56 + 0.26 * n2(q * 0.8) + (leaf - 0.5) * 0.62) * open;
    if (tall > h) {
      float up = clamp(h / 0.8, 0.0, 1.0);
      float fine = f2(q * vec2(19.0, 15.0) + h * 9.0);
      vec3 stem = mix(vec3(0.03, 0.06, 0.03), vec3(0.19, 0.30, 0.09), up);
      float flower = smoothstep(0.5, 0.86, up + (fine - 0.5) * 0.9 * (0.3 + 0.7 * grainy));
      return mix(stem, bloom * (0.72 + 0.62 * fine), flower) * (0.82 + 0.3 * n2(q * 0.22));
    }
  }
  return vec3(0.09, 0.075, 0.05) * (0.6 + 0.8 * f2(g * 5.0));
}
void main() {
  vec4 sum = vec4(0.0);
  for (int i = 0; i < 9; i++) {
    vec2 off = (vec2(i % 3, i / 3) + 0.5) / 3.0;
    vec2 px = (floor(gl_FragCoord.xy) + off) / uScale;
    px.y = uView.y - px.y;
    float y = uHorizon - px.y;
    vec4 c = vec4(0.0);
    if (y > -7.0) c = trees(px, y + 7.0);
    if (c.a < 0.5 && y < 0.0) {
      vec3 ray = rayAt(px); ray.y = -ray.y;
      c = vec4(field(ray, smoothstep(0.02, 0.12, ray.y)), 1.0);
    }
    sum += c;
  }
  o = sum / 9.0;
}`;

/** Sky, clouds, far rain, lightning and lit land in one picture. */
export const scene = `${head}${eye}
uniform sampler2D uClouds, uLand;
uniform sampler3D uNoise;
uniform vec2 uSize;
uniform float uTime, uRain, uWind, uFlash, uDark, uCover, uNight, uSeed, uBoltX, uSpin, uBlink, uMill;
uniform vec3 uSun, uZenith, uRim, uGlow, uSunlight, uSkylight, uDrift;
float h1(float n) { return fract(sin(n * 91.7) * 47453.5453); }
float n1(float x) { float i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(h1(i), h1(i + 1.0), f); }
float sway(float y, float s) {
  return (n1(y * 0.011 + s) - 0.5) * 120.0 + (n1(y * 0.034 + s * 3.0) - 0.5) * 52.0;
}
float crack(float y, float s) {
  return sway(y, s) + (n1(y * 0.11 + s * 5.0) - 0.5) * 17.0 + (n1(y * 0.31 + s) - 0.5) * 6.0;
}
float thread(vec2 px, float y0, float y1, float x0, float lean, float s, float thick) {
  if (px.y < y0 || px.y > y1) return 0.0;
  float k = (px.y - y0) / (y1 - y0);
  float x = x0 + lean * (px.y - y0) + crack(px.y, s) - crack(y0, s);
  float slope = crack(px.y + 1.0, s) - crack(px.y - 1.0, s);
  float d = abs(px.x - x) / sqrt(1.0 + slope * slope * 0.25);
  float w = thick * (1.0 - k * 0.55);
  float r = abs(px.x - x0 - lean * (px.y - y0) - sway(px.y, s) + crack(y0, s));
  return (smoothstep(w + 0.9, w * 0.3, d) + 0.26 * exp(-d * 0.2) + 0.14 * exp(-r * 0.03)) * smoothstep(1.0, 0.86, k * step(thick, 1.2)) * smoothstep(0.0, 0.05, k);
}
float bar(vec2 p, vec2 a, vec2 b, float wa, float wb) {
  vec2 v = b - a;
  float k = clamp(dot(p - a, v) / dot(v, v), 0.0, 1.0);
  return length(p - a - v * k) - mix(wa, wb, k);
}
// One wind turbine: how much of the pixel it covers, and how much light falls on it.
vec2 mill(vec2 px, vec2 foot, float high, float turn) {
  vec2 p = px - foot;
  vec2 hub = vec2(0.0, -high);
  float reach = high * 0.6;
  if (abs(p.x) > reach * 1.05 || p.y > 2.0 || p.y < -high - reach * 1.05) return vec2(0.0);
  float w = max(high * 0.0135, 0.55);
  float side = clamp(p.x / (w * 1.4) * 0.5 + 0.5, 0.0, 1.0);
  float tower = smoothstep(0.7, -0.7, bar(p, vec2(0.0, 4.0), hub, w * 1.25, w * 0.72));
  vec2 q = p - hub;
  float best = 9.0, lit = 0.0;
  for (int k = 0; k < 3; k++) {
    float a = turn + float(k) * 2.0944;
    vec2 u = vec2(sin(a), -cos(a));
    float along = clamp(dot(q, u) / reach, 0.0, 1.0);
    float off = dot(q, vec2(-u.y, u.x)) - w * 0.35 * (1.0 - along);
    // Widest near the root, then a long fine taper.
    float half_ = w * (0.42 + 1.15 * smoothstep(0.02, 0.2, along)) * (1.0 - 0.9 * along) + 0.28;
    float d = max(abs(off) - half_, max(-dot(q, u), dot(q, u) - reach));
    if (d < best) { best = d; lit = 0.55 + 0.45 * u.x * sign(uSun.x) + 0.16 * sign(off); }
  }
  float blade = smoothstep(0.7, -0.7, best);
  float nose = smoothstep(0.7, -0.7, length(q) - w * 1.35);
  float cover = max(max(tower, blade), nose);
  float light = mix(mix(0.22, 1.0, uSun.x > 0.0 ? side : 1.0 - side), lit, step(tower, blade) * step(0.01, blade));
  return vec2(cover, light);
}
void main() {
  vec2 uv = gl_FragCoord.xy / uSize;
  vec2 px = vec2(uv.x, 1.0 - uv.y) * uView;
  vec3 ray = rayAt(px);
  float e = max(ray.y, 0.0);
  float right = smoothstep(-0.1, 0.95, ray.x / (uView.x / uFocal) + 0.5);
  vec3 sky = mix(uRim, uZenith, 1.0 - exp(-e * 5.2));
  vec3 way = normalize(ray);
  float toSun = max(dot(way, uSun), 0.0);
  sky += uGlow * (pow(toSun, 6.0) * 0.4 + pow(toSun, 60.0) * 0.6) * exp(-e * 1.2);
  sky += uSunlight * smoothstep(0.99925, 0.9995, toSun) * 1.4;
  if (uNight > 0.02) {
    vec2 g = px / 34.0; vec2 c = floor(g);
    float r = h1(c.x * 13.1 + c.y * 71.7);
    vec2 at = vec2(h1(r * 91.0), h1(r * 17.0)) * 0.7 + 0.15;
    sky += vec3(0.8, 0.95, 1.0) * uNight * step(0.55, r) * smoothstep(0.05, 0.0, length(fract(g) - at)) * r * smoothstep(0.02, 0.3, e);
  }
  vec4 cloud = texture(uClouds, uv);
  vec3 c = sky * cloud.a + cloud.rgb;

  // Rain hanging under the cloud in the distance.
  if (uRain > 0.01 && ray.y > 0.0) {
    float lean = px.x + (uHorizon - px.y) * (0.1 + uWind * 0.45);
    float veil = texture(uNoise, vec3(lean * 0.0011 + uTime * 0.004, px.y * 0.00016, 0.2)).r;
    float hair = texture(uNoise, vec3(lean * 0.0085, px.y * 0.0004 - uTime * 0.05, 0.6)).r;
    float low = smoothstep(0.34, 0.0, ray.y);
    c = mix(c, uRim * 0.42 + uSkylight * 0.16, clamp(low * uRain * (smoothstep(0.34, 0.7, veil) * 0.85 + (hair - 0.5) * 0.35), 0.0, 0.85) * (1.0 - right * 0.75));
  }

  if (uFlash > 0.003) {
    float from = uHorizon * 0.42, s = uSeed;
    float b = thread(px, from, uHorizon + 2.0, uBoltX, 0.0, s, 1.55);
    for (float k = 1.0; k < 5.0; k++) {
      float y0 = mix(from, uHorizon, 0.04 + 0.17 * k + 0.1 * h1(s + k));
      float x0 = uBoltX + crack(y0, s) - crack(from, s);
      float lean = (h1(s * 2.0 + k) > 0.5 ? 1.0 : -1.0) * (0.45 + 0.8 * h1(s + k * 7.0));
      b += thread(px, y0, min(uHorizon - 6.0, y0 + (uHorizon - from) * (0.2 + 0.25 * h1(s + k * 3.0))), x0, lean, s + k * 11.0, 0.75) * 0.6;
    }
    c += vec3(0.86, 0.96, 1.0) * b * uFlash * 1.25;
    c += vec3(0.3, 0.45, 0.5) * uFlash * 0.1;
  }

  // Seven turbines, the near one tall enough to stand in the cloud.
  float unit = min(uHorizon, uView.x * 0.72);
  for (int i = 6; i >= 0; i--) {
    vec3 m = i == 0 ? vec3(0.585, 0.56, 0.0) : i == 1 ? vec3(0.445, 0.25, 1.3) : i == 2 ? vec3(0.755, 0.31, 2.2)
      : i == 3 ? vec3(0.865, 0.2, 0.7) : i == 4 ? vec3(0.935, 0.155, 3.1) : i == 5 ? vec3(0.34, 0.135, 0.2) : vec3(0.985, 0.12, 1.9);
    if (uView.x < 700.0) m.x = i == 0 ? 0.74 : fract(m.x * 1.7 + 0.1);
    float high = m.y * unit * uMill;
    vec2 foot = vec2(m.x * uView.x, uHorizon + 1.0);
    vec2 k = mill(px, foot, high, uSpin * (1.0 + 0.1 * m.z) + m.z);
    vec3 tone = uSunlight * k.y * 0.62 + uSkylight * 0.62 + vec3(0.7, 0.9, 1.0) * uFlash * 0.25;
    tone = mix(tone, uRim, (1.0 - m.y / 0.56) * 0.42 + uRain * 0.16);
    c = mix(c, tone, k.x);
    vec2 lamp = px - foot + vec2(0.0, high + high * 0.02 + 1.5);
    c += vec3(1.0, 0.16, 0.1) * uNight * uBlink * (exp(-dot(lamp, lamp) * 0.12) * 1.2 + exp(-length(lamp) * 0.16) * 0.3) * step(0.13, m.y);
  }

  vec4 ground = texture(uLand, uv);
  if (ground.a > 0.0) {
    float down = max(-ray.y, 0.004);
    float t = min(2.6 / down, 200.0);
    vec2 g = vec2(ray.x, 1.0) * t;
    float patchy = texture(uNoise, vec3((g + uDrift.xz * 5.0) * 0.011, 0.5)).r;
    float open = mix(1.0, smoothstep(0.42, 0.66, patchy), smoothstep(0.15, 0.7, uCover));
    float gust = texture(uNoise, vec3(g.x * 0.05 + uTime * 0.05 * (0.4 + uWind), g.y * 0.03, uTime * 0.01)).r;
    vec3 light = uSunlight * max(uSun.y + 0.22, 0.05) * (0.25 + open * (1.0 - uDark * 0.55) * 1.15) + uSkylight * 0.78;
    light += uGlow * right * right * 0.42 * uDark;
    light *= 0.86 + (gust - 0.5) * (0.5 + uWind * 1.7);
    light += vec3(0.6, 0.85, 0.9) * uFlash * 0.55 * exp(-abs(px.x - uBoltX) / uFocal * 1.7);
    vec3 l = ground.rgb / max(ground.a, 0.001) * light * 1.55;
    float air = 1.0 - exp(-t * (0.004 + uRain * 0.006));
    l = mix(l, uRim * (0.62 + 0.2 * right), air * 0.8);
    c = mix(c, l, ground.a);
  }
  c = mix(c, 0.62 + 0.36 * (1.0 - exp(-(c - 0.62) / 0.36)), step(0.62, c));
  o = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

/** The window: drops that sit, drops that run, and the mist they wipe away. */
export const glass = `${head}
uniform sampler2D uScene;
uniform vec2 uSize, uView;
uniform float uTime, uRain, uHorizon, uShade, uFeet;
vec3 h3(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.103, 0.0973));
  q += dot(q, q.yxz + 33.33);
  return fract((q.xxy + q.yzz) * q.zyx);
}
// xy bends the view, z is water.
vec3 sitting(vec2 px, float cell, float amount) {
  vec2 g = px / cell, i = floor(g);
  vec3 r = h3(i);
  vec2 at = (r.xy - 0.5) * 0.55 + 0.5;
  float life = fract(uTime * (0.03 + r.z * 0.05) + r.x * 7.0);
  float size = (0.09 + 0.2 * r.z * r.z) * smoothstep(0.0, 0.06, life) * smoothstep(1.0, 0.75, life) * step(h3(i + 9.0).x, amount);
  vec2 d = (fract(g) - at) * vec2(1.0, 0.9);
  float m = smoothstep(size, size * 0.72, length(d));
  return vec3(d / max(size, 0.01) * m, m);
}
vec3 running(vec2 px, float wide, float seed, float amount, out float wiped) {
  float col = floor(px.x / wide);
  float shift = h3(vec2(col, seed)).x;
  float tall = wide * 5.2;
  float fall = uTime * (0.09 + 0.09 * shift);
  float y = px.y / tall - fall + shift * 9.0;
  float cell = floor(y);
  vec3 r = h3(vec2(col + seed * 31.0, cell));
  wiped = 0.0;
  if (r.z > amount) return vec3(0.0);
  float t = fract(uTime * (0.13 + 0.12 * r.x) + r.y);
  // Hang, let go, slow down.
  float slide = mix(0.16, 0.86, smoothstep(0.1, 0.92, t + sin(t * 25.0) * 0.022));
  float wob = sin(px.y * 0.035 + r.x * 40.0) * 0.07 + sin(px.y * 0.011 + r.y * 9.0) * 0.09;
  float x = 0.5 + (r.x - 0.5) * 0.45 + wob;
  vec2 f = vec2(px.x / wide - col, fract(y));
  float size = (0.075 + 0.055 * r.y) * smoothstep(0.0, 0.05, t) * smoothstep(1.0, 0.93, t);
  vec2 d = vec2(f.x - x, (f.y - slide) * 5.2 * 0.78);
  if (d.y < 0.0) d.y *= 0.7;
  float m = smoothstep(size, size * 0.7, length(d));
  float above = smoothstep(slide, slide - 0.02, f.y) * smoothstep(slide - 0.62, slide - 0.05, f.y);
  float track = smoothstep(size * 0.8, size * 0.35, abs(f.x - x)) * above;
  wiped = track * step(0.001, size);
  float bead = floor(px.y / 13.0);
  float br = h3(vec2(bead, col + seed)).x;
  vec2 bd = vec2((f.x - x) * wide + (br - 0.5) * 5.0, (fract(px.y / 13.0) - 0.5) * 13.0);
  float bs = (1.0 + 2.6 * br) * smoothstep(0.35, 0.7, br);
  float bm = smoothstep(bs, bs * 0.6, length(bd)) * above;
  return vec3(d / max(size, 0.01) * m + bd / max(bs, 0.5) * bm, max(m, bm));
}
void main() {
  vec2 uv = gl_FragCoord.xy / uSize;
  vec2 px = vec2(uv.x, 1.0 - uv.y) * uView;
  vec3 w = vec3(0.0);
  float clear = 0.0, a, b;
  if (uRain > 0.01) {
    w += sitting(px, 19.0, uRain * 0.42) * 0.8;
    w += sitting(px + 210.0, 43.0, uRain * 0.36);
    w += running(px, 74.0, 1.0, uRain * 0.62, a);
    w += running(px + 37.0, 116.0, 2.0, uRain * 0.5, b);
    clear = max(a, b);
  }
  float water = clamp(w.z, 0.0, 1.0);
  float mist = uRain * 0.9 * (1.0 - clear) * (1.0 - water);
  vec2 bend = -w.xy * vec2(1.0, -1.0) * 46.0 / uView;
  vec3 c = textureLod(uScene, clamp(uv + bend, 0.002, 0.998), max(mist, water * 1.2)).rgb;
  c += water * (smoothstep(0.2, 1.0, dot(w.xy, vec2(-0.6, -0.75))) * 0.16 - smoothstep(0.35, 1.0, dot(w.xy, vec2(0.4, 0.85))) * 0.1);
  // Quieter where words are.
  bool narrow = uView.x < 700.0;
  float sky = narrow ? smoothstep(0.98, 0.76, px.y / uHorizon) : smoothstep(0.95, 0.45, px.y / uHorizon);
  float left = narrow ? 1.12 : smoothstep(0.66, 0.2, uv.x);
  float right = narrow ? 0.0 : smoothstep(0.58, 0.8, uv.x);
  c *= 1.0 - (narrow ? max(uShade, 0.9) : uShade) * left * sky * 0.72;
  c *= 1.0 - right * sky * 0.7;
  float low = smoothstep(0.58, 0.98, (px.y - uHorizon) / uFeet);
  // The crop at your feet lies in the shade of the cloud, the sun is further out.
  vec3 dusk = c * vec3(0.24, 0.25, 0.34);
  c = mix(c, dusk, low);
  c *= 1.0 - 0.3 * smoothstep(0.8, 1.0, uv.y);
  c += (fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584)))) - 0.5) / 255.0;
  o = vec4(c, 1.0);
}`;
