/** Bends a unit sphere into a poured, folded piece of metal. Shared by both shaders. */
const SHAPE = `
precision highp float;
uniform float uTime;
uniform vec3 uPoke;
uniform float uSwell;
uniform vec4 uRipple[4];

float crease(float x, float soft) { return sqrt(x * x + soft * soft); }

vec3 shape(vec3 p) {
  float t = uTime;
  vec3 q = p + 0.24 * sin(p.yzx * vec3(2.1, 2.4, 1.9) + vec3(0.4, 1.7, 3.1) + t * vec3(0.23, 0.19, 0.27));
  float a = crease(dot(q, vec3(0.62, -0.50, 0.42)) - 0.10 + 0.16 * sin(q.y * 2.6 + t * 0.21), 0.075);
  a = mix(0.26, a, 0.42 + 0.58 * smoothstep(-0.8, 0.1, p.y + 0.2 * p.x));
  float b = crease(dot(q, vec3(0.50, 0.66, -0.36)) - 0.34 + 0.12 * sin(q.x * 3.1 - t * 0.17), 0.34);
  float r = 0.63 + 0.43 * a + 0.13 * b;
  r += 0.085 * sin(q.x * 2.7 + 0.6 + t * 0.2) * cos(q.z * 2.3 + q.y * 1.7);
  r += uSwell * 0.34 * exp((dot(p, uPoke) - 1.0) * 5.5);
  for (int i = 0; i < 4; i++) {
    vec4 w = uRipple[i];
    float d = distance(p, w.xyz);
    float front = smoothstep(0.0, 0.35, w.w * 1.7 - d);
    r += 0.046 * front * smoothstep(0.0, 0.3, d + w.w * 0.4) * exp(-w.w * 1.8 - d * 0.6) * sin(d * 10.5 - w.w * 11.0);
  }
  vec3 v = p * r * vec3(1.48, 0.84, 1.05);
  v.x += 0.16 * v.y;
  return v;
}
`;

export const vertex = `
attribute vec3 aDir;
varying vec3 vDir;
varying vec3 vPos;
uniform mat3 uTurn;
uniform vec2 uView;
${SHAPE}
void main() {
  vDir = aDir;
  vPos = uTurn * shape(aDir);
  gl_Position = vec4(vPos.xy / uView, -vPos.z * 0.3, 1.0);
}
`;

export const fragment = `
${SHAPE}
varying vec3 vDir;
varying vec3 vPos;
uniform mat3 uTurn;

float box(vec2 p, vec2 at, vec2 size, float soft) {
  vec2 d = smoothstep(size + soft, size - soft, abs(p - at));
  return d.x * d.y;
}

/* A grey studio: a big soft light overhead, one long strip on each side, and black flags between them. */
float studio(vec3 d) {
  float up = d.y * 0.5 + 0.5;
  float l = mix(0.22, 0.56, smoothstep(0.1, 1.0, up));
  l = mix(l, 0.74, smoothstep(-0.38, -0.82, d.y));
  l -= 0.16 * smoothstep(0.26, 0.0, abs(d.y + 0.22));
  float around = atan(d.x, d.z);
  l += 0.95 * box(vec2(around, d.y), vec2(-0.95, 0.36), vec2(0.42, 0.42), 0.20);
  l += 0.90 * box(vec2(around, d.y), vec2(1.25, 0.30), vec2(0.20, 0.58), 0.13);
  l += 0.55 * smoothstep(0.62, 0.95, d.y);
  l -= 0.34 * box(vec2(around, d.y), vec2(0.18, 0.05), vec2(0.36, 0.34), 0.30);
  l -= 0.30 * box(vec2(around, d.y), vec2(2.35, 0.0), vec2(0.45, 0.7), 0.3);
  l -= 0.20 * box(vec2(around, d.y), vec2(-2.1, 0.0), vec2(0.5, 0.6), 0.3);
  return max(l, 0.03);
}

float grain(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main() {
  vec3 p = normalize(vDir);
  vec3 s = normalize(abs(p.y) < 0.9 ? cross(p, vec3(0.0, 1.0, 0.0)) : cross(p, vec3(1.0, 0.0, 0.0)));
  vec3 u = cross(s, p);
  const float e = 0.012;
  vec3 c = shape(p);
  vec3 n = normalize(cross(shape(normalize(p + e * s)) - c, shape(normalize(p + e * u)) - c));
  if (dot(n, p) < 0.0) n = -n;
  n = normalize(uTurn * n);
  vec3 eye = vec3(0.0, 0.0, 1.0);
  float face = max(dot(n, eye), 0.0);
  vec3 r = reflect(-eye, n);
  float l = studio(r);
  /* Slightly brushed: three taps along the vertical blur the lights without a texture. */
  l = 0.5 * l + 0.25 * studio(normalize(r + vec3(0.0, 0.11, 0.0))) + 0.25 * studio(normalize(r - vec3(0.0, 0.11, 0.0)));
  float hollow = smoothstep(0.52, 0.98, length(c / vec3(1.48, 0.84, 1.05)));
  l *= mix(0.62, 1.04, hollow);
  l *= mix(0.60, 1.0, smoothstep(-0.80, -0.30, vPos.y));
  l = mix(l, 0.92, pow(1.0 - face, 5.0) * 0.6);
  l = 1.0 - exp(-l * 1.75);
  l = pow(l, 1.45);
  l += (grain(gl_FragCoord.xy) - 0.5) * 0.028;
  gl_FragColor = vec4(l * vec3(0.985, 0.992, 1.0), 1.0);
}
`;
