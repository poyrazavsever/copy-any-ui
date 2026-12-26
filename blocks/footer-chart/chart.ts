import { type Coast, contour, makeSea, type Sea, SHORE, type Spot, survey } from "./coast";
import { dusk, level } from "./tide";

/*
 * Draws the chart. The sea is redrawn only when the tide moves, the boat has its own sheet on top.
 * With nothing to do, nothing runs.
 */

type Setup = {
  water: HTMLCanvasElement;
  boat: HTMLCanvasElement;
  hour: number;
  calm: boolean;
  /** Where the coast lies now, and the boxes that numbers must not run into. */
  measure: () => {
    width: number;
    height: number;
    low: number;
    coast: Coast;
    keep: DOMRect[];
  } | null;
  onPlaces: (light: Spot, bank: Spot) => void;
  onHour: (hour: number) => void;
  onSail: (text: string) => void;
};

const DRAUGHT = 0.6;
const TAU = Math.PI * 2;
const mod = (a: number, n: number) => ((a % n) + n) % n;
const turnTo = (from: number, to: number) => mod(to - from + Math.PI, TAU) - Math.PI;

export class Chart {
  private sea: Sea | null = null;
  private field: ReturnType<typeof survey> | null = null;
  private marks: { x: number; y: number; depth: number }[] = [];
  private hour: number;
  private goal: number;
  private frame = 0;
  private before = 0;
  private drawn = Number.NaN;
  private at: Spot = { x: 0, y: 0 };
  private to: Spot | null = null;
  private heading = 0.35;
  private speed = 0;
  private trail: Spot[] = [];
  private stuck = false;
  private seen = true;
  private closed = false;
  private colors: Record<string, string> = {};
  private fonts = { sans: "", serif: "" };
  private sight: IntersectionObserver;

  constructor(private setup: Setup) {
    this.hour = this.goal = setup.hour;
    this.sight = new IntersectionObserver(([entry]) => {
      this.seen = entry.isIntersecting;
      this.wake();
    });
    this.sight.observe(setup.water);
    document.addEventListener("visibilitychange", this.wake);
  }

  /** Reads size, colours and fonts from the page and surveys the sea again. */
  fit() {
    const box = this.setup.measure();
    if (!box || this.closed) return;
    const style = getComputedStyle(this.setup.water);
    for (const name of ["sand", "shallow", "deep", "fg", "line", "accent", "paper"])
      this.colors[name] = style.getPropertyValue(`--sec-${name}`).trim();
    this.fonts = {
      sans: style.getPropertyValue("--font-body"),
      serif: style.getPropertyValue("--font-display"),
    };
    const old = this.sea;
    this.sea = makeSea(box.width, box.height, box.low, box.coast);
    this.field = survey(this.sea, box.width < 700 ? 5 : 8);
    for (const c of [this.setup.water, this.setup.boat]) {
      const ratio = Math.min(2, devicePixelRatio);
      c.width = Math.round(box.width * ratio);
      c.height = Math.round(box.height * ratio);
    }
    this.setup.onPlaces(this.sea.light, this.sea.bank);
    // Measured again: the name of the bank has just moved to its place.
    this.sound(this.setup.measure()?.keep ?? box.keep);
    if (!old || old.width !== box.width || old.height !== box.height) {
      const small = box.width < 700;
      this.at = { ...this.sea.berth };
      this.heading = -0.5;
      this.to = null;
      this.speed = 0;
      const back = small ? 90 : box.width > 1180 ? 190 : 130;
      this.trail = Array.from({ length: 24 }, (_, i) => {
        const t = 1 - i / 23;
        return { x: this.at.x - back * t, y: this.at.y + (small ? 18 : 40) * t ** 1.6 };
      });
    }
    this.drawn = Number.NaN;
    this.paint();
  }

  /** Soundings: a loose grid, away from the words and the light. */
  private sound(keep: DOMRect[]) {
    const sea = this.sea;
    if (!sea) return;
    const small = sea.width < 700;
    const gap = small ? 56 : Math.min(140, Math.max(92, sea.width / 17));
    this.marks = [];
    let n = 7;
    const random = () => {
      n = (n * 16807) % 2147483647;
      return n / 2147483647 - 0.5;
    };
    for (let j = 0, y = gap / 2; y < sea.height; y += gap * 0.72, j++) {
      for (let x = (j % 2 ? gap : gap / 2) - 6; x < sea.width; x += gap) {
        const [px, py] = [x + random() * gap * 0.5, y + random() * gap * 0.36];
        const depth = sea.depth(px, py);
        if (depth < SHORE + 1.2 || px < 14 || px > sea.width - 18) continue;
        const far = Math.hypot(px - sea.light.x, py - sea.light.y);
        const ring = small ? 62 : 92;
        if (far < 34 || Math.abs(far - ring) < 27) continue;
        if (
          keep.some(
            (r) => px > r.left - 22 && px < r.right + 22 && py > r.top - 16 && py < r.bottom + 16,
          )
        )
          continue;
        this.marks.push({ x: px, y: py, depth });
      }
    }
  }

