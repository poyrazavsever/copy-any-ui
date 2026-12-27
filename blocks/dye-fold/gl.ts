import { COLS, folds, type Kind, packets, ROWS, SPIN } from "./dyeing";

/** What one piece of cloth looks like at a moment. Lengths are in pixels of the scene. */
export type Piece = {
  /** 0 is a hanging scarf, 1 a finished packet. */
  folded: number;
  kind: Kind;
  /** Middle of the piece, and the width of the cloth at the size it is shown. */
  x: number;
  y: number;
  scale: number;
  /** A slow turn around the thread. */
  yaw: number;
  seed: number;
};
export type Air = { time: number; wind: number };
export type Colours = Record<"indigo" | "madder" | "weld", [number, number, number]>;

export interface Painter {
  size(width: number, height: number, ratio: number): void;
  /** One byte a dye for every point of the cloth. */
  dye(which: number, bytes: Uint8Array): void;
  /** The cloth `from` now hangs where `to` was, and the other way round. */
  swap(from: number, to: number): void;
  draw(pieces: Piece[], air: Air): void;
  free(): void;
}

export const smooth = (t: number) => {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
};

/** Which point of the cloth sits in the middle, and which way it hangs, on the way from scarf to packet. */
export function pose(piece: Piece) {
  const p = packets[piece.kind];
  const m = smooth(piece.folded);
  const gx = p.gx * m;
  const gy = 1 + (p.gy - 1) * m;
  const l = Math.hypot(gx, gy);
  return { m, x: 0.5 + (p.x - 0.5) * m, y: 1 + (p.y - 1) * m, gx: gx / l, gy: gy / l };
}

const MAX = 6;
const ACROSS = 96;
const DOWN = 192;

const vertex = `#version 300 es
precision highp float;
in vec2 a;
uniform vec2 uView, uPos, uMid, uDown;
uniform vec2 uShift;
uniform float uScale, uYaw, uM, uTime, uWind, uSeed, uSpin;
uniform vec4 uFold[${MAX}];
uniform float uAngle[${MAX}];
uniform int uFolds;
out vec2 vUv;
out vec3 vN;
void main() {
  float hang = 1.0 - uM;
  float amp = (0.011 + 0.013 * a.y) * hang * (0.6 + uWind);
  float f = a.x * 9.0 + a.y * 1.5 - uTime * 1.25 + uSeed;
  float g = a.x * 17.0 - a.y * 2.1 - uTime * 0.85 + uSeed * 2.3;
  vec3 p = vec3(a, amp * (sin(f) + 0.42 * sin(g)));
  vec3 n = normalize(vec3(-amp * (9.0 * cos(f) + 7.1 * cos(g)), -amp * (1.5 * cos(f) - 0.9 * cos(g)), 1.0));
  p.x += hang * a.y * a.y * 0.009 * (0.4 + uWind) * sin(uTime * 0.7 + uSeed * 1.7);
  vec2 q = a;
  for (int k = 0; k < uFolds; k++) {
    vec4 c = uFold[k];
    float side = dot(c.xy, q) - c.z;
    if (side > 1e-5) {
      float mid = (c.w - 0.5) * 0.0011;
      float e = dot(c.xy, p.xy) - c.z;
      float z = p.z - mid;
      float s = sin(uAngle[k]), o = cos(uAngle[k]);
      p.xy += c.xy * (e * o - z * s - e);
      p.z = mid + e * s + z * o;
      float ne = dot(c.xy, n.xy);
      n.xy += c.xy * (ne * o - n.z * s - ne);
      n.z = ne * s + n.z * o;
      q -= 2.0 * side * c.xy;
    }
  }
  if (uSpin > 0.0) {
    vec2 d = a - vec2(${SPIN.x.toFixed(3)}, ${SPIN.y.toFixed(3)});
    float r = length(d);
    float turned = atan(d.y, d.x) + ${SPIN.turns.toFixed(2)} * r;
    float at = turned - ${SPIN.turns.toFixed(2)} * r * (1.0 - uSpin);
    float to = mix(r, ${SPIN.radius.toFixed(3)} * (1.0 - exp(-r / ${SPIN.soft.toFixed(2)})), uSpin);
    float ridge = turned * ${SPIN.pleats.toFixed(1)};
    float high = 0.016 * uSpin * smoothstep(0.0, 0.25, r);
    p.xy = vec2(${SPIN.x.toFixed(3)}, ${SPIN.y.toFixed(3)}) + vec2(cos(at), sin(at)) * to;
    p.z = p.z * (1.0 - uSpin) + high * cos(ridge) + 0.05 * uSpin * (1.0 - to / 0.4);
    vec2 along = vec2(-sin(at), cos(at));
    n = normalize(mix(n, vec3(along * sin(ridge) * 1.15 + vec2(cos(at), sin(at)) * 0.3, 1.0), uSpin));
  }
  vec2 d = p.xy - uMid;
  vec3 w = vec3(uDown.y * d.x - uDown.x * d.y, dot(uDown, d), p.z);
  vec3 m = vec3(uDown.y * n.x - uDown.x * n.y, dot(uDown, n.xy), n.z);
  float cy = cos(uYaw), sy = sin(uYaw);
  w.xz = vec2(cy * w.x + sy * w.z, cy * w.z - sy * w.x);
  m.xz = vec2(cy * m.x + sy * m.z, cy * m.z - sy * m.x);
  vec2 at2 = uPos + uShift + w.xy * uScale;
  float z = w.z * uScale;
  float persp = 1.0 - z / 1700.0;
  // The view point is straight in front of the piece, so that it stays where the layout puts it.
  vec2 lens = uPos + (at2 - uPos) / persp;
  gl_Position = vec4(lens.x / uView.x * 2.0 - 1.0, 1.0 - lens.y / uView.y * 2.0, -z / 2400.0, 1.0);
  vUv = a * vec2(1.0, 0.5);
  vN = m;
}`;

