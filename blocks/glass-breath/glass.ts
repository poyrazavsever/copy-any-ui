import { type ColourId, LONGEST, ROUND, type Shape, shapeOf, TINT, WIDEST } from "./lamp";
import { fragment, vertex } from "./shader";

const NAMES = [
  "size",
  "radius",
  "tall",
  "belly",
  "lean",
  "spin",
  "twist",
  "waists",
  "heat",
  "lamp",
  "cap",
  "pipe",
  "lift",
  "sway",
  "split",
  "tintTop",
  "tintLow",
] as const;

type Stage = "lit" | "leaving" | "soft" | "fitting";

export type Report = {
  stage: Stage;
  seconds: number;
  heat: number;
  full: boolean;
};

const ease = (t: number) => 1 - (1 - t) ** 3;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Longest useful breath, in seconds. */
export const BREATH = 4.4;

export class Glass {
  private gl: WebGL2RenderingContext;
  private at = {} as Record<(typeof NAMES)[number], WebGLUniformLocation | null>;
  private frame = 0;
  private before = 0;
  private seen = true;
  private closed = false;
  private quality = 1;
  private slow = 0;
  private watch: ResizeObserver;
  private sight: IntersectionObserver;

  private stage: Stage = "lit";
  private clock = 0;
  private holding = false;
  private breath = 0;
  private least = 0;
  private heat = 0;
  private aspect = ROUND;
  private spin = 0;
  private speed = 0;
  private turned = 0;
  private lean = 0;
  private leanTo = 0.02;
  private waists: Shape["waists"] = [0, 0, 0, 0];
  private light = 1;
  private sway = 0;
  private swaySpeed = 0;
  private hover = 0;
  private hoverTo = 0;
  private soft = { radius: 0, height: 0, dr: 0, dh: 0 };
  private count = 0;

