/* Lacquer, brass and light bulbs. Colours arrive in linear light and leave as sRGB. */

const SEAT_LIGHT = `
uniform float lit[8];
uniform float chase, run;
/* How bright the bulbs are at a place of the round: each ready rider lights an eighth. */
float bulbAt(float a) {
  float s = fract(a) * 8.0 + 0.5;
  int i = int(floor(s)) % 8;
  float on = lit[i];
  float wave = pow(0.5 + 0.5 * cos((fract(a) * 4.0 - run) * 6.28318), 3.0);
  return mix(on, 0.25 + 1.6 * wave, chase);
}
float glowAt(float a) {
  float s = fract(a) * 8.0;
  int i = int(floor(s)) % 8;
  float on = mix(lit[i], lit[(i + 1) % 8], smoothstep(0.2, 0.8, fract(s)));
  return mix(on, 1.1, chase);
}`;

export const bodyVert = `#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec3 nor;
layout(location=2) in vec2 mat;
uniform mat4 model, view, proj;
out vec3 vWorld, vNor, vPos;
out vec2 vMat;
void main() {
  vPos = pos;
  vec4 w = model * vec4(pos, 1.0);
  vWorld = w.xyz;
  mat3 m = mat3(model);
  vNor = vec3(dot(m[0], m[0]), dot(m[1], m[1]), dot(m[2], m[2]));
  vNor = m * (nor / max(vNor, vec3(1e-6)));
  vMat = mat;
  gl_Position = proj * view * w;
}`;

