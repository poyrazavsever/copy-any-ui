// All shaders of the scene. World: y up, z towards the viewer, one unit is about 16 cm.

const LIGHT = `
const vec3 KEY = normalize(vec3(-0.62, 0.62, 0.5));
const vec3 RIM = normalize(vec3(0.75, 0.35, -0.62));
vec3 lit(vec3 col, vec3 n, vec3 v, float through) {
  float k = dot(n, KEY);
  float r = dot(n, RIM);
  float front = max(0.0, k * 0.85 + 0.15);
  float back = max(0.0, -k * 0.8 + 0.1) * through;
  vec3 c = col * (vec3(2.5, 2.42, 2.3) * (front + back) + vec3(1.7, 1.85, 2.1) * (max(0.0, r) + max(0.0, -r) * through));
  c += col * mix(vec3(0.14, 0.14, 0.15), vec3(0.3, 0.33, 0.38), n.y * 0.5 + 0.5);
  float edge = pow(1.0 - abs(dot(n, v)), 3.0);
  return c + edge * 0.05 * (0.4 + max(0.0, r));
}
vec3 film(vec3 c) {
  c = c * (1.0 + c * 0.12) / (1.0 + c * 0.72);
  return pow(c, vec3(1.0 / 2.2));
}`;

const FRAMES = `
uniform mat4 view;
uniform vec3 eye;
uniform mat4 frames[32];`;

export const petalVert = `#version 300 es
precision highp float;
layout(location=0) in vec2 at;
layout(location=1) in vec4 i0;
layout(location=2) in vec4 i1;
layout(location=3) in vec4 i2;
layout(location=4) in vec3 tipColor;
layout(location=5) in vec3 baseColor;
${FRAMES}
uniform float time;
out vec3 P; out vec3 N; out vec2 uv; out vec3 tint; flat out float kind; flat out float seed;

vec3 surface(float u, float v, float shake) {
  float k = i0.y, sd = i0.w;
  float len = i1.x, wid = i1.y;
  float w;
  float reach = v;
  if (k < 0.5) {
    w = pow(v, 0.62) * (1.0 - 0.16 * v * v);
    reach = v * (1.0 - 0.3 * u * u + 0.045 * sin(u * 7.0 + sd) + 0.022 * sin(u * 23.0 + sd * 3.0));
  } else if (k < 1.5) {
    w = mix(0.14, 1.0, smoothstep(0.3, 1.0, v));
    reach = v * (1.0 - 0.3 * smoothstep(0.55, 1.0, v) * abs(sin(u * 5.4 + 1.57)) - 0.14 * u * u * v);
  } else if (k < 2.5) {
    w = pow(max(0.0, sin(3.14159 * pow(v, 0.75))), 0.7);
  } else {
    w = pow(max(0.0, sin(3.14159 * pow(v * 0.98 + 0.02, 0.6))), 0.8);
  }
  float a = i1.z;
  float bend = i1.w - i1.z + shake * 0.35;
  bend = abs(bend) < 0.001 ? 0.001 : bend;
  float x = len * (sin(a + bend * reach) - sin(a)) / bend;
  float y = len * (cos(a) - cos(a + bend * reach)) / bend;
  float side = u * wid * w;
  float lift = i2.z * u * u * w * w;
  lift += i2.y * reach * reach * (sin(u * 4.2 + sd) + 0.55 * sin(u * 9.0 + sd * 2.3 + v * 5.0) + 0.3 * sin(u * 17.0 - v * 9.0 + sd));
  float g = a + bend * reach;
  return vec3(x - sin(g) * lift + i2.w, y + cos(g) * lift + i2.x, side);
}

void main() {
  mat4 m = frames[int(i0.x)];
  float energy = m[0][3];
  m[0][3] = 0.0;
  float shake = energy * sin(time * 26.0 + i0.w * 5.0) * at.y;
  float u = at.x, v = at.y;
  vec3 p = surface(u, v, shake);
  vec3 du = surface(u + 0.02, v, shake) - surface(u - 0.02, v, shake);
  vec3 dv = surface(u, v + 0.02, shake) - surface(u, max(0.0, v - 0.02), shake);
  float c = cos(i0.z), s = sin(i0.z);
  mat3 turn = mat3(c, 0.0, s, 0.0, 1.0, 0.0, -s, 0.0, c);
  P = (m * vec4(turn * p, 1.0)).xyz;
  N = mat3(m) * (turn * normalize(cross(du, dv) + vec3(0.0, 1e-6, 0.0)));
  uv = at; kind = i0.y; seed = i0.w;
  tint = mix(baseColor, tipColor, smoothstep(0.02, 0.42, v));
  gl_Position = view * vec4(P, 1.0);
}`;