  constructor(
    private canvas: HTMLCanvasElement,
    private shape: Shape,
    private colour: ColourId,
    private calls: {
      report: (r: Report) => void;
      done: (shape: Shape, seconds: number) => void;
      ready: () => void;
      lost: () => void;
    },
  ) {
    const gl = canvas.getContext("webgl2", { premultipliedAlpha: true, antialias: false });
    if (!gl) throw new Error("no WebGL");
    this.gl = gl;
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
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) ?? "shader");
    }
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(program, 0, "at");
    gl.vertexAttribPointer(gl.getAttribLocation(program, "at"), 2, gl.FLOAT, false, 0, 0);
    for (const name of NAMES) this.at[name] = gl.getUniformLocation(program, name);
    this.settle();
    this.watch = new ResizeObserver(() => this.wake());
    this.watch.observe(canvas);
    this.sight = new IntersectionObserver(([entry]) => {
      this.seen = entry.isIntersecting;
      if (!this.seen) this.release();
      this.wake();
    });
    this.sight.observe(canvas);
    document.addEventListener("visibilitychange", this.wake);
    canvas.addEventListener("webglcontextlost", this.gone);
    this.draw();
    calls.ready();
  }

  private gone = (e: Event) => {
    e.preventDefault();
    if (this.closed) return;
    this.close();
    this.calls.lost();
  };

  close() {
    this.closed = true;
    cancelAnimationFrame(this.frame);
    this.watch.disconnect();
    this.sight.disconnect();
    document.removeEventListener("visibilitychange", this.wake);
    this.canvas.removeEventListener("webglcontextlost", this.gone);
  }

  private settle() {
    this.soft = { radius: this.shape.radius, height: this.shape.height, dr: 0, dh: 0 };
  }

  paintIn(colour: ColourId) {
    this.colour = colour;
    this.wake();
  }

  /** Show a finished lamp at once. */
  place(shape: Shape) {
    this.shape = shape;
    this.stage = "lit";
    this.heat = 0;
    this.light = 1;
    this.spin = 0;
    this.settle();
    this.wake();
  }

  press() {
    if (this.holding) return;
    this.holding = true;
    if (this.stage === "lit" || this.stage === "fitting") {
      this.stage = "leaving";
      this.clock = 0;
    } else if (this.stage === "soft" && this.heat > 0.12 && this.breath > 0.9) {
      // breathing in between leaves a waist
      const i = this.waists[1] ? 2 : 0;
      this.waists[i] = i ? 0.68 : 0.36;
      this.waists[i + 1] = 0.001;
    }
    this.wake();
  }

  release() {
    if (!this.holding) return;
    this.holding = false;
    this.least = 1.1;
    this.wake();
  }

  /** Sideways travel of the pointer, in widths of the stage. */
  turn(by: number) {
    this.speed = clamp(this.speed + by * 16, -15, 15);
    this.wake();
  }

  look(to: number) {
    this.hoverTo = to;
    this.wake();
  }

  private begin() {
    this.count += 1;
    this.stage = "soft";
    this.clock = 0;
    this.breath = 0;
    this.least = 0.9;
    this.heat = 1;
    this.aspect = 1.1;
    this.lean = 0;
    this.leanTo = this.count % 2 ? 0.05 : -0.05;
    this.turned = 0;
    this.speed *= 0.4;
    this.spin = 0;
    this.waists = [0, 0, 0, 0];
    this.light = 0;
    this.shape = this.now();
    this.settle();
  }

  private now(): Shape {
    const volume = 0.035 + 0.965 * Math.min(1, this.breath / BREATH) ** 0.8;
    return shapeOf(volume, this.aspect, {
      waists: [...this.waists],
      twist: clamp(Math.abs(this.turned) * 0.16, 0.12, 3.2) * (this.turned < 0 ? -1 : 1),
      lean: this.lean,
    });
  }

  private wake = () => {
    if (this.frame || this.closed || !this.seen || document.hidden) return;
    this.before = 0;
    this.frame = requestAnimationFrame(this.tick);
  };

  private tick = (time: number) => {
    this.frame = 0;
    const real = this.before ? (time - this.before) / 1000 : 1 / 60;
    const dt = Math.min(0.05, real);
    if (this.before) {
      // a slow graphics chip gets fewer pixels, not fewer frames
      this.slow = real > 0.034 ? this.slow + 1 : Math.max(0, this.slow - 0.5);
      if (this.slow > 5 && this.quality > 0.4) {
        this.quality *= 0.72;
        this.slow = 0;
      }
    }
    this.before = time;
    this.clock += dt;
    let busy = this.step(dt);
    const gap = this.hoverTo - this.hover;
    this.hover += gap * Math.min(1, dt * 7);
    if (Math.abs(gap) > 0.002) busy = true;
    this.draw();
    this.calls.report({
      stage: this.stage,
      seconds: Math.min(this.breath, BREATH),
      heat: this.heat,
      full: this.breath >= BREATH,
    });
    if (busy && this.seen && !document.hidden) this.frame = requestAnimationFrame(this.tick);
  };

  private step(dt: number) {
    if (this.stage === "leaving") {
      this.light = Math.max(0, this.light - dt * 6);
      if (this.clock > 0.42) this.begin();
      return true;
    }
    if (this.stage === "soft") {
      const blowing = this.holding || this.breath < this.least;
      if (this.clock > 0.18 && blowing && this.breath < BREATH) this.breath += dt;
      this.heat = blowing ? Math.min(1, this.heat + dt * 2.4) : this.heat - dt / 2.5;
      const pull = clamp(Math.abs(this.speed) / 5, 0, 1);
      this.speed *= Math.exp(-dt * 0.9);
      this.spin += this.speed * dt;
      this.turned += this.speed * dt * Math.max(0, this.heat);
      const give = Math.max(0, this.heat) ** 1.4 * Math.min(1, this.breath);
      this.aspect = clamp(
        this.aspect + (0.17 * (1 - pull) - 0.24 * pull) * give * dt,
        WIDEST,
        LONGEST,
      );
      this.lean += (this.leanTo * (1 - pull) - this.lean) * give * dt * 0.8;
      for (const i of [1, 3] as const) {
        if (this.waists[i]) this.waists[i] = Math.min(0.24, this.waists[i] + dt * 0.5);
      }
      const goal = this.now();
      const s = this.soft;
      // soft glass wobbles, cool glass does not
      const stiff = 150;
      const damp = 13 + 14 * (1 - clamp(this.heat, 0, 1));
      const flutter = this.holding && this.breath < BREATH ? Math.sin(this.clock * 34) * 0.0022 : 0;
      s.dr += ((goal.radius + flutter - s.radius) * stiff - s.dr * damp) * dt;
      s.dh += ((goal.height - s.height) * stiff - s.dh * damp) * dt;
      s.radius += s.dr * dt;
      s.height += s.dh * dt;
      this.shape = { ...goal };
      if (this.heat <= 0) {
        this.heat = 0;
        this.stage = "fitting";
        this.clock = 0;
        this.calls.done(this.shape, Math.min(this.breath, BREATH));
      }
      return true;
    }
    // fitting and lit
    this.speed *= Math.exp(-dt * 2.6);
    this.spin += this.speed * dt;
    const s = this.soft;
    s.radius += (this.shape.radius - s.radius) * Math.min(1, dt * 12);
    s.height += (this.shape.height - s.height) * Math.min(1, dt * 12);
    this.swaySpeed += (-this.sway * 26 - this.swaySpeed * 2.2) * dt;
    this.sway += this.swaySpeed * dt;
    if (this.stage === "fitting") {
      if (this.clock > 0.62 && this.clock - dt <= 0.62) this.swaySpeed += 0.05;
      const t = this.clock - 0.98;
      this.light =
        t < 0 ? 0 : t < 0.06 ? 0.7 : t < 0.15 ? 0.12 : ease(Math.min(1, (t - 0.15) / 0.8));
      if (t > 0.95) {
        this.light = 1;
        this.stage = "lit";
      }
      return true;
    }
    if (Math.abs(this.sway) + Math.abs(this.swaySpeed) < 0.0016) {
      this.sway = 0;
      this.swaySpeed = 0;
    }
    return Math.abs(this.speed) > 0.01 || this.sway !== 0;
  }

  private draw() {
    const { gl, canvas, at } = this;
    const ratio = Math.min(2, window.devicePixelRatio || 1) * this.quality;
    const w = Math.max(2, Math.round(canvas.clientWidth * ratio));
    const h = Math.max(2, Math.round(canvas.clientHeight * ratio));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    const { shape, soft } = this;
    let lift = 0;
    let cap = 0;
    let pipe = 2;
    if (this.stage === "leaving") lift = 2.1 * clamp(this.clock / 0.42, 0, 1) ** 2.4;
    if (this.stage === "soft") {
      cap = 2;
      pipe = 0;
      lift = 1.1 * (1 - ease(clamp(this.clock / 0.4, 0, 1)));
    }
    if (this.stage === "fitting") {
      pipe = 1.6 * clamp(this.clock / 0.42, 0, 1) ** 2;
      cap = 1.2 * (1 - ease(clamp((this.clock - 0.2) / 0.44, 0, 1)));
    }
    const top = this.colour === "green" ? TINT.green : TINT.rose;
    const low = this.colour === "rose" ? TINT.rose : TINT.green;
    gl.uniform2f(at.size, w, h);
    gl.uniform1f(at.radius, soft.radius);
    gl.uniform1f(at.tall, soft.height);
    gl.uniform1f(at.belly, shape.belly);
    gl.uniform1f(at.lean, shape.lean);
    gl.uniform1f(at.spin, this.spin + this.hover);
    gl.uniform1f(at.twist, shape.twist);
    gl.uniform4f(at.waists, ...shape.waists);
    gl.uniform1f(at.heat, Math.max(0, this.heat));
    gl.uniform1f(at.lamp, this.light);
    gl.uniform1f(at.cap, cap);
    gl.uniform1f(at.pipe, pipe);
    gl.uniform1f(at.lift, lift);
    gl.uniform1f(at.sway, this.sway);
    gl.uniform1f(at.split, this.colour === "both" ? 0.56 : 2);
    gl.uniform3f(at.tintTop, ...top);
    gl.uniform3f(at.tintLow, ...low);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
