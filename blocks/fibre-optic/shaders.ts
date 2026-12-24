/** The path of the bundle, shared by the fibres in the vertex shader. bundle.ts has the same sums. */
const PATH = `
uniform vec3 uPath[4];
uniform vec3 uShape; // tight, wide, thickness
vec3 centre(float t){
  float q = 1. - t;
  return uPath[0]*q*q*q + uPath[1]*3.*q*q*t + uPath[2]*3.*q*t*t + uPath[3]*t*t*t;
}
vec3 along(float u, vec4 seed, float stray, vec3 bend){
  float t = u * seed.z;
  vec3 c = centre(t);
  vec3 d = normalize(centre(t + .02) - centre(t - .02));
  vec3 side = normalize(vec3(-d.y, d.x, 0.));
  float a = seed.x + 1.5 * t;
  float w = mix(uShape.x, uShape.y, smoothstep(.25, 1., t)) * seed.y;
  c += side * cos(a) * w + vec3(0., 0., 1.) * sin(a) * w * 1.1;
  c += side * stray * t * t;
  float b = u * u;
  c += bend * b;
  return c;
}`;

export const TUBE_VERT = `#version 300 es
precision highp float;
layout(location=0) in vec3 aMesh;  // u, angle, cap
layout(location=1) in vec4 aSeed;  // angle, radius, length, number
layout(location=2) in vec2 aKind;  // stray, tint
layout(location=3) in vec4 aBend;  // xyz, glow
layout(location=4) in vec3 aPulse; // three places of light
uniform float uAspect;
${PATH}
out vec3 vN; out vec3 vW; out float vU; out float vA; out float vCap;
out vec2 vKind; out vec4 vState; out vec3 vPulse; out float vNum; out float vLen;
void main(){
  float u = aMesh.x;
  vec3 p = along(u, aSeed, aKind.x, aBend.xyz);
  vec3 d = normalize(along(u + .004, aSeed, aKind.x, aBend.xyz) - along(u - .004, aSeed, aKind.x, aBend.xyz));
  vec3 s = normalize(cross(d, vec3(0., 0., 1.)));
  vec3 f = cross(s, d);
  float cap = aMesh.z;
  float r = uShape.z * (.9 + .2 * fract(aSeed.w * .618));
  float swell = 1. + .15 * smoothstep(.968, .99, u);
  vec3 out3 = s * cos(aMesh.y) + f * sin(aMesh.y);
  vec3 n = normalize(out3 * cos(cap) + d * sin(cap));
  p += (out3 * cos(cap) + d * sin(cap)) * r * swell;
  vN = n; vW = p; vU = u; vA = aMesh.y; vCap = sin(cap);
  vKind = aKind; vState = aBend; vPulse = aPulse; vNum = aSeed.w; vLen = aSeed.y;
  float w = 5. - p.z;
  gl_Position = vec4(p.x * 5. / uAspect, p.y * 5., -p.z * .25 * w, w);
}`;

export const TUBE_FRAG = `#version 300 es
precision highp float;
in vec3 vN; in vec3 vW; in float vU; in float vA; in float vCap;
in vec2 vKind; in vec4 vState; in vec3 vPulse; in float vNum; in float vLen;
uniform vec3 uTip; uniform float uSize;
out vec4 o;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
void main(){
  vec3 n = normalize(vN);
  vec3 v = normalize(vec3(0., 0., 5.) - vW);
  float nv = max(dot(n, v), 0.);
  // Fine hairs run the whole length under the skin.
  float hair = noise(vec2(vA * 7. + vNum * 9., vU * 4.)) * .6 + noise(vec2(vA * 19. + vNum * 3., vU * 7.)) * .4;
  hair = mix(.5, hair, smoothstep(.1, .55, nv) * .85);
  vec3 graphite = vec3(.085, .08, .082), brown = vec3(.24, .1, .045), olive = vec3(.23, .165, .05);
  vec3 body = vKind.y < .5 ? mix(graphite, brown, vKind.y * 2.) : mix(brown, olive, vKind.y * 2. - 1.);
  float inside = mix(.42, 1., smoothstep(-.35, .35, vW.z - uTip.z * vU) * .5 + .5 * vLen);
  vec3 c = body * (.35 + .95 * hair) * (.35 + .9 * nv) * inside;
  // The pale room: a soft window from the left, and a rim all round.
  float key = pow(max(dot(n, normalize(vec3(-.55, .45, .62))), 0.), 5.);
  c += vec3(.66, .66, .7) * key * (.4 + .7 * hair) * inside * (1. - .72 * vKind.y);
  c += vec3(.62, .60, .60) * pow(1. - nv, 3.2) * .55 * inside;
  c += vec3(.5, .34, .13) * pow(max(dot(n, normalize(vec3(.75, .1, .5))), 0.), 7.) * .55 * hair;

  // Light gathers towards the end and spills on the neighbours.
  float glow = vState.w;
  float d = 1. - vU;
  float core = pow(nv, 1.25);
  vec3 amber = vec3(.86, .4, .03), gold = vec3(1., .76, .1), pale = vec3(1., .93, .5);
  float near = exp(-pow(distance(vW, uTip) / (uSize * 1.25), 2.));
  c += amber * near * .34 * (.35 + hair) * (.3 + nv);
  c += amber * exp(-d * 8.5) * (.55 + .5 * glow) * (.4 + .8 * hair) * (.25 + core);
  c = mix(c, gold, clamp(exp(-d * 34.) * (.3 + .7 * core) * (.85 + .5 * glow), 0., 1.));

  // Pulses on their way down, with a tail behind them.
  for (int i = 0; i < 3; i++) {
    float x = vU - vPulse[i];
    float p = x > 0. ? exp(-x * x * 5200.) : exp(x * 13.);
    p *= smoothstep(0., .1, vPulse[i]) * step(vPulse[i], 1.2);
    c += (amber * .95 + gold * .5 * exp(-x * x * 1800.)) * p * (.2 + .9 * core) * (.6 + .6 * hair);
  }

  // The bead at the end.
  float bead = smoothstep(.966, .984, vU);
  float low = smoothstep(-.9, .5, n.y * .8 + n.z * .7);
  vec3 b = mix(vec3(.86, .42, .02), gold, low * smoothstep(.0, .5, nv));
  float lamp = max(dot(n, normalize(vec3(-.2, .28, .94))), 0.);
  b = mix(b, pale, pow(lamp, 3.) * (.72 + .28 * glow));
  b = mix(b, vec3(1., .98, .84), clamp(glow - .35, 0., 1.) * pow(nv, 1.4) * .85);
  c = mix(c, b, bead);

  // Too much light turns pale instead of acid.
  float most = max(c.r, max(c.g * 1.12, c.b));
  if (most > 1.) c = mix(c / most, pale, min(.7, (most - 1.) * .8));

  float blur = clamp(abs(vW.z - uTip.z - .1) * 1.25 - .12, 0., 1.);
  o = vec4(clamp(c, 0., 1.), blur);
}`;

