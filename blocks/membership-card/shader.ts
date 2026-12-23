export const vertex = `
attribute vec2 at;
varying vec2 uv;
void main() {
  uv = vec2(at.x, -at.y) * 0.5 + 0.5;
  gl_Position = vec4(at, 0.0, 1.0);
}`;

/*
 * Lights a flat card as brushed metal. The card's rotation comes in as a matrix, so the light stays
 * in the room while the card turns. Space is y-down with z towards the viewer, like CSS.
 * Art texture: red is foil, green is a plain etched line.
 */
export const fragment = `
precision highp float;
varying vec2 uv;
uniform mat3 turn;
uniform float face;
uniform float ratio;
uniform vec2 texel;
uniform vec2 drop;
uniform sampler2D art;
uniform vec3 metalDark;
uniform vec3 metalLight;
uniform vec3 foilDark;
uniform vec3 foilLight;
uniform vec3 glow;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y);
}

/* Highlight of a thread lying along t: brightest where the thread is square to the half vector. */
float sheen(vec3 t, vec3 h, float width) {
  float d = dot(t, h) / width;
  return exp(-d * d);
}

void main() {
  vec2 p = (uv * 2.0 - 1.0) * vec2(1.0, ratio);
  vec2 look = vec2(face > 0.0 ? uv.x : 1.0 - uv.x, uv.y);

  vec2 mask = texture2D(art, look).rg;
  float cut = max(mask.r, mask.g);
  vec2 o = texel * 1.1;
  vec2 slope = vec2(
    dot(texture2D(art, look + vec2(o.x, 0.0)).rg - texture2D(art, look - vec2(o.x, 0.0)).rg, vec2(1.0)),
    dot(texture2D(art, look + vec2(0.0, o.y)).rg - texture2D(art, look - vec2(0.0, o.y)).rg, vec2(1.0)));
  slope.x *= face;

  vec3 at = turn * vec3(p, 0.0);
  vec3 n = normalize(turn * vec3(slope * 0.34, face));
  vec3 eye = normalize(vec3(0.0, 0.0, 6.5) - at);
  vec3 lamp = normalize(vec3(-2.6, -3.4, 4.2) - at);
  vec3 side = normalize(vec3(4.6, 1.6, 3.0) - at);
  vec3 h = normalize(lamp + eye);
  vec3 h2 = normalize(side + eye);

  /* Hairlines: long in x, a fraction of a pixel to a few pixels in y. */
  float hair = noise(vec2(p.x * 2.5, p.y * 210.0)) * 0.55 + noise(vec2(p.x * 7.0, p.y * 480.0)) * 0.45;
  vec3 brush = normalize(turn * vec3(1.0, 0.16, (hair - 0.5) * 0.2));

  vec3 r = reflect(-eye, n);
  float sky = smoothstep(-0.95, 0.85, -r.y * 1.15 - r.x * 0.75 - p.y * 0.2);
  float wide = sheen(brush, h, 0.36);
  float band = sheen(brush, h, 0.075);
  float rim = sheen(brush, h2, 0.13);

  vec3 metal = mix(metalDark, metalLight, sky * 0.42 + wide * 0.34);
  metal *= 0.93 + hair * 0.14;
  metal += metalLight * band * 0.3;
  metal += glow * (rim * 0.16 + 0.12 * smoothstep(0.0, 1.5, p.y));

  /* Foil rings are threads that run round the drop, so their light turns like a spoke. */
  vec2 away = look - drop;
  away.y *= ratio;
  vec2 round2 = normalize(vec2(-away.y, away.x) + 1e-4);
  vec3 thread = normalize(turn * vec3(round2.x * face, round2.y, 0.0));
  float spoke = sheen(thread, h, 0.2);
  float counter = sheen(thread, h2, 0.16);
  vec3 foil = mix(foilDark, foilLight, 0.1 + 0.75 * spoke);
  foil += foilLight * spoke * spoke * 0.3 + glow * counter * 0.45;

  vec3 etched = metal * 0.55;
  float edge = clamp(dot(n.xy, vec2(-0.6, -0.8)) * 0.9, -0.25, 0.4);
  vec3 color = metal;
  color = mix(color, etched, mask.g * 0.8);
  color = mix(color, foil, mask.r);
  color += metalLight * edge * length(slope) * mix(0.9, 0.22, mask.r) * (0.5 + 0.5 * wide);

  /* Polished edge */
  vec2 q = abs(p) - vec2(1.0, ratio) + 0.124;
  float inside = 0.124 - length(max(q, 0.0)) - min(max(q.x, q.y), 0.0);
  color += metalLight * 0.3 * (1.0 - smoothstep(0.0, 0.016, inside));
  color += (hash(gl_FragCoord.xy) - 0.5) / 128.0;
  gl_FragColor = vec4(color, 1.0);
}`;