const fragment = `#version 300 es
precision highp float;
in vec2 vUv;
in vec3 vN;
uniform sampler2D uDye;
uniform mat3 uColours;
uniform float uShade, uPacked, uCut;
out vec4 colour;
void main() {
  vec2 border = min(vUv, 1.0 - vUv) * vec2(1.0, 2.0);
  if (uShade > 0.0) {
    // The shadow on the wall behind: soft because it fades towards the edge of the cloth.
    float a = uShade * smoothstep(0.0, 0.16, border.x) * smoothstep(0.0, 0.12, border.y);
    colour = vec4(vec3(0.20, 0.25, 0.42) * a, a);
    return;
  }
  vec3 c = pow(clamp((texture(uDye, vUv).rgb - 0.02) / 0.9, 0.0, 1.0), vec3(0.9)) * 1.12;
  vec3 n = normalize(vN);
  if (!gl_FrontFacing) c *= 0.93;
  if (n.z < 0.0) n = -n;
  float lit = dot(n, normalize(vec3(-0.42, -0.5, 0.9)));
  float shade = smoothstep(0.12, 0.98, lit);
  vec3 cloth = mix(vec3(0.60, 0.645, 0.76), vec3(1.0), shade);
  cloth *= pow(uColours[0], vec3(c.r)) * pow(uColours[1], vec3(c.g)) * pow(uColours[2], vec3(c.b));
  // A stitched hem
  float hem = min(border.x, border.y);
  cloth *= 1.0 - 0.10 * (smoothstep(0.018, 0.0215, hem) - smoothstep(0.0215, 0.025, hem));
  // A folded edge turns away from the light
  vec2 f = abs(fract(vUv * vec2(2.0, 4.0)) - 0.5) * 2.0;
  float rim = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y));
  if (uCut > 0.0) rim = min(rim, abs(f.x - f.y) * 0.71);
  cloth *= 1.0 - uPacked * 0.16 * (1.0 - smoothstep(0.0, 0.07, rim));
  colour = vec4(cloth, 1.0);
}`;

/** The angle of every fold: they close one after the other. */
export function angles(kind: Kind, folded: number) {
  const n = folds[kind].length;
  const step = 1 / (n + 0.12);
  return folds[kind].map((_, k) => Math.PI * smooth((folded - k * step) / (step * 1.12)));
}

