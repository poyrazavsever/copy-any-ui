/*
 * The desk: one sheet of paper, an eraser, a brush and a pencil.
 *
 * Three canvases lie on top of each other. `ghost` keeps what paper keeps (dents and smudges), `ink`
 * holds the words, `crumbs` holds the crumbs. How much of a line is left is counted on a coarse grid
 * of ink points, so the picture never has to be read back while rubbing.
 */

export type Tool = "eraser" | "brush";
type Thing = Tool | "pencil";
/** One object on the desk: where it is, where it wants to be, and how it lies when nobody holds it. */
type Item = {
  el: HTMLElement;
  slot: HTMLElement;
  x: number;
  y: number;
  toX: number;
  toY: number;
  homeX: number;
  homeY: number;
  turn: number;
  lying: number;
  lean: number;
  lift: number;
};

type Line = {
  x: number;
  y: number;
  w: number;
  h: number;
  left: number;
  points: Point[];
  gone: number;
};
type Point = { x: number; y: number; life: number; line: number };
type Crumb = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  turn: number;
  size: number;
  bend: number;
  tone: number;
};
type Word = { text: string; x: number; base: number; w: number; top: number; h: number };
type Path = { x: number; y: number }[];

export type Parts = {
  root: HTMLElement;
  text: HTMLElement;
  ghost: HTMLCanvasElement;
  ink: HTMLCanvasElement;
  crumbs: HTMLCanvasElement;
  /** The objects, and the places they are kept: elements with data-thing and data-slot. */
  things: Record<Thing, HTMLElement>;
  slots: Record<Thing, HTMLElement>;
};

const GRID = 6;
const MAX_CRUMBS = 420;
const rand = (a: number, b: number) => a + Math.random() * (b - a);

export class Desk {
  /** What is in the hand; everything else lies in its place. */
  held: Tool | null = null;
  /** Called when a tool is picked up or put back. */
  onHold = (_: Tool | null) => {};
  /** Called once the last line of a draft has gone. */
  onGone = () => {};
  /** Called when a helping hand has finished its round. */
  onRest = () => {};

  private w = 0;
  private h = 0;
  private dpr = 1;
  private size = 1;
  private lines: Line[] = [];
  private bits: Crumb[] = [];
  private grain: CanvasPattern | null = null;
  private blur: HTMLCanvasElement | null = null;
  private sheet = document.createElement("canvas");
  private colour = "#333";
  private font = "";
  private dent = () => {};
  private items: Record<Thing, Item>;
  private down = false;
  private path: Path | null = null;
  private leg = 0;
  private homeward = false;
  private walked = 0;
  private pace = 1;
  private writing: { words: Word[]; at: number; total: number } | null = null;
  private frame = 0;
  private last = 0;
  private done = false;
  private settled = 0;

  constructor(
    private p: Parts,
    private calm: boolean,
  ) {
    const item = (id: Thing): Item => ({
      el: p.things[id],
      slot: p.slots[id],
      x: 0,
      y: 0,
      toX: 0,
      toY: 0,
      homeX: 0,
      homeY: 0,
      turn: 0,
      lying: 1,
      lean: 0,
      lift: 0,
    });
    this.items = { eraser: item("eraser"), brush: item("brush"), pencil: item("pencil") };
  }

  /* ---------- setting up ---------- */

  resize() {
    const { root, ghost, ink, crumbs } = this.p;
    this.w = root.clientWidth;
    this.h = root.clientHeight;
    // The sheet lies askew, so its picture is drawn finer than the screen to keep the letters crisp.
    this.dpr = this.w * this.h < 1.9e6 ? 2 : Math.min(2, window.devicePixelRatio || 1);
    this.size = Number.parseFloat(getComputedStyle(root).getPropertyValue("--size")) || 1;
    for (const c of [ghost, ink, crumbs, this.sheet]) {
      c.width = Math.round(this.w * this.dpr);
      c.height = Math.round(this.h * this.dpr);
    }
    this.makeGrain();
    this.bits = [];
    this.flat(() => {
      const box = root.getBoundingClientRect();
      for (const it of Object.values(this.items)) {
        const r = it.slot.getBoundingClientRect();
        it.homeX = r.left - box.left;
        it.homeY = r.top - box.top;
        it.turn = Number.parseFloat(getComputedStyle(it.slot).getPropertyValue("--turn")) || 0;
        it.x = it.toX = it.homeX;
        it.y = it.toY = it.homeY;
        it.lying = 1;
      }
    });
    this.show();
  }

