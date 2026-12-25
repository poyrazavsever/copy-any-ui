import { drawn, linked } from "./ready";

/** The robot, drawn as one distance field. One WebGL context paints every picture on the page. */

export type Pose = {
  /** Where the head looks: left and right, up and down, and to one side. */
  yaw: number;
  pitch: number;
  roll: number;
  /** Leaning towards somebody. */
  lean: number;
  /** One eye: half width, half height, bend (a smile is above zero), slant. */
  wide: number;
  tall: number;
  bend: number;
  slant: number;
  /** Eyes inside the glass. */
  lookX: number;
  lookY: number;
  /** Its voice, 0 to 1. */
  voice: number;
  /** The carrying handle: 0 folded back, 1 up and listening. */
  handle: number;
  /** Light of the room, 0 night to 1 day, and the light of its own face. */
  day: number;
  glow: number;
};

export type Shot = {
  /** Around, above, distance, and the point the camera looks at. */
  around: number;
  above: number;
  far: number;
  at: [number, number, number];
  room: string;
  night: string;
};

const vertex = `#version 300 es
in vec2 corner; void main() { gl_Position = vec4(corner, 0., 1.); }`;

const fragment = `#version 300 es
precision highp float;
out vec4 color;
uniform vec2 size; uniform vec4 turn, eye, face, state; uniform vec3 from, at, room, night; uniform float time, middle;
#define yaw turn.x
#define pitch turn.y
#define roll turn.z
#define lean turn.w
#define voice state.x
#define handle state.y
#define day state.z
#define glow state.w
const vec3 BODY = vec3(.040, .150, .098), BRASS = vec3(.80, .36, .05), AMBER = vec3(1., .46, .07);
mat3 neckTurn; vec3 headAt;

mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float box(vec3 p, vec3 b, float r) { vec3 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r; }
float flat2(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
float stick(vec3 p, vec3 a, vec3 b, float r) { vec3 q = p - a, d = b - a; return length(q - d * clamp(dot(q, d) / dot(d, d), 0., 1.)) - r; }
float melt(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
vec3 local(vec3 p) { return (p - headAt) * neckTurn; }

/** x: distance, y: material (1 body, 2 brass, 3 glass). */
vec2 map(vec3 p) {
  vec2 d = vec2(1e3, 0.);
  float disc = length(vec2(max(length(p.xz) - .30, 0.), max(abs(p.y - .055) - .012, 0.))) - .042;
  vec3 knee = vec3(headAt.x * .35, .32, -.17);
  float neck = melt(stick(p, vec3(0., .07, -.06), knee, .052), stick(p, knee, headAt + vec3(0., -.1, -.08), .052), .1);
  d = vec2(melt(disc, neck, .12), 1.);
  vec3 q = local(p);
  if (length(q) > 1.1) return vec2(min(d.x, length(q) - .9), 1.);
  float head = box(q, vec3(.53, .355, .29), .27);
  float window = flat2(q.xy - vec2(0., .005), vec2(.405, .235), .2);
  float well = max(window, .05 - q.z);
  float shell = max(head, -well);
  if (shell < d.x) d = vec2(shell, 1.);
  float glass = max(head + .016, max(window + .006, .03 - q.z));
  if (glass < d.x) d = vec2(glass, 3.);
  // Two hinges and the handle that swings between them.
  vec3 k = vec3(abs(q.x) - .53, q.yz);
  float hinge = length(vec2(max(length(k.yz) - .055, 0.), max(abs(k.x) - .022, 0.))) - .016;
  vec3 h = q; h.yz = rot(-(1. - handle) * 1.92) * h.yz;
  float ring = h.y > 0. ? length(vec2(length(h.xy * vec2(1., 1.04)) - .565, h.z)) : length(vec3(abs(h.x) - .565, h.yz));
  float metal = min(hinge, ring - .024);
  if (metal < d.x) d = vec2(metal, 2.);
  return d;
}
vec3 normal(vec3 p) { vec2 e = vec2(.0012, -.0012); return normalize(e.xyy * map(p + e.xyy).x + e.yyx * map(p + e.yyx).x + e.yxy * map(p + e.yxy).x + e.xxx * map(p + e.xxx).x); }
float shade(vec3 p, vec3 l) {
  float s = 1., t = .03;
  for (int i = 0; i < 22; i++) { float h = map(p + l * t).x; s = min(s, .5 + .5 * h / (.13 * t)); if (s < 0.) break; t += clamp(h, .02, .14); if (t > 2.2) break; }
  s = max(s, 0.); return s * s * (3. - 2. * s);
}
float hollow(vec3 p, vec3 n) { float o = 0., k = 1.; for (int i = 1; i < 6; i++) { float h = .035 * float(i * i) * .5 + .01; o += (h - map(p + n * h).x) * k; k *= .72; } return clamp(1. - o * 1.5, 0., 1.); }

/** The light behind the glass: two eyes, and a small line when it talks. */
float shine(vec2 p, float soft) {
  p -= vec2(face.x, face.y);
  float d = 1e3, far = 1e3;
  for (int i = 0; i < 2; i++) {
    float s = i == 0 ? -1. : 1.;
    vec2 q = p - vec2(s * .148, .01);
    q = rot(s * eye.w) * q;
    far = min(far, flat2(q, vec2(eye.x * .85, max(eye.y, .02)), min(eye.x * .85, max(eye.y, .02))));
    q.y += eye.z * q.x * q.x - eye.z * eye.x * eye.x * .5;
    d = min(d, flat2(q, eye.xy, min(eye.x, eye.y)) / length(vec2(1., 2. * eye.z * q.x)));
  }
  float bars = 1e3;
  for (int i = -2; i <= 2; i++) {
    float f = float(i);
    bars = min(bars, flat2(p - vec2(f * .044, -.145), vec2(.011, .011 + voice * .045 * abs(sin(time * 9. + f * 1.7) * cos(time * 5.3 + f * 2.6))), .011));
  }
  return max(1. - smoothstep(-soft, soft, d) + exp(-max(far, 0.) * 26.) * .20, (1. - smoothstep(-soft, soft, bars)) * smoothstep(0., .25, voice));
}

vec3 paint(vec2 pixel) {
  vec2 u = (2. * pixel - size * vec2(2. * middle, 1.)) / min(size.x, size.y * 1.12);
  vec3 f = normalize(at - from), r = normalize(cross(f, vec3(0., 1., 0.))), up = cross(r, f);
  vec3 ray = normalize(u.x * r + u.y * up + 4.2 * f);
  vec3 key = normalize(vec3(-.62, 1., .62));
  vec3 wall = mix(night, room, day);
  vec3 lamp = headAt + neckTurn * vec3(0., -.12, .62);
  float t = max(0., length(from - vec3(0., .7, 0.)) - 1.5), end = t + 3.4;
  vec2 hit = vec2(0.);
  for (int i = 0; i < 90; i++) {
    hit = map(from + ray * t);
    if (hit.x < .0007 * t || t > end) break;
    t += hit.x * .93;
  }
  vec3 result;
  if (t < end) {
    vec3 p = from + ray * t, n = normal(p);
    float o = hollow(p, n), s = shade(p + n * .004, key);
    float lit = max(dot(n, key), 0.) * s, sky = .5 + .5 * n.y, rim = pow(1. - max(dot(n, -ray), 0.), 3.);
    vec3 h = normalize(key - ray), q = local(p);
    vec3 base = hit.y < 1.5 ? BODY : hit.y < 2.5 ? BRASS : vec3(.004, .007, .006);
    vec3 light = vec3(2.5, 2.35, 2.1) * lit * mix(.10, 1., day) + (vec3(.74, .84, .86) * sky + vec3(.28) * (1. - sky)) * o * mix(.11, 1., day);
    // Its own light falls on whatever is in front of the face.
    vec3 l = lamp - p; float near = dot(l, l);
    if (hit.y < 2.5) light += AMBER * glow * max(dot(n, normalize(l)), 0.) / (1. + near * 5.) * 2.4 * o;
    result = base * light;
    float hard = hit.y < 1.5 ? 26. : hit.y < 2.5 ? 60. : 190.;
    result += pow(max(dot(n, h), 0.), hard) * s * (hit.y < 1.5 ? .10 : hit.y < 2.5 ? .7 : .5) * mix(.05, 1., day);
    result += rim * (hit.y < 1.5 ? .11 : .05) * o * mix(vec3(.06), wall, day);
    if (hit.y > 2.5) {
      // A window reflected across the top of the glass.
      vec3 m = reflect(ray, n) * neckTurn;
      result += smoothstep(.22, .5, m.y) * smoothstep(1., .55, m.y) * smoothstep(.5, -.5, m.x) * .055 * day;
      result += mix(AMBER, vec3(1., .84, .52), .35) * shine(q.xy, .004 + .0012 * t) * mix(.9, 1.25, glow);
    }
  } else {
    result = wall;
    if (ray.y < 0.) {
      float g = -from.y / ray.y; vec3 p = from + ray * g;
      float fade = smoothstep(2.6, .5, length(p.xz));
      float s = mix(1., shade(p + vec3(0., .004, 0.), key), fade), o = mix(1., hollow(p, vec3(0., 1., 0.)), fade);
      result *= mix(vec3(1.), mix(vec3(.42, .5, .5), vec3(1.), s), .75 * day) * mix(.35, 1., o);
      vec3 l = lamp - p; float near = dot(l, l);
      result += AMBER * glow * (wall + .10) * l.y / sqrt(near) / (.5 + near * 2.2) * 1.5 * mix(.6, 1., o) * smoothstep(3.4, .4, length(p.xz));
    }
  }
  return result;
}
void main() {
  float cy = cos(yaw), sy = sin(yaw), cp = cos(pitch), sp = sin(pitch), cr = cos(roll), sr = sin(roll);
  neckTurn = mat3(cy, 0., -sy, 0., 1., 0., sy, 0., cy) * mat3(1., 0., 0., 0., cp, sp, 0., -sp, cp) * mat3(cr, sr, 0., -sr, cr, 0., 0., 0., 1.);
  headAt = vec3(yaw * .1, .80 + pitch * -.04, lean * .16 - .02);
  vec3 c = (paint(gl_FragCoord.xy + vec2(-.25, .12)) + paint(gl_FragCoord.xy + vec2(.25, -.12))) * .5;
  c = min(c, vec3(1.));
  color = vec4(mix(c * 12.92, 1.055 * pow(max(c, vec3(.0001)), vec3(1. / 2.4)) - .055, step(.0031308, c)), 1.);
  color.rgb += (fract(sin(dot(gl_FragCoord.xy, vec2(12.98, 78.23))) * 43758.5) - .5) / 255.;
}`;

