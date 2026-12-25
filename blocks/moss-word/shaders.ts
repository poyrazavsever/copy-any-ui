/** One blade of moss: a curved strip whose tip follows the bend field and the wind. */
export const bladeVert = `#version 300 es
layout(location=0) in vec4 aRoot;  // x, y, length, width
layout(location=1) in vec4 aLean;  // lean x, lean y, tone, light
uniform vec2 uSize;
uniform sampler2D uField;
uniform float uTime, uGust, uGustX, uGrow, uScale;
uniform vec3 uDark, uMid, uTip;
out vec3 vColor;

void main() {
  float row = floor(float(gl_VertexID) / 2.0);
  float side = float(gl_VertexID % 2) * 2.0 - 1.0;
  float t = row / 3.0;
  vec2 root = aRoot.xy;
  vec2 uv = root / uSize;

  // The word grows in from the left, once.
  float grow = clamp(uGrow * 1.9 - uv.x * 0.9 - aLean.z * 0.12, 0.0, 1.0);
  grow = 1.0 - pow(1.0 - grow, 3.0);

  vec2 push = texture(uField, uv).xy;
  float front = (uv.x - uGustX) * 5.0;
  float gust = uGust * exp(-front * front);
  push += gust * vec2(0.75 + 0.35 * sin(root.x * 0.03 / uScale + root.y * 0.02 / uScale - uTime * 5.0), 0.12 * sin(root.y * 0.04 / uScale + uTime * 4.0));

  float force = length(push);
  push /= 1.0 + force * 0.2;
  vec2 lean = aLean.xy * (1.0 - min(force, 1.0) * 0.45);
  vec2 along = lean * t + push * t * t;
  float len = aRoot.z * (0.42 + 0.58 * grow);
  vec2 p = root + along * len;

  vec2 dir = normalize(lean + push * 2.0 * t + vec2(1e-4, -1e-4));
  float w = aRoot.w * (1.0 - t * 0.86);
  p += vec2(-dir.y, dir.x) * side * w;

  // Combed grass shows its flat side: brighter toward the light, darker away from it.
  float sheen = dot(push, normalize(vec2(-0.55, -0.83))) * 0.4 + force * 0.05;
  float lit = clamp(aLean.w + sheen, 0.0, 1.25);
  vec3 body = mix(uDark, uMid, smoothstep(0.0, 0.62, lit * (0.35 + 0.65 * t)));
  float tipAmount = smoothstep(0.25, 1.0, t) * smoothstep(0.28, 1.1, lit) * (0.55 + 0.6 * aLean.z);
  vColor = mix(body, uTip, clamp(tipAmount, 0.0, 1.0));
  gl_Position = vec4(p / uSize * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
}`;

export const bladeFrag = `#version 300 es
precision mediump float;
in vec3 vColor;
out vec4 o;
void main() { o = vec4(vColor, 1.0); }`;

/** A flower: one quad, petals drawn from angle and radius so they can open. */
export const flowerVert = `#version 300 es
layout(location=0) in vec4 aPos;   // x, y, radius, open
layout(location=1) in vec2 aKind;  // kind, turn
uniform vec2 uSize;
uniform sampler2D uField;
uniform float uGust, uGustX;
out vec2 vP;
out vec4 vK;
const vec2 Q[4] = vec2[4](vec2(-1,-1), vec2(1,-1), vec2(-1,1), vec2(1,1));
void main() {
  vec2 q = Q[gl_VertexID] * 1.5;
  vec2 uv = aPos.xy / uSize;
  vec2 push = texture(uField, uv).xy;
  float front = (uv.x - uGustX) * 5.0;
  push.x += uGust * exp(-front * front) * 0.6;
  push /= 1.0 + length(push) * 0.5;
  vec2 p = aPos.xy + push * aPos.z * 0.8 + q * aPos.z;
  vP = q;
  vK = vec4(aKind, aPos.w, 0.0);
  gl_Position = vec4(p / uSize * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
}`;

export const flowerFrag = `#version 300 es
precision highp float;
in vec2 vP;
in vec4 vK;
out vec4 o;

float petals(vec2 p, float n, float turn, float open, float plump) {
  float a = atan(p.y, p.x) + turn;
  float cell = 6.2831853 / n;
  float id = floor(a / cell + 0.5);
  float d = (a - id * cell) / cell * 2.0;
  float reach = (0.9 + 0.1 * sin(id * 2.4 + turn)) * open;
  float width = mix(0.5, 1.0, open) * plump;
  float x = clamp(abs(d) / width, 0.0, 1.0);
  return length(p) - reach * (0.34 + 0.66 * pow(1.0 - x * x, 0.42));
}

void main() {
  float kind = vK.x, turn = vK.y, open = vK.z;
  if (open < 0.01) discard;
  float n = kind < 0.5 ? 12.0 : kind < 1.5 ? 5.0 : 7.0;
  float plump = kind < 0.5 ? 0.86 : 0.97;
  float aa = fwidth(vP.x) * 1.1;
  float d = petals(vP, n, turn, open, plump);
  float a = 1.0 - smoothstep(-aa, aa, d);
  float r = length(vP) / max(open, 0.05);
  float ang = atan(vP.y, vP.x) + turn;
  float vein = 0.5 + 0.5 * cos(ang * n);

  vec3 white = mix(vec3(0.80, 0.84, 0.86), vec3(1.0, 0.995, 0.97), smoothstep(0.2, 0.75, r));
  vec3 coral = mix(vec3(0.80, 0.20, 0.13), vec3(1.0, 0.56, 0.42), smoothstep(0.1, 0.85, r));
  vec3 butter = mix(vec3(0.93, 0.62, 0.10), vec3(1.0, 0.88, 0.40), smoothstep(0.1, 0.8, r));
  vec3 c = kind < 0.5 ? white : kind < 1.5 ? coral : butter;
  c *= 0.86 + 0.14 * smoothstep(0.0, 0.7, vein) + 0.10 * dot(normalize(vP + 1e-4), vec2(-0.55, -0.83)) * r;

  float heart = kind < 0.5 ? 0.30 : 0.20;
  float h = length(vP) - heart * (0.55 + 0.45 * open);
  vec3 hc = kind < 0.5 ? vec3(0.98, 0.72, 0.12) : kind < 1.5 ? vec3(1.0, 0.86, 0.42) : vec3(0.62, 0.33, 0.06);
  hc *= 0.92 - 0.5 * dot(vP, vec2(0.55, 0.83)) / heart * 0.5;
  c = mix(c * (1.0 - 0.28 * (1.0 - smoothstep(0.0, 0.12, h))), hc, 1.0 - smoothstep(-aa, aa, h));

  float sd = petals(vP - vec2(0.09, 0.17), n, turn, open, plump);
  float shade = (1.0 - smoothstep(-0.12, 0.2, sd)) * 0.55 * open;
  vec3 dark = vec3(0.04, 0.09, 0.02);
  float alpha = a + shade * (1.0 - a);
  o = vec4(c * a + dark * shade * (1.0 - a), alpha);
}`;

export function program(gl: WebGL2RenderingContext, vert: string, frag: string) {
  const p = gl.createProgram();
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vert],
    [gl.FRAGMENT_SHADER, frag],
  ] as const) {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(p, sh);
    gl.deleteShader(sh);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    console.warn(gl.getProgramInfoLog(p));
    return null;
  }
  return p;
}
