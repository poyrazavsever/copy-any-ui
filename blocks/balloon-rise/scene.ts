import { balloonMesh } from "./cloth";
import { LAND, MEADOW } from "./flight";
import { heightAt, makeLand } from "./land";
import {
  clothFragment,
  clothVertex,
  landFragment,
  landVertex,
  skyFragment,
  skyVertex,
  standFragment,
  standVertex,
} from "./shaders";

/** What the camera needs to know about the flight. */
export type Shot = {
  x: number;
  z: number;
  height: number;
  flame: number;
  rise: number;
  time: number;
  turn: number;
  lean: number;
};

const ZOOM = 2.75;
const smooth = (v: number) => {
  const t = Math.min(1, Math.max(0, v));
  return t * t * (3 - 2 * t);
};

/** The camera keeps the balloon in its place; the horizon rises a little and the land opens. */
export function frame(w: number, h: number, shot: Shot) {
  const wide = w / h;
  // On a tall screen the words stand above the balloon, so it hangs lower and further away.
  const upright = Math.min(1, Math.max(0, (0.98 - wide) / 0.235));
  const away = Math.min(113, 62 + 149 * Math.max(0, 0.98 - wide));
  const across = Math.min(0.34, 0.12 + 0.13 * wide) * (1 - upright);
  const middle = 0.06 - 0.25 * upright;
  const open = smooth((shot.height - 20) / 760);
  const [low, high] = [-0.46 - 0.05 * upright, -0.04 - 0.2 * upright];
  const line = low + (high - low) * open;
  const ground = heightAt(shot.x, shot.z);
  const eyeX = shot.x;
  const eyeZ = shot.z + away;
  const y = ground + shot.height + 15 - ((middle - line) * away) / ZOOM;
  const eye = [eyeX, Math.max(heightAt(eyeX, eyeZ) + 4, y), eyeZ];
  return { eye, lens: [ZOOM / wide, ZOOM, across, line], ground, away };
}

type Kit = { program: WebGLProgram; at: (name: string) => WebGLUniformLocation | null };

export class Scene {
  private gl: WebGL2RenderingContext;
  private kits: Record<"sky" | "land" | "stand" | "cloth", Kit>;
  private arrays: Record<string, { vao: WebGLVertexArrayObject; count: number; many: number }> = {};
  private solid = 0;
  private quality = 1;
  private slow = 0;
  private share = 1;
  private paints: Record<string, number[]> = {};

  /** `bare` leaves out one half of the picture, to make the stills. */
  constructor(
    private canvas: HTMLCanvasElement,
    private bare?: "land" | "balloon",
  ) {
    const gl = canvas.getContext("webgl2", {
      alpha: bare === "balloon",
      antialias: true,
      preserveDrawingBuffer: !!bare,
    });
    if (!gl) throw new Error("no WebGL");
    this.gl = gl;
    this.kits = {
      sky: this.build(skyVertex, skyFragment),
      land: this.build(landVertex, landFragment),
      stand: this.build(standVertex, standFragment),
      cloth: this.build(clothVertex, clothFragment),
    };
  }