  /** Measures with the desk turned straight; nothing is painted in between. */
  private flat(measure: () => void) {
    const { style } = this.p.root;
    style.transform = "none";
    measure();
    style.transform = "";
  }

  /** From the screen to the turned desk. */
  local(x: number, y: number) {
    const box = this.p.root.getBoundingClientRect();
    const m = new DOMMatrix(getComputedStyle(this.p.root).transform);
    const dx = x - box.left - box.width / 2;
    const dy = y - box.top - box.height / 2;
    return [dx * m.a + dy * m.b + this.w / 2, dx * m.c + dy * m.d + this.h / 2] as const;
  }

  /** Paper has a tooth: the high spots give up their graphite first, the pits keep it longer. */
  private makeGrain() {
    const c = document.createElement("canvas");
    c.width = c.height = 220;
    const g = c.getContext("2d");
    if (!g) return;
    const d = g.createImageData(220, 220);
    const cell = Math.max(1, Math.round(this.dpr));
    for (let y = 0; y < 220; y += cell)
      for (let x = 0; x < 220; x += cell) {
        const r = Math.random();
        const a = r < 0.24 ? 6 : r < 0.5 ? 40 : 96;
        for (let j = 0; j < cell; j++)
          for (let i = 0; i < cell; i++) d.data[((y + j) * 220 + x + i) * 4 + 3] = a;
      }
    g.putImageData(d, 0, 0);
    this.grain = g.createPattern(c, "repeat");

    const b = document.createElement("canvas");
    b.width = b.height = 128;
    const k = b.getContext("2d");
    if (!k) return;
    const fade = k.createRadialGradient(64, 64, 0, 64, 64, 64);
    fade.addColorStop(0, "rgb(74 78 92 / .03)");
    fade.addColorStop(1, "rgb(70 74 88 / 0)");
    k.fillStyle = fade;
    k.fillRect(0, 0, 128, 128);
    this.blur = b;
  }

  private words() {
    const { text, root } = this.p;
    const node = text.firstChild;
    const box = root.getBoundingClientRect();
    const words: Word[] = [];
    if (!node?.textContent) return words;
    const range = document.createRange();
    for (const m of node.textContent.matchAll(/\S+/g)) {
      range.setStart(node, m.index);
      range.setEnd(node, m.index + m[0].length);
      const r = range.getBoundingClientRect();
      words.push({
        text: m[0],
        x: r.left - box.left,
        base: 0,
        w: r.width,
        top: r.top - box.top,
        h: r.height,
      });
    }
    return words;
  }