  setHour(hour: number) {
    this.goal = hour;
    this.wake();
  }

  sail(to: Spot) {
    if (!this.sea) return;
    this.to = to;
    this.wake();
  }

  /** Steer from the keyboard: a new mark one length away from the last. */
  nudge(dx: number, dy: number) {
    if (!this.sea) return;
    const from = this.to ?? this.at;
    this.sail({
      x: Math.min(this.sea.width - 20, Math.max(20, from.x + dx)),
      y: Math.min(this.sea.height - 20, Math.max(20, from.y + dy)),
    });
  }

  isWater(x: number, y: number) {
    return !!this.sea && this.sea.depth(x, y) > SHORE;
  }

  private wake = () => {
    if (this.frame || this.closed || !this.seen || document.hidden || !this.sea) return;
    this.before = 0;
    this.frame = requestAnimationFrame(this.tick);
  };

  private tick = (now: number) => {
    this.frame = 0;
    if (this.closed || !this.seen || document.hidden) return;
    const dt = Math.min(0.04, this.before ? (now - this.before) / 1000 : 0.016);
    this.before = now;
    const off = this.goal - this.hour;
    if (this.setup.calm || Math.abs(off) < 0.004) this.hour = this.goal;
    else this.hour += off * (1 - Math.exp(-dt * 5.5));
    const moving = this.steer(dt);
    this.paint();
    if (this.hour !== this.goal || moving) this.frame = requestAnimationFrame(this.tick);
  };

  private steer(dt: number) {
    const { sea, to, at } = this;
    if (!sea) return false;
    const water = (x: number, y: number) => sea.depth(x, y) + level(this.hour);
    const under = water(at.x, at.y);
    this.stuck = under < DRAUGHT;
    if (!to) return false;
    const [dx, dy] = [to.x - at.x, to.y - at.y];
    const far = Math.hypot(dx, dy);
    if (far < 9 || this.stuck) {
      this.speed = 0;
      this.to = null;
      return false;
    }
    if (this.setup.calm) {
      // No movement wanted: the boat is simply there, if the way is water.
      this.to = null;
      if (water(to.x, to.y) < DRAUGHT) return false;
      this.heading = Math.atan2(dy, dx);
      this.trail = Array.from({ length: 24 }, (_, i) => ({
        x: at.x + (dx * i) / 23,
        y: at.y + (dy * i) / 23,
      }));
      this.at = to;
      return false;
    }
    // Feel ahead with a few whiskers and take the free one closest to the mark.
    const want = Math.atan2(dy, dx);
    let best = want;
    let least = Number.POSITIVE_INFINITY;
    for (let i = -7; i <= 7; i++) {
      const way = want + i * 0.22;
      let cost = Math.abs(i) * 0.5 + Math.abs(turnTo(this.heading, way)) * 0.35;
      for (const ahead of [16, 34, 58]) {
        if (ahead > far + 14) break;
        const deep = water(at.x + Math.cos(way) * ahead, at.y + Math.sin(way) * ahead);
        if (deep < DRAUGHT + 0.3) cost += 900 / ahead;
      }
      if (cost < least) {
        least = cost;
        best = way;
      }
    }
    const blocked = least > 24;
    const pace = blocked ? 0 : Math.min(150, 26 + far * 0.9);
    this.speed += (pace - this.speed) * (1 - Math.exp(-dt * 2.6));
    const turn = turnTo(this.heading, best);
    const most = 2.7 * dt;
    this.heading += Math.min(most, Math.max(-most, turn * dt * 5));
    const step = this.speed * dt * Math.max(0.25, Math.cos(turn));
    const x = at.x + Math.cos(this.heading) * step;
    const y = at.y + Math.sin(this.heading) * step;
    if (water(x, y) > DRAUGHT && x > 8 && y > 8 && x < sea.width - 8 && y < sea.height - 8) {
      this.at = { x, y };
      const last = this.trail[this.trail.length - 1];
      if (!last || Math.hypot(x - last.x, y - last.y) > 6) this.trail.push({ x, y });
      if (this.trail.length > 110) this.trail.shift();
    } else this.speed *= 0.6;
    if (blocked && this.speed < 2) {
      this.to = null;
      return false;
    }
    return true;
  }

