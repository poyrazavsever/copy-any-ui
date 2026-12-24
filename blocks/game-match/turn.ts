/*
 * Turning a card like stiff paper. The card at rest is ordinary HTML; only while it turns is it drawn on a canvas,
 * as a sheet whose near edge leads and whose far edge follows, column by column, so it bends through the turn.
 */

export type Sheet = { up: HTMLCanvasElement; down: HTMLCanvasElement };
type Turning = {
  el: HTMLElement;
  sheet: Sheet;
  /** 0 is face down, 1 is face up. */
  p: number;
  to: 0 | 1;
  wait: number;
};

const COLUMNS = 44;
const TIME = 620;
const FOLLOW = 0.62;
const EYE = 760;

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const clamp = (t: number) => Math.min(1, Math.max(0, t));

export class Turner {
  private ctx: CanvasRenderingContext2D | null;
  private cards = new Map<number, Turning>();
  private frame = 0;
  private last = 0;
  /** Colour of the shade on the bending paper, as "r g b". */
  shade = "0 0 0";
  radius = 14;

  constructor(
    private canvas: HTMLCanvasElement,
    private bleed: number,
  ) {
    this.ctx = canvas.getContext("2d");
  }

  fit() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    this.canvas.width = Math.round(this.canvas.offsetWidth * dpr);
    this.canvas.height = Math.round(this.canvas.offsetHeight * dpr);
    this.ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  turn(id: number, el: HTMLElement, sheet: Sheet, to: 0 | 1, wait: number) {
    const now = this.cards.get(id);
    if (now) {
      // Caught half-way: it goes back from where it is.
      now.to = to;
      now.sheet = sheet;
      now.wait = 0;
    } else this.cards.set(id, { el, sheet, p: 1 - to, to, wait });
    el.dataset.turning = "";
    if (this.frame) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.step);
    this.paint();
  }

  stop() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    for (const c of this.cards.values()) delete c.el.dataset.turning;
    this.cards.clear();
    this.paint();
  }

  private step = (now: number) => {
    const dt = Math.min(34, now - this.last);
    this.last = now;
    const done: Turning[] = [];
    for (const [id, c] of this.cards) {
      if (c.wait > 0) {
        c.wait -= dt;
        continue;
      }
      c.p = clamp(c.p + ((c.to ? 1 : -1) * dt) / TIME);
      if (c.p === c.to) {
        done.push(c);
        this.cards.delete(id);
      }
    }
    this.paint();
    for (const c of done) delete c.el.dataset.turning;
    this.frame = this.cards.size ? requestAnimationFrame(this.step) : 0;
  };

  private paint() {
    const { ctx } = this;
    if (!ctx) return;
    ctx.clearRect(0, 0, this.canvas.offsetWidth, this.canvas.offsetHeight);
    // Cards in the middle of their turn are nearest to you.
    const order = [...this.cards.values()].sort(
      (a, b) => Math.sin(a.p * Math.PI) - Math.sin(b.p * Math.PI),
    );
    for (const c of order) this.draw(ctx, c);
  }

  private draw(ctx: CanvasRenderingContext2D, c: Turning) {
    const w = c.el.offsetWidth;
    const h = c.el.offsetHeight;
    const cx = c.el.offsetLeft + w / 2 + this.bleed;
    const cy = c.el.offsetTop + h / 2 + this.bleed;
    const lift = Math.sin(c.p * Math.PI);
    const du = w / COLUMNS;

    const xs = [0];
    const zs = [0];
    const tilt: number[] = [];
    for (let i = 0; i < COLUMNS; i++) {
      const at = 1 - (i + 0.5) / COLUMNS;
      const a = Math.PI * ease(clamp(c.p * (1 + FOLLOW) - at * FOLLOW));
      tilt.push(a);
      xs.push(xs[i] - Math.cos(a) * du);
      zs.push(zs[i] + Math.sin(a) * du);
    }
    const midX = (Math.min(...xs) + Math.max(...xs)) / 2;
    const midZ = (Math.min(...zs) + Math.max(...zs)) / 2;
    const up = lift * w * 0.34;
    const seen = xs.map((x, i) => {
      const k = EYE / (EYE - (zs[i] - midZ) - up);
      return { x: cx + (x - midX) * k, k };
    });

    const left = Math.min(...seen.map((v) => v.x));
    const right = Math.max(...seen.map((v) => v.x));
    ctx.save();
    ctx.shadowColor = `rgb(${this.shade} / ${0.1 + lift * 0.12})`;
    ctx.shadowBlur = 4 + lift * 34;
    ctx.shadowOffsetY = 1 + lift * 22;
    // Only the shadow lands on the page; the shape casting it is parked far away.
    const away = 4000;
    ctx.shadowOffsetX = away * (this.canvas.width / this.canvas.offsetWidth);
    ctx.shadowOffsetY *= this.canvas.width / this.canvas.offsetWidth;
    ctx.beginPath();
    ctx.roundRect(
      left - away + 3,
      cy - h / 2 + 3,
      Math.max(4, right - left - 6),
      h - 6,
      this.radius,
    );
    ctx.fill();
    ctx.restore();

    const dpr = this.canvas.width / this.canvas.offsetWidth;
    const snap = (v: number) => Math.round(v * dpr) / dpr;
    const columns = tilt.map((a, i) => ({ a, i })).sort((m, n) => zs[m.i] - zs[n.i]);
    for (const { a, i } of columns) {
      const from = seen[i];
      const to = seen[i + 1];
      const k = (from.k + to.k) / 2;
      const front = to.x < from.x;
      // Edges fall on whole pixels, so neighbours neither gap nor overlap.
      const x = snap(Math.min(from.x, to.x));
      const wide = snap(Math.max(from.x, to.x)) - x;
      if (wide <= 0) continue;
      // The sheet runs from its right edge to its left while face down, and mirrored once it is over.
      const img = front ? c.sheet.down : c.sheet.up;
      const u = front ? COLUMNS - 1 - i : i;
      const sw = img.width / COLUMNS;
      const tall = h * k;
      ctx.drawImage(img, u * sw, 0, sw, img.height, x, cy - tall / 2, wide, tall);

      const edge = Math.min(i + 0.5, COLUMNS - i - 0.5) * du;
      const r = this.radius;
      const inset = edge < r ? r - Math.sqrt(r * r - (r - edge) ** 2) : 0;
      const dark = Math.sin(a) * (front ? 0.3 : 0.2);
      ctx.fillStyle = `rgb(${this.shade} / ${dark})`;
      ctx.fillRect(x, cy - tall / 2 + inset * k, wide, tall - inset * 2 * k);
    }
  }
}

