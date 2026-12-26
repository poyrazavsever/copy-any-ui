export const dollVert = `#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec3 nor;
layout(location=2) in vec2 uv;
layout(location=3) in vec2 mat;
uniform mat4 model, view, proj;
uniform vec3 stretch;
out vec3 vWorld, vNor, vPos;
out vec2 vUv, vMat;
void main() {
  vPos = pos;
  vec4 w = model * vec4(pos * stretch, 1.0);
  vWorld = w.xyz;
  vNor = mat3(model) * (nor / stretch);
  vUv = uv;
  vMat = mat;
  gl_Position = proj * view * w;
}`;

export const dollFrag = `#version 300 es
precision highp float;
in vec3 vWorld, vNor, vPos;
in vec2 vUv, vMat;
uniform sampler2D skin;
uniform vec3 eye, tint, wood, room;
uniform vec3 ring[4];
uniform vec4 fill;
uniform int kind; /* 0 painted skin, 1 one colour, 2 the stand */
uniform float shade;
out vec4 color;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
/* A lamp with soft edges, seen in the lacquer. */
float lamp(vec3 r, vec3 dir, vec2 size, float soft) {
  vec3 x = normalize(cross(vec3(0, 1, 0), dir)), y = cross(dir, x);
  float d = dot(r, dir);
  vec2 p = vec2(dot(r, x), dot(r, y)) / max(d, 0.001);
  vec2 e = smoothstep(size + soft, size - soft, abs(p));
  return d > 0.0 ? e.x * e.y : 0.0;
}
vec3 around(vec3 r) {
  vec3 c = mix(room * 0.55, room * 1.15 + 0.08, smoothstep(-0.5, 0.7, r.y));
  c += vec3(1.0, 0.98, 0.95) * 5.5 * lamp(r, normalize(vec3(-0.62, 0.62, 0.62)), vec2(0.27, 0.36), 0.035);
  c += vec3(1.0, 0.9, 0.8) * 1.7 * lamp(r, normalize(vec3(0.94, 0.16, 0.2)), vec2(0.1, 0.9), 0.06);
  c += vec3(1.0) * 1.0 * smoothstep(0.82, 1.0, r.y);
  return c;
}
void main() {
  vec3 n = normalize(vNor);
  vec3 v = normalize(eye - vWorld);
  if (dot(n, v) < 0.0) n = -n;
  float lacquer = 1.0;
  float open = vMat.x;
  vec3 base;
  vec3 grain = wood * (0.9 + 0.16 * noise(vec2(vPos.y * 60.0, atan(vPos.x, vPos.z) * 2.0)) + 0.08 * noise(vec2(vPos.y * 190.0, 3.0)));
  if (kind == 1) base = tint;
  else if (kind == 2) {
    base = grain;
    lacquer = 0.55;
    float r = length(vPos.xz);
    for (int i = 0; i < 4; i++) {
      float y = 0.385 - float(i) * 0.11;
      float in_ = smoothstep(y + 0.006, y + 0.014, vPos.y) * smoothstep(y + 0.1, y + 0.092, vPos.y) * step(0.95, r);
      float s = (degrees(atan(vPos.x, vPos.z)) + 66.0) / 132.0 * 10.0;
      float w = fwidth(s);
      float cut = abs(fract(s + 0.5) - 0.5);
      float seg = smoothstep(0.06, 0.06 + w, cut) * step(0.0, s) * step(s, 10.0);
      float on = 1.0 - smoothstep(fill[i] - w * 0.5, fill[i] + w * 0.5, s);
      vec3 paint = mix(grain * 0.62, ring[i], on);
      base = mix(base, paint, in_ * seg);
      lacquer = mix(lacquer, 1.0, in_ * seg * on);
      base *= 1.0 - 0.5 * in_ * (1.0 - seg) * step(0.0, s) * step(s, 10.0);
    }
  } else if (vMat.y > 0.5) { base = grain; lacquer = 0.15; }
  else base = texture(skin, vUv * vec2(1.0, -1.0) + vec2(0.0, 1.0)).rgb;

  vec3 key = normalize(vec3(-0.55, 0.72, 0.6));
  float d = dot(n, key);
  float light = smoothstep(-0.35, 1.0, d);
  vec3 sky = mix(room * 0.62, vec3(1.0, 0.95, 0.9), n.y * 0.5 + 0.5);
  float ao = mix(0.32, 1.0, open);
  vec3 c = base * (sky * 0.5 * ao + vec3(1.0, 0.97, 0.93) * light * 0.82 * mix(0.75, 1.0, open));
  /* The skin glows a little where light goes through the paint at the edge of the shade. */
  c += base * base * 0.1 * smoothstep(0.0, 0.4, d + 0.3) * smoothstep(0.7, 0.2, d);
  float f = 0.045 + 0.62 * pow(1.0 - max(dot(n, v), 0.0), 4.5);
  c += around(reflect(-v, n)) * f * lacquer * ao * 0.86;
  /* Darker towards the floor. */
  c *= mix(0.72, 1.0, smoothstep(0.0, 0.5, vWorld.y)) ;
  c *= shade;
  c = c / (1.0 + max(max(c.r, max(c.g, c.b)) - 0.8, 0.0) * 0.55);
  color = vec4(pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
}`;

export const floorVert = `#version 300 es
layout(location=0) in vec3 pos;
uniform mat4 view, proj;
out vec2 p;
void main() {
  p = pos.xz;
  gl_Position = proj * view * vec4(pos, 1.0);
}`;

export const floorFrag = `#version 300 es
precision highp float;
in vec2 p;
uniform vec4 blob[8]; /* x, z, radius, height above the floor */
uniform vec3 dark;
out vec4 color;
void main() {
  float free = 1.0;
  for (int i = 0; i < 8; i++) {
    vec4 b = blob[i];
    if (b.z <= 0.0) continue;
    float far = clamp(1.0 - b.w * 0.5, 0.0, 1.0);
    float touch = length(p - b.xy) / b.z;
    free *= 1.0 - 0.62 * far * far * exp(-pow(max(touch - 0.62, 0.0) * 3.1, 1.25));
    /* The long soft one falls away from the lamp. */
    vec2 dir = normalize(vec2(0.78, -0.62));
    vec2 q = p - b.xy - dir * b.z * (1.1 + b.w * 0.7);
    vec2 o = vec2(dot(q, dir) / 2.1, dot(q, vec2(-dir.y, dir.x)) / 0.95) / b.z;
    free *= 1.0 - 0.3 * far * exp(-dot(o, o) * 1.5);
  }
  float a = 1.0 - free;
  color = vec4(dark * a, a);
}`;
