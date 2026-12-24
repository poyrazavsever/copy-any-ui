import { faceF, faceV, hairV, skinF, skinV } from "./shaders";

export type Pose = {
  yaw: number;
  sx: number;
  sy: number;
  lean: number;
  time: number;
  wind: number;
  gust: [number, number, number];
  /** Angle, bend, reach to the front and length of the two arms. 0 hangs straight down. */
  arms: [number, number, number, number][];
  gaze: [number, number];
  lidTop: number;
  lidLow: number;
  open: number;
  smile: number;
  sad: number;
};

export const VIEW = { x: 2, y: 0.2, h: 2.1 };
export const GRID = { w: 44, h: 46, x: -1.7, y: -1.8, sx: 3.4, sy: 3.5 };
const HAIRS = 52000;

/** The same dice every time, so the coat never changes. */
const dice = () => {
  let s = 20240607;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
const ease = (a: number, b: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function coat() {
  const r = dice();
  const spot = new Float32Array(HAIRS * 4);
  const kind = new Float32Array(HAIRS * 4);
  let i = 0;
  while (i < HAIRS) {
    const which = r();
    let part = 0;
    let at: number[];
    let long = 0.34;
    let pale = 0;
    if (which < 0.7) {
      const z = r() * 2 - 1;
      const a = r() * Math.PI * 2;
      const k = Math.sqrt(1 - z * z);
      at = [k * Math.cos(a), k * Math.sin(a), z];
      if (z < -0.45) continue;
      const x = at[0] * (1 - 0.12 * at[1]);
      const y = at[1] * 1.27;
      if (z > 0) {
        const l = Math.hypot(x + 0.33, y - 0.5) / 0.215;
        const m = Math.hypot(x - 0.34, y - 0.52) / 0.185;
        if (Math.min(l, m) < 1) continue;
        const eye = ease(1, 2.6, Math.min(l, m));
        const nose = ease(0.6, 2.4, Math.hypot(x, (y - 0.24) * 1.2) / 0.14);
        const lips = ease(0.7, 1.7, Math.hypot(x / 0.44, (y + 0.1) / 0.3));
        if (Math.hypot(x, y - 0.24) < 0.08) continue;
        long *= 0.22 + 0.78 * Math.min(eye, nose, lips);
        const belly = Math.hypot(x / 0.62, (y + 0.72) / 0.52) + (r() - 0.5) * 0.35;
        pale = 1 - ease(0.72, 1.12, belly);
      }
      // A mop on the head, a skirt over the feet.
      long *= 1 + 0.45 * ease(0.72, 1, at[1]) + 0.12 * ease(0.2, 0.9, -at[1]);
    } else if (which < 0.8) {
      part = which < 0.75 ? 1 : 2;
      const z = r() * 2 - 1;
      const a = r() * Math.PI * 2;
      const k = Math.sqrt(1 - z * z);
      at = [k * Math.cos(a), k * Math.sin(a), z];
      if (at[1] < -0.55 || at[2] < -0.4) continue;
      long = 0.17;
    } else {
      part = which < 0.9 ? 3 : 4;
      const a = r() * Math.PI * 2;
      const t = r() < 0.16 ? 0.9 + r() * 0.1 : r();
      at = [t, Math.cos(a), Math.sin(a)];
      if (at[2] < -0.6) continue;
      long = 0.25 - 0.06 * t;
    }
    spot.set([part, ...at], i * 4);
    kind.set([long * (0.72 + r() * 0.5), r(), r(), pale], i * 4);
    i++;
  }
  return { spot, kind };
}

/** Skin under the hair, so that nothing shines through. */
function skin() {
  const spot: number[] = [];
  const index: number[] = [];
  const sheet = (
    part: number,
    across: number,
    up: number,
    at: (u: number, v: number) => number[],
  ) => {
    const first = spot.length / 4;
    for (let j = 0; j <= up; j++)
      for (let i = 0; i <= across; i++) spot.push(part, ...at(i / across, j / up));
    for (let j = 0; j < up; j++)
      for (let i = 0; i < across; i++) {
        const a = first + j * (across + 1) + i;
        index.push(a, a + 1, a + across + 1, a + 1, a + across + 2, a + across + 1);
      }
  };
  const ball = (u: number, v: number) => {
    const a = u * Math.PI * 2;
    const b = (v - 0.5) * Math.PI;
    return [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)];
  };
  const tube = (u: number, v: number) => [v, Math.cos(u * Math.PI * 2), Math.sin(u * Math.PI * 2)];
  for (const part of [0, 1, 2]) sheet(part, 40, 26, ball);
  for (const part of [3, 4, 5, 6]) sheet(part, 20, 40, tube);
  return { spot: new Float32Array(spot), index: new Uint16Array(index) };
}

export type Fur = {
  size: () => void;
  draw: (p: Pose, comb: Float32Array, share: number) => void;
};

export function fur(canvas: HTMLCanvasElement): Fur | null {
  const gl = canvas.getContext("webgl2", { antialias: true, premultipliedAlpha: true });
  if (!gl) return null;

  const make = (v: string, f: string) => {
    const program = gl.createProgram();
    for (const [type, text] of [
      [gl.VERTEX_SHADER, v],
      [gl.FRAGMENT_SHADER, f],
    ] as const) {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost())
        console.warn(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
    const seen = new Map<string, WebGLUniformLocation | null>();
    const at = (name: string) => {
      if (!seen.has(name)) seen.set(name, gl.getUniformLocation(program, name));
      return seen.get(name) ?? null;
    };
    return { program, at };
  };
  const skinP = make(skinV, skinF);
  const hairP = make(hairV, skinF);
  const faceP = make(faceV, faceF);
  if (!skinP || !hairP || !faceP) return null;

  const buffer = (data: Float32Array) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  };
  const feed = (program: WebGLProgram, name: string, size: number, each: number) => {
    const at = gl.getAttribLocation(program, name);
    if (at < 0) return;
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, size, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(at, each);
  };

  const skinA = gl.createVertexArray();
  const under = skin();
  gl.bindVertexArray(skinA);
  buffer(under.spot);
  feed(skinP.program, "spot", 4, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, under.index, gl.STATIC_DRAW);

  const hairA = gl.createVertexArray();
  const hairs = coat();
  gl.bindVertexArray(hairA);
  buffer(hairs.spot);
  feed(hairP.program, "spot", 4, 1);
  buffer(hairs.kind);
  feed(hairP.program, "kind", 4, 1);

  // One ball and one flat sheet for the face.
  const ballA = gl.createVertexArray();
  const dots: number[] = [];
  const N = 36;
  const on = (i: number, j: number) => {
    const a = (i / N) * Math.PI * 2;
    const b = (j / N - 0.5) * Math.PI;
    return [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)];
  };
  const flat = (i: number, j: number) => [(i / N) * 2 - 1, (j / N) * 2 - 1, 0];
  for (const f of [on, flat])
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++)
        for (const [a, b] of [
          [0, 0],
          [1, 0],
          [0, 1],
          [1, 0],
          [1, 1],
          [0, 1],
        ])
          dots.push(...f(i + a, j + b));
  const many = N * N * 6;
  gl.bindVertexArray(ballA);
  buffer(new Float32Array(dots));
  feed(faceP.program, "spot", 3, 0);
  gl.bindVertexArray(null);

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
  for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
    gl.texParameteri(gl.TEXTURE_2D, f, gl.LINEAR);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const share = (
    p: { program: WebGLProgram; at: (n: string) => WebGLUniformLocation | null },
    o: Pose,
  ) => {
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
    gl.useProgram(p.program);
    gl.uniform1f(p.at("yaw"), o.yaw);
    gl.uniform1f(p.at("sx"), o.sx);
    gl.uniform1f(p.at("sy"), o.sy);
    gl.uniform1f(p.at("lean"), o.lean);
    gl.uniform1f(p.at("time"), o.time);
    gl.uniform4f(p.at("view"), VIEW.x, VIEW.y, VIEW.h, 0);
    const [l, r] = o.arms;
    gl.uniform4fv(p.at("lim0"), [
      -0.86,
      0.02,
      0.16,
      l[3],
      0.86,
      0.02,
      0.16,
      r[3],
      -0.46,
      0.92,
      0.2,
      0.84,
      0.46,
      0.92,
      0.2,
      0.84,
    ]);
    gl.uniform4fv(p.at("lim1"), [
      -l[0],
      -l[1],
      0.2,
      l[2],
      r[0],
      r[1],
      0.2,
      r[2],
      -2.2,
      -1.1,
      0.18,
      0.02,
      2.2,
      1.1,
      0.18,
      0.02,
    ]);
  };

  return {
    size() {
      const k = Math.min(devicePixelRatio || 1, 2);
      const w = Math.round(canvas.clientWidth * k);
      const h = Math.round(canvas.clientHeight * k);
      if (w === canvas.width && h === canvas.height) return;
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    },
    draw(o, comb, part) {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.BLEND);

      share(skinP, o);
      gl.bindVertexArray(skinA);
      gl.drawElements(gl.TRIANGLES, under.index.length, gl.UNSIGNED_SHORT, 0);

      share(faceP, o);
      gl.bindVertexArray(ballA);
      const at = faceP.at;
      gl.uniform1f(at("lidTop"), o.lidTop);
      gl.uniform1f(at("lidLow"), o.lidLow);
      gl.uniform1f(at("open"), o.open);
      gl.uniform1f(at("smile"), o.smile);
      gl.uniform1f(at("mouth"), 0);
      gl.uniform3f(at("stretch"), 1, 1, 1);
      for (const [x, y, size, side] of [
        [-0.33, 0.5, 0.245, 1],
        [0.34, 0.52, 0.215, -1],
      ]) {
        gl.uniform4f(at("ball"), x, y, 0.7, size);
        gl.uniform1f(at("sad"), o.sad * side);
        gl.uniform3f(at("gaze"), o.gaze[0] - x * 0.16, o.gaze[1], 1);
        gl.drawArrays(gl.TRIANGLES, 0, many);
      }
      gl.uniform1f(at("mouth"), 2);
      gl.uniform4f(at("ball"), 0, 0.24, 0.87, 0.12);
      gl.uniform3f(at("stretch"), 1.15, 0.82, 0.8);
      gl.drawArrays(gl.TRIANGLES, 0, many);

      share(hairP, o);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, GRID.w, GRID.h, 0, gl.RG, gl.FLOAT, comb);
      gl.uniform1f(hairP.at("wide"), 0.0088 / Math.sqrt(part));
      gl.uniform1f(hairP.at("wind"), o.wind);
      gl.uniform3f(hairP.at("gust"), ...o.gust);
      gl.bindVertexArray(hairA);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 12, Math.round(HAIRS * part));

      share(faceP, o);
      gl.enable(gl.BLEND);
      gl.bindVertexArray(ballA);
      gl.uniform1f(at("mouth"), 1);
      gl.uniform4f(at("ball"), 0, -0.1, 0.1, 0.36);
      gl.drawArrays(gl.TRIANGLES, many, many);
    },
  };
}