export const petalFrag = `#version 300 es
precision highp float;
in vec3 P; in vec3 N; in vec2 uv; in vec3 tint; flat in float kind; flat in float seed;
uniform vec3 eye;
out vec4 o;
${LIGHT}
void main() {
  vec3 v = normalize(eye - P);
  vec3 n = normalize(N);
  if (dot(n, v) < 0.0) n = -n;
  vec3 c = tint;
  float through = 0.55;
  if (kind < 0.5) {
    float spread = uv.x * 34.0;
    float vein = sin(spread + sin(uv.y * 9.0 + seed) * 0.8) * 0.5 + 0.5;
    c *= 0.84 + 0.24 * mix(1.0, vein, smoothstep(0.1, 0.5, uv.y));
    c = mix(vec3(0.018, 0.008, 0.02), c, smoothstep(0.1, 0.27, uv.y + 0.05 * abs(uv.x) + 0.02 * sin(uv.x * 11.0 + seed)));
    n = normalize(n + 0.1 * cos(spread) * normalize(dFdx(P) + 1e-6));
    c *= mix(0.3, 1.0, smoothstep(0.05, 0.85, uv.y));
    c += vec3(0.14, 0.03, 0.01) * smoothstep(0.86, 1.0, uv.y);
    through = 0.6;
  } else if (kind < 1.5) {
    c *= 0.8 + 0.3 * cos(uv.x * 9.0);
    c *= mix(0.4, 1.12, smoothstep(0.0, 0.8, uv.y));
  } else if (kind < 2.5) {
    c *= 0.75 + 0.35 * uv.y;
    through = 0.1;
  } else {
    c *= 0.8 + 0.5 * smoothstep(0.12, 0.0, abs(uv.x));
    through = 0.35;
  }
  o = vec4(film(lit(c, n, v, through)), 1.0);
}`;

export const dotVert = `#version 300 es
precision highp float;
layout(location=0) in float frame;
layout(location=1) in vec3 at;
layout(location=2) in float size;
layout(location=3) in vec3 color;
${FRAMES}
uniform float scale;
out vec3 tint; out vec3 P; flat out float soft;
void main() {
  mat4 m = frames[int(frame)];
  m[0][3] = 0.0;
  P = (m * vec4(at, 1.0)).xyz;
  tint = color;
  gl_Position = view * vec4(P, 1.0);
  float px = size * 2.0 * scale / gl_Position.w;
  gl_PointSize = max(1.5, px);
  soft = 1.0 / max(1.5, px);
}`;

export const dotFrag = `#version 300 es
precision highp float;
in vec3 tint; in vec3 P; flat in float soft;
uniform vec3 eye;
out vec4 o;
${LIGHT}
void main() {
  vec2 q = gl_PointCoord * 2.0 - 1.0;
  float d = length(q);
  float a = clamp((1.0 - d) / (soft * 2.5), 0.0, 1.0);
  if (a < 0.1) discard;
  vec3 n = normalize(vec3(q.x, -q.y, sqrt(max(0.05, 1.0 - d * d))));
  o = vec4(film(lit(tint, n, normalize(eye - P), 0.2)), a);
}`;

export const rodVert = `#version 300 es
precision highp float;
layout(location=0) in vec3 at;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 color;
layout(location=3) in float frame;
${FRAMES}
out vec3 P; out vec3 N; out vec3 tint;
void main() {
  mat4 m = frames[int(frame)];
  m[0][3] = 0.0;
  P = (m * vec4(at, 1.0)).xyz;
  N = mat3(m) * normal;
  tint = color;
  gl_Position = view * vec4(P, 1.0);
}`;

export const rodFrag = `#version 300 es
precision highp float;
in vec3 P; in vec3 N; in vec3 tint;
uniform vec3 eye;
out vec4 o;
${LIGHT}
void main() {
  o = vec4(film(lit(tint, normalize(N), normalize(eye - P), 0.15)), 1.0);
}`;

