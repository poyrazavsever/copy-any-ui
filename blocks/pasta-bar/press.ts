import { Heap, type Quat, turn, type Vec } from "./heap";
import { fragment, shadeFragment, shadeVertex, vertex } from "./shader";
import { build, type ShapeId, shapeIds, shapes } from "./shapes";

type Mat = Float32Array;
type Part = {
  buffer: WebGLBuffer;
  index: WebGLBuffer;
  length: number;
  vao: WebGLVertexArrayObject;
};

export type PressSetup = {
  canvas: HTMLCanvasElement;
  shape: ShapeId;
  calm: boolean;
  onCount: (pieces: number) => void;
  onReady: () => void;
  onLost: () => void;
};

/** How many pieces make a bowl. */
export const bowlOf: Record<ShapeId, number> = {
  rigatoni: 28,
  fusilli: 28,
  radiatori: 28,
  bucatini: 57,
  orecchiette: 42,
};

const soon = () => new Promise((done) => setTimeout(done, 24));
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const unit = (v: Vec): Vec => {
  const l = Math.hypot(...v);
  return [v[0] / l, v[1] / l, v[2] / l];
};
const cross = (a: Vec, b: Vec): Vec => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

/** Height of the picture for a width of one. The style sheet uses the same number. */
const TALL = 1.14;

/** The machine faces left, towards the room and a touch down. */
const CENTRE: Vec = [0.5, 1.56, -0.1];
const AXIS = unit([-0.55, -0.13, 0.83]);
const SUN = unit([-0.55, 0.9, 0.62]);
const EYE: Vec = [0, 3.7, 10.6];
const FACING: Quat = (() => {
  const x = unit(cross([0, 1, 0], AXIS));
  const y = cross(AXIS, x);
  const w = Math.sqrt(1 + x[0] + y[1] + AXIS[2]) / 2;
  return [(y[2] - AXIS[1]) / (4 * w), (AXIS[0] - x[2]) / (4 * w), (x[1] - y[0]) / (4 * w), w];
})();

/** Columns first, as WebGL wants them. */
function look(from: Vec, to: Vec, half: [number, number], shift: [number, number], deep?: number) {
  const z = unit([from[0] - to[0], from[1] - to[1], from[2] - to[2]]);
  const x = unit(cross([0, 1, 0], z));
  const y = cross(z, x);
  const far = Math.hypot(from[0] - to[0], from[1] - to[1], from[2] - to[2]);
  const dot = (a: Vec) => -(a[0] * from[0] + a[1] * from[1] + a[2] * from[2]);
  const m = new Float32Array(16);
  if (deep) {
    // Straight lines of light.
    const rows = [x, y, z].map((a, i) => a.map((v) => v / (i < 2 ? half[i] : -deep)));
    for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) m[c * 4 + r] = rows[r][c];
    m[12] = dot(x) / half[0];
    m[13] = dot(y) / half[1];
    m[14] = -dot(z) / deep - far / deep;
    m[15] = 1;
    return m;
  }
  // `half` is what the picture shows at the target; `shift` moves it, like a view camera.
  const [n, f] = [far - 5, far + 9];
  const [sx, sy] = [far / half[0], far / half[1]];
  for (let c = 0; c < 3; c++) {
    m[c * 4] = x[c] * sx - z[c] * shift[0];
    m[c * 4 + 1] = y[c] * sy - z[c] * shift[1];
    m[c * 4 + 2] = (-z[c] * (f + n)) / (f - n);
    m[c * 4 + 3] = -z[c];
  }
  m[12] = dot(x) * sx - dot(z) * shift[0];
  m[13] = dot(y) * sy - dot(z) * shift[1];
  m[14] = (-dot(z) * (f + n)) / (f - n) - (2 * f * n) / (f - n);
  m[15] = -dot(z);
  return m;
}

const TAU = Math.PI * 2;
/** A turned part: the profile runs from the axis outwards and back again. */
const lathe = (profile: [number, number][], nu = 96, x = 0, y = 0, dark = 0) =>
  profile.slice(1).map((to, i) => {
    const from = profile[i];
    return {
      nu,
      nv: 1,
      dark,
      at: (u: number, v: number): Vec => {
        const a = -u * TAU;
        const r = from[0] + (to[0] - from[0]) * v;
        return [x + Math.cos(a) * r, y + Math.sin(a) * r, from[1] + (to[1] - from[1]) * v];
      },
    };
  });