  private build(vertex: string, fragment: string): Kit {
    const { gl } = this;
    const program = gl.createProgram();
    for (const [kind, text] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(kind) as WebGLShader;
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    ["spot", "face", "place"].forEach((name, i) => {
      gl.bindAttribLocation(program, i, name);
    });
    gl.linkProgram(program);
    const known = new Map<string, WebGLUniformLocation | null>();
    return {
      program,
      at: (name) => {
        if (!known.has(name)) known.set(name, gl.getUniformLocation(program, name));
        return known.get(name) ?? null;
      },
    };
  }

  /** Waits for the shaders, then paints the map and plants the trees. */
  async ready() {
    const { gl } = this;
    const ask = gl.getExtension("KHR_parallel_shader_compile");
    for (const { program } of Object.values(this.kits)) {
      if (ask)
        while (!gl.isContextLost() && !gl.getProgramParameter(program, ask.COMPLETION_STATUS_KHR))
          await new Promise((done) => setTimeout(done, 24));
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
    }
    if (gl.isContextLost()) return false;

    const style = getComputedStyle(this.canvas);
    const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    for (const [name, key] of [
      ["peach", "--hero-peach"],
      ["blue", "--hero-bg"],
      ["mauve", "--hero-mauve"],
      ["red", "--hero-accent"],
      ["white", "--hero-cloth"],
      ["navy", "--hero-navy"],
    ]) {
      if (!probe) break;
      probe.fillStyle = style.getPropertyValue(key).trim();
      probe.fillRect(0, 0, 1, 1);
      this.paints[name] = [...probe.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => v / 255);
    }

    const land = makeLand();
    const soft = gl.getExtension("EXT_texture_filter_anisotropic");
    [land.colours, land.furrows].forEach((picture, unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, picture);
      if (unit) {
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      } else {
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        if (soft) gl.texParameteri(gl.TEXTURE_2D, soft.TEXTURE_MAX_ANISOTROPY_EXT, 8);
      }
    });

    const list = (name: string, data: Float32Array, sizes: number[], many?: Float32Array) => {
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      const all = sizes.reduce((a, b) => a + b, 0);
      const load = (d: Float32Array) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, d as Float32Array<ArrayBuffer>, gl.STATIC_DRAW);
      };
      load(data);
      let from = 0;
      sizes.forEach((size, i) => {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, size, gl.FLOAT, false, all * 4, from * 4);
        from += size;
      });
      if (many) {
        load(many);
        gl.enableVertexAttribArray(2);
        gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 0, 0);
        gl.vertexAttribDivisor(2, 1);
      }
      this.arrays[name] = { vao, count: data.length / all, many: many ? many.length / 4 : 0 };
    };

    list("sky", new Float32Array([-1, -1, 3, -1, -1, 3]), [2]);

    const fan: number[] = [];
    const [turns, rings] = [110, 150];
    const spot = (i: number, j: number) => [
      ((i / turns) * 2 - 1) * 1.12,
      9 * (26000 / 9) ** (j / rings),
    ];
    for (let j = 0; j < rings; j++)
      for (let i = 0; i < turns; i++) {
        const [a, b, c, d] = [spot(i, j), spot(i + 1, j), spot(i + 1, j + 1), spot(i, j + 1)];
        fan.push(...a, ...b, ...c, ...a, ...c, ...d);
      }
    list("land", new Float32Array(fan), [2]);

    // A tree is a ball of eighty faces with soft normals.
    const g = (1 + Math.sqrt(5)) / 2;
    const tips = [
      [-1, g, 0],
      [1, g, 0],
      [-1, -g, 0],
      [1, -g, 0],
      [0, -1, g],
      [0, 1, g],
      [0, -1, -g],
      [0, 1, -g],
      [g, 0, -1],
      [g, 0, 1],
      [-g, 0, -1],
      [-g, 0, 1],
    ].map((v) => v.map((n) => n / Math.hypot(1, g)));
    const faces =
      "0b5 051 017 07a 0ab 159 5b4 ba2 a76 718 394 342 326 368 389 495 24b 62a 867 981".split(" ");
    const ball: number[] = [];
    const half = (a: number[], b: number[]) => {
      const m = a.map((v, i) => v + b[i]);
      return m.map((v) => v / Math.hypot(...m));
    };
    for (const f of faces) {
      const [a, b, c] = [...f].map((n) => tips[Number.parseInt(n, 16)]);
      const [d, e, o] = [half(a, b), half(b, c), half(c, a)];
      for (const v of [a, d, o, d, b, e, o, e, c, d, e, o]) ball.push(...v, ...v);
    }
    list("trees", new Float32Array(ball), [3, 3], land.trees);

    // A house: walls five metres high and a steep roof.
    const home: number[] = [];
    const wall = (p: number[][], n: number[]) => {
      for (let i = 1; i < p.length - 1; i++)
        for (const q of [p[0], p[i], p[i + 1]]) home.push(...q, ...n);
    };
    const [x, z, eave, top] = [6.5, 4, 5, 9.5];
    for (const s of [-1, 1]) {
      wall(
        [
          [-x, 0, s * z],
          [x, 0, s * z],
          [x, eave, s * z],
          [-x, eave, s * z],
        ],
        [0, 0, s],
      );
      wall(
        [
          [s * x, 0, -z],
          [s * x, 0, z],
          [s * x, eave, z],
          [s * x, top, 0],
          [s * x, eave, -z],
        ],
        [s, 0, 0],
      );
      wall(
        [
          [-x - 0.7, 6, s * (z - 0.2)],
          [x + 0.7, 6, s * (z - 0.2)],
          [x + 0.7, top + 0.6, 0],
          [-x - 0.7, top + 0.6, 0],
        ],
        [0, 0.66, s * 0.75],
      );
    }
    list("houses", new Float32Array(home), [3, 3], land.houses);

    const balloon = balloonMesh();
    this.solid = balloon.solid;
    list("cloth", balloon.corners, [3, 3, 4]);
    return true;
  }

  private use(name: "sky" | "land" | "stand" | "cloth", eye: number[], lens: number[], t: number) {
    const { gl } = this;
    const kit = this.kits[name];
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
    gl.useProgram(kit.program);
    gl.uniform3fv(kit.at("eye"), eye);
    gl.uniform4fv(kit.at("lens"), lens);
    gl.uniform1f(kit.at("time"), t);
    for (const [key, value] of Object.entries(this.paints)) gl.uniform3fv(kit.at(key), value);
    return kit.at;
  }

  draw(shot: Shot) {
    const { gl, canvas, bare } = this;
    const [w, h] = [canvas.clientWidth, canvas.clientHeight];
    if (!w || !h || gl.isContextLost()) return;
    const ratio = Math.min(devicePixelRatio, 2) * this.quality;
    const [pw, ph] = [Math.round(w * ratio), Math.round(h * ratio)];
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    const { eye, lens, ground } = frame(w, h, shot);
    gl.viewport(0, 0, pw, ph);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.BLEND);
    const show = (name: string, share = 1) => {
      const { vao, count, many } = this.arrays[name];
      gl.bindVertexArray(vao);
      if (many) gl.drawArraysInstanced(gl.TRIANGLES, 0, count, Math.round(many * share));
      else gl.drawArrays(gl.TRIANGLES, 0, count);
    };

    if (bare !== "balloon") {
      gl.disable(gl.DEPTH_TEST);
      this.use("sky", eye, lens, shot.time);
      show("sky");
      gl.enable(gl.DEPTH_TEST);
      let at = this.use("land", eye, lens, shot.time);
      gl.uniform1i(at("colours"), 0);
      gl.uniform1i(at("furrows"), 1);
      const low = 1 - Math.min(1, shot.height / 190);
      gl.uniform4f(at("under"), shot.x, shot.z, bare ? 0 : 0.42 * low, 8 + shot.height * 0.03);
      show("land");
      at = this.use("stand", eye, lens, shot.time);
      gl.uniform1f(at("house"), 0);
      show("trees", this.share);
      gl.uniform1f(at("house"), 1);
      show("houses");
    }
    if (bare !== "land") {
      gl.enable(gl.DEPTH_TEST);
      const at = this.use("cloth", eye, lens, shot.time);
      gl.uniform3f(at("hang"), shot.x, ground + shot.height, shot.z);
      gl.uniform3f(at("mood"), shot.turn, shot.rise / 50, shot.lean);
      gl.uniform1f(at("flame"), shot.flame);
      const { vao, count } = this.arrays.cloth;
      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLES, 0, this.solid);
      if (shot.flame > 0.02) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        gl.drawArrays(gl.TRIANGLES, this.solid, count - this.solid);
        gl.depthMask(true);
      }
    }
    gl.bindVertexArray(null);
  }

  /** Late frames: first fewer trees, then a coarser picture. False when it is hopeless. */
  pace(gap: number) {
    this.slow = gap > 34 ? this.slow + 1 : Math.max(0, this.slow - 0.3);
    if (this.slow < 7) return true;
    this.slow = 0;
    if (this.share > 0.4) this.share = 0.4;
    else if (this.quality > 0.45) this.quality *= 0.75;
    else return gap < 220;
    return true;
  }

  close() {
    const { gl } = this;
    for (const { vao } of Object.values(this.arrays)) gl.deleteVertexArray(vao);
    for (const { program } of Object.values(this.kits)) gl.deleteProgram(program);
  }
}

/** Where the closest meadow is on the screen, or null when it is out of the picture. */
export function meadowOnScreen(w: number, h: number, shot: Shot): [number, number] | null {
  const { eye, lens } = frame(w, h, shot);
  const x = MEADOW.x + LAND * Math.round((shot.x - MEADOW.x) / LAND) - eye[0];
  const z = MEADOW.z + LAND * Math.round((shot.z - MEADOW.z) / LAND) - eye[2];
  if (-z < 60) return null;
  const y = heightAt(MEADOW.x, MEADOW.z) + 6 - eye[1];
  const sx = ((x / -z) * lens[0] + lens[2] + 1) / 2;
  const sy = (1 - ((y / -z) * lens[1] + lens[3])) / 2;
  return sx < 0.03 || sx > 0.97 || sy > 0.96 ? null : [sx * w, sy * h];
}
