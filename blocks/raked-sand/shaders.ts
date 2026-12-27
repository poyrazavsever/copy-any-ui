export const cover = `#version 300 es
void main() {
  gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4.0 - 1.0, 0.0, 1.0);
}`;

/* Heights are CSS pixels, y points down. The light is low and comes from the upper left. */
const common = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform vec2 size;
uniform float ratio;
const vec3 LIGHT = normalize(vec3(-0.56, -0.78, 0.74));

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
vec2 place() { return vec2(gl_FragCoord.x, size.y * ratio - gl_FragCoord.y) / ratio; }
`;

const stones = `
uniform vec4 stone[3];   // x, y, radius, seed
uniform float rings[3];

/** Distance from the middle of a stone, 1 at its uneven outline. */
float outline(int i, vec2 p) {
  vec2 q = (p - stone[i].xy) / stone[i].z;
  float a = atan(q.y, q.x), s = stone[i].w;
  float r = 1.0 + 0.055 * sin(2.0 * a + s) + 0.04 * sin(3.0 * a + s * 2.3) + 0.018 * sin(7.0 * a + s * 3.1);
  return length(q) / r;
}
float dome(float d, float r) { return r * 0.62 * pow(max(0.0, 1.0 - d * d * d), 0.5); }
`;

/** Everything that never changes: height, shadow of the stones, their contact shade, stone mask. */
export const ground = `${common}${stones}
uniform sampler2D flow, word, still;
uniform float flowCell, wordCell, stillCell, pitch, depth, groove, tine;
out vec4 color;

vec4 weights(float t) {
  float t2 = t * t, t3 = t2 * t;
  return vec4(1.0 - 3.0 * t + 3.0 * t2 - t3, 4.0 - 6.0 * t2 + 3.0 * t3, 1.0 + 3.0 * t + 3.0 * t2 - 3.0 * t3, t3) / 6.0;
}
float smoothRead(sampler2D map, vec2 at) {
  ivec2 top = textureSize(map, 0) - 1;
  vec2 i = floor(at);
  vec4 wx = weights(at.x - i.x), wy = weights(at.y - i.y);
  float sum = 0.0;
  for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++)
    sum += texelFetch(map, clamp(ivec2(i) + ivec2(x, y) - 1, ivec2(0), top), 0).r * wx[x] * wy[y];
  return sum;
}
float line(vec2 p) { return smoothRead(flow, p / flowCell); }

void main() {
  vec2 p = place();
  float h = 0.0, shade = 1.0, near = 0.0, mask = 0.0;

  float f = line(p);
  vec2 g = vec2(line(p + vec2(2, 0)) - line(p - vec2(2, 0)), line(p + vec2(0, 2)) - line(p - vec2(0, 2))) / 4.0;
  float steep = length(g);
  // tight lines are shallower, still water has none
  float strength = smoothstep(0.12, 0.5, steep) / max(1.0, steep * 0.9);
  strength *= 1.0 - smoothstep(1.7, 2.7, steep);
  h = -cos(f / pitch * 6.28318) * groove * strength;
  // one clean groove runs round the smooth sand of the texts
  float rim = smoothRead(still, p / stillCell - 0.5);
  float border = -cos(min(abs(rim) / pitch, 0.5) * 6.28318) * groove;
  h = mix(h, rim < 0.0 ? border * smoothstep(-pitch, -pitch * 0.3, rim) : border, smoothstep(pitch * 0.62, pitch * 0.42, rim));

  for (int i = 0; i < 3; i++) {
    float r = stone[i].z;
    float d = length(p - stone[i].xy) - r;
    float reach = rings[i] * pitch;
    // rings that end in a groove, where the flowing lines begin
    float ring = -cos((d - reach) / pitch * 6.28318) * groove;
    h = mix(h, ring, smoothstep(reach + 1.0, reach - 3.0, d));
    float o = outline(i, p);
    float away = (o - 1.0) * r;
    h *= smoothstep(0.0, 7.0, away);
    near = max(near, exp(-max(0.0, away) / (4.0 + r * 0.09)));
    mask = max(mask, smoothstep(0.75, -0.75, away * ratio));
    // shadow: walk towards the light and see how close the stone comes to the ray
    if (length(p - stone[i].xy) < r * 3.2) {
      float free = 1.0;
      vec2 to = LIGHT.xy / length(LIGHT.xy);
      float climb = LIGHT.z / length(LIGHT.xy) * 0.72;
      for (int k = 1; k < 22; k++) {
        float t = float(k) / 21.0 * r * 2.4;
        float over = t * climb - dome(outline(i, p + to * t), r);
        free = min(free, 0.5 + over / (2.0 + t * 0.22));
      }
      shade = min(shade, clamp(free, 0.0, 1.0));
    }
  }

  float w = smoothRead(word, p / wordCell - 0.5);
  float cut = smoothstep(1.0, -tine, w);
  float bank = exp(-pow((w - tine * 0.66) / (tine * 0.72), 2.0));
  h = mix(h, 0.0, smoothstep(tine * 2.0, tine * 0.66, w)) - depth * cut + depth * 0.34 * bank;
  color = vec4(h, shade, near, mask);
}`;

/** The stones, drawn once. */
export const rock = `${common}${stones}
uniform vec3 basalt, sand;
out vec4 color;