const linear = (hex: string) =>
  [1, 3, 5].map((i) => {
    const v = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });

async function open() {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
  if (!gl) return null;
  const made = gl.createProgram();
  for (const [kind, text] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(kind);
    if (!shader) return null;
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    gl.attachShader(made, shader);
  }
  gl.linkProgram(made);
  if (!(await linked(gl, [made]))) return null;
  // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
  gl.useProgram(made);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(made, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const at = Object.fromEntries(
    ["size", "turn", "eye", "face", "state", "from", "at", "room", "night", "time", "middle"].map(
      (n) => [n, gl.getUniformLocation(made, n)],
    ),
  );

  /** Paints one picture and copies it to a plain canvas. */
  const paint = (
    to: CanvasRenderingContext2D,
    pose: Pose,
    shot: Shot,
    middle: number,
    time: number,
  ) => {
    const { width, height } = to.canvas;
    if (!width || !height) return;
    if (canvas.width < width || canvas.height < height) {
      canvas.width = Math.max(canvas.width, width);
      canvas.height = Math.max(canvas.height, height);
    }
    gl.viewport(0, 0, width, height);
    const flat = Math.cos(shot.above) * shot.far;
    gl.uniform2f(at.size, width, height);
    gl.uniform4f(at.turn, pose.yaw, pose.pitch, pose.roll, pose.lean);
    gl.uniform4f(at.eye, pose.wide, Math.max(0.006, pose.tall), pose.bend, pose.slant);
    gl.uniform4f(at.face, pose.lookX, pose.lookY, 0, 0);
    gl.uniform4f(at.state, pose.voice, pose.handle, pose.day, pose.glow);
    gl.uniform3f(
      at.from,
      shot.at[0] + Math.sin(shot.around) * flat,
      shot.at[1] + Math.sin(shot.above) * shot.far,
      shot.at[2] + Math.cos(shot.around) * flat,
    );
    gl.uniform3fv(at.at, shot.at);
    gl.uniform3fv(at.room, linear(shot.room));
    gl.uniform3fv(at.night, linear(shot.night));
    gl.uniform1f(at.time, time);
    gl.uniform1f(at.middle, middle);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    to.drawImage(canvas, 0, canvas.height - height, width, height, 0, 0, width, height);
  };
  return { paint, canvas, drawn: () => drawn(gl) };
}

export type Painter = NonNullable<Awaited<ReturnType<typeof open>>>;
let painter: ReturnType<typeof open> | undefined;
export const robotPainter = () => {
  painter ??= open();
  return painter;
};