export const bodyFrag = `#version 300 es
precision highp float;
in vec3 vWorld, vNor, vPos;
in vec2 vMat;
uniform vec3 eye, sky, warm;
uniform vec3 pal[7];
uniform vec4 blob[8]; /* where the riders are over the deck: x, z, turn, height */
uniform float turn;
out vec4 color;
${SEAT_LIGHT}
const float TAU = 6.28318;

float lamp(vec3 r, vec3 dir, vec2 size, float soft) {
  vec3 x = normalize(cross(vec3(0, 1, 0), dir)), y = cross(dir, x);
  float d = dot(r, dir);
  vec2 p = vec2(dot(r, x), dot(r, y)) / max(d, 0.001);
  vec2 e = smoothstep(size + soft, size - soft, abs(p));
  return d > 0.0 ? e.x * e.y : 0.0;
}
/* The evening around the ride: sky, one big window of light, and the string of bulbs. */
vec3 around(vec3 r, float glow) {
  vec3 c = mix(sky * 0.35, sky * 1.5 + 0.05, smoothstep(-0.4, 0.8, r.y));
  c += vec3(1.0, 0.97, 0.94) * 4.2 * lamp(r, normalize(vec3(-0.6, 0.5, 0.75)), vec2(0.3, 0.42), 0.05);
  float a = atan(r.x, r.z) / TAU;
  float dots = smoothstep(0.32, 0.12, length(vec2(abs(fract(a * 40.0) - 0.5), (r.y - 0.66) * 6.0)));
  c += warm * 5.0 * dots * (0.25 + glow);
  return c;
}
void main() {
  vec3 n = normalize(vNor);
  vec3 v = normalize(eye - vWorld);
  if (dot(n, v) < 0.0) n = -n;
  float open = vMat.y;
  int kind = int(floor(vMat.x + 0.001));
  float a = atan(vPos.x, vPos.z) / TAU;
  float r = length(vPos.xz);
  vec3 red = pal[2], cream = pal[4], brass = pal[6];
  vec3 base;
  float lacquer = 1.0, metal = 0.0, under = 0.0;
  if (kind < 6) base = pal[kind];
  else if (kind == 6) { base = brass; metal = 1.0; }
  else if (kind == 7) {
    /* a rope of brass */
    base = brass; metal = 1.0;
    float t = fract(a * 2.0 + vPos.y * 3.2);
    vec3 up = vec3(0.0, 1.0, 0.0);
    n = normalize(n + up * (t - 0.5) * 1.1);
    open *= mix(0.45, 1.0, smoothstep(0.0, 0.25, t) * smoothstep(1.0, 0.8, t));
  } else if (kind == 10) {
    float w = fwidth(r) + 0.002;
    float ring = smoothstep(w, 0.0, abs(r - 2.78) - 0.045);
    float gap = abs(fract(a * 72.0) - 0.5) / fwidth(a * 72.0);
    base = mix(cream * 0.86, cream * 0.97, step(0.5, fract(a * 36.0)));
    if (fwidth(a) < 0.5) base *= mix(0.86, 1.0, smoothstep(0.2, 1.4, gap));
    base = mix(base, red, ring);
    lacquer = 0.5;
    float free = 1.0;
    for (int i = 0; i < 8; i++) {
      vec2 q = vWorld.xz - blob[i].xy;
      float s = sin(blob[i].z), c = cos(blob[i].z);
      q = vec2(q.x * c - q.y * s, q.x * s + q.y * c);
      float far = clamp(1.3 - blob[i].w * 0.62, 0.2, 1.0);
      free *= 1.0 - 0.62 * far * exp(-(q.x * q.x / 0.42 + q.y * q.y / 0.13) * mix(0.7, 1.2, far));
    }
    open *= free;
  } else if (kind == 11) {
    float s = a * 24.0;
    float e = smoothstep(-0.5, 0.5, (abs(fract(s * 0.5) - 0.5) - 0.25) / max(fwidth(s * 0.5), 0.0005));
    base = mix(cream, red, e);
    /* each strip of cloth hangs a little between its two ribs */
    float x = fract(s) - 0.5;
    vec3 side = normalize(vec3(cos(a * TAU), 0.0, -sin(a * TAU)));
    n = normalize(n + (mat3(cos(turn), 0.0, -sin(turn), 0.0, 1.0, 0.0, sin(turn), 0.0, cos(turn)) * side) * x * 0.5);
    open *= 1.0 - 0.32 * smoothstep(0.36, 0.5, abs(x));
    lacquer = 0.35;
  } else if (kind == 12) {
    float s = a * 24.0;
    base = mix(cream * 0.95, cream * 0.72, smoothstep(0.42, 0.47, abs(fract(s + 0.5) - 0.5)));
    float w = fwidth(r) + 0.002;
    base = mix(base, red, smoothstep(w, 0.0, abs(r - 2.88) - 0.06));
    lacquer = 0.2; under = 1.0;
  } else if (kind == 13) {
    /* eight arches */
    float x = (fract(a * 8.0) - 0.5) * 0.675;
    float y = vPos.y;
    float top = 2.02;
    float d = y > top ? length(vec2(x, y - top)) - 0.23 : max(abs(x) - 0.23, 0.42 - y);
    float w = max(fwidth(d), 0.001);
    if (fwidth(x) > 0.3) w = 0.01;
    base = mix(cream, red, smoothstep(w, -w, d));
    base = mix(base, brass, smoothstep(w, -w, abs(d + 0.045) - 0.012));
    float star = length(vec2(x, y - 1.98)) - 0.075;
    base = mix(base, brass, smoothstep(w, -w, star));
  } else if (kind == 14) {
    float f = fract(vMat.x);
    float odd = step(0.5, f);
    float down = (f - odd * 0.5) / 0.45;
    base = mix(red, cream, odd);
    base = mix(base, mix(cream, red, odd), smoothstep(0.8, 0.83, down) * 0.0);
    lacquer = 0.35; under = 0.35;
  } else {
    base = red;
    lacquer = 0.8;
  }

  float azimuth = (atan(vWorld.x, vWorld.z) - turn) / TAU;
  float glow = glowAt(azimuth);
  float inside = smoothstep(3.2, 2.9, length(vWorld.xz)) * step(vWorld.y, 3.2);
  /* The far side of the ride lies in its own shade. */
  float depth = mix(1.0, mix(0.42, 1.0, smoothstep(-2.4, 2.3, vWorld.z)), inside);
  vec3 key = normalize(vec3(-0.55, 0.62, 0.72));
  float d = dot(n, key);
  vec3 dusk = mix(sky, vec3(dot(sky, vec3(0.35, 0.4, 0.25))) * vec3(1.35, 1.15, 1.1), 0.45);
  vec3 light = dusk * (1.0 + 0.4 * n.y) + vec3(1.0, 0.93, 0.86) * smoothstep(-0.25, 1.0, d) * 0.98 * depth;
  /* Light of the bulbs: from the rim above, stronger the nearer. */
  vec2 out2 = normalize(vWorld.xz + 1e-4);
  vec3 rim = vec3(out2.x * 3.3, 3.0, out2.y * 3.3) - vWorld;
  float near = 1.0 / (1.0 + dot(rim, rim) * 0.32);
  float fall = 0.35 + 0.65 * max(dot(n, normalize(rim)), 0.0);
  light += warm * near * fall * (0.3 + 1.5 * glow) * mix(0.5, 1.25, inside);
  light += warm * under * (0.28 + 0.75 * glow);
  vec3 c = base * light * mix(0.25, 1.0, open);
  c += base * base * 0.1 * smoothstep(0.0, 0.4, d + 0.3) * smoothstep(0.7, 0.2, d);
  float f = pow(1.0 - max(dot(n, v), 0.0), 4.5);
  vec3 mirror = around(reflect(-v, n), glow);
  if (metal > 0.5) c = c * 0.35 + brass * mirror * (0.7 + 0.8 * f) * open * mix(0.6, 1.0, depth);
  else c += mirror * (0.032 + 0.42 * f) * lacquer * open * depth;
  c = c / (1.0 + max(max(c.r, max(c.g, c.b)) - 0.8, 0.0) * 0.6);
  color = vec4(pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
}`;