  /** Puts a draft on the sheet: at once, or in handwriting. */
  async lay(byHand: boolean) {
    const css = getComputedStyle(this.p.text);
    const font = `${css.fontStyle} ${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
    this.colour = css.getPropertyValue("--sec-fg").trim() || "#333";
    await document.fonts.load(font, "abc").catch(() => {});
    const g = this.sheet.getContext("2d", { willReadFrequently: true });
    const ink = this.p.ink.getContext("2d");
    const ghost = this.p.ghost.getContext("2d");
    if (!g || !ink || !ghost) return;
    let words: Word[] = [];
    this.flat(() => {
      words = this.words();
    });

    const write = (c: CanvasRenderingContext2D, dy = 0) => {
      c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      c.font = font;
      if ("letterSpacing" in c) c.letterSpacing = css.letterSpacing;
      for (const word of words) {
        word.base = word.top + c.measureText("x").fontBoundingBoxAscent;
        c.fillText(word.text, word.x, word.base + dy);
      }
    };
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, this.sheet.width, this.sheet.height);
    g.fillStyle = this.colour;
    write(g);

    // Older marks sink a little deeper into the paper with every draft.
    ghost.setTransform(1, 0, 0, 1, 0, 0);
    ghost.globalCompositeOperation = "destination-out";
    ghost.fillStyle = "rgb(0 0 0 / .38)";
    ghost.fillRect(0, 0, ghost.canvas.width, ghost.canvas.height);
    ghost.globalCompositeOperation = "source-over";
    // The dent the letters leave: a light edge just below, then a trace of the ink.
    this.dent = () => {
      ghost.globalAlpha = 0.9;
      ghost.fillStyle = "#fff";
      write(ghost, 1.2);
      ghost.globalAlpha = 0.1;
      ghost.fillStyle = this.colour;
      write(ghost);
      ghost.globalAlpha = 1;
    };

    this.count(words, g);
    ink.setTransform(1, 0, 0, 1, 0, 0);
    ink.globalCompositeOperation = "source-over";
    ink.clearRect(0, 0, this.p.ink.width, this.p.ink.height);
    this.done = false;
    this.down = false;
    this.path = null;
    if (byHand && !this.calm) {
      const total = words.reduce((n, v) => n + v.w + 26, 0);
      this.writing = { words, at: 0, total };
      this.font = font;
      const pen = this.items.pencil;
      pen.toX = words[0].x;
      pen.toY = words[0].top + words[0].h * 0.6;
      this.hold(null);
      const low = this.lines[this.lines.length - 1];
      // And someone blows the crumbs off the words.
      const top = this.lines[0].y;
      const middle = low.x + low.w / 2;
      for (const b of this.bits)
        if (b.y > top - 20 && b.y < low.y + low.h) {
          b.vy += (low.y + low.h - b.y) * rand(4.6, 6.4) + rand(0, 260);
          b.vx += (b.x - middle) * rand(0, 0.8);
        }
      this.wake();
    } else {
      this.writing = null;
      ink.drawImage(this.sheet, 0, 0);
      this.dent();
      const end = this.lines[this.lines.length - 1];
      for (const b of this.bits)
        if (end && b.y < end.y + end.h) b.y = end.y + end.h + rand(6, 90 * this.size);
      this.drawCrumbs();
    }
  }

  private count(words: Word[], g: CanvasRenderingContext2D) {
    this.lines = [];
    for (const v of words) {
      const line = this.lines[this.lines.length - 1];
      if (line && Math.abs(line.y - v.top) < v.h / 2) line.w = v.x + v.w - line.x;
      else this.lines.push({ x: v.x, y: v.top, w: v.w, h: v.h, left: 0, points: [], gone: 0 });
    }
    this.lines.forEach((line, i) => {
      const x0 = Math.max(0, Math.floor(line.x - 4));
      const y0 = Math.max(0, Math.floor(line.y));
      const w = Math.ceil(line.w + 8);
      const h = Math.ceil(line.h);
      const d = g.getImageData(x0 * this.dpr, y0 * this.dpr, w * this.dpr, h * this.dpr);
      const step = GRID * this.dpr;
      for (let y = 0; y < d.height; y += step)
        for (let x = 0; x < d.width; x += step) {
          let hit = 0;
          for (let j = 0; j < step; j += 2)
            for (let k = 0; k < step; k += 2)
              hit +=
                (d.data[
                  ((Math.min(d.height - 1, y + j) | 0) * d.width + Math.min(d.width - 1, x + k)) *
                    4 +
                    3
                ] ?? 0) > 90
                  ? 1
                  : 0;
          if (hit > 1)
            line.points.push({
              x: x0 + x / this.dpr + 3,
              y: y0 + y / this.dpr + 3,
              life: 1,
              line: i,
            });
        }
      line.left = line.points.length;
    });
  }

  /* ---------- hands ---------- */

  get busy() {
    return Boolean(this.path || this.writing);
  }

  hold(tool: Tool | null) {
    if (this.held === tool) return;
    const before = this.held && this.items[this.held];
    if (before) {
      before.toX = before.homeX;
      before.toY = before.homeY;
    }
    this.held = tool;
    this.onHold(tool);
    this.wake();
  }

  press(x: number, y: number) {
    this.path = null;
    this.down = true;
    this.move(x, y);
  }

  move(x: number, y: number) {
    if (this.path || !this.held) return;
    const it = this.items[this.held];
    it.toX = x;
    it.toY = y;
    this.wake();
  }

  /** A tapped tool waits at the edge of the words, where a finger can find it. */
  ready() {
    const l = this.lines[this.lines.length - 1];
    if (l)
      this.move(Math.min(l.x + l.w + 20, this.w - 150 * this.size), l.y + l.h + 34 * this.size);
  }

  release() {
    this.down = false;
    this.wake();
  }

  /** The crumbs leave with the sheet they lie on. */
  toss() {
    for (const b of this.bits) {
      b.vx = -this.w * rand(5, 9);
      b.vy = rand(-200, 200);
    }
    if (this.calm) this.bits = [];
    this.wake();
  }

  /** A new sheet has no marks on it. */
  clear() {
    for (const c of [this.p.ghost, this.p.ink]) {
      const g = c.getContext("2d");
      g?.setTransform(1, 0, 0, 1, 0, 0);
      g?.clearRect(0, 0, c.width, c.height);
    }
  }

  /** The intro: the last words are already going. */
  begin() {
    const l = this.lines[this.lines.length - 1];
    if (!l) return;
    this.hold("eraser");
    const y = l.y + l.h * 0.56;
    const end = l.x + l.w;
    const reach = Math.min(l.w * 0.5, 330 * this.size);
    const { eraser } = this.items;
    const path: Path = [{ x: eraser.x, y: eraser.y }];
    for (let i = 0; i < 5; i++) {
      path.push({ x: end - (i % 2 ? reach : reach * 0.1), y: y - 9 + i * 5 });
    }
    path.push({ x: end - reach * 0.42, y: y + 4 });
    this.follow(path, 1.05);
  }

  /** Does the work itself: rubs every line that is still there, or sweeps the sheet. */
  help(tool: Tool) {
    this.hold(tool);
    const it = this.items[tool];
    const path: Path = [{ x: it.x, y: it.y }];
    if (tool === "eraser") {
      this.lines
        .filter((l) => !l.gone)
        .forEach((l, i) => {
          const a = { x: l.x - 14, y: l.y + l.h * 0.5 };
          const b = { x: l.x + l.w + 14, y: l.y + l.h * 0.5 };
          const two = i % 2 ? [b, a] : [a, b];
          path.push(two[0], { ...two[1], y: two[1].y - 6 }, { ...two[0], y: two[0].y + 8 });
          if (l.h > 80 * this.size) path.push({ ...two[1], y: two[1].y + 14 });
        });
    } else {
      const top = Math.min(...this.bits.map((b) => b.y), this.h * 0.5) - 10;
      const low = Math.max(...this.bits.map((b) => b.y), this.h * 0.5) + 10;
      const step = 92 * this.size;
      for (let y = top; y < low + step; y += step)
        path.push(
          { x: -60, y },
          { x: this.w + 160, y },
          { x: this.w + 160, y: y + step / 2 },
          { x: -60, y: y + step / 2 },
        );
      path.push({ x: this.w * 0.5, y: this.h * 0.7 });
    }
    this.homeward = true;
    this.follow(path, tool === "eraser" ? 1.5 : 2.4);
  }

  private follow(path: Path, pace: number) {
    this.path = path;
    this.walked = 0;
    this.leg = 0;
    this.pace = pace * Math.max(620, this.w * 0.95);
    if (!this.calm) {
      this.wake();
      return;
    }
    // Without movement: the same work, done in one go.
    for (let guard = 0; this.path && guard < 4000; guard++) this.step(0.016);
    for (let guard = 0; this.bits.some((b) => b.vx || b.vy) && guard < 400; guard++)
      this.roll(0.016);
    for (const l of this.lines) if (l.gone && l.gone < 1) this.fade(l, 1);
    for (let guard = 0; guard < 60; guard++) this.step(0.03);
    this.drawCrumbs();
    this.show();
  }

  /* ---------- the work ---------- */

  private rub(x: number, y: number, vx: number, vy: number) {
    const ink = this.p.ink.getContext("2d");
    const ghost = this.p.ghost.getContext("2d");
    if (!ink || !ghost || !this.grain) return;
    const rx = 21 * this.size;
    const ry = 33 * this.size;
    let taken = 0;
    for (const line of this.lines) {
      if (y + ry < line.y || y - ry > line.y + line.h || line.gone) continue;
      let left = 0;
      for (const p of line.points) {
        if (p.life > 0) {
          const dx = (p.x - x) / rx;
          const dy = (p.y - y) / ry;
          if (dx * dx + dy * dy < 1) {
            const bite = Math.min(p.life, 0.16);
            p.life -= bite;
            taken += bite;
          }
        }
        left += p.life;
      }
      line.left = left;
      if (left < line.points.length * 0.3) line.gone = 0.01;
    }

    ink.globalCompositeOperation = "destination-out";
    ink.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ink.beginPath();
    ink.ellipse(x, y, rx, ry, 0.3, 0, 7);
    ink.setTransform(1, 0, 0, 1, 0, 0);
    ink.fillStyle = this.grain;
    ink.fill();

    if (taken > 0.4 && this.blur) {
      ghost.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ghost.globalAlpha = Math.min(1, taken / 5);
      ghost.drawImage(this.blur, x - rx * 2 + vx * 0.012, y - ry * 1.3, rx * 4, ry * 2.6);
      ghost.globalAlpha = 1;
    }

    let n = taken * 0.2;
    while (n > 0 && this.bits.length < MAX_CRUMBS) {
      if (n < 1 && Math.random() > n) break;
      n--;
      this.bits.push({
        x: x + rand(-rx, rx),
        y: y + ry * rand(0.1, 0.9),
        vx: vx * rand(-0.05, 0.22) + rand(-70, 70),
        vy: rand(40, 420) + vy * 0.1,
        turn: rand(0, 6.3),
        size: (Math.random() < 0.2 ? rand(8, 13) : rand(3, 8)) * (0.55 + this.size * 0.45),
        bend: rand(-0.6, 0.6),
        tone: Math.random(),
      });
    }
  }

  private sweep(x: number, y: number, vx: number, vy: number) {
    const speed = Math.hypot(vx, vy);
    if (speed < 30) return;
    const rx = 74 * this.size;
    const ry = 46 * this.size;
    for (const b of this.bits) {
      const dx = (b.x - x) / rx;
      const dy = (b.y - y) / ry;
      if (dx * dx + dy * dy > 1) continue;
      const push = rand(0.75, 1.25);
      b.vx = vx * push + dx * 60;
      b.vy = vy * push + dy * 90;
    }
  }

  private roll(dt: number) {
    const drag = Math.exp(-dt * 5.2);
    for (const b of this.bits) {
      if (!b.vx && !b.vy) continue;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.turn += ((b.vx + b.vy) * dt) / (b.size * 1.6);
      b.vx *= drag;
      b.vy *= drag;
      if (Math.abs(b.vx) + Math.abs(b.vy) < 5) b.vx = b.vy = 0;
    }
    this.bits = this.bits.filter(
      (b) => b.x > -20 && b.x < this.w + 20 && b.y > -20 && b.y < this.h + 20,
    );
  }

  private fade(line: Line, by: number) {
    const ink = this.p.ink.getContext("2d");
    if (!ink) return;
    line.gone = Math.min(1, line.gone + by);
    ink.globalCompositeOperation = "destination-out";
    ink.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ink.fillStyle = `rgb(0 0 0 / ${line.gone >= 1 ? 1 : by * 2.4})`;
    ink.fillRect(line.x - 12, line.y - 1, line.w + 24, line.h + 2);
  }

  private write(dt: number) {
    const job = this.writing;
    const ink = this.p.ink.getContext("2d");
    if (!job || !ink) return;
    const pen = this.items.pencil;
    // First the pencil has to come over from its place.
    if (!job.at && Math.hypot(pen.toX - pen.x, pen.toY - pen.y) > 12) return;
    // Longer sentences are written faster, short ones with more care.
    const pace = Math.max(420, job.total / 2.7);
    const before = job.at;
    job.at = Math.min(job.total, job.at + pace * dt);
    ink.globalCompositeOperation = "source-over";
    ink.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ink.font = this.font;
    ink.fillStyle = this.colour;
    let start = 0;
    for (const word of job.words) {
      const from = Math.max(0, before - start);
      const to = Math.min(word.w + 6, job.at - start);
      if (to > from && from < word.w + 6) {
        // One upright slice of this word, cut on whole pixels so that slices meet.
        const x0 = from ? Math.round((word.x + from) * this.dpr) / this.dpr : word.x - 8;
        const x1 = Math.round((word.x + to) * this.dpr) / this.dpr;
        ink.save();
        ink.beginPath();
        ink.rect(x0, word.top - 20, x1 - x0, word.h + 40);
        ink.clip();
        ink.fillText(word.text, word.x, word.base);
        ink.restore();
      }
      if (job.at >= start && job.at < start + word.w + 26) {
        const along = Math.min(word.w, job.at - start);
        const air = Math.max(0, job.at - start - word.w) / 26;
        // The point scribbles up and down through the height of a small letter.
        const x = word.x + along + air * 14;
        const y = word.base - word.h * (0.14 + 0.13 * Math.sin(along * 0.33) + air * 0.12);
        pen.toX = x;
        pen.toY = y;
      }
      start += word.w + 26;
    }
    if (job.at >= job.total) {
      this.writing = null;
      this.dent();
      pen.toX = pen.homeX;
      pen.toY = pen.homeY;
      this.onRest();
    }
  }

  private step(dt: number) {
    const tool = this.held;
    const hand = tool && this.items[tool];
    if (this.path) {
      this.walked += this.pace * dt;
      let rest = this.walked;
      let i = 0;
      while (i < this.path.length - 1) {
        const len = Math.hypot(
          this.path[i + 1].x - this.path[i].x,
          this.path[i + 1].y - this.path[i].y,
        );
        if (rest < len) break;
        rest -= len;
        i++;
      }
      this.leg = i;
      const a = this.path[i];
      const b = this.path[i + 1];
      if (b) {
        const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        if (hand) {
          hand.toX = a.x + ((b.x - a.x) * rest) / len;
          hand.toY = a.y + ((b.y - a.y) * rest) / len;
        }
      } else {
        this.path = null;
        if (this.homeward) this.hold(null);
        this.homeward = false;
        this.onRest();
      }
    }
    const working = Boolean(tool && (this.down || (this.path && this.leg > 0)) && !this.writing);
    for (const it of Object.values(this.items)) {
      const inHand = it === hand;
      const writes = it === this.items.pencil && this.writing;
      const fromX = it.x;
      const fromY = it.y;
      const pull = 1 - Math.exp(-dt / (inHand ? 0.038 : writes && this.writing?.at ? 0.018 : 0.11));
      it.x += (it.toX - it.x) * pull;
      it.y += (it.toY - it.y) * pull;
      const dx = it.x - fromX;
      const dy = it.y - fromY;
      const vx = dx / dt;
      const vy = dy / dt;
      const far = Math.hypot(it.homeX - it.x, it.homeY - it.y);
      const used = inHand || writes;
      it.lift +=
        ((used ? (working || writes ? 0 : 1) : Math.min(1, far / 160)) - it.lift) *
        (1 - Math.exp(-dt / 0.07));
      it.lying += ((used ? 0 : 1) - it.lying) * (1 - Math.exp(-dt / 0.1));
      it.lean +=
        ((inHand ? Math.max(-1, Math.min(1, vx / 1500)) : 0) - it.lean) *
        (1 - Math.exp(-dt / 0.06));
      if (!inHand || !working) continue;
      const way = Math.hypot(dx, dy);
      if (tool === "brush") this.sweep(it.x, it.y, vx, vy);
      else if (way > 0.4) {
        const n = Math.max(1, Math.ceil(way / (7 * this.size)));
        for (let i = 1; i <= n; i++) this.rub(fromX + (dx * i) / n, fromY + (dy * i) / n, vx, vy);
      }
    }
    for (const line of this.lines)
      if (line.gone && line.gone < 1) this.fade(line, Math.min(1, dt * 2.6));
    if (!this.done && this.lines.length && this.lines.every((l) => l.gone >= 1)) {
      this.done = true;
      this.onGone();
    }
  }

  /* ---------- drawing ---------- */

  private show() {
    for (const [id, it] of Object.entries(this.items)) {
      const k = this.size * (1 + it.lift * 0.035);
      const angle = it.lean * 9 + it.turn * it.lying;
      it.el.style.transform = `translate3d(${it.x}px, ${it.y - it.lift * 7}px, 0) rotate(${angle}deg) skewX(${id === "brush" ? it.lean * 16 : 0}deg) scale(${k})`;
      it.el.style.setProperty("--lift", it.lift.toFixed(2));
    }
  }

  private drawCrumbs() {
    const g = this.p.crumbs.getContext("2d");
    if (!g) return;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, this.p.crumbs.width, this.p.crumbs.height);
    g.lineCap = "round";
    const d = this.dpr;
    for (const pass of [0, 1, 2]) {
      for (const b of this.bits) {
        const c = Math.cos(b.turn);
        const n = Math.sin(b.turn);
        const off = pass === 0 ? 1.6 : pass === 2 ? -0.5 : 0;
        g.setTransform(c * d, n * d, -n * d, c * d, (b.x + off * 0.6) * d, (b.y + off) * d);
        const thick = b.size * 0.52;
        g.lineWidth = pass === 2 ? thick * 0.4 : thick;
        const grey = 96 + b.tone * 104;
        g.strokeStyle =
          pass === 0
            ? "rgb(20 26 30 / .22)"
            : pass === 1
              ? `rgb(${grey} ${grey} ${grey + 5})`
              : "rgb(255 255 255 / .22)";
        g.beginPath();
        g.moveTo(-b.size / 2, 0);
        g.quadraticCurveTo(0, b.bend * b.size, b.size / 2, 0);
        g.stroke();
      }
    }
  }

  wake() {
    if (this.frame) return;
    this.settled = 0;
    this.last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.034, Math.max(0.004, (now - this.last) / 1000));
      this.last = now;
      if (this.writing) this.write(dt);
      this.step(dt);
      this.roll(dt);
      this.drawCrumbs();
      this.show();
      const still =
        !this.path &&
        !this.writing &&
        Object.values(this.items).every(
          (it) => Math.abs(it.toX - it.x) + Math.abs(it.toY - it.y) < 0.2,
        ) &&
        this.lines.every((l) => !l.gone || l.gone >= 1) &&
        this.bits.every((b) => !b.vx && !b.vy);
      this.settled = still ? this.settled + dt : 0;
      this.frame = this.settled > 0.5 ? 0 : requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }

  stop() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }
}