  private paint() {
    if (!this.sea) return;
    if (this.hour !== this.drawn) {
      this.drawn = this.hour;
      this.paintSea();
      this.setup.onHour(this.hour);
    }
    this.paintBoat();
  }

  private sheet(canvas: HTMLCanvasElement) {
    const c = canvas.getContext("2d");
    if (!c || !this.sea) return null;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, canvas.width, canvas.height);
    const ratio = canvas.width / this.sea.width;
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    return c;
  }

  private paintSea() {
    const { sea, field, colors } = this;
    const c = this.sheet(this.setup.water);
    if (!c || !sea || !field) return;
    const tide = level(this.hour);
    const area = (at: number) => {
      const path = new Path2D();
      for (const ring of contour(field, at)) {
        const n = ring.length;
        const mid = (i: number) => {
          const [p, q] = [ring[i % n], ring[(i + 1) % n]];
          return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2] as const;
        };
        path.moveTo(...mid(0));
        for (let i = 1; i <= n; i++) path.quadraticCurveTo(...ring[i % n], ...mid(i));
        path.closePath();
      }
      return path;
    };
    const shore = area(SHORE);
    c.fillStyle = colors.sand;
    c.fill(shore, "evenodd");
    // Sand that will be covered again is dotted, as on every chart.
    const edge = area(-tide);
    c.save();
    c.clip(shore, "evenodd");
    c.fillStyle = colors.fg;
    c.globalAlpha = 0.32;
    for (let y = 4; y < sea.height; y += 9)
      for (let x = (y % 2) * 4 + (Math.round(y / 9) % 2) * 5; x < sea.width; x += 10) {
        const k = Math.round(y / field.step + 2) * field.cols + Math.round(x / field.step + 2);
        const d = field.grid[k];
        if (d > SHORE && d < -tide) c.fillRect(x, y, 1.2, 1.2);
      }
    c.restore();
    c.fillStyle = colors.shallow;
    c.fill(edge, "evenodd");
    const third = area(3 - tide);
    c.fillStyle = colors.deep;
    c.fill(third, "evenodd");
    c.strokeStyle = colors.line;
    c.lineWidth = 1;
    c.stroke(edge);
    c.stroke(third);
    c.globalAlpha = 0.42;
    for (const deep of [1.5, 5, 7, 9, 11, 13]) c.stroke(area(deep - tide));
    c.globalAlpha = 1;
    c.strokeStyle = colors.fg;
    c.lineWidth = 1.25;
    c.stroke(shore);

    // Soundings: whole metres, tenths set lower. What is dry now stands underlined.
    c.fillStyle = colors.fg;
    c.strokeStyle = colors.fg;
    c.textAlign = "right";
    c.textBaseline = "alphabetic";
    const big = `500 13px ${this.fonts.sans}`;
    const low = `500 9.5px ${this.fonts.sans}`;
    c.lineWidth = 1;
    for (const m of this.marks) {
      const now = m.depth + tide;
      const tenths = Math.round(Math.abs(now) * 10);
      c.font = big;
      const whole = String(Math.floor(tenths / 10));
      c.fillText(whole, m.x, m.y + 5);
      const half = c.measureText(whole).width;
      if (tenths < 100) {
        c.font = low;
        c.textAlign = "left";
        c.fillText(String(tenths % 10), m.x + 1, m.y + 8);
        c.textAlign = "right";
      }
      if (now < 0) {
        c.beginPath();
        c.moveTo(m.x - half, m.y + 10.5);
        c.lineTo(m.x + 7, m.y + 10.5);
        c.stroke();
      }
    }
    this.paintRose(c);
  }

  /** The light in the middle of its rose. */
  private paintRose(c: CanvasRenderingContext2D) {
    const { sea, colors } = this;
    if (!sea) return;
    const small = sea.width < 700;
    const r = small ? 62 : 92;
    c.save();
    c.translate(sea.light.x, sea.light.y);
    c.strokeStyle = colors.accent;
    c.fillStyle = colors.accent;
    c.lineWidth = 1;
    c.beginPath();
    c.arc(0, 0, r, 0, TAU);
    c.stroke();
    c.beginPath();
    for (let d = 0; d < 360; d += small ? 10 : 5) {
      const a = (d / 360) * TAU;
      const long = d % 90 === 0 ? 0 : d % 30 === 0 ? 11 : d % 10 === 0 ? 7 : 4;
      c.moveTo(Math.sin(a) * r, -Math.cos(a) * r);
      c.lineTo(Math.sin(a) * (r - long), -Math.cos(a) * (r - long));
    }
    c.stroke();
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `600 13px ${this.fonts.sans}`;
    for (const d of [0, 90, 180, 270]) {
      const a = (d / 360) * TAU;
      c.save();
      c.rotate(a);
      c.fillText(String(d).padStart(3, "0"), 0, -r + 13);
      c.restore();
    }
    // The light itself: the drop of colour every chart gives it, and a star for the tower.
    c.save();
    c.rotate(2.2);
    c.beginPath();
    c.moveTo(0, -5);
    c.bezierCurveTo(15, -22, 13, -46, 0, -46);
    c.bezierCurveTo(-13, -46, -15, -22, 0, -5);
    c.fill();
    c.restore();
    c.fillStyle = colors.fg;
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU - Math.PI / 2;
      const q = i % 2 ? 3.4 : 8.5;
      c.lineTo(Math.cos(a) * q, Math.sin(a) * q);
    }
    c.fill();
    c.fillStyle = colors.paper;
    c.beginPath();
    c.arc(0, 0, 1.6, 0, TAU);
    c.fill();
    c.restore();
  }

  private paintBoat() {
    const { at, colors, trail } = this;
    const c = this.sheet(this.setup.boat);
    if (!c || !this.sea) return;
    c.strokeStyle = colors.accent;
    c.lineWidth = 1.75;
    c.lineCap = "butt";
    c.setLineDash([9, 6]);
    // The dashes stay where they were laid while the far end of the course is let go.
    c.beginPath();
    c.moveTo(at.x, at.y);
    for (let i = trail.length - 1; i >= 0; i--) c.lineTo(trail[i].x, trail[i].y);
    c.stroke();
    c.setLineDash([]);

    const bearing = Math.round(mod((this.heading * 180) / Math.PI + 90, 360)) % 360;
    const text = this.stuck ? "Aground" : `${String(bearing).padStart(3, "0")}°`;
    c.font = `600 15px ${this.fonts.sans}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    // The number stands beside the boat, away from the course behind it.
    const side = this.heading + (Math.cos(this.heading) >= 0 ? -1 : 1) * 1.35;
    c.fillStyle = colors.fg;
    const reach = this.stuck ? 44 : 34;
    const [lx, ly] = [at.x + Math.cos(side) * reach, at.y + Math.sin(side) * 28];
    const under = this.sea.depth(lx, ly) + level(this.hour);
    c.strokeStyle = under < 0 ? colors.sand : under < 3 ? colors.shallow : colors.deep;
    c.lineWidth = 9;
    c.lineJoin = "round";
    c.globalAlpha = 1 - dusk(this.hour);
    c.strokeText(text, lx, ly);
    c.globalAlpha = 1;
    c.fillText(text, lx, ly);

    c.save();
    c.translate(at.x, at.y);
    c.rotate(this.heading);
    c.beginPath();
    c.moveTo(19, 0);
    c.bezierCurveTo(11, -8.5, -3, -8.5, -14, -6);
    c.lineTo(-14, 6);
    c.bezierCurveTo(-3, 8.5, 11, 8.5, 19, 0);
    c.closePath();
    c.fillStyle = colors.fg;
    c.fill();
    c.beginPath();
    c.moveTo(12.5, 0);
    c.bezierCurveTo(7, -4.8, -3, -5, -10.5, -3.6);
    c.lineTo(-10.5, 3.6);
    c.bezierCurveTo(-3, 5, 7, 4.8, 12.5, 0);
    c.closePath();
    c.fillStyle = colors.paper;
    c.fill();
    c.fillStyle = colors.fg;
    c.fillRect(-4, -4.8, 2.4, 9.6);
    c.restore();
    this.setup.onSail(text);
  }

  close() {
    this.closed = true;
    cancelAnimationFrame(this.frame);
    this.sight.disconnect();
    document.removeEventListener("visibilitychange", this.wake);
  }
}
