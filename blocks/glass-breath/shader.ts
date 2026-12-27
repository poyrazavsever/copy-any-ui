export const vertex = `#version 300 es
in vec2 at;
void main() { gl_Position = vec4(at, 0.0, 1.0); }`;

/**
 * The glass is looked at exactly from the side, so every pixel knows its front and its back wall
 * without marching: radius squared is a smooth function of the height, the rest is geometry.
 */
export const fragment = `#version 300 es
precision highp float;
out vec4 paint;

uniform vec2 size;
uniform float radius, tall, belly, lean, spin, twist;
uniform vec4 waists;
uniform float heat, lamp, cap, pipe, lift, sway, split;
uniform vec3 tintTop, tintLow;

const float TOP = 0.62;
const float NECK = 0.052;
const float RIBS = 18.0;

float box(float v, float a, float b, float e) { return smoothstep(a - e, a + e, v) * smoothstep(b + e, b - e, v); }

/* radius squared at s, 0 at the neck and 1 at the bottom */
float girth(float s) {
  float power = log(0.5) / log(belly);
  float u = pow(clamp(s, 0.0, 1.0), power);
  float body = radius * radius * 4.0 * u * (1.0 - u);
  body *= 1.0 - waists.y * exp(-pow((s - waists.x) / 0.085, 2.0)) - waists.w * exp(-pow((s - waists.z) / 0.085, 2.0));
  float neck = NECK * NECK * (1.0 - smoothstep(0.02, 0.3, s)) * step(-0.2, s);
  float k = 0.006;
  return 0.5 * (body + neck + sqrt((body - neck) * (body - neck) + k * k * radius)) - 0.5 * k * sqrt(radius);
}

/* what stands around in the studio */
vec3 studio(vec3 d, float hot) {
  float az = atan(d.x, d.z), el = asin(clamp(d.y, -1.0, 1.0));
  vec3 c = mix(vec3(0.004, 0.022, 0.026), vec3(0.03, 0.1, 0.11), smoothstep(-0.7, 1.1, el));
  float pane = box(az, -1.34, -0.72, 0.03) * box(el, -0.12, 0.86, 0.03);
  pane *= 1.0 - box(az, -1.05, -1.015, 0.012) * 0.92;
  pane *= 1.0 - box(el, 0.36, 0.4, 0.012) * 0.92;
  c += vec3(0.86, 0.97, 1.0) * pane * (0.75 + 0.5 * el);
  c += vec3(0.7, 0.9, 0.92) * box(az, 1.05, 1.13, 0.02) * box(el, -0.55, 0.75, 0.12) * 0.55;
  c += vec3(1.0, 0.36, 0.08) * box(az, 1.7, 2.5, 0.25) * box(el, -0.9, 0.1, 0.25) * (0.1 + 1.1 * hot);
  return c;
}

vec3 glow(float t) {
  vec3 c = mix(vec3(0.12, 0.004, 0.0), vec3(0.62, 0.05, 0.004), smoothstep(0.05, 0.45, t));
  c = mix(c, vec3(1.15, 0.235, 0.012), smoothstep(0.4, 0.78, t));
  return mix(c, vec3(2.1, 0.8, 0.13), smoothstep(0.72, 1.12, t)) * smoothstep(0.0, 0.25, t);
}

vec3 metal(float x, float w, vec3 tone) {
  float n = clamp(x / w, -1.0, 1.0);
  float shine = 0.10 + 0.75 * exp(-pow((n + 0.48) / 0.16, 2.0)) + 0.22 * exp(-pow((n - 0.62) / 0.1, 2.0)) + 0.12 * (1.0 - n * n);
  return tone * shine;
}

float grain(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }

void main() {
  float unit = size.y * 0.5;
  vec2 p = (gl_FragCoord.xy - size * 0.5) / unit;
  float px = 1.0 / unit;
  /* everything hangs from one point above the picture */
  p.x -= sway * (1.35 - p.y);
  p.y -= lift;

  vec3 light = vec3(0.0);
  float cover = 0.0;

  float s = (TOP - p.y) / tall;
  float cx = lean * s * s * step(0.0, s);
  float x = p.x - cx;
  float mid = TOP - tall * mix(belly, 0.5, 0.35);
  vec2 lampAt = vec2(lean * 0.3, mid);
  float bulb = length(p - lampAt);
  float bulbSize = min(0.074, radius * 0.24);

  /* cord, cap and blowpipe */
  float above = p.y - TOP;
  float cordTop = step(0.075 + cap, above);
  float cord = smoothstep(0.0055 + px, 0.0055 - px, abs(p.x)) * cordTop;
  light = mix(light, metal(p.x, 0.0055, vec3(0.16, 0.2, 0.2)), cord);
  cover = max(cover, cord);
  float up = above - cap;
  float wide = mix(NECK + 0.012, 0.024, smoothstep(0.052, 0.086, up));
  float hood = smoothstep(wide + px, wide - px, abs(p.x)) * smoothstep(-0.02 - px, -0.02 + px, up) * smoothstep(0.09 + px, 0.09 - px, up);
  vec3 brass = metal(p.x, wide, vec3(0.92, 0.72, 0.46)) * (1.0 - 0.45 * box(up, 0.044, 0.05, 0.002));
  light = mix(light, brass, hood);
  cover = max(cover, hood);
  float rod = above - pipe;
  float tube = smoothstep(0.021 + px, 0.021 - px, abs(p.x)) * smoothstep(-0.03 - px, -0.03 + px, rod);
  vec3 steel = metal(p.x, 0.021, vec3(0.62, 0.72, 0.74)) + glow(heat * exp(-max(rod, 0.0) * 9.0)) * 0.55 * exp(-max(rod, 0.0) * 7.0);
  light = mix(light, steel, tube);
  cover = max(cover, tube);

  /* light on the air and the wall around the glass */
  float air = 0.0;
  for (int i = 0; i < 6; i++) {
    float at = (float(i) + 0.5) / 6.0;
    float g = sqrt(max(girth(at), 0.0));
    vec2 q = p - vec2(lean * at * at, TOP - tall * at);
    air += g * g / (dot(q, q) + g * g * 0.8 + 0.01);
  }
  float edge = smoothstep(1.0, 0.0, length(p * vec2(1.0, 0.94) + vec2(0.0, -0.03)));
  edge *= edge * 1.9;
  vec3 halo = glow(heat * 0.82) * air * 0.05 * smoothstep(0.0, 0.3, heat);
  float ray = atan(p.x - lampAt.x, p.y - lampAt.y);
  float rays = 0.5 + 0.5 * sin(ray * RIBS + spin * RIBS * 0.5 + 3.0 * sin(bulb * 5.0 * (0.4 + twist)));
  rays = mix(0.32, pow(rays, 2.0), smoothstep(radius * 0.8, radius * 1.3, bulb) * smoothstep(1.05, 0.5, bulb) * 0.34);
  vec3 stain = mix(tintTop, tintLow, smoothstep(0.12, -0.12, p.y - (TOP - tall * split)));
  halo += lamp * (stain * stain * 1.15 + vec3(0.02, 0.018, 0.012)) * (0.05 + 0.2 * rays) * exp(-bulb * 2.3) * 1.8;
  halo *= edge;

  float q0 = girth(s);
  float inside = q0 - x * x;
  float r0 = sqrt(max(q0, 1e-5));
  if (s > -0.004 && s < 1.0 && inside > 0.0) {
    float e = 0.004;
    float dq = (girth(min(s + e, 1.0)) - girth(max(s - e, 0.0))) / (min(s + e, 1.0) - max(s - e, 0.0)) / tall;
    float z = sqrt(inside);
    vec3 n = normalize(vec3(x, 0.5 * dq, z) + 1e-5);
    float round_ = smoothstep(0.03, 0.2, r0) * smoothstep(1.0, 0.9, s);
    vec3 side = vec3(z, 0.0, -x) / r0;
    float turn = atan(x, z);
    float wind = spin - twist * s;
    float ribF = RIBS * (turn + wind), ribB = RIBS * (3.14159265 - turn + wind);
    float depth = 0.15 * round_ * (1.0 - 0.45 * clamp(heat, 0.0, 1.0));
    vec3 nf = normalize(n + side * sin(ribF) * depth);
    vec3 nb = normalize(vec3(-n.x, -n.y, n.z) + vec3(-z, 0.0, -x) / r0 * sin(ribB) * depth);

    float join = smoothstep(-0.006, 0.006, s - split);
    vec3 tint = mix(tintTop, tintLow, join);
    float wall = 0.55 + 0.9 * smoothstep(0.82, 1.0, s) + 0.5 * smoothstep(0.2, 0.0, s);
    float walk = wall / max(nf.z, 0.13) + wall / max(nb.z, 0.13);
    walk *= 1.0 + 0.12 * (cos(ribF) + cos(ribB)) * round_;
    vec3 through = pow(tint, vec3(walk * 0.6));
    vec3 half_ = sqrt(through);

    float ff = 0.045 + 0.955 * pow(1.0 - nf.z, 5.0), fb = 0.045 + 0.955 * pow(1.0 - nb.z, 5.0);
    float hot = heat;
    /* the outer skin is smoother than the ribs inside, so the window stays a window */
    vec3 mf = normalize(mix(n, nf, 0.3)), mb = normalize(mix(vec3(-n.xy, n.z), nb, 0.3));
    vec3 shine = studio(reflect(vec3(0.0, 0.0, -1.0), mf), hot) * ff * 2.6;
    shine += studio(reflect(vec3(0.0, 0.0, -1.0), mb), hot) * fb * 1.9 * half_ * (1.0 - 0.85 * hot);
    vec3 body = shine;

    /* a thread of brighter glass where two colours were joined */
    body += vec3(0.5, 0.42, 0.34) * exp(-pow((s - split) * tall / 0.0045, 2.0)) * step(0.01, split) * step(split, 0.99) * (0.12 + 0.6 * lamp);

    /* a little daylight stays in the glass */
    body += tint * (0.018 + 0.05 * pow(1.0 - nf.z, 2.0)) * (0.6 + 0.4 * n.y);

    /* switched on: the frosted bulb, and every rib that catches it */
    vec3 warm = vec3(1.0, 0.8, 0.56);
    float disc = smoothstep(bulbSize + px, bulbSize - px, bulb);
    float ball = 0.72 + 0.28 * sqrt(max(0.0, 1.0 - pow(bulb / bulbSize, 2.0)));
    vec3 frosted = mix(vec3(0.05, 0.075, 0.075) * (0.4 + 0.9 * max(0.0, dot(normalize(vec3(p - lampAt, 0.05)), vec3(-0.5, 0.7, 0.5)))), warm * 2.6 * ball, lamp);
    vec2 toBulb = (lampAt - p) / max(bulb, 0.001);
    float catchF = pow(max(0.0, dot(nf.xy, toBulb) * 0.5 + 0.5), 3.0), catchB = pow(max(0.0, -dot(nb.xy, toBulb) * 0.5 + 0.5), 2.0);
    float near = 1.0 / (1.0 + 11.0 * bulb * bulb / (radius * radius) * 0.55);
    vec3 lit = warm * tint * (0.09 + 0.66 * near * near) + warm * through * (0.3 * catchF + 0.5 * catchB) * (0.3 + 0.7 * near);
    lit += warm * tint * pow(1.0 - nf.z, 2.6) * 0.6;
    lit += warm * half_ * 0.5 * exp(-pow(bulb / (bulbSize * 2.1), 2.0));
    lit *= 1.0 + 0.3 * (cos(ribF) * 0.6 + cos(ribB)) * round_;
    body += lit * lamp;
    body = mix(body, frosted * mix(vec3(1.0), half_, 0.25) + shine * 0.8, disc * (1.0 - smoothstep(0.02, 0.2, hot)) * step(cap, 0.3));

    /* still soft: it shines by itself, most where the glass is thick */
    float local = hot * (0.6 + 0.42 * smoothstep(0.0, 0.8, s) - 0.16 * pow(1.0 - nf.z, 1.6)) + 0.07 * hot * (cos(ribF) + cos(ribB)) * round_;
    float thick = 0.52 + 0.3 * min(walk * 0.2, 1.6);
    body += glow(local) * thick;

    float solid = 1.0 - dot(through, vec3(0.3, 0.45, 0.25));
    solid = mix(solid, 1.0, 0.85 * smoothstep(0.0, 0.5, hot));
    solid = max(solid, disc * (1.0 - smoothstep(0.02, 0.2, hot)));
    float slope = sqrt(1.0 + dq * dq / (4.0 * max(q0, 1e-4)));
    float aa = clamp((r0 - abs(x)) / slope / px + 0.5, 0.0, 1.0) * clamp((1.0 - s) * tall / px, 0.0, 1.0);
    aa *= 1.0 - hood;
    halo *= 1.0 - aa * 0.75;
    light = mix(light, body, aa);
    cover = mix(cover, solid, aa);
  }

  vec3 c = light + halo * (1.0 - hood) ;
  c = 1.0 - exp(-c * 1.55);
  c = pow(c, vec3(1.0 / 2.2));
  float a = clamp(max(cover, max(c.r, max(c.g, c.b))), 0.0, 1.0);
  c += (grain(gl_FragCoord.xy) - 0.5) / 160.0 * smoothstep(0.0, 0.03, a);
  paint = vec4(clamp(c, vec3(0.0), vec3(a)), a);
}`;
