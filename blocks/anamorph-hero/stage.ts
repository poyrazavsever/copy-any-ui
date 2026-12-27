import { look, type Point, SHEET } from "./optics";
import { Paper } from "./paper";
import type { Picture } from "./pictures";
import { type Colours, glView, plainView, type View } from "./views";

type Setup = {
  canvas: HTMLCanvasElement;
  /** Stands in the style sheet where the mirror stands, as wide as one table unit. */
  foot: HTMLElement;
  spare: HTMLCanvasElement;
  colours: Colours;
  picture: Picture;
  calm: boolean;
  /** The elements with words in them. */
  words: Element[];
  onWalk: (round: number, away: boolean) => void;
  onReady: (kind: "gl" | "plain") => void;
};
type Hand =
  | { does: "walk"; x: number; round: number }
  | { does: "slide"; at: Point; sheet: Point }
  | { does: "draw"; on: "mirror" | "table"; last: Point };

/** From a place on the screen to the picture plane of the eye. */
const toPlane = (s: { x: number; y: number; unit: number }, px: number, py: number): Point => [
  (px - s.x) / s.unit,
  (s.y - py) / s.unit,
];
const PEN = 0.15;
const wrap = (a: number) => a - Math.round(a / (2 * Math.PI)) * 2 * Math.PI;
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

/** The table, the paper on it and the person walking round. Paints only when something moves. */
export class Stage {
  private set: Setup;
  private view: View;
  private paper = new Paper();
  private box = { x: 0, y: 0, unit: 1, w: 1, h: 1 };
  /** Now, where to, and how fast: the walk and the two ways the paper slides. */
  private now = [0, 0, 0];
  private goal = [0, 0, 0];
  private pace = [0, 0, 0];
  private hand: Hand | null = null;
  private frame = 0;
  private last = 0;
  private fit: ResizeObserver;
  private ink = "";
  private shades: [number, number, number, number][] = [];

  constructor(set: Setup) {
    this.set = set;
    this.paper.lay(set.picture);
    let plain = false;
    try {
      this.view = glView(set.canvas, set.colours, () => this.fallBack());
    } catch {
      this.view = plainView(set.spare, set.colours);
      plain = true;
    }
    this.fit = new ResizeObserver(() => {
      this.measure();
      this.draw();
    });
    this.measure();
    this.draw();
    this.fit.observe(set.canvas);
    for (const el of set.words) this.fit.observe(el);
    set.onReady(plain ? "plain" : "gl");
  }

  close() {
    cancelAnimationFrame(this.frame);
    this.fit.disconnect();
    this.view.close();
  }

  private measure() {
    const { canvas, foot, words } = this.set;
    if (!canvas.clientWidth) return;
    const all = canvas.getBoundingClientRect();
    const at = foot.getBoundingClientRect();
    this.box = {
      x: at.left - all.left,
      y: at.top - all.top,
      unit: at.width,
      w: canvas.clientWidth,
      h: canvas.clientHeight,
    };
    const boxes = words.map((el) => el.getBoundingClientRect()).filter((r) => r.width);
    this.shades = boxes.map((r) => {
      // The film ends softly outside the box, so the box may be a little smaller.
      return [
        r.left - all.left,
        r.top - all.top + 8,
        r.right - all.left - 8,
        r.bottom - all.top - 8,
      ];
    });
  }

  private fallBack() {
    this.view = plainView(this.set.spare, this.set.colours);
    this.draw();
    this.set.onReady("plain");
  }

  lay(picture: Picture) {
    this.paper.lay(picture);
    this.wake();
  }

  pen(ink: string) {
    this.ink = ink;
  }

  walk(round: number) {
    // The short way, also when the slider jumps from one end to the other.
    this.now[0] = round + wrap(this.now[0] - round);
    this.goal[0] = round;
    this.tell();
    this.wake();
  }

  nudge(dx: number, dy: number) {
    this.slideTo(this.goal[1] + dx, this.goal[2] + dy);
    this.wake();
  }

  home() {
    this.now[0] = wrap(this.now[0]);
    this.goal = [0, 0, 0];
    this.tell();
    this.wake();
  }

  /** Gives back what the hand has taken hold of. */
  down(px: number, py: number): Hand["does"] {
    const plane = toPlane(this.box, px, py);
    const hit = look(this.now[0], ...plane);
    const paper = this.onPaper(hit.at);
    const onSheet =
      paper[0] > SHEET.left &&
      paper[0] < SHEET.right &&
      paper[1] > SHEET.front &&
      paper[1] < SHEET.back;
    if (this.ink && (hit.on === "mirror" || onSheet)) {
      this.hand = { does: "draw", on: hit.on, last: hit.on === "mirror" ? plane : paper };
      this.move(px, py);
    } else if (hit.on === "table" && onSheet)
      this.hand = { does: "slide", at: hit.at, sheet: [this.now[1], this.now[2]] };
    else this.hand = { does: "walk", x: px, round: this.now[0] };
    return this.hand.does;
  }

