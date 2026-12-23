/** A small set of named springs driven by one animation frame loop that sleeps when everything rests. */

type Spring = { x: number; v: number; to: number; k: number; c: number; wait: number };
type Options = { wait?: number; k?: number; c?: number };

export class Springs {
  private all = new Map<string, Spring>();
  private frame = 0;
  private before = 0;

  constructor(private paint: (get: (key: string) => number) => void) {}

  get = (key: string) => this.all.get(key)?.x ?? 0;

  /** Puts a value in place without moving. */
  set(key: string, x: number) {
    this.all.set(key, { x, v: 0, to: x, k: 170, c: 20, wait: 0 });
  }

  /** Sends a value somewhere. A running spring keeps its speed and simply bends to the new target. */
  to(key: string, to: number, { wait = 0, k = 170, c = 20 }: Options = {}) {
    const now = this.all.get(key) ?? { x: 0, v: 0, to: 0, k, c, wait };
    this.all.set(key, { ...now, to, k, c, wait });
  }

  draw() {
    this.paint(this.get);
  }

  start() {
    if (this.frame) return;
    this.before = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  stop() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  private tick = (now: number) => {
    let left = Math.min(0.05, (now - this.before) / 1000);
    this.before = now;
    while (left > 0) {
      const dt = Math.min(left, 1 / 240);
      left -= dt;
      for (const s of this.all.values()) {
        if (s.wait > 0) {
          s.wait -= dt;
          continue;
        }
        s.v += (-s.k * (s.x - s.to) - s.c * s.v) * dt;
        s.x += s.v * dt;
      }
    }
    let busy = false;
    for (const s of this.all.values()) {
      const span = Math.max(1, Math.abs(s.to));
      if (s.wait <= 0 && Math.abs(s.x - s.to) < span * 0.0008 && Math.abs(s.v) < span * 0.004) {
        s.x = s.to;
        s.v = 0;
      } else busy = true;
    }
    this.draw();
    this.frame = busy ? requestAnimationFrame(this.tick) : 0;
  };
}
