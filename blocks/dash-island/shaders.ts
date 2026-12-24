/** The ground: normals and hollows from the baked skin, woods from a small tile, sun from the left. */
export const groundVertex = `#version 300 es
layout(location=0) in vec3 at;
uniform mat4 view;
uniform float rise;
out vec3 world;
out float high;
void main() {
  high = at.y;
  world = vec3(at.x, at.y * rise, at.z);
  gl_Position = view * vec4(world, 1.0);
}`;

export const groundFragment = `#version 300 es
precision highp float;
in vec3 world;
in float high;
uniform sampler2D skin, field, woods;
uniform vec3 sun, eye;
uniform float rise;
out vec4 paint;

const vec2 SIZE = vec2(3.2, 2.0);
float ground(vec2 p) { return texture(field, p / SIZE + 0.5).r * rise; }

void main() {
  vec4 s = texture(skin, world.xz / SIZE + 0.5);
  vec3 n = vec3((s.xy - 0.50196) * 2.0, 0.0);
  n = vec3(n.x, sqrt(max(0.05, 1.0 - dot(n.xy, n.xy))), n.y);
  float steep = 1.0 - n.y;
  vec4 wood = texture(woods, world.xz * 5.6);
  vec4 fine = texture(woods, world.xz * 13.0 + 0.37);
  float cloud = texture(woods, world.xz * 0.42).a * 0.62 + texture(woods, world.xz * 1.9 + 0.2).a * 0.42;

  // Where it is bare: high up, on steep ground, and in a few meadows lower down.
  float bare = smoothstep(0.38, 0.62, high + steep * 0.62 + (cloud - 0.5) * 0.34);
  float meadow = smoothstep(0.55, 0.68, cloud) * smoothstep(0.42, 0.16, steep) * (1.0 - bare);
  float trees = (1.0 - bare) * (1.0 - meadow * 0.85);

  vec3 forest = mix(vec3(0.045, 0.115, 0.032), vec3(0.17, 0.30, 0.085), wood.b * 0.55 + cloud * 0.4);
  vec3 grass = mix(vec3(0.27, 0.40, 0.13), vec3(0.42, 0.50, 0.20), fine.a);
  vec3 rock = mix(vec3(0.36, 0.25, 0.165), vec3(0.62, 0.50, 0.38), fine.a * 0.9 + (wood.a - 0.5) * 0.5);
  rock = mix(rock, vec3(0.80, 0.75, 0.68), smoothstep(0.66, 0.92, high + (cloud - 0.5) * 0.3) * 0.7);
  // Banks in the stone follow the height, a little bent.
  float bank = texture(woods, vec2(world.x * 0.7 + world.z * 0.5, high * 7.0)).a;
  rock *= 0.66 + 0.62 * smoothstep(0.25, 0.75, bank);
  vec3 base = mix(mix(forest, grass, meadow), rock, bare);

  // Dry stream beds, pale high up and dark between the trees.
  float water = smoothstep(0.60, 0.92, s.a);
  base = mix(base, mix(vec3(0.10, 0.17, 0.07), vec3(0.74, 0.68, 0.58), smoothstep(0.2, 0.5, high)), water * 0.42);
  // A rim of shingle.
  base = mix(base, vec3(0.80, 0.78, 0.68), smoothstep(0.013, 0.003, high + (cloud - 0.5) * 0.012) * 0.8);

  vec2 lean = (wood.xy - 0.5) * trees * 2.0 + (fine.xy - 0.5) * (bare * 1.5 + trees * 0.5);
  n = normalize(n + vec3(lean.x, 0.0, lean.y));

  // The mountains throw shade on each other.
  float lit = 1.0;
  vec3 p = world;
  for (int i = 1; i <= 16; i++) {
    float t = float(i) * float(i) * 0.0016 + 0.004;
    vec3 q = p + sun * t;
    lit = min(lit, 1.0 - clamp((ground(q.xz) - q.y) / (t * 0.10 + 0.002), 0.0, 1.0));
  }
  float day = max(0.0, dot(n, sun)) * lit;
  float sky = 0.5 + 0.5 * n.y;
  vec3 light = vec3(1.0, 0.94, 0.82) * day * 2.35 + vec3(0.62, 0.72, 0.80) * sky * s.b * 0.92;
  vec3 c = base * light * mix(0.72, 1.12, s.b);
  // Air between here and the far end.
  c = mix(c, vec3(0.62, 0.66, 0.66), clamp((distance(eye, world) - 2.2) * 0.045, 0.0, 0.22));
  c = c * (1.0 + c * 0.10) / (1.0 + c * 0.42);
  paint = vec4(pow(c, vec3(1.0 / 2.0)), 1.0);
}`;