  over(px: number, py: number): "mirror" | "paper" | "table" {
    const hit = look(this.now[0], ...toPlane(this.box, px, py));
    if (hit.on === "mirror") return "mirror";
    const [x, y] = this.onPaper(hit.at);
    return x > SHEET.left && x < SHEET.right && y > SHEET.front && y < SHEET.back
      ? "paper"
      : "table";
  }

  move(px: number, py: number) {
    const { hand } = this;
    if (!hand) return;
    if (hand.does === "walk") {
      this.goal[0] = hand.round - (px - hand.x) / (this.box.unit * 1.9);
      this.tell();
    } else {
      const plane = toPlane(this.box, px, py);
      const hit = look(this.now[0], ...plane);
      if (hand.does === "slide") {
        if (hit.on === "mirror") return;
        this.slideTo(
          hand.sheet[0] + hit.at[0] - hand.at[0],
          hand.sheet[1] + hit.at[1] - hand.at[1],
        );
      } else if (hit.on === hand.on) {
        if (hand.on === "mirror") {
          this.stroke(hand.last, plane);
          hand.last = plane;
        } else {
          const at = this.onPaper(hit.at);
          this.paper.line(hand.last, at, PEN * 1.7, this.ink);
          hand.last = at;
        }
      }
    }
    this.wake();
  }

  /** Close to the right place the picture falls into order by itself. */
  up() {
    const { hand } = this;
    this.hand = null;
    if (!hand || hand.does === "draw") return;
    if (hand.does === "walk") {
      this.now[0] = wrap(this.now[0]);
      this.goal[0] = wrap(this.goal[0]);
    }
    if (Math.abs(this.goal[0]) < 0.17) this.goal[0] = 0;
    if (Math.hypot(this.goal[1], this.goal[2]) < 0.6) {
      this.goal[1] = 0;
      this.goal[2] = 0;
    }
    this.tell();
    this.wake();
  }

  /** Draws in the mirror, in units of the picture plane. */
  stroke(a: Point, b: Point) {
    this.paper.mirrorLine(this.now[0], a, b, PEN, this.ink, (p) => this.onPaper(p));
    this.wake();
  }

  /** Where a place of the mirror is on the screen. */
  spot([x, y]: Point): Point {
    return [this.box.x + x * this.box.unit, this.box.y - y * this.box.unit];
  }

  private onPaper = ([x, y]: Point): Point => [x - this.now[1], y - this.now[2]];

  private slideTo(x: number, y: number) {
    this.goal[1] = clamp(x, -1.6, 1.6);
    this.goal[2] = clamp(y, -1.4, 1.4);
    this.tell();
  }

  private tell() {
    const [round, x, y] = this.goal;
    this.set.onWalk(wrap(round), Math.abs(wrap(round)) > 0.01 || Math.hypot(x, y) > 0.01);
  }

  private wake() {
    if (this.frame) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.loop);
  }

  private loop = (now: number) => {
    const dt = Math.min(0.04, Math.max(0.001, (now - this.last) / 1000));
    this.last = now;
    // Held in the hand it follows closely, let go it swings in once and stands.
    const [pull, brake] = this.hand ? [900, 60] : [95, 15.5];
    let moving = false;
    for (let i = 0; i < 3; i++) {
      if (this.set.calm) {
        this.now[i] = this.goal[i];
        continue;
      }
      const parts = 4;
      for (let k = 0; k < parts; k++) {
        this.pace[i] += ((this.goal[i] - this.now[i]) * pull - this.pace[i] * brake) * (dt / parts);
        this.now[i] += this.pace[i] * (dt / parts);
      }
      if (Math.abs(this.goal[i] - this.now[i]) > 0.0006 || Math.abs(this.pace[i]) > 0.004)
        moving = true;
      else {
        this.now[i] = this.goal[i];
        this.pace[i] = 0;
      }
    }
    this.draw();
    this.frame = moving ? requestAnimationFrame(this.loop) : 0;
  };

  private draw() {
    this.view.draw(
      { ...this.box, round: this.now[0], sheet: [this.now[1], this.now[2]], shades: this.shades },
      this.paper,
    );
  }
}
