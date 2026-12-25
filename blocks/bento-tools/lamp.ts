import { drawn, linked } from "./ready";
import { KIT, shapes, type Tool } from "./shapes";

/*
 * Draws the tiles: a dark niche with one object in it, lit by a single warm bulb that the reader
 * carries. The bulb is in the same place for all tiles, so light and shadow run on from one tile
 * into the next.
 */

const VERTEX = `#version 300 es
in vec2 aAt;
uniform vec4 uTile;
out vec2 vPx;
void main() {
  vPx = aAt * uTile.zw * .5;
  gl_Position = vec4(aAt, 0., 1.);
}`;

const fragment = (tool: Tool) => `#version 300 es
precision highp float;
in vec2 vPx;
out vec4 color;
/* Middle of the tile and its size, in pixels; y points up. */
uniform vec4 uTile;
uniform vec3 uLamp;
uniform vec3 uSpot;
uniform vec3 uMove;
uniform vec4 uLook;
uniform vec3 uWall;
uniform vec3 uGlow;
${KIT}
${shapes[tool].code}
const float REACH = ${shapes[tool].reach.toFixed(2)};
const float WALL = -1.15;
/* Where a ray enters and leaves the ball around the object. */
vec2 around(vec3 o, vec3 d) {
  float b = dot(o, d), c = dot(o, o) - REACH * REACH;
  float h = b * b - c;
  if (h < 0.) return vec2(1., -1.);
  h = sqrt(h);
  return vec2(-b - h, -b + h);
}
float field(vec3 p) { return map(p); }
vec3 slope(vec3 p) {
  vec2 e = vec2(.0025, -.0025);
  return normalize(e.xyy * field(p + e.xyy) + e.yyx * field(p + e.yyx) + e.yxy * field(p + e.yxy) + e.xxx * field(p + e.xxx));
}
/* How much of the bulb this point can see. */
float seen(vec3 p, vec3 lamp, float j) {
  vec3 way = lamp - p;
  float far = length(way);
  vec3 d = way / far;
  vec2 k = around(p, d);
  if (k.y < 0. || k.x > k.y) return 1.;
  float t = max(k.x, .03) + j * .03, end = min(k.y, far - .1), open = 1.;
  for (int i = 0; i < 30; i++) {
    if (t > end) break;
    float h = field(p + d * t);
    /* The nearer the thing in the way, the sharper its edge. */
    open = min(open, .5 + .5 * h / (.05 + .075 * t));
    if (open < .01) return 0.;
    t += clamp(abs(h), .03, .22);
  }
  open = clamp(open, 0., 1.);
  return open * open * (3. - 2. * open);
}
void main() {
  float unit = uSpot.z;
  /* The tile itself, with a fine edge that catches the lamp. */
  vec2 q = abs(vPx) - uTile.zw * .5 + uLook.x;
  float inside = -(length(max(q, 0.)) + min(max(q.x, q.y), 0.) - uLook.x);
  float cover = clamp(inside + .5, 0., 1.);
  if (cover <= 0.) { color = vec4(0.); return; }

  float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
  vec2 at = (vPx - uSpot.xy) / unit;
  vec3 lamp = vec3((uLamp.xy - uTile.xy - uSpot.xy) / unit, uLamp.z);
  vec3 eye = vec3(-uSpot.xy / unit, 11.);
  vec3 ray = normalize(vec3(at, 0.) - eye);
  float t = (WALL - eye.z) / ray.z;
  vec3 p = eye + ray * t;
  vec3 n = vec3(0., 0., 1.);
  bool thing = false;
  vec2 k = around(eye, ray);
  if (k.x < k.y) {
    float s = max(k.x, 0.), end = min(k.y, t);
    for (int i = 0; i < 72; i++) {
      float h = field(eye + ray * s);
      if (h < .0016) { thing = true; break; }
      s += h * .9;
      if (s > end) break;
    }
    if (thing) p = eye + ray * s;
  }
  float skin = 1.;
  if (thing) { n = slope(p); field(p); skin = tone; }

  vec3 way = lamp - p;
  float d2 = dot(way, way);
  vec3 l = way / sqrt(d2);
  vec3 v = -ray;
  float power = uLamp.z > 0. ? 5.2 / (.25 + pow(d2 * .13, 1.55)) : 0.;
  float facing = dot(n, l);
  float open = facing > -.1 ? seen(p + n * .02, lamp, j) : 0.;
  float lit = max(facing, 0.) * open;
  vec3 h = normalize(l + v);
  float edge = pow(1. - max(dot(n, v), 0.), 3.);
  vec3 light;
  if (thing) {
    float pore = field(p + n * .16) / .16;
    float dark = clamp(pore * .55 + .45 * field(p + n * .4) / .4, .15, 1.);
    float body = .021 * skin;
    /* Matte like rubber: a wide soft shine and a velvet edge, no mirror. */
    float shine = pow(max(dot(n, h), 0.), 15.) * .15 + pow(max(dot(n, h), 0.), 60.) * .1;
    light = uGlow * power * (body * lit + (shine * (.5 + .16 * skin) + edge * .1) * lit);
    /* What little there is without the lamp: cool, from above left. */
    float sky = .5 + .5 * dot(n, normalize(vec3(-.45, .8, .35)));
    light += vec3(.8, .92, 1.1) * dark * (body * (.12 + 1.05 * sky * sky) + edge * sky * .07);
  } else {
    float near = around(p, n).x < around(p, n).y ? clamp(field(p) / .7, 0., 1.) : 1.;
    light = uGlow * uWall * power * lit * 1.05 + uWall * vec3(.86, .94, 1.08) * (.17 + .15 * near);
  }
  /* The rim of the tile. */
  float line = smoothstep(2.2, .6, inside) * smoothstep(0., .8, inside);
  vec2 c = max(q, 0.);
  vec2 m = (length(c) > 0. ? normalize(c) : (q.x > q.y ? vec2(1., 0.) : vec2(0., 1.))) * sign(vPx);
  vec2 to = (uLamp.xy - uTile.xy - vPx) / unit;
  light += line * uGlow * .16 * (uLamp.z > 0. ? 1. : 0.) * max(0., dot(m, normalize(to)) * .8 + .3) / (1. + dot(to, to) * .22);

  light = 1. - exp(-light * 1.3);
  vec3 ink = pow(light, vec3(1. / 2.2)) + (j - .5) / 200.;
  color = vec4(ink * cover, cover);
}`;

