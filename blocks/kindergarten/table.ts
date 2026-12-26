import { Painter } from "./painter";
import { roomBlocks } from "./rooms";
import { frames, loadRooms, roomItems, viewOf } from "./scenes";
import { paintsOf } from "./set";

/* The six blocks on the table: they swap between rooms and garden, the chosen one lifts. */

const LIFT = 0.75;
const LONG = 0.95;

export class Table {
  private painter: Painter;
  private paints: ReturnType<typeof paintsOf>;
  private raf = 0;
  private last = 0;
  private seen = false;
  private clock = roomBlocks.map(() => 0);
  private t = roomBlocks.map(() => 0);
  private up = roomBlocks.map(() => [0, 0]);
  private outside = false;
  private picked = 0;
  private size: ResizeObserver;
  private sight: IntersectionObserver;

  constructor(
    private canvas: HTMLCanvasElement,
    private calm: boolean,
    /** Tells where a block is, so its label can follow. */
    private onPlace: (i: number, t: number, up: number) => void,
  ) {
    this.paints = paintsOf(canvas);
    this.painter = new Painter(canvas, "table", {
      shade: this.paints.shade,
      bare: this.paints.maple,
    });
    if (!this.painter.quick) {
      this.painter.close();
      throw new Error("too slow for this");
    }
    loadRooms(this.painter);
    this.size = new ResizeObserver(() => this.paint());
    this.size.observe(canvas);
    this.sight = new IntersectionObserver(([e]) => {
      this.seen = e.isIntersecting;
      this.go();
    });
    this.sight.observe(canvas);
    document.addEventListener("visibilitychange", this.go);
  }

  close() {
    cancelAnimationFrame(this.raf);
    this.size.disconnect();
    this.sight.disconnect();
    document.removeEventListener("visibilitychange", this.go);
    this.painter.close();
  }

  set(outside: boolean, picked: number) {
    if (outside !== this.outside)
      this.clock = this.clock.map((c, i) => Math.min(c, outside ? -i * 0.07 : LONG) || 0);
    if (outside !== this.outside && !outside)
      this.clock = this.clock.map((_, i) => LONG + i * 0.07);
    this.outside = outside;
    this.picked = picked;
    if (this.calm) {
      this.t = this.t.map(() => (outside ? 1 : 0));
      this.clock = this.clock.map(() => (outside ? LONG : 0));
      this.up = this.up.map((_, i) => [i === picked ? LIFT : 0, 0]);
      this.paint();
    } else this.go();
  }

  private go = () => {
    if (this.raf || !this.seen || document.hidden) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  };

  private frame = (now: number) => {
    this.raf = 0;
    if (!this.seen || document.hidden || this.painter.lost) return;
    const time = Math.min(0.034, (now - this.last) / 1000);
    this.last = now;
    let busy = false;
    this.clock = this.clock.map((c, i) => {
      const next = this.outside ? Math.min(LONG, c + time) : Math.max(0, c - time);
      if (next !== c) busy = true;
      const p = Math.min(1, Math.max(0, next / LONG));
      this.t[i] = p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
      return next;
    });
    this.up.forEach((s, i) => {
      // Travelling blocks go over each other, the next one always a little higher.
      const goal = (i === this.picked ? LIFT : 0) + Math.sin(this.t[i] * Math.PI) * (1.1 + i * 0.5);
      for (let k = 0; k < 4; k++) {
        s[1] += ((goal - s[0]) * 260 - s[1] * 21) * (time / 4);
        s[0] += s[1] * (time / 4);
      }
      if (Math.abs(goal - s[0]) > 0.002 || Math.abs(s[1]) > 0.01) busy = true;
    });
    this.paint();
    if (busy) this.raf = requestAnimationFrame(this.frame);
  };

  private paint() {
    const width = this.canvas.clientWidth;
    if (!width || this.painter.lost) return;
    const up = this.up.map((s) => Math.max(0, s[0]));
    this.painter.draw(roomItems(this.paints, this.t, up), viewOf(frames.rooms, width));
    this.t.forEach((t, i) => {
      this.onPlace(i, t, up[i]);
    });
  }
}