export function glPainter(canvas: HTMLCanvasElement, colours: Colours): Painter | null {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
  });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
  gl.useProgram(program);

  const points = new Float32Array((ACROSS + 1) * (DOWN + 1) * 2);
  for (let j = 0, k = 0; j <= DOWN; j++)
    for (let i = 0; i <= ACROSS; i++) {
      points[k++] = i / ACROSS;
      points[k++] = (j / DOWN) * 2;
    }
  // The cut through every cell runs the way the diagonal fold does there, so that no triangle bridges it.
  const mesh = new Uint16Array(ACROSS * DOWN * 6);
  const tile = ACROSS / 4;
  for (let j = 0, k = 0; j < DOWN; j++)
    for (let i = 0; i < ACROSS; i++) {
      const a = j * (ACROSS + 1) + i;
      const b = a + 1;
      const c = a + ACROSS + 1;
      const d = c + 1;
      const same = (Math.floor(i / tile) + Math.floor(j / tile)) % 2 === 0;
      mesh.set(same ? [a, b, d, a, d, c] : [a, b, c, b, d, c], k);
      k += 6;
    }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh, gl.STATIC_DRAW);
  const a = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);

  const u = (name: string) => gl.getUniformLocation(program, name);
  const at = {
    view: u("uView"),
    pos: u("uPos"),
    mid: u("uMid"),
    down: u("uDown"),
    scale: u("uScale"),
    yaw: u("uYaw"),
    m: u("uM"),
    time: u("uTime"),
    wind: u("uWind"),
    seed: u("uSeed"),
    spin: u("uSpin"),
    fold: u("uFold"),
    angle: u("uAngle"),
    folds: u("uFolds"),
    shift: u("uShift"),
    shade: u("uShade"),
    packed: u("uPacked"),
    cut: u("uCut"),
  };
  gl.uniformMatrix3fv(u("uColours"), false, [
    ...colours.indigo,
    ...colours.madder,
    ...colours.weld,
  ]);

  const textures = [0, 1, 2].map(() => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, COLS, ROWS, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  });

  let view = [1, 1];
  return {
    size(width, height, ratio) {
      view = [width, height];
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    dye(which, bytes) {
      gl.bindTexture(gl.TEXTURE_2D, textures[which]);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, COLS, ROWS, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
    },
    swap(from, to) {
      [textures[from], textures[to]] = [textures[to], textures[from]];
    },
    draw(pieces, air) {
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(at.view, view[0], view[1]);
      gl.uniform1f(at.time, air.time);
      gl.uniform1f(at.wind, air.wind);
      pieces.forEach((p, i) => {
        const o = pose(p);
        const list = folds[p.kind];
        const angle = angles(p.kind, p.folded);
        gl.bindTexture(gl.TEXTURE_2D, textures[i]);
        gl.uniform2f(at.pos, p.x, p.y);
        gl.uniform2f(at.mid, o.x, o.y);
        gl.uniform2f(at.down, o.gx, o.gy);
        gl.uniform1f(at.scale, p.scale);
        gl.uniform1f(at.yaw, p.yaw);
        gl.uniform1f(at.m, Math.min(1, p.folded * 6));
        gl.uniform1f(at.seed, p.seed);
        gl.uniform1f(at.spin, p.kind === "spiral" ? smooth(p.folded) : 0);
        gl.uniform1i(at.folds, list.length);
        if (list.length) {
          gl.uniform4fv(
            at.fold,
            list.flatMap((f) => [f.nx, f.ny, f.d, f.under]),
          );
          gl.uniform1fv(at.angle, angle);
        }
        const shade = 0.2 * (1 - Math.min(1, p.folded * 6));
        if (shade > 0) {
          gl.uniform1f(at.shade, shade);
          gl.uniform2f(at.shift, p.scale * 0.075, p.scale * 0.06);
          gl.depthMask(false);
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
          gl.drawElements(gl.TRIANGLES, mesh.length, gl.UNSIGNED_SHORT, 0);
          gl.disable(gl.BLEND);
          gl.depthMask(true);
        }
        gl.uniform1f(at.shade, 0);
        gl.uniform2f(at.shift, 0, 0);
        gl.uniform1f(at.packed, p.kind === "spiral" ? 0 : smooth(p.folded * 2 - 1));
        gl.uniform1f(at.cut, p.kind === "triangle" ? 1 : 0);
        gl.drawElements(gl.TRIANGLES, mesh.length, gl.UNSIGNED_SHORT, 0);
      });
    },
    free() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