export type Niche = {
  tool: Tool;
  /** Page pixels inside the grid, y down. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Where the object sits, from the middle of the tile, and pixels for one unit. */
  dx: number;
  dy: number;
  unit: number;
};
export type Paint = { wall: number[]; glow: number[]; radius: number };

export type Lamp = {
  /** Resolves when the last picture is really there. */
  drawn: () => Promise<boolean>;
  size: (w: number, h: number, sharp: number) => void;
  draw: (
    niches: Niche[],
    bulb: { x: number; y: number },
    moves: Record<Tool, { now: number[] }>,
    paint: Paint,
    which: (n: Niche) => boolean,
  ) => void;
};

export async function lightLamp(canvas: HTMLCanvasElement): Promise<Lamp | null> {
  const gl = canvas.getContext("webgl2", {
    antialias: false,
    alpha: true,
    preserveDrawingBuffer: true,
  });
  if (!gl) return null;
  const take = gl.useProgram.bind(gl);
  const vertex = gl.createShader(gl.VERTEX_SHADER);
  if (!vertex) return null;
  gl.shaderSource(vertex, VERTEX);
  gl.compileShader(vertex);
  const programs = new Map<
    Tool,
    { program: WebGLProgram; at: Record<string, WebGLUniformLocation | null> }
  >();
  // All of them are handed over first, so that the driver can work on them side by side.
  const waiting = (Object.keys(shapes) as Tool[]).map((tool) => {
    const program = gl.createProgram();
    const shader = gl.createShader(gl.FRAGMENT_SHADER);
    if (shader) {
      gl.shaderSource(shader, fragment(tool));
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.attachShader(program, vertex);
    gl.bindAttribLocation(program, 0, "aAt");
    gl.linkProgram(program);
    return { tool, program };
  });
  if (
    !(await linked(
      gl,
      waiting.map((w) => w.program),
    ))
  )
    return null;
  for (const { tool, program } of waiting) {
    const at = Object.fromEntries(
      ["uTile", "uLamp", "uSpot", "uMove", "uLook", "uWall", "uGlow"].map((n) => [
        n,
        gl.getUniformLocation(program, n),
      ]),
    );
    programs.set(tool, { program, at });
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  let ratio = 1;
  let tall = 1;

  return {
    drawn: () => drawn(gl),
    size(w, h, sharp) {
      ratio = sharp;
      tall = h;
      canvas.width = Math.round(w * sharp);
      canvas.height = Math.round(h * sharp);
    },
    draw(niches, bulb, moves, paint, which) {
      for (const n of niches) {
        const kit = programs.get(n.tool);
        if (!kit || !which(n)) continue;
        take(kit.program);
        const { at } = kit;
        gl.viewport(
          Math.round(n.x * ratio),
          Math.round((tall - n.y - n.h) * ratio),
          Math.round(n.w * ratio),
          Math.round(n.h * ratio),
        );
        gl.uniform4f(at.uTile, n.x + n.w / 2, -(n.y + n.h / 2), n.w, n.h);
        gl.uniform3f(at.uLamp, bulb.x, -bulb.y, 1.55);
        gl.uniform3f(at.uSpot, n.dx, -n.dy, n.unit);
        gl.uniform3fv(at.uMove, moves[n.tool].now);
        gl.uniform4f(at.uLook, paint.radius, 1, 0, 0);
        gl.uniform3fv(at.uWall, paint.wall);
        gl.uniform3fv(at.uGlow, paint.glow);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    },
  };
}
