/*
 * The room, worked out for every pixel: which plane we look at, and from there back along the
 * sunlight to the glass it came through. Sixteen rays spread over the disc of the sun make the
 * picture softer the further the light has travelled.
 */

export const vertex = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

export const fragment = `#version 300 es
precision highp float;
precision highp sampler2D;
out vec4 color;

uniform vec2 size;      // CSS pixels
uniform float ratio;    // canvas pixels per CSS pixel
uniform float zoom;
uniform vec2 eye;
uniform float stand, side, back, near, sill, stage;
uniform vec2 chair;
uniform vec3 sun;
uniform vec3 wall, ground, wood, lead;
uniform sampler2D window; // the glass
uniform sampler2D light;  // the same as light on a wall
uniform sampler2D map;
uniform sampler2D glow;

const float WIDE = 3.0, TALL = 4.6, DEEP = ${"0.34"}, STEP = 0.26;
const float SPREAD = 0.017;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float swell(vec2 p) { return noise(p) * 0.65 + noise(p * 2.3 + 7.0) * 0.35; }

// Old rolled glass is never flat: every pane bends the light its own way.
vec2 ripple(vec2 uv, float id) {
  vec2 p = uv * vec2(WIDE, TALL);
  vec2 q = p * vec2(5.5, 2.6) + id * 3.7;
  return vec2(swell(q) - 0.5, swell(q + 31.0) - 0.5);
}
float pane(vec2 uv) { return floor(textureLod(map, vec2(uv.x, 1.0 - uv.y), 0.0).r * 255.0 + 0.5); }
float lit(float id) { return texelFetch(glow, ivec2(int(id), 0), 0).r; }

// The chair: eight bars of dark wood, a little turned.
const float TURN = 0.62;
vec3 toChair(vec3 p) {
  p -= vec3(chair.x, STEP, chair.y);
  float c = cos(TURN), s = sin(TURN);
  return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);
}
vec3 turnChair(vec3 d) {
  float c = cos(TURN), s = sin(TURN);
  return vec3(c * d.x + s * d.z, d.y, -s * d.x + c * d.z);
}
const vec3 LOW[8] = vec3[8](
  vec3(-0.232, 0.0, -0.232), vec3(0.198, 0.0, -0.232), vec3(-0.232, 0.0, 0.218), vec3(0.198, 0.0, 0.218),
  vec3(-0.25, 0.44, -0.25), vec3(-0.232, 0.76, 0.222), vec3(-0.215, 0.2, 0.228), vec3(-0.215, 0.2, -0.222));
const vec3 HIGH[8] = vec3[8](
  vec3(-0.198, 0.44, -0.198), vec3(0.232, 0.44, -0.198), vec3(-0.198, 0.92, 0.252), vec3(0.232, 0.92, 0.252),
  vec3(0.25, 0.475, 0.255), vec3(0.232, 0.94, 0.248), vec3(0.215, 0.225, 0.242), vec3(0.215, 0.225, -0.208));
// Distance along the ray in w, or 1e4 beside the chair; the side that was hit in xyz.
vec4 hitChair(vec3 ro, vec3 rd) {
  vec3 o = toChair(ro), d = turnChair(rd), inv = 1.0 / (d + vec3(1e-5));
  vec4 best = vec4(0.0, 0.0, 0.0, 1e4);
  for (int i = 0; i < 8; i++) {
    vec3 a = (LOW[i] - o) * inv, b = (HIGH[i] - o) * inv;
    vec3 mn = min(a, b), mx = max(a, b);
    float t0 = max(mn.x, max(mn.y, mn.z)), t1 = min(mx.x, min(mx.y, mx.z));
    if (t1 > max(t0, 0.0) && t0 > 0.0 && t0 < best.w) best = vec4(step(vec3(t0), mn) * -sign(inv), t0);
  }
  return best;
}
bool nearChair(vec3 ro, vec3 rd) {
  vec3 to = ro - vec3(chair.x, STEP + 0.47, chair.y);
  float along = max(0.0, dot(-to, rd));
  return length(to + rd * along) < 0.64;
}

vec3 through(vec2 uv, float blur) {
  float id = pane(uv);
  vec2 bend = ripple(uv, id);
  // The further the light goes on, the more the bend shows.
  vec2 q = uv + bend * vec2(0.03, 0.02) * min(1.0, blur * 16.0);
  float level = log2(max(1.0, blur / WIDE * float(textureSize(light, 0).x) * 0.8));
  vec4 g = textureLod(light, vec2(q.x, 1.0 - q.y), level);
  vec3 c = g.rgb;
  // Light gathers where the glass is thick.
  float gather = 1.0 + (bend.x - bend.y) * 0.5 * min(1.0, blur * 16.0);
  c = c * gather + lit(id) * (0.4 + c * 0.5);
  return c;
}

// 1 inside the frame, 0 outside, with an edge as soft as the light has become.
float within(vec2 w, float soft) {
  vec2 e = vec2(soft) / vec2(WIDE, TALL);
  vec2 k = smoothstep(-e, e, w) * smoothstep(-e, e, 1.0 - w);
  return k.x * k.y;
}

// What the sun lays on a point: colour in rgb, how much of it in a, how much the chair keeps in dark.
vec4 sunlight(vec3 p, vec3 n, int rays, out float dark) {
  vec3 a = normalize(cross(sun, vec3(0.0, 1.0, 0.0))), b = cross(a, sun);
  vec4 sum = vec4(0.0);
  dark = 0.0;
  bool shaded = nearChair(p, sun);
  float open = step(0.002, dot(n, sun));
  for (int i = 0; i < rays; i++) {
    float r = sqrt((float(i) + 0.5) / float(rays)), t = float(i) * 2.39996;
    vec3 s = normalize(sun + (a * cos(t) + b * sin(t)) * r * SPREAD);
    float inner = (side - p.x) / s.x, outer = (side + DEEP - p.x) / s.x;
    vec3 q = p + s * inner, g = p + s * outer;
    float seen = open * (inner > 0.0 ? within(vec2(1.0 - (q.z - near) / WIDE, (q.y - sill) / TALL), max(0.004, inner * SPREAD * 0.4)) : 1.0);
    vec2 uv = vec2(1.0 - (g.z - near) / WIDE, (g.y - sill) / TALL);
    seen *= within(uv, outer * SPREAD * 0.4);
    if (p.z < stage && s.z > 0.0) seen *= step(STEP, p.y + s.y * (stage - p.z) / s.z);
    if (shaded && seen > 0.0 && hitChair(p + s * 0.01, s).w < 9e3) {
      dark += seen;
      seen = 0.0;
    }
    if (seen > 0.0) sum += vec4(through(uv, outer * SPREAD * 0.5), 1.0) * seen;
  }
  dark /= float(rays);
  return sum / float(rays);
}

float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

// White paint under coloured light. The light is never so deep that dark words on it get lost.
vec3 paint(vec3 base, vec4 l, float strength) {
  vec3 c = l.rgb / max(l.a, 1e-4);
  float low = luma(c);
  c = mix(c, vec3(1.0), clamp((0.2 - low) / (1.0 - low), 0.0, 1.0));
  c = min(c * 1.04, vec3(1.0));
  return mix(base, c, l.a * strength);
}

vec3 warmth() { return mix(vec3(1.0, 0.93, 0.84), vec3(1.0), smoothstep(0.1, 0.5, sun.y)); }

vec3 glassSeen(vec3 p, vec3 rd) {
  vec2 uv = vec2(1.0 - (p.z - near) / WIDE, (p.y - sill) / TALL);
  float id = pane(uv);
  vec2 bend = ripple(uv, id);
  // One pixel covers more glass sideways than upwards, because we look along the wall.
  float turn = p.z * p.z / (side * zoom * ratio * WIDE);
  float level = max(0.0, log2(p.z / (zoom * ratio * WIDE) * float(textureSize(window, 0).x)));
  vec3 c = vec3(0.0);
  for (int i = 0; i < 4; i++)
    c += textureLod(window, vec2(uv.x + (float(i) - 1.5) * 0.25 * turn, 1.0 - uv.y), level).rgb * 0.25;
  float clear = smoothstep(0.015, 0.09, distance(c, lead));
  float streak = swell(uv * vec2(46.0, 9.0) + id * 5.0) - 0.5;
  float day = 0.98 + 0.42 * uv.y * smoothstep(0.0, 0.5, sun.y) + 0.12 * smoothstep(0.5, 0.0, sun.y);
  float look = max(dot(rd, sun), 0.0);
  float body = day + (bend.x + bend.y) * 0.9 + streak * 0.42 + (hash(vec2(id, 3.0)) - 0.5) * 0.24;
  vec3 seen = c * body + pow(max(c, 0.0), vec3(0.6)) * 0.05;
  seen += (c * 0.8 + 0.25) * (pow(look, 60.0) * 1.2 + pow(look, 8.0) * 0.2);
  seen += lit(id) * (c * 1.5 + 0.5);
  return mix(c, seen * warmth(), clear);
}

struct Hit { vec3 p; vec3 n; int kind; };

Hit trace(vec3 ro, vec3 rd) {
  Hit h = Hit(vec3(0.0), vec3(0.0, 0.0, -1.0), 0);
  float t = 1e3;
  if (rd.z > 0.0) { t = (back - ro.z) / rd.z; h.n = vec3(0.0, 0.0, -1.0); h.kind = 1; }
  if (rd.y < 0.0) {
    float f = (STEP - ro.y) / rd.y;
    if (f > 0.0 && f < t && ro.z + rd.z * f > stage) { t = f; h.n = vec3(0.0, 1.0, 0.0); h.kind = 2; }
    f = -ro.y / rd.y;
    if (f > 0.0 && f < t && ro.z + rd.z * f <= stage) { t = f; h.n = vec3(0.0, 1.0, 0.0); h.kind = 2; }
    if (ro.z < stage && rd.z > 0.0) {
      f = (stage - ro.z) / rd.z;
      float y = ro.y + rd.y * f;
      if (f > 0.0 && f < t && y > 0.0 && y < STEP) { t = f; h.n = vec3(0.0, 0.0, -1.0); h.kind = 4; }
    }
  }
  if (rd.x > 0.0) {
    float f = (side - ro.x) / rd.x;
    if (f < t) {
      vec3 p = ro + rd * f;
      if (p.z > near && p.z < near + WIDE && p.y > sill && p.y < sill + TALL) {
        t = (side + DEEP - ro.x) / rd.x;
        h.n = vec3(-1.0, 0.0, 0.0);
        h.kind = 5;
        float g = rd.z > 0.0 ? (near + WIDE - ro.z) / rd.z : (near - ro.z) / rd.z;
        if (g < t) { t = g; h.n = vec3(0.0, 0.0, -sign(rd.z)); h.kind = 6; }
        g = rd.y > 0.0 ? (sill + TALL - ro.y) / rd.y : (sill - ro.y) / rd.y;
        if (g < t) { t = g; h.n = vec3(0.0, -sign(rd.y), 0.0); h.kind = 6; }
      } else { t = f; h.n = vec3(-1.0, 0.0, 0.0); h.kind = 3; }
    }
  }
  vec4 m = nearChair(ro, rd) ? hitChair(ro, rd) : vec4(0.0, 0.0, 0.0, 1e4);
  if (m.w < t) {
    t = m.w;
    float k = cos(TURN), s = sin(TURN);
    h.n = vec3(k * m.x - s * m.z, m.y, s * m.x + k * m.z);
    h.kind = 7;
  }
  h.p = ro + rd * t;
  return h;
}

// Soft light that has been around the room already.
vec3 still(Hit h) {
  vec3 p = h.p;
  float corner = exp(-(side - p.x) * 0.9), end = exp(-(back - p.z) * 1.1);
  if (h.kind == 1) return wall * (1.0 - 0.13 * corner - 0.10 * exp(-(p.y - STEP) * 1.5));
  if (h.kind == 3) return wall * (0.83 - 0.12 * end - 0.08 * exp(-p.y * 1.4) + 0.03 * smoothstep(9.0, 3.0, p.z));
  if (h.kind == 6) return wall * (0.90 + 0.10 * smoothstep(side, side + DEEP, p.x)) * (h.n.y < 0.0 ? 0.84 : 1.0);
  if (h.kind == 4) return ground * (0.84 - 0.08 * exp(-p.y * 14.0));
  if (h.kind == 7) return wood * (0.8 + 0.9 * max(h.n.y, 0.0) + 0.5 * max(h.n.x, 0.0));
  vec3 g = ground * (1.0 - 0.10 * corner - 0.12 * exp(-(back - p.z) * 1.3));
  if (p.z < stage) g *= 1.0 - 0.16 * exp(-(stage - p.z) * 3.2);
  else {
    vec3 q = toChair(p);
    float under = length(max(abs(q.xz) - 0.17, 0.0));
    g *= 1.0 - 0.34 * exp(-under * under * 42.0);
  }
  return g;
}

vec3 shade(Hit h, vec3 rd, int rays) {
  vec3 c = still(h);
  if (h.kind == 5) c = glassSeen(h.p, rd);
  else {
    float dark;
    vec4 l = sunlight(h.p + h.n * 0.002, h.n, rays, dark);
    c *= 1.0 - 0.62 * dark;
    l.rgb *= warmth();
    if (h.kind == 7) c += l.rgb * 0.34 * max(dot(h.n, sun), 0.0);
    else c = paint(c, l, h.kind == 6 ? 0.88 : 0.96);
  }
  return c;
}

// The far corner of the lit patch tints the air around it.
vec3 spill(vec3 p) {
  vec3 mid = vec3(side, sill + TALL * 0.5, near + WIDE * 0.5);
  float reach = 1e5;
  if (sun.y > 0.0) reach = mid.y / sun.y;
  if (sun.z < 0.0) reach = min(reach, (back - mid.z) / -sun.z);
  vec3 q = mid - sun * reach;
  float d = length((p - q) * vec3(0.7, 1.0, 1.0));
  return textureLod(light, vec2(0.5 + clamp((q.z - p.z) * 0.1, -0.3, 0.3), 0.5 - clamp((p.y - q.y) * 0.12, -0.35, 0.35)), 7.0).rgb
    * exp(-d * d * 0.045);
}

void main() {
  vec2 at = vec2(gl_FragCoord.x / ratio, size.y - gl_FragCoord.y / ratio);
  vec3 ro = vec3(0.0, stand, 0.0);
  vec3 rd = normalize(vec3((at.x - eye.x) / zoom, -(at.y - eye.y) / zoom, 1.0));
  Hit first = trace(ro, rd), h = first;
  vec3 c = vec3(0.0);
  float gloss = 0.0;
  // Once for what we see and, on the polished floor, once more for what it mirrors.
  int turns = h.kind == 2 ? 2 : 1;
  for (int turn = 0; turn < turns; turn++) {
    vec3 seen = shade(h, rd, turn == 0 ? 16 : 5);
    if (turn == 0) {
      c = seen;
      gloss = 0.08 + 0.4 * pow(1.0 - abs(rd.y), 4.0);
      rd = reflect(rd, vec3(0.0, 1.0, 0.0));
      h = trace(h.p + vec3(0.0, 0.003, 0.0), rd);
    } else c = mix(c, c * (0.12 + seen), gloss);
  }
  if (first.kind != 5 && first.kind != 7) c *= mix(vec3(1.0), 0.55 + spill(first.p), 0.10);
  c = clamp(c, 0.0, 1.0);
  c = mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  color = vec4(c + (hash(gl_FragCoord.xy * 0.37) - 0.5) / 255.0, 1.0);
}`;
