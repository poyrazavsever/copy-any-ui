import { Box, type Mirrors, STEP } from "./glass";
import { Scope } from "./scope";

type Setup = {
  canvas: HTMLCanvasElement;
  mirrors: Mirrors;
  /** The colour that leads in the still, so the page does not change it by a hair. */
  main: number;
  calm: boolean;
  colors: [number, number, number][];
  onTurn: (turn: number) => void;
  onLook: (main: number) => void;
  onReady: () => void;
  onLost: () => void;
};

const RAD = Math.PI / 180;

/** The tube in your hands: follows, coasts, and stops where the picture is best. */
export class Tube {
  box = new Box().settle();
  private scope: Scope;
  private speed = 0;
  private goal: number | null = null;
  private held = false;
  private from = 0;
  private frame = 0;
  private before = 0;
  private spare = 0;
  private seen = true;
  private closed = false;
  private since = 0;
  private main: number;
  private slow = 0;
  private quality = 1;
  private shape: ResizeObserver;
  private sight: IntersectionObserver;

  constructor(private setup: Setup) {
    const { canvas } = setup;
    this.main = setup.main;
    this.scope = new Scope(canvas, setup.colors);
    canvas.addEventListener("webglcontextlost", this.lost);
    document.addEventListener("visibilitychange", this.wake);
    this.shape = new ResizeObserver(() => this.draw());
    this.shape.observe(canvas);
    this.sight = new IntersectionObserver(([e]) => {
      this.seen = e.isIntersecting;
      this.wake();
    });
    this.sight.observe(canvas);
    this.draw();
    this.look();
    requestAnimationFrame(() => {
      if (!this.closed) setup.onReady();
    });
  }

  private lost = (e: Event) => {
    e.preventDefault();
    this.setup.onLost();
  };

  private size() {
    const sharp = Math.min(2, Math.max(1.5, devicePixelRatio)) * this.quality;
    return Math.min(2400, Math.max(64, Math.round(this.setup.canvas.clientWidth * sharp)));
  }

  private draw() {
    if (!this.closed) this.scope.draw(this.box, this.setup.mirrors, this.size());
  }

  private look() {
    const parts = this.scope.leading();
    if (!parts) return;
    const main = parts.indexOf(Math.max(...parts));
    // A colour has to lead clearly before the page follows it.
    if (main === this.main || parts[main] < parts[this.main] + 0.05) return;
    this.main = main;
    this.setup.onLook(main);
  }

  /** Tries the stops near by on copies of the box and takes the best one. */
  private best(near: number) {
    let top = near;
    let worth = -1;
    for (const off of [-16, -8, 0, 8, 16]) {
      const copy = new Box(this.box);
      const by = near + off * RAD - copy.turn;
      const n = 130;
      for (let i = 0; i < n; i++) copy.step(i < 60 ? by / 60 : 0);
      const is = copy.worth(this.setup.mirrors) - Math.abs(off) * 0.004;
      if (is > worth) {
        worth = is;
        top = near + off * RAD;
      }
    }
    return top;
  }

  private wake = () => {
    if (this.frame || this.closed || !this.seen || document.hidden || this.setup.calm) return;
    this.before = 0;
    this.frame = requestAnimationFrame(this.tick);
  };

  private tick = (now: number) => {
    this.frame = 0;
    if (this.closed || !this.seen || document.hidden) return;
    const gap = this.before ? now - this.before : 16;
    this.before = now;
    this.slow = gap > 30 ? this.slow + 1 : Math.max(0, this.slow - 0.25);
    if (this.slow > 5 && this.quality > 0.45) {
      this.quality *= 0.75;
      this.slow = 0;
    }
    this.spare = Math.min(0.05, this.spare + gap / 1000);
    while (this.spare >= STEP) {
      this.spare -= STEP;
      this.box.step(this.advance());
    }
    this.since += gap;
    this.setup.onTurn(this.box.turn);
    const busy = this.held || this.goal !== null || this.speed !== 0 || !this.box.resting;
    if (busy) this.frame = requestAnimationFrame(this.tick);
    else this.quality = 1;
    this.draw();
    if (!busy || this.since > 260) {
      this.since = 0;
      this.look();
    }
  };

  /** How far the box turns in this step. */
  private advance() {
    const dt = STEP;
    if (this.goal !== null) {
      const off = this.goal - this.box.turn;
      const pull = this.held ? 26 : 7;
      this.speed += (off * pull * pull - 2 * pull * this.speed) * dt;
      if (!this.held && Math.abs(off) < 0.0006 && Math.abs(this.speed) < 0.004) {
        this.goal = null;
        this.speed = 0;
        return off;
      }
    } else if (this.speed) {
      this.speed *= Math.exp(-1.7 * dt);
      if (Math.abs(this.speed) < 0.7) this.goal = this.best(this.box.turn + this.speed * 0.4);
    }
    this.speed = Math.min(9, Math.max(-9, this.speed));
    return this.speed * dt;
  }

  hold() {
    this.held = true;
    this.from = this.box.turn;
    this.goal = this.from;
    this.wake();
  }

  /** Turns to where the hand is, counted from where it took hold. */
  pull(by: number) {
    if (this.setup.calm) return;
    this.goal = this.from + by;
    this.wake();
  }

  release(by: number) {
    this.held = false;
    if (this.setup.calm) return this.jump(by);
    this.goal = null;
    if (Math.abs(this.speed) < 0.01) this.speed = 0.01;
    this.wake();
  }

  /** A turn by keys: a fixed way, then the best stop near its end. */
  nudge(degrees: number) {
    if (this.setup.calm) return this.jump(degrees * RAD);
    this.goal = this.best((this.goal ?? this.box.turn) + degrees * RAD);
    this.wake();
  }

  /** Without motion the pieces are simply there, where they would have come to rest. */
  private jump(by: number) {
    const to = this.best(this.box.turn + by);
    const way = to - this.box.turn;
    const n = Math.max(60, Math.round(Math.abs(way) * 60));
    for (let i = 0; i < n; i++) this.box.step(way / n);
    this.box.settle();
    this.setup.onTurn(this.box.turn);
    this.draw();
    this.look();
  }

  set(mirrors: Mirrors) {
    this.setup.mirrors = mirrors;
    this.draw();
    this.look();
  }

  async picture(size = 2048, type = "image/png", quality?: number) {
    const file = await this.scope.picture(this.box, this.setup.mirrors, size, type, quality);
    this.draw();
    return file;
  }

  close() {
    this.closed = true;
    cancelAnimationFrame(this.frame);
    this.shape.disconnect();
    this.sight.disconnect();
    this.setup.canvas.removeEventListener("webglcontextlost", this.lost);
    document.removeEventListener("visibilitychange", this.wake);
    this.scope.close();
  }
}
