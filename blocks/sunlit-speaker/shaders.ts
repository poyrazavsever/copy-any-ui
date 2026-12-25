const HEAD = `#version 300 es
precision highp float;
uniform vec2 uRes;      // drawing size in px
uniform vec2 uShift;    // where the speaker stands in the frame, in screen units
uniform float uZoom;
uniform vec3 uSun;      // direction toward the sun
uniform vec3 uSunColor;
uniform float uCone;    // how far the woofer is pushed out

const vec3 EYE = vec3(0.0, 1.02, 5.4);
const float SZ = 1.15;  // the speaker stands this far from the wall
const float YAW = -0.44;

vec3 rayAt(vec2 frag) {
  vec2 p = (frag * 2.0 - uRes) / uRes.y - uShift;
  return normalize(vec3(p, -uZoom));
}

/** How much of the window a point sees: a tall window with one glazing bar, softer the further the light falls. */
float beam(vec3 p) {
  float far = 2.6;
  float k = (far - p.z) / uSun.z;
  vec2 q = p.xy + uSun.xy * k;
  vec2 mid = vec2(-0.16, 1.02) + uSun.xy / uSun.z * (far - SZ);
  q -= mid;
  float s = 0.012 + 0.011 * max(k, 0.0);
  float x = smoothstep(-0.94 - s, -0.94 + s, q.x) * (1.0 - smoothstep(0.72 - s, 0.72 + s, q.x));
  float y = smoothstep(-1.5 - s, -1.5 + s, q.y) * (1.0 - smoothstep(1.12 - s, 1.12 + s, q.y));
  float bar = smoothstep(0.028 - s * 0.4, 0.028 + s, abs(q.x + 0.56));
  return x * y * bar;
}
`;