export const bulbVert = `#version 300 es
layout(location=0) in vec3 pos;
layout(location=3) in vec4 spot;
uniform mat4 model, view, proj;
uniform float size, halo;
out float vOn;
out vec2 vUv;
out vec3 vNor;
${SEAT_LIGHT}
void main() {
  vOn = bulbAt(spot.w);
  vec4 w = view * model * vec4(spot.xyz, 1.0);
  vUv = pos.xy;
  vNor = pos;
  if (halo > 0.5) w.xyz += vec3(pos.xy * size * (0.6 + 0.4 * vOn), 0.12);
  else w.xyz += pos * size;
  gl_Position = proj * w;
}`;

export const bulbFrag = `#version 300 es
precision highp float;
in float vOn;
in vec2 vUv;
in vec3 vNor;
uniform vec3 warm, glass;
uniform float halo;
out vec4 color;
void main() {
  if (halo > 0.5) {
    float d = length(vUv);
    float g = pow(max(1.0 - d, 0.0), 2.6) * vOn;
    color = vec4(pow(warm, vec3(1.0 / 2.2)) * g * 0.5, 0.0);
    return;
  }
  vec3 n = normalize(vNor);
  vec3 off = glass * (0.5 + 0.35 * n.y) + 0.7 * pow(max(dot(n, normalize(vec3(-0.5, 0.6, 0.7))), 0.0), 24.0);
  vec3 on = mix(warm * 1.15, vec3(1.0, 0.98, 0.9), 0.35 + 0.65 * n.z);
  color = vec4(pow(clamp(mix(off, on, clamp(vOn, 0.0, 1.0)), 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
}`;

export const groundVert = `#version 300 es
layout(location=0) in vec3 pos;
uniform mat4 view, proj;
uniform float level;
out vec2 p;
void main() {
  p = pos.xy * 14.0;
  gl_Position = proj * view * vec4(p.x, level, p.y, 1.0);
}`;

export const groundFrag = `#version 300 es
precision highp float;
in vec2 p;
uniform vec4 walker; /* x, z, height, strength */
uniform vec3 dark, warm;
uniform float power;
out vec4 color;
void main() {
  float r = length(p);
  float pool = exp(-pow(max(r - 3.2, 0.0) * 0.55, 1.3)) * power;
  float shade = 0.75 * exp(-pow(max(r - 3.36, 0.0) * 2.6, 0.9));
  vec2 q = (p - vec2(1.2, -0.7)) / vec2(5.2, 3.9);
  shade = 1.0 - (1.0 - shade) * (1.0 - 0.3 * exp(-dot(q, q) * 1.6));
  vec2 w = (p - walker.xy) / vec2(0.75, 0.42);
  shade = 1.0 - (1.0 - shade) * (1.0 - walker.w * 0.55 * exp(-dot(w, w) * 1.3) / (1.0 + walker.z * 1.6));
  vec3 glow = pow(warm, vec3(1.0 / 2.2)) * pool * 0.2;
  color = vec4(dark * shade + glow * (1.0 - shade), shade);
}`;
