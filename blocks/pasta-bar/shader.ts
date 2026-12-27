/** One pair of programs draws everything: the dough, the machine and the shadow on the counter. */

const move = /* glsl */ `#version 300 es
precision highp float;
layout(location=0) in vec3 point;
layout(location=1) in vec3 normal;
layout(location=2) in float dark;
layout(location=3) in vec4 place;  // where, and how much it hangs
layout(location=4) in vec4 spin;   // which way, a quaternion
layout(location=5) in vec4 more;   // where it was cut, tone, twist
vec3 turn(vec4 q, vec3 v){ vec3 t = 2. * cross(q.xyz, v); return v + q.w * t + cross(q.xyz, t); }
void stand(out vec3 p, out vec3 n) {
  p = point; n = normal;
  float d = max(p.z - more.x, 0.);
  if (more.x < -50.) d = p.z;
  float a = more.z * d;
  mat2 r = mat2(cos(a), sin(a), -sin(a), cos(a));
  p.xy = r * p.xy; n.xy = r * n.xy;
  // The side of a screw leans along with its thread.
  n.z -= more.z * (p.x * n.y - p.y * n.x);
  float k = place.w;
  if (abs(k) > .001) {
    float b = k * d; float c = cos(b); float s = sin(b);
    p = vec3(p.x, p.y * c - (1. - c) / k, s / k + p.y * s);
    n = vec3(n.x, n.y * c - n.z * s, n.y * s + n.z * c);
  } else p.z = d;
  p = turn(spin, p) + place.xyz;
  n = normalize(turn(spin, n));
}`;

export const shadeVertex = `${move}
uniform mat4 light;
void main(){ vec3 p, n; stand(p, n); gl_Position = light * vec4(p, 1.); }`;

export const shadeFragment = `#version 300 es
precision mediump float;
void main(){}`;

export const vertex = `${move}
uniform mat4 view;
uniform mat4 light;
out vec3 room; out vec3 face; out vec3 own; out vec4 lit; out vec2 kind;
void main(){
  vec3 n; stand(room, n); face = n; own = point;
  lit = light * vec4(room + n * .012, 1.);
  kind = vec2(dark, more.y);
  gl_Position = view * vec4(room, 1.);
}`;