/** The room: a wall, a floor and one speaker, drawn with distance fields and one real sun. */
export const sceneFrag = `${HEAD}
uniform vec3 uWall, uFloor, uCabinet, uHorn, uConeColor, uWood;
uniform int uSamples;
out vec4 o;

mat2 turn(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
const vec3 MID = vec3(0.0, 0.89, SZ);

float box(vec3 p, vec3 b, float r) {
  vec3 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
}
float tube(vec3 p, vec3 a, vec3 b, float ra, float rb) {
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - mix(ra, rb, h);
}
float flare(float s) { return 0.034 + 0.05 * s + 0.205 * s * s * s * s + 0.02 * s * s; }

// x: distance, y: material (1 cabinet, 2 horn, 3 cone, 4 rubber, 5 wood, 6 metal)
// A solid body closes the horn, so its thin wall still throws a full shadow across the room.
vec2 body(vec3 p, bool solid) {
  p.z -= SZ;
  p.xz = turn(YAW) * p.xz;
  vec2 r = vec2(1e3, 0.0);

  // Cabinet, with the woofer sunk into its front.
  vec3 c = p - vec3(0.0, 0.76, 0.0);
  float cab = box(c, vec3(0.275, 0.35, 0.225), 0.045);
  vec3 w = c - vec3(0.0, -0.02, 0.225);
  float rad = length(w.xy);
  float depth = 0.088 - uCone;
  float bowl = max((rad - 0.196 - w.z * 1.25) * 0.62, -(w.z + depth));
  bowl = max(bowl, -w.z - 0.13);
  cab = max(cab, -max(rad - 0.196, -w.z - 0.14));
  r = vec2(cab, 1.0);
  float cone = abs(w.z + depth * (1.0 - smoothstep(0.052, 0.188, rad))) * 0.72 - 0.004;
  cone = max(cone, rad - 0.19);
  float cap = length(vec3(w.xy, w.z + depth + 0.026)) - 0.068;
  cap = max(cap, -w.z - depth - 0.02);
  cone = min(cone, cap);
  if (cone < r.x) r = vec2(cone, 3.0);
  float surround = length(vec2(rad - 0.187, w.z - uCone * 0.35)) - 0.0135;
  if (surround < r.x) r = vec2(surround, 4.0);
  float ring = length(vec2(rad - 0.207, w.z)) - 0.0065;
  if (ring < r.x) r = vec2(ring, 6.0);

  // Horn: a shell of revolution on a short neck, the driver behind it.
  vec3 h = p - vec3(0.0, 1.45, 0.0);
  float hr = length(h.xy);
  float s = clamp((h.z + 0.17) / 0.42, 0.0, 1.0);
  float slope = (0.05 + 0.82 * s * s * s + 0.04 * s) / 0.42;
  float shell = (solid ? hr - max(flare(s), 0.075) : abs(hr - flare(s))) / sqrt(1.0 + slope * slope) - (solid ? 0.02 : 0.0065);
  shell = max(shell, abs(h.z - 0.04) - (solid ? 0.225 : 0.21));
  float lip = length(vec2(hr - flare(1.0), h.z - 0.25)) - (solid ? 0.02 : 0.0125);
  shell = min(shell, lip) * 0.85;
  if (shell < r.x) r = vec2(shell, 2.0);
  vec2 dq = abs(vec2(hr, h.z + 0.215)) - vec2(0.072, 0.052);
  float driver = min(max(dq.x, dq.y), 0.0) + length(max(dq, 0.0)) - 0.014;
  float neck = max(length(vec2(h.x, h.z + 0.12)) - 0.021, abs(h.y + 0.2) - 0.16);
  float foot = max(length(vec2(h.x, h.z + 0.12)) - 0.062, abs(h.y + 0.334) - 0.012);
  float metal = min(driver, min(neck, foot));
  if (metal < r.x) r = vec2(metal, 6.0);

  // Four turned legs.
  vec3 q = vec3(abs(p.x), p.y, abs(p.z));
  float leg = tube(q, vec3(0.2, 0.42, 0.155), vec3(0.262, 0.012, 0.205), 0.021, 0.011);
  if (leg < r.x) r = vec2(leg, 5.0);
  return r;
}

vec2 speaker(vec3 p) { return body(p, false); }

// One call in a loop instead of four calls: some drivers copy the whole speaker into every call.
vec3 normalAt(vec3 p) {
  vec3 n = vec3(0.0);
  for (int i = 0; i < 4; i++) {
    vec3 e = 0.5773 * (2.0 * vec3(((i + 3) >> 1) & 1, (i >> 1) & 1, i & 1) - 1.0);
    n += e * speaker(p + 0.0009 * e).x;
  }
  return normalize(n);
}

// Entry and exit of the sphere around the speaker.
vec2 around(vec3 ro, vec3 rd) {
  vec3 q = ro - MID;
  float b = dot(q, rd);
  float d = b * b - dot(q, q) + 0.97 * 0.97;
  if (d < 0.0) return vec2(1.0, -1.0);
  d = sqrt(d);
  return vec2(-b - d, -b + d);
}

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }

float shadow(vec3 p, vec3 n, bool solid) {
  vec3 ro = p + n * 0.004;
  vec2 b = around(ro, uSun);
  if (b.y < 0.0) return 1.0;
  // A different first step for each pixel, so the soft edge has no rings.
  float t = max(b.x, 0.004) * (1.0 + 0.012 * hash(gl_FragCoord.xy + p.xy)), res = 1.0;
  for (int i = 0; i < 110; i++) {
    float d = body(ro + uSun * t, solid).x;
    // The sun is a small disc: the edge softens with distance.
    res = min(res, 0.5 + 0.5 * d / (0.011 * t + 0.0012));
    if (res < 0.0 || t > b.y) break;
    t += clamp(abs(d) * 0.7, 0.003 + 0.004 * t, 0.12);
  }
  res = clamp(res, 0.0, 1.0);
  return res * res * (3.0 - 2.0 * res);
}

float occlude(vec3 p, vec3 n) {
  float a = 0.0, k = 1.0;
  for (int i = 1; i <= 5; i++) {
    float h = 0.035 * float(i) * float(i) * 0.55;
    a += k * max(h - speaker(p + n * h).x, 0.0);
    k *= 0.62;
  }
  return clamp(1.0 - 1.35 * a, 0.0, 1.0);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

vec3 shade(vec3 p, vec3 n, vec3 v, vec3 col, float gloss, float ao, float inner) {
  float sun = beam(p);
  if (sun > 0.001) sun *= shadow(p, n, gloss == 0.0) * max(dot(n, uSun), 0.0);
  // The room itself: cool light from the window side, warm light coming back from the sunlit wall.
  float strength = dot(uSunColor, vec3(0.33));
  vec3 cool = vec3(0.40, 0.50, 0.60) * (0.36 + 0.16 * n.z + 0.14 * n.y);
  vec3 warm = uSunColor * vec3(0.95, 1.0, 0.86) * 0.085 * (0.55 + 0.45 * dot(n, normalize(vec3(-0.5, -0.25, -0.5))));
  vec3 light = (cool * (0.32 + 0.13 * strength) + warm) * ao * inner;
  vec3 c = col * (light + uSunColor * sun);
  if (gloss > 0.0) {
    vec3 h = normalize(uSun - v);
    float f = 0.04 + 0.96 * pow(1.0 - max(dot(n, -v), 0.0), 5.0);
    float spec = pow(max(dot(n, h), 0.0), mix(24.0, 190.0, gloss)) * mix(0.2, 0.55, gloss);
    c += uSunColor * spec * step(0.001, sun) * sun * 0.55;
    // A soft window reflected in the lacquer.
    vec3 r = reflect(v, n);
    float pane = smoothstep(0.30, 0.62, r.z) * smoothstep(-0.12, 0.34, r.y) * (1.0 - smoothstep(0.62, 0.86, r.y));
    c += (vec3(0.62, 0.70, 0.74) * pane * 0.5 + uSunColor * 0.045) * f * gloss * ao * 1.7;
  }
  return c;
}

vec3 tone(vec3 c) {
  c *= 0.44;
  c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14);
  return pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
}

vec3 look(vec2 frag) {
  vec3 rd = rayAt(frag);
  vec3 ro = EYE;
  vec3 p, n, col;
  float gloss = 0.0, inner = 1.0, ao = 1.0;
  bool hit = false;
  vec2 b = around(ro, rd);
  if (b.y > 0.0) {
    float t = b.x;
    vec2 d = vec2(0.0);
    for (int i = 0; i < 90; i++) {
      d = speaker(ro + rd * t);
      if (d.x < 0.0006 || t > b.y) break;
      t += d.x * 0.85;
    }
    if (d.x < 0.004 && t < b.y) {
      hit = true;
      p = ro + rd * t;
      n = normalAt(p);
      vec3 q = p - vec3(0.0, 0.0, SZ);
      q.xz = turn(YAW) * q.xz;
      col = uCabinet;
      gloss = 0.75;
      if (d.y > 1.5) { col = uHorn; gloss = 0.5; inner = q.z < 0.245 ? mix(0.16, 1.0, smoothstep(0.03, 0.2, length(q.xy - vec2(0.0, 1.45)))) : 1.0; }
      if (d.y > 2.5) { col = uConeColor; gloss = 0.08; inner = 0.8; }
      if (d.y > 3.5) { col = vec3(0.022, 0.02, 0.02); gloss = 0.3; inner = 1.0; }
      if (d.y > 4.5) { col = uWood * (0.86 + 0.28 * noise(vec2(q.x * 90.0 + q.z * 70.0, q.y * 7.0))); gloss = 0.25; }
      if (d.y > 5.5) { col = vec3(0.62, 0.44, 0.22); gloss = 0.9; }
    }
  }
  bool near = hit;
  if (!hit) {
    float tf = rd.y < 0.0 ? -ro.y / rd.y : 1e5;
    float tw = -ro.z / rd.z;
    bool ground = tf < tw;
    p = ro + rd * min(tf, tw);
    n = ground ? vec3(0, 1, 0) : vec3(0, 0, 1);
    vec2 u = ground ? p.xz : p.xy;
    float grain = noise(u * 3.1) * 0.5 + noise(u * 9.0 + 7.0) * 0.3 + noise(u * 210.0) * 0.2;
    col = (ground ? uFloor : uWall) * (0.93 + 0.14 * grain);
    if (!ground) n = normalize(n + 0.05 * vec3(noise(u * 26.0) - 0.5, noise(u * 26.0 + 9.0) - 0.5, 0.0));
    // The room closes in the corner between wall and floor.
    ao = 0.62 + 0.38 * smoothstep(0.0, 0.75, ground ? p.z : p.y);
    near = ground && length(p - vec3(0.0, 0.0, SZ)) < 1.1;
  }
  if (near) ao *= occlude(p, n);
  return shade(p, n, rd, col, gloss, ao, inner);
}

void main() {
  vec3 c = vec3(0.0);
  for (int i = 0; i < uSamples; i++) {
    vec2 at = uSamples < 2 ? vec2(0.0) : i == 0 ? vec2(-0.125, -0.375) : i == 1 ? vec2(0.375, -0.125) : i == 2 ? vec2(-0.375, 0.125) : vec2(0.125, 0.375);
    c += tone(look(gl_FragCoord.xy + at));
  }
  c /= float(uSamples);
  // Quiet the corner where the words stand.
  vec2 uv = gl_FragCoord.xy / uRes;
  float calm = uRes.x > uRes.y ? smoothstep(0.5, 0.16, uv.x) * smoothstep(0.62, 0.3, uv.y) : smoothstep(0.42, 0.1, uv.y);
  c *= 1.0 - 0.62 * calm;
  c *= 1.0 - 0.3 * smoothstep(0.82, 1.0, uv.y);
  c += (hash(gl_FragCoord.xy) - 0.5) / 160.0;
  o = vec4(c, 1.0);
}`;

