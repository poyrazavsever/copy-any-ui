import { BALL, heightOf, LONG, steps, xAt } from "./day";
import { Painter } from "./painter";
import { dayItems, frames, loadDay, viewOf } from "./scenes";
import { paintsOf } from "./set";

/* The ball on the day's blocks: it rolls towards the hour, hops up steps and drops off them. */

const GRAVITY = 46;

const under = (x: number) => {
  const i = steps.findIndex((s) => x < xAt(s.to));
  return i < 0 ? steps.length - 1 : i;
};
const heights = steps.map(heightOf);

/** Where the ball rests at that minute, in units. */
export const rest = (minute: number): [number, number] => {
  const x = Math.min(LONG - BALL, Math.max(BALL, xAt(minute)));
  return [x, heights[under(x)] + BALL];
};

export class Track {
  private painter: Painter;
  private paints: ReturnType<typeof paintsOf>;
  private raf = 0;
  private last = 0;
  private seen = false;
  private goal: number;
  private x: number;
  private y: number;
  private vy = 0;
  private vx = 0;
  private turn = 0;
  /** How far each step is pressed down, and how fast that changes. */
  private sink = steps.map(() => [0, 0]);
  private size: ResizeObserver;
  private sight: IntersectionObserver;

  constructor(
    private canvas: HTMLCanvasElement,
    private calm: boolean,
    minute: number,
    /** Tells the page where the ball is, 0 to 1 along the path. */
    private onMove: (part: number) => void,
  ) {
    this.paints = paintsOf(canvas);
    this.painter = new Painter(canvas, "floor", {
      shade: this.paints.shade,
      bare: this.paints.maple,
    });
    if (!this.painter.quick) {
      this.painter.close();
      throw new Error("too slow for this");
    }
    loadDay(this.painter);
    [this.x, this.y] = rest(minute);
    this.goal = this.x;
    this.size = new ResizeObserver(() => this.paint());
    this.size.observe(canvas);
    this.sight = new IntersectionObserver(([e]) => {
      this.seen = e.isIntersecting;
      this.go();
    });
    this.sight.observe(canvas);
    document.addEventListener("visibilitychange", this.go);
    this.paint();
  }

  close() {
    cancelAnimationFrame(this.raf);
    this.size.disconnect();
    this.sight.disconnect();
    document.removeEventListener("visibilitychange", this.go);
    this.painter.close();
  }

  set(minute: number) {
    [this.goal] = rest(minute);
    if (this.calm) {
      [this.x, this.y] = rest(minute);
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
    for (let i = 0; i < 4; i++) busy = this.step(time / 4);
    this.paint();
    if (busy) this.raf = requestAnimationFrame(this.frame);
  };

  private step(h: number) {
    const far = this.goal - this.x;
    const want = Math.sign(far) * Math.min(26, Math.abs(far) * 9);
    this.vx += (want - this.vx) * (1 - Math.exp(-h * 26));
    let x = this.x + this.vx * h;
    const now = under(this.x);
    const ahead = under(x + Math.sign(this.vx) * BALL);
    const ground = heights[now] + BALL;
    // A higher step is a wall until the ball has jumped above its edge.
    if (ahead !== now && heights[ahead] + BALL > this.y + 0.02) {
      const edge = ahead > now ? xAt(steps[ahead].from) - BALL : xAt(steps[ahead].to) + BALL;
      if (ahead > now ? x > edge : x < edge) {
        x = edge;
        this.vx = 0;
      }
      if (this.y <= ground + 0.01)
        this.vy = Math.sqrt(2 * GRAVITY * (heights[ahead] + BALL + 0.3 - this.y));
    }
    this.turn -= (x - this.x) / BALL;
    this.x = x;
    const on = under(x);
    const floor = heights[on] + BALL;
    this.vy -= GRAVITY * h;
    this.y += this.vy * h;
    if (this.y <= floor) {
      this.y = floor;
      if (this.vy < -3) {
        this.sink[on][1] -= Math.min(2.4, -this.vy * 0.13);
        this.vy *= -0.32;
      } else this.vy = 0;
    }
    let busy =
      Math.abs(this.goal - this.x) > 0.004 || Math.abs(this.vx) > 0.02 || this.y > floor + 0.002;
    for (const s of this.sink) {
      s[1] += (-s[0] * 900 - s[1] * 26) * h;
      s[0] += s[1] * h;
      if (Math.abs(s[0]) > 0.001 || Math.abs(s[1]) > 0.02) busy = true;
    }
    return busy;
  }

  private paint() {
    const width = this.canvas.clientWidth;
    if (!width || this.painter.lost) return;
    let k = 0;
    const items = dayItems(this.paints);
    const on = under(this.x);
    steps.forEach((s, i) => {
      s.blocks.forEach((_, j) => {
        // Only the upper blocks give way, the one on the floor cannot.
        if (j || s.blocks.length === 1) items[k].y += this.sink[i][0] * (j ? 1 : 0.4);
        k++;
      });
    });
    items.push({
      mesh: "marble",
      colour: this.paints.red,
      stripe: true,
      x: this.x,
      y: this.y + (this.y <= heights[on] + BALL ? this.sink[on][0] : 0),
      a: this.turn + 0.5,
    });
    this.painter.draw(items, viewOf(frames.day, width));
    this.onMove(this.x / LONG);
  }
}