const flat = (a: Vec, b: Vec, c: Vec, d: Vec) => ({
  nu: 1,
  nv: 1,
  at: (u: number, v: number): Vec =>
    [0, 1, 2].map(
      (i) => (a[i] + (b[i] - a[i]) * u) * (1 - v) + (d[i] + (c[i] - d[i]) * u) * v,
    ) as Vec,
});

/** A round bar standing up. */
const post = (x: number, y0: number, y1: number, z: number, r: number) =>
  lathe(
    [
      [0, y1],
      [r * 0.8, y1],
      [r, y1 - r * 0.3],
      [r, y0 + r * 0.3],
      [r * 0.8, y0],
      [0, y0],
    ],
    20,
  ).map((s) => ({
    ...s,
    at: (u: number, v: number): Vec => {
      const [a, b, c] = s.at(u, v);
      return [x + a, c, z - b];
    },
  }));

const BLADE = 1.17;
const machine = {
  plate: lathe([
    [0, 0],
    [0.955, 0],
    [0.985, -0.02],
    [0.985, -0.06],
    [0.955, -0.08],
    [0, -0.08],
  ]),
  collar: [
    ...lathe([
      [1, -0.3],
      [1, 0.015],
      [1.015, 0.035],
      [1.1, 0.035],
      [1.125, 0.01],
      [1.125, -0.3],
      [1.1, -0.33],
      [1.04, -0.33],
      [1.04, -4.5],
    ]),
  ],
  back: lathe([
    [0, -1.05],
    [1, -1.05],
  ]),
  steel: [
    ...Array.from({ length: 8 }, (_, i) => {
      const a = ((i + 0.5) / 8) * TAU;
      return lathe(
        [
          [0, 0.056],
          [0.021, 0.056],
          [0.029, 0.048],
          [0.029, 0.03],
        ],
        14,
        Math.cos(a) * 1.058,
        Math.sin(a) * 1.058,
      );
    }).flat(),
    ...post(-1.165, -0.62, 1.66, 0.052, 0.034),
    ...post(1.165, -0.62, 1.66, 0.052, 0.034),
  ],
  blade: [
    flat([-1.17, 0, 0.044], [1.17, 0.14, 0.044], [1.17, 0.2, 0.062], [-1.17, 0.06, 0.062]),
    flat([-1.17, 0.06, 0.062], [1.17, 0.2, 0.062], [1.17, 0.4, 0.062], [-1.17, 0.4, 0.062]),
    flat([-1.17, 0.4, 0.062], [1.17, 0.4, 0.062], [1.17, 0.4, 0.044], [-1.17, 0.4, 0.044]),
    flat([1.17, 0.14, 0.044], [-1.17, 0, 0.044], [-1.17, 0.4, 0.044], [1.17, 0.4, 0.044]),
  ],
};

const FAR = -100;
const room = (p: Vec): Vec => turn(FACING, p).map((c, i) => c + CENTRE[i]) as Vec;

/** The press: dough out of the die, the blade, the counter. Draws only while something moves. */
export class Press {
  private gl: WebGL2RenderingContext;
  private programs: { main: WebGLProgram; shade: WebGLProgram };
  private parts = new Map<string, Part>();
  private many: WebGLBuffer;
  private depth!: { frame: WebGLFramebuffer; size: number };
  private places = new Map<string, WebGLUniformLocation | null>();
  private view: Mat;
  private light: Mat;
  private colors: Record<string, Float32Array> = {};
  private frame = 0;
  private before = 0;
  private spare = 0;
  private ready = false;
  private closed = false;
  private seen = true;
  private watch: ResizeObserver;
  private sight: IntersectionObserver;
  private ratio = 1;
  private slow = 0;

  heap = new Heap({ left: -1.8, right: 1.7, back: 0.25, front: 1.95 });
  private shape: ShapeId;
  private next: ShapeId;
  /** Dough outside, for every hole. */
  private out: number[] = [];
  /** Strands this stroke of the blade has not reached yet. */
  private uncut = new Set<number>();
  private flow = 0;
  private holding = false;
  /** Pieces still to make after a tap. */
  private owed = 0;
  private cutting = -1;
  private flipping = -1;
  private made = 0;
  private told = -1;