export const quadVert = `#version 300 es
void main() {
  vec2 p = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
  gl_Position = vec4(p, 0.0, 1.0);
}`;

/** Puts the painted room on screen and lets the sound show in the lit dust: thin shells around the horn. */
export const airFrag = `${HEAD}
uniform sampler2D uRoom;
uniform float uWaves[5];  // radius of each wave, 0 when there is none
out vec4 o;
void main() {
  vec3 c = texture(uRoom, gl_FragCoord.xy / uRes).rgb;
  vec3 rd = rayAt(gl_FragCoord.xy);
  vec3 h = vec3(0.11, 1.45, SZ + 0.235);
  float near = dot(h - EYE, rd);
  vec3 p = EYE + rd * near;
  float b = distance(p, h);
  float glow = 0.0;
  for (int i = 0; i < 5; i++) {
    float r = uWaves[i];
    if (r <= 0.0) continue;
    float x = (b - r) / (0.012 + r * 0.018);
    float rim = x < 0.0 ? 1.0 / (1.0 + x * x * 0.55) : exp(-x * x * 2.2);
    glow += rim * exp(-r * 1.15) * smoothstep(0.1, 0.3, r);
  }
  if (glow > 0.002) c += uSunColor * glow * (0.012 + 0.085 * beam(p));
  o = vec4(c, 1.0);
}`;