const STUDIO = `
uniform vec3 tubes[7];
uniform float radius;
uniform vec3 floorColor;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float box(float a, float mid, float wide, float soft) {
  return smoothstep(wide + soft, wide, abs(a - mid));
}
// The room as the steel sees it: a tall window left, a thin strip right, dark walls.
vec3 room(vec3 p, vec3 r) {
  float a = atan(r.x, r.z);
  float c = 0.018;
  c += 1.45 * box(a, -1.02, 0.2, 0.2);
  c += 0.5 * box(a, -1.62, 0.1, 0.1);
  c += 1.05 * box(a, 1.32, 0.05, 0.07);
  c += 0.1 * box(a, 0.55, 0.3, 0.5);
  c += 0.32 * smoothstep(2.0, 3.1, abs(a));
  vec3 col = vec3(c) * vec3(0.98, 1.0, 1.03);
  if (r.y < 0.0) {
    float t = p.y / max(0.02, -r.y);
    float z = p.z + r.z * t;
    vec3 ground = floorColor * mix(0.9, 0.08, smoothstep(-0.5, -9.0, z)) * mix(1.0, 0.12, smoothstep(1.0, 9.0, z));
    col = mix(col, ground + col * 0.35, 0.92 * exp(-t * 0.2));
  }
  return col;
}
// The nearest tube along a ray, seen from above as circles.
int meet(vec3 p, vec3 r, int self, out float dist, out float cover) {
  dist = 1e5;
  cover = 0.0;
  int hit = -1;
  float l = dot(r.xz, r.xz);
  for (int i = 0; i < 7; i++) {
    if (i == self) continue;
    vec2 d = p.xz - tubes[i].xy;
    float b = dot(d, r.xz);
    float q = b * b - l * (dot(d, d) - radius * radius);
    if (q < 0.0) continue;
    float t = (-b - sqrt(q)) / l;
    float y = p.y + r.y * t;
    if (t > 0.001 && t < dist && y < tubes[i].z && y > 0.0) {
      dist = t;
      hit = i;
      cover = smoothstep(0.0, 0.12, q / (l * radius * radius)) * smoothstep(0.0, 0.16, tubes[i].z - y);
    }
  }
  return hit;
}`;

export const tubeVert = `#version 300 es
precision highp float;
layout(location=0) in vec4 at;
uniform mat4 view;
uniform vec3 tubes[7];
uniform float radius;
out vec3 P; out vec3 N; flat out int id; flat out float part;
void main() {
  id = gl_InstanceID;
  vec3 t = tubes[id];
  float r = at.z > 1.5 ? radius * 0.93 : radius;
  P = vec3(t.x + cos(at.x) * r, at.y * t.z, t.y + sin(at.x) * r);
  part = at.w;
  N = part < 0.5 ? vec3(cos(at.x), 0.0, sin(at.x)) : part < 1.5 ? vec3(0.0, 1.0, 0.0) : -vec3(cos(at.x), 0.0, sin(at.x));
  gl_Position = view * vec4(P, 1.0);
}`;