export const DUST_VERT = `#version 300 es
precision highp float;
layout(location=0) in vec4 aDust; // xyz, light
layout(location=1) in float aBig;
uniform float uAspect; uniform float uPixel;
out float vL;
void main(){
  float w = 5. - aDust.z;
  gl_Position = vec4(aDust.x * 5. / uAspect, aDust.y * 5., -aDust.z * .25 * w, w);
  gl_PointSize = aBig * uPixel * 5. / w;
  vL = aDust.w;
}`;

export const DUST_FRAG = `#version 300 es
precision highp float;
in float vL; out vec4 o;
void main(){
  float d = length(gl_PointCoord - .5) * 2.;
  float a = smoothstep(1., .55, d);
  o = vec4(mix(vec3(1., .97, .78), vec3(1., .74, .16), smoothstep(.1, .8, d)), a * vL);
}`;

export const FULL_VERT = `#version 300 es
out vec2 uv;
void main(){ uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(uv * 2. - 1., 0., 1.); }`;

export const ROOM_FRAG = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o; uniform vec3 uDark; uniform vec3 uLit;
void main(){ o = vec4(mix(uDark, uLit, smoothstep(0., 1.05, uv.x * .75 + uv.y * .3)), 0.); }`;

export const BRIGHT_FRAG = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o; uniform sampler2D uMap; uniform vec2 uStep;
void main(){
  vec3 c = vec3(0.);
  for (int i = 0; i < 4; i++) c += texture(uMap, uv + (vec2(i & 1, i >> 1) - .5) * uStep).rgb * .25;
  o = vec4(c * smoothstep(.38, .75, c.r - c.b) * smoothstep(.55, .9, c.r), 1.);
}`;

export const BLUR_FRAG = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o; uniform sampler2D uMap; uniform vec2 uStep;
void main(){
  vec3 c = texture(uMap, uv).rgb * .1964;
  c += (texture(uMap, uv + uStep * 1.41).rgb + texture(uMap, uv - uStep * 1.41).rgb) * .2969;
  c += (texture(uMap, uv + uStep * 3.29).rgb + texture(uMap, uv - uStep * 3.29).rgb) * .0945;
  c += (texture(uMap, uv + uStep * 5.18).rgb + texture(uMap, uv - uStep * 5.18).rgb) * .0104;
  o = vec4(c, 1.);
}`;

export const FINAL_FRAG = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D uMap; uniform sampler2D uBloom; uniform vec2 uPx; uniform float uBlur;
void main(){
  vec4 m = texture(uMap, uv);
  vec3 sum = m.rgb; float total = 1.;
  // What is out of focus spreads over what is behind it.
  for (int i = 1; i < 26; i++) {
    float r = sqrt(float(i) / 26.) * uBlur, a = float(i) * 2.39996;
    vec4 t = texture(uMap, uv + vec2(cos(a), sin(a)) * r * uPx);
    float w = smoothstep(r - 1.5, r + 1.5, max(t.a, m.a) * uBlur);
    sum += t.rgb * w; total += w;
  }
  vec3 c = sum / total;
  vec3 b = texture(uBloom, uv).rgb;
  c = 1. - (1. - c) * (1. - b * vec3(.62, .46, .12));
  c.b -= b.r * .07;
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 160.;
  o = vec4(c, 1.);
}`;