/** Dust: only what floats in the beam can be seen. A passing wave pushes it and makes it flash. */
export const dustVert = `${HEAD.replace("precision highp float;", "precision highp float;\nlayout(location=0) in vec4 aSeed;")}
uniform float uTime, uDpr;
uniform float uWaves[5];
out float vGlow;
void main() {
  vec3 p = vec3(-2.1 + aSeed.x * 3.3, 0.05 + aSeed.y * 2.0, 0.15 + aSeed.z * 2.3);
  float k = aSeed.w * 6.283;
  p += 0.09 * vec3(sin(uTime * 0.21 + k), sin(uTime * 0.17 + k * 2.3) * 0.7, cos(uTime * 0.19 + k * 1.7));
  vec3 h = vec3(0.11, 1.45, SZ + 0.235);
  vec3 away = p - h;
  float d = length(away);
  float hit = 0.0;
  for (int i = 0; i < 5; i++) {
    if (uWaves[i] <= 0.0) continue;
    float x = (d - uWaves[i]) / 0.07;
    hit += exp(-x * x) * exp(-uWaves[i] * 0.8);
  }
  p += away / d * hit * 0.05;
  vGlow = beam(p) * (0.05 + 0.3 * fract(aSeed.w * 7.3) + hit * 1.3);
  vec3 q = p - EYE;
  vec2 s = q.xy / -q.z * uZoom + uShift;
  gl_Position = vec4(s.x * uRes.y / uRes.x, s.y, 0.0, 1.0);
  gl_PointSize = uDpr * (2.0 + 3.6 * pow(fract(aSeed.w * 13.7), 3.0)) * (1.0 + hit * 0.5) * uRes.y / (900.0 * uDpr);
  gl_PointSize = max(gl_PointSize, 1.6 * uDpr);
}`;

export const dustFrag = `${HEAD}
in float vGlow;
out vec4 o;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = (1.0 - smoothstep(0.0, 1.0, d)) * min(vGlow, 1.0);
  o = vec4(normalize(uSunColor) * 1.5 * a, 0.0);
}`;