export const fragment = /* glsl */ `#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 room; in vec3 face; in vec3 own; in vec4 lit; in vec2 kind;
uniform sampler2DShadow shade;
uniform int what;            // 0 dough, 1 die, 2 enamel, 3 steel, 4 counter, 5 inside
uniform vec3 base, wall, table, eye, sun;
uniform vec4 frame;          // the way the machine faces
uniform vec2 holes[19];
uniform int count, opening;
uniform float hole;
out vec4 color;

float hash(vec3 p){ p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x){
  vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
vec3 turn(vec4 q, vec3 v){ vec3 t = 2. * cross(q.xyz, v); return v + q.w * t + cross(q.xyz, t); }

float open(float wide){
  vec3 p = lit.xyz / lit.w * .5 + .5;
  if (p.x < 0. || p.x > 1. || p.y < 0. || p.y > 1.) return 1.;
  float s = 0.;
  for (int i = 0; i < 8; i++) {
    float a = float(i) * 2.4, r = sqrt((float(i) + .5) / 8.) * wide;
    s += texture(shade, vec3(p.xy + r * vec2(cos(a), sin(a)), p.z - .0015));
  }
  return s / 8.;
}

// What a polished surface sees: a pale room, a red counter, one long window.
vec3 around(vec3 r){
  vec3 c = mix(table * .55, wall * mix(.55, 1.05, smoothstep(-.1, .9, r.y)), smoothstep(-.12, .1, r.y));
  float window = smoothstep(.1, .22, r.y) * smoothstep(.95, .8, r.y) * smoothstep(-.95, -.8, r.x) * smoothstep(.02, -.12, r.x);
  float strip = smoothstep(.55, .62, r.x) * smoothstep(.86, .8, r.x);
  return c + window * 1.5 + strip * .8;
}

// Below zero inside the opening of a hole.
float gap(vec2 p){
  float r = length(p), a = atan(p.y, p.x);
  if (opening == 0) return abs(r - hole * .85) - hole * .17;
  if (opening == 1) { a -= r * 4.2; return r - (.05 + .15 * pow(cos(a * 1.5), 8.)) ; }
  if (opening == 2) {
    float slit = abs(atan(p.x, -p.y));
    float lip = .175 + .03 * cos(a * 14.);
    return max(max(r - lip, .07 - r), (.34 - slit) * r);
  }
  return r - hole * .93;
}

void main(){
  vec3 n = normalize(face);
  vec3 v = normalize(eye - room);
  float sunny = max(dot(n, sun), 0.);

  if (what == 4) {
    float s = 1. - open(.011);
    float fade = smoothstep(.0, .5, s);
    color = vec4(base * fade * .52, fade * .52);
    return;
  }

  float s = open(what == 0 ? .0022 : .004);
  vec3 h = normalize(sun + v);
  float edge = pow(1. - max(dot(n, v), 0.), 4.);
  vec3 c;

  if (what == 0) {
    // Bronze leaves the dough rough: fine grain, a few pale specks of semolina.
    float grain = noise(own * 95.), coarse = noise(own * 21. + kind.y * 9.);
    n = normalize(n + (vec3(noise(own * 70.), noise(own * 70. + 7.), noise(own * 70. + 13.)) - .5) * .28);
    float wrap = clamp((dot(n, sun) + .38) / 1.38, 0., 1.);
    float light = wrap * mix(.34, 1., s);
    float sky = .5 + .5 * n.y;
    float hollow = mix(1., .42, kind.x);
    float low = mix(.72, 1., smoothstep(0., .32, room.y));
    vec3 body = base * mix(.93, 1.05, coarse) * mix(.95, 1.04, kind.y);
    vec3 deep = base * vec3(.86, .5, .2);
    c = mix(deep, body, clamp(light * 1.25 * hollow + .12, 0., 1.)) * (.34 + .78 * light + .2 * sky) * mix(.4, 1., hollow) * low;
    c += vec3(1., .9, .6) * .11 * pow(max(dot(n, h), 0.), 18.) * s;
    c += vec3(1., .85, .5) * edge * .1 * sky;
    c = mix(c, vec3(1., .93, .74) * (.5 + .5 * light), smoothstep(.83, .93, grain) * .3);
  } else if (what == 5) {
    c = base * .12;
  } else {
    vec3 r = reflect(-v, n);
    if (what == 1) {
      vec3 axis = turn(frame, vec3(0., 0., 1.));
      bool front = abs(own.z + .04) > .038 && length(own.xy) < .955;
      vec3 out3 = normalize(room - axis * dot(room, axis));
      float rr = length(own.xy);
      vec2 q = own.xy;
      if (own.z < -.05) q = vec2(-q.x, q.y);
      float near = 9.; vec2 p = q;
      for (int i = 0; i < count; i++) { float d = length(q - holes[i]); if (d < near) { near = d; p = q - holes[i]; } }
      float insert = hole * 1.28;
      bool inside = near < insert;
      // Turned on a lathe: the light opens into a fan round each centre.
      vec2 spoke = normalize((inside ? p : q) + 1e-4);
      vec3 along = turn(frame, vec3(-spoke.y, spoke.x, 0.));
      float t = dot(along, h);
      float fan = pow(max(1. - t * t, 0.), inside ? 26. : 44.);
      float lines = .5 + .5 * sin((inside ? near * 420. : rr * 260.));
      lines = mix(.5, lines, smoothstep(1.4, .5, fwidth((inside ? near * 420. : rr * 260.))));
      vec3 metal = base * (front ? (inside ? 1.08 : .86) : 1.);
      c = metal * mix(.34, .74, s) * (.75 + .5 * dot(n, vec3(0., 1., 0.)) * .5 + .5) ;
      c += metal * around(r) * (front ? .28 : .7);
      if (front) {
        c += vec3(1., .82, .55) * fan * (inside ? .7 : .62) * mix(.35, 1., s);
        c *= .955 + .06 * lines;
        float w = fwidth(near) + 1e-4;
        c *= 1. - .62 * smoothstep(w * 2.2, 0., abs(near - insert));
        c += vec3(1., .85, .6) * .3 * smoothstep(w * 1.8, 0., abs(near - insert - w * 2.4)) * s;
        if (inside) {
          float g = gap(p), e = fwidth(g) + 1e-4;
          c = mix(c, base * .07, smoothstep(e, -e, g));
          c += vec3(1., .85, .6) * .35 * smoothstep(e * 2., 0., abs(g - e * 2.)) * max(dot(normalize(p), vec2(.5, -.8)), 0.);
        }
        c *= 1. - .3 * smoothstep(.8, .955, rr);
      }
    } else if (what == 2) {
      float inner = kind.x > .5 ? .25 : 1.;
      c = base * (.3 + .82 * sunny * s + .22 * (.5 + .5 * n.y)) * inner;
      c += mix(base, around(r), .5) * (.05 + .3 * edge) * inner;
      c += vec3(1., .9, .86) * .5 * pow(max(dot(n, h), 0.), 60.) * s * inner;
    } else {
      // Brushed steel: long soft streaks across the blade.
      float brush = noise(vec3(own.x * 5., own.y * 160., own.z * 40.)) - .5;
      float glow = smoothstep(.75, 0., abs(own.x * .55 + own.y - .1 + brush * .12));
      c = base * (.34 + .34 * sunny * s + .5 * glow * mix(.5, 1., s) + brush * .1);
      c += vec3(1.) * .3 * smoothstep(.2, .7, abs(n.y)) * step(.02, n.z) * mix(.3, 1., s);
      c += .3 * pow(max(dot(n, h), 0.), 30.) * s;
    }
  }
  c = c / (1. + max(max(c.r, max(c.g, c.b)) - .9, 0.) * .6);
  color = vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)), 1.);
}`;