/** The cut below the coast: earth on banks of stone. */
export const wallVertex = `#version 300 es
layout(location=0) in vec3 at;
layout(location=1) in vec2 out_;
uniform mat4 view;
uniform float slab;
out vec3 world;
out vec2 facing;
out float deep;
void main() {
  deep = at.y;
  facing = out_;
  world = vec3(at.x, -at.y * slab, at.z);
  gl_Position = view * vec4(world, 1.0);
}`;

export const wallFragment = `#version 300 es
precision highp float;
in vec3 world;
in vec2 facing;
in float deep;
uniform sampler2D woods;
uniform vec3 sun;
out vec4 paint;
void main() {
  float wave = texture(woods, vec2((world.x + world.z) * 0.5, 0.3)).a * 0.34;
  float grain = texture(woods, vec2((world.x - world.z) * 3.0, deep * 0.5)).a;
  float d = deep + wave - 0.17;
  vec3 c = mix(vec3(0.23, 0.17, 0.11), vec3(0.45, 0.36, 0.27), smoothstep(0.10, 0.16, d));
  c = mix(c, vec3(0.30, 0.25, 0.21), smoothstep(0.36, 0.39, d));
  c = mix(c, vec3(0.42, 0.38, 0.34), smoothstep(0.60, 0.63, d));
  c *= 0.74 + grain * 0.5;
  float day = max(0.0, dot(normalize(vec3(facing.x, 0.25, facing.y)), sun));
  c *= 0.62 + day * 0.95;
  c *= 1.0 - 0.35 * deep;
  paint = vec4(sqrt(c), 1.0);
}`;

export const shadeVertex = `#version 300 es
layout(location=0) in vec2 at;
uniform mat4 view;
uniform vec3 drop;
out vec2 uv;
void main() {
  uv = at * 0.5 + 0.5;
  gl_Position = view * vec4(at.x * 1.6 + drop.x, drop.y, at.y + drop.z, 1.0);
}`;

export const shadeFragment = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D shade;
out vec4 paint;
void main() {
  float a = 0.0;
  for (int i = 0; i < 9; i++) {
    vec2 o = vec2(float(i % 3) - 1.0, float(i / 3) - 1.0) * vec2(0.013, 0.021);
    a += texture(shade, uv + o).r / 9.0;
  }
  paint = vec4(vec3(0.13, 0.15, 0.15) * a * 0.46, a * 0.46);
}`;

/** The path: a ribbon of even width on the screen, drawn as far as \`shown\`. */
export const pathVertex = `#version 300 es
layout(location=0) in vec3 at;
layout(location=1) in vec3 before;
layout(location=2) in vec3 after;
layout(location=3) in vec2 side;
uniform mat4 view;
uniform vec2 size;
uniform float wide;
out float along;
out float edge;
void main() {
  vec4 p = view * vec4(at, 1.0);
  vec4 a = view * vec4(before, 1.0);
  vec4 b = view * vec4(after, 1.0);
  vec2 d = (b.xy / b.w - a.xy / a.w) * size;
  vec2 n = normalize(vec2(-d.y, d.x) + 1e-6);
  along = side.y;
  edge = side.x;
  p.xy += n * side.x * wide / size * p.w;
  p.z -= 0.012 * p.w;
  gl_Position = p;
}`;

export const pathFragment = `#version 300 es
precision highp float;
in float along;
in float edge;
uniform float shown, wide, faint;
uniform vec3 colour;
out vec4 paint;
void main() {
  if (along > shown) discard;
  float a = clamp((1.0 - abs(edge)) * wide * 0.5, 0.0, 1.0) * faint;
  paint = vec4(colour * a, a);
}`;