  constructor(private setup: PressSetup) {
    const { canvas } = setup;
    const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
    if (!gl) throw new Error("no WebGL");
    this.gl = gl;
    this.shape = this.next = setup.shape;
    this.programs = {
      main: this.program(vertex, fragment),
      shade: this.program(shadeVertex, shadeFragment),
    };
    // A little taller than wide; the counter starts 37.5% of the width above the lower edge.
    this.view = look(EYE, [0, 1, 0], [2.18, 2.18 * TALL], [0, 1 / TALL - 1]);
    this.light = look(
      [SUN[0] * 8, 1 + SUN[1] * 8, 0.4 + SUN[2] * 8],
      [0, 1, 0.4],
      [2.7, 2.7],
      [0, 0],
      5,
    );
    this.many = gl.createBuffer();
    for (const id of shapeIds) this.part(id, build(shapes[id].surfaces));
    for (const [name, surfaces] of Object.entries(machine)) this.part(name, build(surfaces));
    this.part("table", build([flat([-9, 0, 9], [9, 0, 9], [9, 0, -1.4], [-9, 0, -1.4])]));
    this.opening();

    this.watch = new ResizeObserver(() => this.wake());
    this.watch.observe(canvas);
    this.sight = new IntersectionObserver(([entry]) => {
      this.seen = entry.isIntersecting;
      if (this.seen) this.wake();
      else this.holding = false;
    });
    this.sight.observe(canvas);
    canvas.addEventListener("webglcontextlost", this.lost);
    document.addEventListener("visibilitychange", this.wake);
    this.start();
  }

  /** The first picture: two rounds on the counter and a third on its way. */
  private opening() {
    this.out = shapes[this.shape].holes.map(() => 0);
    for (let n = 0; n < 2; n++) {
      for (let i = 0; i < this.out.length; i++) {
        this.out[i] = shapes[this.shape].length;
        this.drop(i);
      }
      for (let i = 0; i < 230; i++) this.heap.step();
    }
    for (let i = 0; i < 200; i++) this.heap.step();
    this.out.fill(shapes[this.shape].length * 0.72);
  }

