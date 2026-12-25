import { type Fabric, fabrics } from "./fabrics";
import { boxes, build, chair, hit, type Part, PILLOW, pouf, STRIDE, sofa } from "./kit";
import { clothFragment, clothVertex, floorFragment, floorVertex } from "./shaders";

const PITCH = 0.25;
const FAR = 7;
const LOOK = 0.42;
const [CP, SP] = [Math.cos(PITCH), Math.sin(PITCH)];

export type Press = { p: number[]; n: number[]; part: number; deep: number };
export type Scene = {
  w: number;
  h: number;
  /** Dots per metre, and where the sofa stands. */
  unit: number;
  x: number;
  y: number;
  sharp: number;
  yaw: number;
  presses: Press[];
  /** The cover underneath, the one coming over it, and how far that has come (-1.6 to 1.8). */
  from: Fabric;
  to: Fabric;
  roll: number;
  /** Middle of the armchair and the pouf: x and z in metres. */
  chair: [number, number];
  pouf: [number, number];
};

const rgb = (hex: string) =>
  [1, 3, 5].map((i) => (Number.parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);

export function stage(canvas: HTMLCanvasElement, shade: string, covers: [Fabric, Fabric]) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!gl) return null;
  const program = (vertex: string, fragment: string) => {
    const p = gl.createProgram();
    for (const [type, text] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, text);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      console.warn(
        gl.getProgramInfoLog(p),
        ...(gl.getAttachedShaders(p) ?? []).map((s) => gl.getShaderInfoLog(s)),
      );
      return null;
    }
    const seen = new Map<string, WebGLUniformLocation | null>();
    return {
      p,
      at: (name: string) => {
        if (!seen.has(name)) seen.set(name, gl.getUniformLocation(p, name));
        return seen.get(name) ?? null;
      },
    };
  };
  const cloth = program(clothVertex, clothFragment);
  const floor = program(floorVertex, floorFragment);
  if (!cloth || !floor) return null;

  const model = (parts: Part[], fine: number) => {
    const { data, index } = build(parts, fine);
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    for (let i = 0; i < 4; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 3, gl.FLOAT, false, STRIDE * 4, i * 12);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
    return { vao, count: index.length, box: boxes(parts) };
  };
  const models = [model(chair, 10), model(pouf, 10), model(sofa, 16)];

  const COLS = 76;
  const ROWS = 56;
  const grid: number[] = [];
  const cells: number[] = [];
  for (let j = 0; j <= ROWS; j++)
    for (let i = 0; i <= COLS; i++) {
      grid.push((i / COLS) * 2 - 1, (j / ROWS) * 2 - 1);
      const q = j * (COLS + 1) + i;
      if (i < COLS && j < ROWS)
        cells.push(q, q + 1, q + COLS + 1, q + 1, q + COLS + 2, q + COLS + 1);
    }
  const ground = gl.createVertexArray();
  gl.bindVertexArray(ground);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(grid), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(cells), gl.STATIC_DRAW);

  const draw = (s: Scene) => {
    const w = Math.round(s.w * s.sharp);
    const h = Math.round(s.h * s.sharp);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const places = [
      { at: s.chair, yaw: 0.72, from: covers[0], to: covers[0], roll: -9 },
      { at: s.pouf, yaw: 0.4, from: covers[1], to: covers[1], roll: -9 },
      { at: [0, 0], yaw: s.yaw, from: s.from, to: s.to, roll: s.roll },
    ];
    const put = (u: NonNullable<typeof cloth>, i: number) => {
      const { at, yaw } = places[i];
      const { box } = models[i];
      gl.uniform4f(u.at("u_place"), at[0], at[1], Math.cos(yaw), Math.sin(yaw));
      gl.uniform4f(u.at("u_view"), CP, SP, FAR, LOOK);
      gl.uniform4f(
        u.at("u_screen"),
        (2 * FAR * s.unit) / s.w,
        (2 * FAR * s.unit) / s.h,
        (s.x / s.w) * 2 - 1,
        1 - (s.y / s.h) * 2,
      );
      gl.uniform4fv(u.at("u_box"), box.a);
      gl.uniform4fv(u.at("u_half"), box.b);
      gl.uniform1i(u.at("u_boxes"), box.n);
    };
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(floor.p);
    gl.uniform3fv(
      floor.at("u_shade"),
      rgb(shade).map((v) => v ** (1 / 2.2)),
    );
    gl.bindVertexArray(ground);
    for (let i = 0; i < 3; i++) {
      put(floor, i);
      gl.drawElements(gl.TRIANGLES, cells.length, gl.UNSIGNED_SHORT, 0);
    }
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.useProgram(cloth.p);
    gl.uniform1f(cloth.at("u_texel"), 1 / (s.unit * s.sharp));
    for (let i = 0; i < 3; i++) {
      const { from, to, roll } = places[i];
      const covered = [from, to, fabrics[from.pillow], fabrics[to.pillow]];
      put(cloth, i);
      gl.uniform1f(cloth.at("u_pillow"), i === 2 ? PILLOW : -1);
      const live = i === 2 ? s.presses : [];
      for (let k = 0; k < 3; k++) {
        const q = live[k];
        gl.uniform4f(
          cloth.at(`u_press[${k}]`),
          q?.p[0] ?? 0,
          q?.p[1] ?? 0,
          q?.p[2] ?? 0,
          q?.deep ?? 0,
        );
        gl.uniform4f(
          cloth.at(`u_push[${k}]`),
          -(q?.n[0] ?? 0),
          -(q?.n[1] ?? 0),
          -(q?.n[2] ?? 0),
          q?.part ?? -1,
        );
      }
      gl.uniform1iv(
        cloth.at("u_kind"),
        covered.map((f) => f.kind),
      );
      gl.uniform3fv(
        cloth.at("u_colour"),
        covered.flatMap((f) => rgb(f.colour)),
      );
      gl.uniform3fv(
        cloth.at("u_second"),
        covered.flatMap((f) => rgb(f.second)),
      );
      gl.uniform1f(cloth.at("u_roll"), roll);
      gl.bindVertexArray(models[i].vao);
      gl.drawElements(gl.TRIANGLES, models[i].count, gl.UNSIGNED_INT, 0);
    }
    gl.disable(gl.CULL_FACE);
  };

  /** What lies under this point of the picture? */
  const pick = (s: Scene, x: number, y: number) => {
    const [cy, sy] = [Math.cos(s.yaw), Math.sin(s.yaw)];
    const local = (p: number[]): [number, number, number] => [
      p[0] * cy - p[2] * sy,
      p[1],
      p[2] * cy + p[0] * sy,
    ];
    const u = (x - s.x) / s.unit / FAR;
    const v = -(y - s.y) / s.unit / FAR;
    const dir = [u, v * CP - SP, -v * SP - CP];
    const l = Math.hypot(...dir);
    return hit(sofa, local([0, LOOK + FAR * SP, FAR * CP]), local(dir.map((d) => d / l)));
  };
  return { draw, pick, lost: () => gl.isContextLost() };
}
