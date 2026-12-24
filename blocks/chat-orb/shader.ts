export const vertex = `
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`;

/*
 * A ball of dark glass with two thin veils of light inside. Each veil is a folded surface; the
 * light it gives is added up along the line of sight, so it is faint where you look through it
 * and bright where it turns away from you. That is what draws the folds.
 */
export const fragment = `
precision highp float;
uniform vec2 uSize;
uniform float uReach;   // half the picture, in radii of the ball
uniform float uFlow;    // clock of the folds
uniform float uSpin;    // turn of the veils
uniform float uTwist;   // how far they are wound up
uniform float uWave;    // 0 folded veil, 1 travelling wave
uniform float uPulse;   // one beat per spoken word
uniform float uBright;
uniform vec2 uLight;    // where the light comes from
uniform vec3 uHits[5];  // direction, age, strength of a tap on the glass
uniform vec3 uDeep;
uniform vec3 uMid;
uniform vec3 uPale;
uniform vec3 uTint;

const float PI = 3.14159265;
const int STEPS = 42;

mat2 turn(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

float veil(vec3 p, float k) {
  p.xz = turn(uSpin + k * 1.9 + uTwist * p.y) * p.xz;
  float t = uFlow + k * 2.4;
  float fold = p.x * 0.86 - p.y * 0.38 - 0.34
    + 0.40 * sin(p.y * 2.3 + t * 0.9 + k)
    + 0.20 * sin(p.z * 2.9 - t * 0.7 + p.y * 1.7)
    + 0.07 * sin(p.y * 6.1 + p.z * 4.3 + t * 1.3);
  float a = 0.10 + 0.30 * uPulse;
  float wave = p.y
    + a * (1.0 + 0.6 * k) * sin(p.x * (4.2 + k * 1.6) - t * 2.6)
    + 0.10 * sin(p.z * 3.2 + t)
    + a * 0.5 * sin(p.x * 8.4 + p.z * 2.0 + t * 1.7);
  return mix(fold, wave, uWave);
}

void main() {
  vec2 p = (gl_FragCoord.xy / uSize - 0.5) * 2.0 * uReach;
  float ang = atan(p.y, p.x);
  float skin = 1.0 + 0.012 * uPulse * sin(ang * 3.0 + uFlow * 2.0);
  float shake = 0.0;
  for (int i = 0; i < 5; i++) {
    float d = abs(mod(ang - uHits[i].x + PI, 2.0 * PI) - PI);
    float age = uHits[i].y;
    float front = smoothstep(0.0, 0.5, age * 5.2 - d + 0.5);
    shake += uHits[i].z * front * exp(-age * 2.6 - d * 0.55) * sin(d * 9.0 - age * 17.0);
  }
  skin += shake * 0.034;
  vec2 q = p / skin;
  float r = length(q);
  vec2 dir = q / max(r, 0.001);
  float facing = pow(0.5 + 0.5 * dot(dir, uLight), 1.7);
  vec3 col = vec3(0.0);
  float px = 2.0 * uReach / uSize.x;

  if (r < 1.0) {
    float h = sqrt(1.0 - r * r);
    float ds = 2.0 * h / float(STEPS);
    for (int v = 0; v < 3; v++) {
      float k = float(v);
      float eps = 0.0035 + 0.003 * k;
      vec3 at = vec3(q, h);
      at.xy += shake * 0.05 * q;
      float last = veil(at, k);
      float sum = 0.0;
      float hue = 0.0;
      for (int i = 0; i < STEPS; i++) {
        at.z -= ds;
        float now = veil(at, k);
        float slope = now - last;
        float lit = abs(slope) < 0.002
          ? eps / (now * now + eps * eps) * ds
          : (atan(now / eps) - atan(last / eps)) / slope * ds;
        // The veil thins out towards the middle and on the side away from the light.
        float shell = smoothstep(0.12, 1.0, dot(at, at));
        float side = 0.10 + 1.15 * smoothstep(-0.55, 0.85, dot(at.xy, uLight));
        lit *= mix(shell * side, 0.35 + 0.5 * shell, uWave * 0.8);
        sum += lit;
        hue += lit * (0.5 + 0.5 * sin(at.y * 2.6 + at.z * 1.8 + k * 2.0));
        last = now;
      }
      hue /= max(sum, 0.001);
      sum *= 0.21 - 0.055 * k;
      vec3 tone = mix(uMid, uTint, smoothstep(0.3, 0.75, hue));
      col += tone * sum + uPale * sum * sum * 0.42;
    }
    // Light caught in the glass near the edge.
    col += uMid * pow(r, 9.0) * (0.06 + 0.55 * facing);
    col += uDeep * pow(r, 3.0) * 0.35 * facing;
  }

  float edge = abs(r - 1.0);
  float line = smoothstep(0.010 + px, 0.0, edge) * (0.30 + 1.25 * facing);
  float bloom = exp(-edge * 26.0) * (0.12 + 0.75 * facing);
  col += mix(uMid, uPale, facing) * line + uMid * bloom * 0.8;

  // The room around it.
  if (r > 0.98) {
    float out1 = exp(-(r - 1.0) * 3.4) * (0.10 + 0.55 * facing);
    vec2 c = p - uLight * 0.95;
    float out2 = exp(-dot(c, c) * 0.62) * 0.42;
    float fade = 1.0 - smoothstep(uReach * 0.55, uReach * 0.98, length(p));
    col += (uDeep * 1.1 * out2 + mix(uDeep, uMid, 0.35) * out1) * fade * (1.0 + 0.5 * uPulse);
  }

  col = 1.0 - exp(-col * uBright * 1.25);
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  col = max(col + grain / 255.0, 0.0);
  float glass = (1.0 - smoothstep(1.0 - px, 1.0 + px, r)) * 0.55;
  float alpha = max(max(col.r, max(col.g, col.b)), glass);
  gl_FragColor = vec4(col, alpha);
}
`;