  private program(v: string, f: string) {
    const { gl } = this;
    const program = gl.createProgram();
    for (const [kind, text] of [
      [gl.VERTEX_SHADER, v],
      [gl.FRAGMENT_SHADER, f],
    ] as const) {
      const shader = gl.createShader(kind) as WebGLShader;
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    return program;
  }

  private part(name: string, mesh: ReturnType<typeof build>) {
    const { gl } = this;
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.data, gl.STATIC_DRAW);
    for (const [at, size, from] of [
      [0, 3, 0],
      [1, 3, 12],
      [2, 1, 24],
    ]) {
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, size, gl.FLOAT, false, 28, from);
    }
    const index = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.index, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.many);
    for (let i = 0; i < 3; i++) {
      gl.enableVertexAttribArray(3 + i);
      gl.vertexAttribDivisor(3 + i, 1);
    }
    gl.bindVertexArray(null);
    this.parts.set(name, { buffer, index, length: mesh.index.length, vao });
  }

  private lost = (e?: Event) => {
    e?.preventDefault();
    if (this.closed) return;
    this.close();
    this.setup.onLost();
  };

  private at(program: WebGLProgram, name: string) {
    const key = `${program === this.programs.main}${name}`;
    if (!this.places.has(key)) this.places.set(key, this.gl.getUniformLocation(program, name));
    return this.places.get(key) ?? null;
  }

  private async start() {
    const { gl, programs } = this;
    const list = Object.values(programs);
    const ask = gl.getExtension("KHR_parallel_shader_compile");
    if (ask)
      while (
        !gl.isContextLost() &&
        !list.every((p) => gl.getProgramParameter(p, ask.COMPLETION_STATUS_KHR))
      )
        await soon();
    if (this.closed) return;
    if (!list.every((p) => gl.getProgramParameter(p, gl.LINK_STATUS))) return this.lost();

    const style = getComputedStyle(this.setup.canvas);
    const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const read = (name: string, linear = true) => {
      if (!probe) return new Float32Array([1, 1, 1]);
      probe.fillStyle = style.getPropertyValue(name).trim();
      probe.fillRect(0, 0, 1, 1);
      const rgb = [...probe.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => v / 255);
      return new Float32Array(linear ? rgb.map((v) => v ** 2.2) : rgb);
    };
    this.colors = {
      dough: read("--page-pasta"),
      bronze: read("--page-bronze"),
      enamel: read("--page-enamel"),
      steel: read("--page-steel"),
      wall: read("--page-bg"),
      table: read("--page-accent"),
      shadow: read("--page-shadow", false),
    };

    const size = 1024;
    const map = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, map);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, size, size);
    for (const [k, v] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    const frame = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, map, 0);
    this.depth = { frame, size };

    this.ready = true;
    this.draw();
    await this.drawn();
    const begun = performance.now();
    this.draw();
    await this.drawn();
    if (this.closed || gl.isContextLost()) return;
    const took = performance.now() - begun;
    if (took > 1400) return this.lost();
    this.ratio = took > 200 ? 0.5 : took > 70 ? 0.75 : 1;
    this.setup.onReady();
    this.tell();
    this.wake();
  }

  /** Resolves when everything asked for so far has really been drawn. */
  private async drawn() {
    const { gl } = this;
    const mark = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    while (mark && !gl.isContextLost() && gl.getSyncParameter(mark, gl.SYNC_STATUS) !== gl.SIGNALED)
      await soon();
  }

  /** Where the blade is, from 0 (up) to 1 (through), and if it is on its way down. */
  private bladeAt() {
    if (this.cutting < 0) return 0;
    const t = this.cutting;
    if (t < 0.15) return (t / 0.15) ** 1.6;
    const back = clamp((t - 0.19) / 0.4);
    return 1 - back * back * (3 - 2 * back);
  }

  /** Every group to draw: which part, what it is made of, and its copies. */
  private scene() {
    const list: { part: string; what: number; color: string; copies: number[] }[] = [];
    const still = [...CENTRE, 0, ...FACING, FAR, 0.5, 0, 0];
    const put = (part: string, what: number, color: string, copies = still) =>
      list.push({ part, what, color, copies });
    for (const id of shapeIds) {
      const { length, holes, twist, droop } = shapes[id];
      const copies: number[] = [];
      for (const p of this.heap.pieces) {
        if (p.id !== id) continue;
        const off = turn(p.q, p.rest);
        copies.push(p.at[0] - off[0], p.at[1] - off[1], p.at[2] - off[2], p.k, ...p.q);
        copies.push(length * (1 - p.part), p.tone, twist, 0);
      }
      if (id === this.shape && this.flipping < 0)
        for (let i = 0; i < holes.length; i++) {
          if (this.out[i] < 0.004) continue;
          copies.push(...room([holes[i][0], holes[i][1], -0.012]), this.hang(i, droop), ...FACING);
          copies.push(length - this.out[i] - 0.012, this.tone(i), twist, 0);
        }
      if (copies.length) put(id, 0, "dough", copies);
    }
    put("plate", 1, "bronze", this.plate());
    put("collar", 2, "enamel");
    put("back", 5, "enamel");
    put("steel", 3, "steel");
    const drop = room([0, BLADE - this.bladeAt() * 2.12, 0]);
    put("blade", 3, "steel", [...drop, 0, ...FACING, FAR, 0.5, 0, 0]);
    return list;
  }

  /** Changing the die: it turns over like a coin, the new holes are on the other side. */
  private plate() {
    const t = clamp(this.flipping / 0.55);
    const eased = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
    const a = this.flipping < 0 ? 0 : eased * Math.PI;
    const [x, y, z, w] = FACING;
    const [s, c] = [Math.sin(a / 2), Math.cos(a / 2)];
    const q = [x * c - z * s, y * c + w * s, z * c + x * s, w * c - y * s];
    // Turn about the middle of the plate, not its face.
    const mid = room([0, 0, -0.04]);
    const off = turn(q as Quat, [0, 0, 0.04]);
    return [mid[0] + off[0], mid[1] + off[1], mid[2] + off[2], 0, ...q, FAR, 0.5, 0, 0];
  }

  private tone(i: number) {
    return (((this.made - (this.made % 97)) * 0.13 + i * 0.618 + 0.2) % 1) * 0.9 + 0.05;
  }

  private hang(i: number, droop: number) {
    const far = this.out[i] / shapes[this.shape].length;
    return droop * (0.35 + 0.65 * far) * (0.82 + 0.4 * ((i * 0.618 + 0.35) % 1));
  }

  private draw() {
    const { gl, programs } = this;
    const { canvas } = this.setup;
    const sharp = clamp(devicePixelRatio * 1.25, 1.25, 2) * this.ratio;
    const w = Math.round(canvas.clientWidth * sharp);
    const h = Math.round(canvas.clientHeight * sharp);
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const list = this.scene();
    const all = new Float32Array(list.flatMap((g) => g.copies));
    gl.bindBuffer(gl.ARRAY_BUFFER, this.many);
    gl.bufferData(gl.ARRAY_BUFFER, all, gl.DYNAMIC_DRAW);
    gl.enable(gl.DEPTH_TEST);

    const paint = (program: WebGLProgram, color: boolean) => {
      let from = 0;
      for (const g of list) {
        const part = this.parts.get(g.part);
        const count = g.copies.length / 12;
        if (part) {
          gl.bindVertexArray(part.vao);
          for (let i = 0; i < 3; i++)
            gl.vertexAttribPointer(3 + i, 4, gl.FLOAT, false, 48, from * 48 + i * 16);
          if (color) {
            gl.uniform1i(this.at(program, "what"), g.what);
            gl.uniform3fv(this.at(program, "base"), this.colors[g.color]);
          }
          gl.drawElementsInstanced(gl.TRIANGLES, part.length, gl.UNSIGNED_SHORT, 0, count);
        }
        from += count;
      }
    };

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.depth.frame);
    gl.viewport(0, 0, this.depth.size, this.depth.size);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
    gl.useProgram(programs.shade);
    gl.uniformMatrix4fv(this.at(programs.shade, "light"), false, this.light);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1.5, 3);
    paint(programs.shade, false);
    gl.disable(gl.POLYGON_OFFSET_FILL);

    const { main } = programs;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
    gl.useProgram(main);
    gl.uniformMatrix4fv(this.at(main, "view"), false, this.view);
    gl.uniformMatrix4fv(this.at(main, "light"), false, this.light);
    gl.uniform3fv(this.at(main, "wall"), this.colors.wall);
    gl.uniform3fv(this.at(main, "table"), this.colors.table);
    gl.uniform3fv(this.at(main, "eye"), EYE);
    gl.uniform3fv(this.at(main, "sun"), SUN);
    gl.uniform4fv(this.at(main, "frame"), FACING);
    const die = shapes[this.flipping > 0.275 ? this.next : this.shape];
    gl.uniform2fv(this.at(main, "holes[0]"), die.holes.flat());
    gl.uniform1i(this.at(main, "count"), die.holes.length);
    gl.uniform1i(this.at(main, "opening"), die.opening);
    gl.uniform1f(this.at(main, "hole"), die.hole);
    paint(main, true);

    const table = this.parts.get("table");
    if (table) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.many);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([0, 0, 0, 0, 0, 0, 0, 1, FAR, 0, 0, 0]),
        gl.DYNAMIC_DRAW,
      );
      gl.bindVertexArray(table.vao);
      for (let i = 0; i < 3; i++) gl.vertexAttribPointer(3 + i, 4, gl.FLOAT, false, 48, i * 16);
      gl.uniform1i(this.at(main, "what"), 4);
      gl.uniform3fv(this.at(main, "base"), this.colors.shadow);
      gl.drawElementsInstanced(gl.TRIANGLES, table.length, gl.UNSIGNED_SHORT, 0, 1);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }
    gl.bindVertexArray(null);
  }

  /** One strand comes off: from here on it is a piece that falls. */
  private drop(i: number) {
    const { holes, length, droop } = shapes[this.shape];
    const part = clamp(this.out[i] / length, 0.1);
    const tone = this.tone(i);
    const wild = length < 0.3 ? 2.1 : 1;
    const push = AXIS.map((c) => c * (0.5 + tone * 0.9) * wild) as Vec;
    push[1] -= 0.5;
    push[0] += (tone - 0.5) * 1.1 * wild;
    const from = room([holes[i][0], holes[i][1], 0.02]);
    this.heap.add(this.shape, part, this.hang(i, droop), tone, from, FACING, push);
    this.out[i] = 0;
    this.made++;
  }

  private tell() {
    const n = this.heap.pieces.filter((p) => !p.leaving).length;
    if (n !== this.told) {
      this.told = n;
      this.setup.onCount(n);
    }
  }

  private cut() {
    if (this.cutting >= 0) return;
    const there = this.heap.pieces.filter((p) => !p.leaving).length;
    if (there >= bowlOf[this.shape]) this.heap.sweep();
    this.cutting = 0;
    this.uncut = new Set(this.out.keys());
  }

  private wake = () => {
    if (this.frame || !this.ready || this.closed || !this.seen || document.hidden) return;
    this.before = 0;
    this.frame = requestAnimationFrame(this.tick);
  };

  private tick = (now: number) => {
    this.frame = 0;
    if (this.closed || !this.seen || document.hidden) return;
    const gap = this.before ? now - this.before : 16;
    this.before = now;
    this.slow = gap > 34 ? this.slow + 1 : Math.max(0, this.slow - 0.3);
    if (this.slow > 8 && this.ratio > 0.5) {
      this.ratio *= 0.8;
      this.slow = 0;
    }
    const busy = this.move(Math.min(gap / 1000, 0.05));
    this.draw();
    this.tell();
    if (busy) this.frame = requestAnimationFrame(this.tick);
  };

  /** Moves everything on by `dt` seconds. True while there is more to come. */
  move(dt: number) {
    const shape = shapes[this.shape];
    const { length, holes } = shape;

    if (this.flipping >= 0) {
      this.flipping += dt;
      if (this.flipping >= 0.55) {
        this.flipping = -1;
        this.shape = this.next;
        this.out = shapes[this.shape].holes.map(() => 0);
        this.owed = Math.max(this.owed, this.shape === "orecchiette" ? 3 : 1);
      }
    } else if (this.next !== this.shape && this.cutting < 0) {
      if (this.out.some((o) => o > 0.03)) this.cut();
      else {
        this.flipping = 0;
        this.flow = 0;
        this.heap.sweep();
      }
    }

    // The screw takes a moment to build pressure and a moment to lose it.
    const pressing = this.next === this.shape && (this.holding || this.owed > 0);
    const wanted = pressing && this.cutting < 0 && this.flipping < 0 ? shape.speed : 0;
    this.flow += (wanted - this.flow) * (1 - Math.exp(-dt * (wanted ? 7 : 16)));
    if (this.flow > 0.004 && this.flipping < 0) {
      for (let i = 0; i < this.out.length; i++)
        if (this.cutting < 0 || this.uncut.has(i))
          this.out[i] = Math.min(length, this.out[i] + this.flow * dt);
      if (this.out[0] >= length && this.cutting < 0) {
        this.owed = Math.max(0, this.owed - 1);
        this.cut();
      }
    } else this.flow = 0;

    if (this.cutting >= 0) {
      this.cutting += dt;
      const y = BLADE - this.bladeAt() * 2.12;
      if (this.cutting < 0.2)
        for (const i of this.uncut) {
          const lip = y + 0.07 + holes[i][0] * 0.06;
          if (holes[i][1] <= lip && this.cutting <= 0.15) continue;
          this.uncut.delete(i);
          if (this.out[i] > 0.02) this.drop(i);
        }
      if (this.cutting > 0.59) this.cutting = -1;
    }

    this.spare = Math.min(this.spare + dt, 0.05);
    while (this.spare > 1 / 120) {
      if (!this.heap.asleep) this.heap.step();
      this.spare -= 1 / 120;
    }
    return (
      pressing ||
      this.flow > 0 ||
      this.cutting >= 0 ||
      this.flipping >= 0 ||
      this.next !== this.shape ||
      !this.heap.asleep
    );
  }

  /** Change the die. */
  choose(id: ShapeId) {
    this.next = id;
    if (this.setup.calm) this.settle(() => this.next === this.shape && this.owed === 0);
    this.wake();
  }

  press() {
    this.holding = true;
    this.wake();
  }

  /** Let go: the blade comes down where the dough is. */
  letGo() {
    if (!this.holding) return;
    this.holding = false;
    if (this.owed || this.cutting >= 0 || this.flipping >= 0) return;
    if (this.out[0] > shapes[this.shape].length * 0.3) this.cut();
    this.wake();
  }

  /** One full round, for a short tap or a key. */
  once() {
    this.holding = false;
    this.owed = Math.min(this.owed + 1, 3);
    if (this.setup.calm) this.settle(() => this.owed === 0);
    this.wake();
  }

  /** Without movement: work the result out and show it. */
  private settle(done: () => boolean) {
    for (let i = 0; i < 2400; i++) {
      const more = this.move(1 / 120);
      if (done() && !more) break;
    }
  }

  close() {
    this.closed = true;
    cancelAnimationFrame(this.frame);
    this.watch.disconnect();
    this.sight.disconnect();
    this.setup.canvas.removeEventListener("webglcontextlost", this.lost);
    document.removeEventListener("visibilitychange", this.wake);
  }
}