export const tubeFrag = `#version 300 es
precision highp float;
in vec3 P; in vec3 N; flat in int id; flat in float part;
uniform vec3 eye;
uniform mat4 view;
uniform sampler2D flowers;
uniform float glow[7];
out vec4 o;
${LIGHT}
${STUDIO}
void main() {
  vec3 v = normalize(P - eye);
  vec3 n = normalize(N);
  float top = tubes[id].z;
  float lift = glow[id];
  if (part > 1.5) {
    float down = top - P.y;
    vec3 r = reflect(v, n);
    float c = 0.22 * exp(-down * 6.0) * (0.3 + 0.7 * box(atan(n.x, -n.z), 0.7, 0.3, 0.5)) + 0.006;
    o = vec4(film(vec3(c) + lift * 0.5 * exp(-down * 9.0)), 1.0);
    return;
  }
  if (part > 0.5) {
    float a = atan(P.x - tubes[id].x, P.z - tubes[id].y);
    float c = 0.42 + 0.9 * box(a, -1.0, 0.5, 0.7) + 0.4 * box(a, 1.9, 0.2, 0.6);
    o = vec4(film(vec3(c) * (1.0 + lift * 1.6)), 1.0);
    return;
  }
  // Fine marks of the polishing cloth, round the tube.
  float grain = hash(vec2(floor(P.y * 240.0), float(id))) - 0.5;
  n = normalize(n + vec3(0.0, grain * 0.012, 0.0));
  vec3 r = reflect(v, n);
  float t, cover;
  int other = meet(P, r, id, t, cover);
  vec3 c = room(P, r);
  if (other >= 0) {
    vec3 q = P + r * t;
    vec3 m = vec3((q.xz - tubes[other].xy) / radius, 0.0).xzy;
    c = mix(c, room(q, reflect(r, m)) * 0.6, cover);
  }

  // Flowers beside the tube, squeezed by its curve.
  float go = 0.75;
  vec4 at = view * vec4(P + r * go, 1.0);
  vec2 uv = at.xy / at.w * 0.5 + 0.5;
  vec4 f = textureLod(flowers, uv, 0.8) * 0.5 + textureLod(flowers, uv + vec2(0.0, 0.006), 1.6) * 0.25 + textureLod(flowers, uv - vec2(0.0, 0.006), 1.6) * 0.25;
  c = mix(c, pow(f.rgb / max(f.a, 0.001), vec3(2.2)) * 0.85, f.a * 0.92);

  float side = 1.0 - abs(dot(n, v));
  c *= vec3(0.93, 0.95, 0.985) * mix(0.86, 1.0, side);
  c *= 1.0 - 0.55 * exp(-P.y * 9.0);
  // The rolled edge catches light all the way round.
  c += 0.55 * smoothstep(0.022, 0.0, top - P.y) * (0.35 + 0.65 * box(atan(n.x, n.z), -0.9, 0.6, 0.6)) + lift * 0.35 * exp(-(top - P.y) * 7.0);
  o = vec4(film(c * 1.25) + (hash(gl_FragCoord.xy) - 0.5) * 0.008, 1.0);
}`;

export const backVert = `#version 300 es
void main() {
  vec2 p = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
  gl_Position = vec4(p, 1.0, 1.0);
}`;

export const backFrag = `#version 300 es
precision highp float;
uniform vec2 size;
uniform vec3 eye;
uniform vec3 right;
uniform vec3 up;
uniform vec3 ahead;
out vec4 o;
${LIGHT}
${STUDIO}
void main() {
  vec2 q = gl_FragCoord.xy / size * 2.0 - 1.0;
  vec3 d = normalize(ahead + right * q.x + up * q.y);
  vec3 c = vec3(0.0012);
  if (d.y < -0.001) {
    float t = eye.y / -d.y;
    vec3 p = eye + d * t;
    float far = smoothstep(4.2, -6.5, p.z);
    c = floorColor * mix(1.3, 0.0012, pow(far, 0.66));
    c *= 1.0 - 0.22 * smoothstep(2.0, 9.0, length(p.xz - vec2(-1.0, 1.0)));
    float open = 1.0;
    for (int i = 0; i < 7; i++) {
      vec2 to = p.xz - tubes[i].xy;
      float near = max(0.0, length(to) - radius);
      open *= 1.0 - 0.62 * exp(-near * 7.0) * step(0.0, near);
      open *= 1.0 - 0.25 * exp(-near * 1.7);
      vec2 dir = normalize(vec2(0.86, -0.5));
      float along = clamp(dot(to, dir), 0.0, tubes[i].z * 1.15);
      float off = length(to - dir * along);
      float soft = 0.08 + along * 0.3;
      open *= 1.0 - 0.5 * smoothstep(radius + soft, radius - soft, off) * (1.0 - along / (tubes[i].z * 1.3));
    }
    c *= open;
    // A waxed floor: the feet of the tubes stand in it, upside down.
    vec3 r = vec3(d.x, -d.y, d.z);
    float reach, cover;
    int hit = meet(p + vec3(0.0, 0.001, 0.0), r, -1, reach, cover);
    if (hit >= 0) {
      vec3 s = p + r * reach;
      vec3 n = vec3((s.x - tubes[hit].x) / radius, 0.0, (s.z - tubes[hit].y) / radius);
      c = mix(c, room(s, reflect(r, n)), 0.34 * cover * exp(-s.y * 2.3));
    }
  }
  o = vec4(film(max(c, vec3(0.0012))) + (hash(gl_FragCoord.xy) - 0.5) * 0.008, 1.0);
}`;