float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.1; a *= 0.5; }
  return s;
}
float rise(int i, vec2 p) {
  float r = stone[i].z, d = outline(i, p);
  vec2 q = (p - stone[i].xy) / r * 1.9 + stone[i].w * 3.0;
  float chips = abs(fbm(q * 0.8) - 0.5) * 2.0;
  return dome(min(d, 1.0), r) * (0.86 + 0.42 * chips) + r * 0.07 * fbm(q * 3.0) + 0.5 * fbm(p * 0.45);
}
void main() {
  vec2 p = place();
  color = vec4(0);
  for (int i = 0; i < 3; i++) {
    float d = outline(i, p);
    if (d > 1.06) continue;
    float e = max(0.7, stone[i].z * 0.012);
    float h = rise(i, p);
    vec3 n = normalize(vec3(h - rise(i, p + vec2(e, 0)), h - rise(i, p + vec2(0, e)), e));
    float lit = max(0.0, dot(n, LIGHT));
    float sky = 0.5 + 0.5 * n.z;
    float grain = noise(p * 1.7) * 0.6 + hash(floor(p * 2.0)) * 0.4;
    vec3 c = basalt * (0.34 + 0.46 * sky * sky + 1.75 * lit * lit) * (0.86 + 0.28 * grain);
    // light thrown back by the sand on the flanks
    c += sand * 0.085 * pow(1.0 - n.z, 1.5) * (0.4 + max(0.0, dot(n.xy, normalize(vec2(0.6, 0.7)))));
    c += vec3(0.16, 0.15, 0.16) * pow(max(0.0, dot(n, normalize(LIGHT + vec3(0, 0, 1)))), 26.0) * 0.55;
    color = vec4(c, 1);
  }
}`;

export const picture = `${common}
uniform sampler2D ground, marks, rock;
uniform vec3 sand, light, shade;
out vec4 color;

float heightAt(vec2 uv) {
  vec4 mark = texture(marks, uv);
  return mix(texture(ground, uv).r, mark.r, smoothstep(0.0, 1.0, mark.g));
}
void main() {
  vec2 uv = gl_FragCoord.xy / (size * ratio);
  vec2 e = 1.0 / size * max(0.75, 1.0 / ratio);
  vec2 p = place();
  float h = heightAt(uv);
  float dx = heightAt(uv + vec2(e.x, 0)) - heightAt(uv - vec2(e.x, 0));
  float dy = heightAt(uv - vec2(0, e.y)) - heightAt(uv + vec2(0, e.y));
  vec2 slope = vec2(dx, dy) / (2.0 * e * size);
  // single grains and slow unevenness
  float grain = hash(floor(p * min(ratio, 1.6)) + 3.0);
  vec2 rough = vec2(noise(p * 0.9 + 11.0), noise(p * 0.9 + 47.0)) - 0.5;
  float wide = noise(p * 0.006) - 0.5;
  slope += rough * 0.115 + (grain - 0.5) * 0.05;

  vec3 n = normalize(vec3(-slope, 1.0));
  vec4 base = texture(ground, uv);
  float lit = max(0.0, dot(n, LIGHT)) / LIGHT.z * base.g;
  float low = clamp(0.5 - h * 0.14, 0.0, 1.0);
  float day = lit * (1.0 - 0.3 * low) + 0.15;
  vec3 c = mix(shade, sand, smoothstep(0.0, 1.0, day));
  c = mix(c, light, smoothstep(0.92, 1.5, day + wide * 0.1));
  c *= 1.0 + (grain - 0.5) * 0.07 + wide * 0.045;
  c *= 1.0 - base.b * 0.5;
  // damp sand shows where the letters are cut deep
  c *= 1.0 - 0.2 * smoothstep(-1.8, -3.4, h);
  // the light falls off away from its corner
  c *= 1.03 - 0.13 * smoothstep(0.1, 1.2, dot(p / size, vec2(0.42, 0.62)));
  vec4 stone = texture(rock, uv);
  c = mix(c, stone.rgb / max(0.001, stone.a), base.a * step(0.5, stone.a));
  color = vec4(c, 1);
}`;

/** Seven tines: a groove at every whole number across the rake and a ridge between two. */
export const rakeVertex = `#version 300 es
in vec4 at;
uniform vec2 size;
out float across, set;
void main() {
  across = at.z;
  set = at.w;
  gl_Position = vec4(at.x / size.x * 2.0 - 1.0, 1.0 - at.y / size.y * 2.0, 0.0, 1.0);
}`;
export const rakeFragment = `#version 300 es
precision highp float;
in float across, set;
uniform float groove, hold;
out vec4 color;
void main() {
  float out_ = max(0.0, abs(across) - 3.5);
  float h = -cos(across * 6.28318) * groove;
  // sand pushed aside lies as a low bank on both sides
  h = mix(h, groove * 1.35 * exp(-out_ * out_ * 9.0), step(3.5, abs(across)));
  float edge = 1.0 - smoothstep(0.35, 0.95, out_);
  // the tines sink in over the first few steps
  edge *= smoothstep(0.0, 1.0, set);
  color = vec4(h * edge, hold * edge, 0, edge);
}`;

/** Wind: marks lose their edges, then the old lines come through, in patches. */
export const wind = `${common}
uniform sampler2D marks;
uniform float dt, gust;
out vec4 color;
void main() {
  vec2 uv = gl_FragCoord.xy / (size * ratio), e = 1.4 / (size * ratio);
  vec4 m = texture(marks, uv);
  float soft = (texture(marks, uv + vec2(e.x, 0)).r + texture(marks, uv - vec2(e.x, 0)).r +
                texture(marks, uv + vec2(0, e.y)).r + texture(marks, uv - vec2(0, e.y)).r) * 0.25;
  float patchy = 0.55 + 0.9 * noise(place() * 0.011);
  float left = max(0.0, m.g - dt * patchy * gust);
  color = vec4(mix(m.r, soft, dt * smoothstep(1.15, 0.5, m.g) * 0.5), left, 0, 1);
}`;
