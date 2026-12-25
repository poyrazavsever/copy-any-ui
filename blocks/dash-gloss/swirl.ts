/*
 * The chrome coil. A wire winds up into a shell, one full turn for every tenth of the project. The
 * part that is still open lies there as a thin dark wire. The coil itself turns while it is wound,
 * so the tip of the chrome stays where the wire would be fed in.
 */

const SURFACE = `
const float TAU = 6.2831853;
const float TURNS = 10.;
uniform float uDone;
vec3 middle(float a) {
  float u = a * TAU * TURNS;
  float r = .07 + .93 * a;
  return vec3(r * sin(u), r * cos(u), .74 * (1. - a) * (1. - .25 * a) - .22);
}
/* 1 where the wire is chrome, 0 where it still waits. */
float wound(float a) { return 1. - smoothstep(uDone - .0012, uDone + .0008, a); }
float thick(float a) {
  float w = wound(a);
  float start = sqrt(clamp(a / .004, 0., 1.)), stop = sqrt(clamp((1. - a) / .002, 0., 1.));
  return mix(.0085, .04 + .024 * a, w) * start * stop;
}`;

const VERTEX = `#version 300 es
in vec2 aAt;
uniform mat3 uTurn;
uniform vec2 uFit;
out vec2 vAt;
out vec3 vPos;
out vec3 vNormal;
${SURFACE}
void main() {
  float a = aAt.x;
  vec3 c = middle(a);
  vec3 along = normalize(middle(a + .0004) - middle(a - .0004));
  vec3 out_ = normalize(cross(along, vec3(0., 0., 1.)));
  vec3 up = cross(out_, along);
  vec3 n = out_ * cos(aAt.y) + up * sin(aAt.y);
  vec3 p = uTurn * (c + n * thick(a));
  vAt = aAt;
  vPos = p;
  vNormal = uTurn * n;
  float z = 5. - p.z;
  gl_Position = vec4(p.xy * uFit * 4.6, (z - 5.) * .4, z);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 vAt;
in vec3 vPos;
in vec3 vNormal;
uniform mat3 uTurn;
out vec4 color;
${SURFACE}
/* A dark studio: one big window above left, a long lamp on the right, a pale floor. */
float studio(vec3 d) {
  float e = .03 + .1 * smoothstep(-.1, 1., d.y);
  e += 1.35 * smoothstep(.62, .78, dot(d, normalize(vec3(-.46, .74, .5))));
  e += .3 * smoothstep(.1, .62, dot(d, normalize(vec3(-.46, .74, .5))));
  e += 1. * smoothstep(.88, .96, dot(d, normalize(vec3(.95, .2, .34))));
  e += .55 * smoothstep(.72, .92, dot(d, normalize(vec3(.3, -.8, .5))));
  e += .4 * smoothstep(.07, .0, abs(d.y + .1)) * smoothstep(-.2, .6, d.z);
  return e;
}
void main() {
  vec3 view = normalize(vec3(0., 0., 5.) - vPos);
  vec3 n = normalize(vNormal);
  vec3 r = reflect(-view, n);
  float f = pow(1. - max(0., dot(n, view)), 4.);
  /* The next turn of the wire stands close by and takes the light from both flanks. */
  vec3 shell = uTurn * normalize(vec3(sin(vAt.x * TAU * TURNS), cos(vAt.x * TAU * TURNS), .0) * .62 + vec3(0., 0., .78));
  float open = smoothstep(-.25, .75, dot(n, shell));
  float chrome = studio(r) * (.82 + .5 * f) * (.08 + .92 * open);
  float bare = .035 + .13 * max(0., dot(n, normalize(vec3(-.4, .8, .5)))) + .06 * f;
  float light = mix(bare, chrome, wound(vAt.x));
  light = light * 1.06 / (1. + light * .16);
  color = vec4(vec3(pow(clamp(light, 0., 1.), 1. / 2.2)) * vec3(.985, .99, 1.), 1.);
}`;

const AROUND = 1100;
const ACROSS = 14;

export type Swirl = {
  /** `spin` turns the coil around its own axis, the tilts lean the whole thing. */
  draw: (done: number, spin: number, tiltX: number, tiltY: number) => void;
  size: (w: number, h: number) => void;
};

export function chromeSwirl(canvas: HTMLCanvasElement): Swirl | null {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, code] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
  gl.useProgram(program);

  const points = new Float32Array((AROUND + 1) * (ACROSS + 1) * 2);
  const faces = new Uint32Array(AROUND * ACROSS * 6);
  let k = 0;
  for (let i = 0; i <= AROUND; i++)
    for (let j = 0; j <= ACROSS; j++) {
      points[k++] = i / AROUND;
      points[k++] = (j / ACROSS) * Math.PI * 2;
    }
  k = 0;
  for (let i = 0; i < AROUND; i++)
    for (let j = 0; j < ACROSS; j++) {
      const a = i * (ACROSS + 1) + j;
      const b = a + ACROSS + 1;
      faces.set([a, b, a + 1, b, b + 1, a + 1], k);
      k += 6;
    }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, faces, gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, "aAt");
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.DEPTH_TEST);

  const u = (name: string) => gl.getUniformLocation(program, name);
  const [done, turn, fit] = ["uDone", "uTurn", "uFit"].map(u);

  return {
    size(w, h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      const side = Math.min(w * 0.97, h * 1.06);
      gl.uniform2f(fit, side / w, side / h);
    },
    draw(progress, spin, ax, ay) {
      const [cx, sx, cy, sy] = [Math.cos(ax), Math.sin(ax), Math.cos(ay), Math.sin(ay)];
      const [c, s] = [Math.cos(spin), Math.sin(spin)];
      // First the spin around the axis, then the lean.
      const [a, b, d, e, f, g] = [cy, sx * sy, -cx * sy, 0, cx, sx];
      gl.uniformMatrix3fv(turn, false, [
        a * c + e * s,
        b * c + f * s,
        d * c + g * s,
        -a * s + e * c,
        -b * s + f * c,
        -d * s + g * c,
        sy,
        -sx * cy,
        cx * cy,
      ]);
      gl.uniform1f(done, progress);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.drawElements(gl.TRIANGLES, faces.length, gl.UNSIGNED_INT, 0);
    },
  };
}