const load = (markup: string) =>
  new Promise<HTMLImageElement>((ok, no) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = no;
    img.src = `data:image/svg+xml,${encodeURIComponent(markup)}`;
  });

/** A picture of one side of a card, made from the very HTML it stands in for. */
export async function picture(side: HTMLElement, paints: SVGElement, radius: number) {
  const dpr = Math.min(2, devicePixelRatio || 1);
  const w = side.offsetWidth;
  const h = side.offsetHeight;
  const css = getComputedStyle(side);
  const svg = side.querySelector("svg");
  const markup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 168 200" width="${w * dpr}" height="${h * dpr}"><defs>${paints.innerHTML}</defs>${svg?.innerHTML ?? ""}</svg>`;
  const art = await load(
    markup.replace(/var\((--[\w-]+)\)/g, (_, name) => css.getPropertyValue(name).trim()),
  );
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  ctx.scale(dpr, dpr);
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, radius);
  ctx.clip();
  ctx.fillStyle = css.backgroundColor;
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(art, 0, 0, w, h);
  const title = side.querySelector<HTMLElement>("[data-title]");
  if (title) {
    const t = getComputedStyle(title);
    ctx.font = `${t.fontWeight} ${t.fontSize} ${t.fontFamily}`;
    ctx.fillStyle = t.color;
    const m = ctx.measureText(title.textContent ?? "");
    const asc = m.fontBoundingBoxAscent;
    const line = asc + m.fontBoundingBoxDescent;
    ctx.fillText(
      title.textContent ?? "",
      title.offsetLeft,
      title.offsetTop + (title.offsetHeight - line) / 2 + asc,
    );
  }
  return canvas;
}
