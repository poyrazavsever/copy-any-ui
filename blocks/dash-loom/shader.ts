// The cloth, thread by thread. Every pixel asks which warp it sits on, which pick crosses there and
// which of the two is on top. Lengths are in CSS pixels, y runs down.

export const vertex = `attribute vec2 at; void main() { gl_Position = vec4(at, 0.0, 1.0); }`;

export const fragment = `
precision highp float;
uniform sampler2D u_picks;   // 5 people wide, 400 picks tall, red holds project + 1
uniform vec2 u_size;
uniform float u_sharp;
uniform float u_pad;         // bare warp above the cloth
uniform float u_row;         // height of a pick
uniform float u_gap;         // slit between two people
uniform float u_ends;        // warp threads per person
uniform float u_top;         // pick at the top edge, scrolls from week to week
uniform float u_week;        // the week being woven
uniform float u_lay[5];      // how far the shuttle is through each day
uniform float u_beat[5];     // how loose the fresh picks still lie
uniform vec4 u_fresh;        // person, first pick, last pick, progress of hours just added
uniform float u_lift[5];
uniform float u_dim;
uniform vec3 u_yarn[5];
uniform vec3 u_warp;
uniform vec3 u_page;

float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }

float liftOf(float p) {
  float v = 0.0;
  for (int i = 0; i < 5; i++) if (abs(p - float(i)) < 0.5) v = u_lift[i];
  return v;
}

vec3 yarnOf(float p) {
  vec3 c = u_warp;
  for (int i = 0; i < 5; i++) if (abs(p - float(i)) < 0.5) c = u_yarn[i];
  return c;
}

/** Row in the table for a height on the cloth. Fresh picks lie a little apart until the reed beats them in. */
float settle(float y) {
  float base = u_week * 100.0;
  float local = y - base;
  if (local < 0.0 || local >= 92.0) return y;
  float day = floor(local / 18.0);
  float loose = 0.0;
  for (int i = 0; i < 5; i++) if (abs(day - float(i)) < 0.5) loose = u_beat[i];
  float inDay = local - day * 18.0;
  return base + day * 18.0 + inDay / (1.0 + loose * 0.11);
}

/** Project of the pick at this row, or -1 where the warp is bare. xn is 0 to 1 across the person. */
float pickAt(float row, float person, float xn) {
  if (row < 0.0 || row > 399.0) return -1.0;
  float p = floor(texture2D(u_picks, vec2((person + 0.5) / 5.0, (row + 0.5) / 400.0)).r * 255.0 + 0.5) - 1.0;
  if (p < 0.0) return -1.0;
  float local = row - u_week * 100.0;
  if (local >= 0.0 && local < 92.0) {
    float day = floor(local / 18.0);
    float far = 1.0;
    for (int i = 0; i < 5; i++) if (abs(day - float(i)) < 0.5) far = u_lay[i];
    float across = (person + xn) / 5.0;
    if (mod(day, 2.0) > 0.5) across = 1.0 - across;
    if (across > far * 1.12 - mod(local, 18.0) * 0.007) return -1.0;
    if (abs(person - u_fresh.x) < 0.5 && row >= u_fresh.y && row <= u_fresh.z) {
      float turn = mod(row, 2.0) > 0.5 ? xn : 1.0 - xn;
      float n = u_fresh.z - u_fresh.y + 1.0;
      if (turn > clamp(u_fresh.w * n - (row - u_fresh.y), 0.0, 1.0)) return -1.0;
    }
  }
  return p;
}

/** Ink of one strand of wool: v runs -0.5 to 0.5 over its thickness, x along it in pixels. */
vec3 strand(vec3 c, float v, float x, float row, float person) {
  float round = sqrt(max(0.0, 1.0 - 3.5 * v * v));
  float ply = sin(x * 1.15 + v * 5.4 + hash(vec2(row, person)) * 6.28);
  float hair = hash(vec2(floor(x * 0.7), row * 7.0 + floor(v * 5.0)));
  float light = 0.58 + 0.44 * round - v * 0.2 + ply * 0.055 * round + (hair - 0.5) * 0.09;
  light *= 0.95 + 0.1 * hash(vec2(row, person + 9.0));
  return c * light + pow(round, 6.0) * max(0.0, -v + 0.1) * 0.1;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, u_size.y * u_sharp - gl_FragCoord.y) / u_sharp;
  float wide = (u_size.x - 4.0 * u_gap) / 5.0;
  float person = floor(p.x / (wide + u_gap));
  float lx = p.x - person * (wide + u_gap);
  if (lx > wide || person > 4.0) { gl_FragColor = vec4(0.0); return; }
  float xn = lx / wide;
  float pitch = wide / u_ends;
  float end = floor(lx / pitch);
  float wv = fract(lx / pitch) - 0.5;
  float y = settle((p.y - u_pad) / u_row + u_top);
  float row = floor(y);
  float v = fract(y) - 0.5;
  float fine = 1.4 / (pitch * u_sharp);

  // Bare warp.
  float body = 1.0 - smoothstep(0.27 - fine, 0.27 + fine, abs(wv));
  float barrel = sqrt(max(0.0, 1.0 - 11.0 * wv * wv));
  vec3 warp = u_warp * (0.7 + 0.32 * barrel + 0.05 * sin(p.y * 1.6 + wv * 6.0));
  vec3 colour = warp;
  float cover = body;

  // Weft, three over and one under, turning the other way for every second person.
  float hand = mod(person, 2.0) > 0.5 ? -1.0 : 1.0;
  float pick = pickAt(row, person, xn);
  float up = pick < 0.0 ? 0.0 : liftOf(pick);
  if (pick >= 0.0) {
    vec3 c = strand(yarnOf(pick), v, lx, row, person);
    float phase = mod(lx / pitch * hand + row, 4.0);
    float near = abs(phase - 0.5);
    near = min(near, 4.0 - near);
    c *= 0.68 + 0.32 * smoothstep(0.35, 1.25, near);
    // Where the warp comes over it shows as a short stitch.
    vec2 stitch = vec2(wv / 0.31, v / 0.56);
    float over = near < 0.5 ? 1.0 - smoothstep(0.8, 1.05, length(stitch)) : 0.0;
    vec3 top = u_warp * (0.74 + 0.36 * sqrt(max(0.0, 1.0 - dot(stitch, stitch) * 0.8)) - v * 0.14);
    top = mix(top, yarnOf(pick), 0.42);
    c = mix(c, top, over);
    float grey = dot(c, vec3(0.3, 0.55, 0.15));
    c = mix(c, mix(vec3(grey), u_page, 0.74), u_dim * 0.86 * (1.0 - up));
    // A lifted pick has left the cloth: only the warp stays behind.
    float gone = up * smoothstep(0.0, 0.16, xn) * smoothstep(1.0, 0.84, xn);
    colour = mix(c, warp * 0.94, gone);
    cover = mix(1.0, body, gone);
    // The turn at the edge of each person is round.
    float edge = min(lx, wide - lx);
    float bend = u_row * 0.5 * (1.0 - sqrt(max(0.0, 1.0 - 4.0 * v * v)));
    cover *= smoothstep(bend - 0.6, bend + 0.6, edge + 0.3);
  }

  // Lifted yarn hangs above the cloth in a shallow arc and throws a shadow on it.
  float arc = pow(max(0.0, sin(3.14159 * xn)), 0.55);
  float shade = 0.0;
  vec4 high = vec4(0.0);
  for (int i = 0; i < 5; i++) {
    float l = u_lift[i];
    if (l < 0.01) continue;
    float rise = l * arc * 9.0 / u_row;
    float ys = y + rise * 0.1 - 0.9 * l * arc;
    float sp = pickAt(floor(ys), person, clamp(xn - 0.02, 0.0, 1.0));
    if (abs(sp - float(i)) < 0.5) shade = max(shade, l * arc);
    float yy = y + rise;
    float r = floor(yy);
    if (abs(pickAt(r, person, xn) - float(i)) < 0.5) {
      float vv = fract(yy) - 0.5;
      vec3 c = strand(u_yarn[i], vv, lx, r, person) * (1.03 + 0.07 * l);
      float edge = min(lx, wide - lx);
      float bend = u_row * 0.5 * (1.0 - sqrt(max(0.0, 1.0 - 4.0 * vv * vv)));
      high = vec4(c, smoothstep(0.02, 0.2, l) * smoothstep(bend - 0.6, bend + 0.6, edge + 0.3));
    }
  }
  colour *= 1.0 - 0.34 * shade;
  float alpha = max(cover, shade * 0.2);
  colour = mix(vec3(0.05, 0.1, 0.09), colour, cover / max(alpha, 0.001));

  // The warp runs out into nothing above and below.
  float out1 = smoothstep(0.0, u_pad, p.y) ;
  float out2 = smoothstep(0.0, u_pad, u_size.y - p.y);
  alpha *= out1 * out2;
  float a = high.a + alpha * (1.0 - high.a);
  gl_FragColor = vec4(high.rgb * high.a + colour * alpha * (1.0 - high.a), a);
}
`;
