import { drawing, H, PAGES, W, WATER } from "./dive";
import { BOX, bend, edges, light, outline, type Slice, STEP } from "./sheets";

type Tones = Record<"ink" | "hot" | "suit" | "paper" | "edge" | "deep" | "font", string>;

export function readTones(el: Element): Tones {
  const css = getComputedStyle(el);
  const v = (name: string) => css.getPropertyValue(name).trim();
  return {
    ink: v("--sec-fg"),
    hot: v("--sec-accent"),
    suit: v("--sec-suit"),
    paper: v("--sec-paper"),
    edge: v("--sec-edge"),
    deep: v("--sec-accent-deep"),
    font: v("--font-display"),
  };
}

/** Ready pictures of the last few pages, so that a page in the air costs a copy and not a drawing. */
export function makePictures(tones: Tones, scale: number, keep: number, folio = true) {
  const store = new Map<number, HTMLCanvasElement>();
  return (page: number) => {
    let c = store.get(page);
    if (c) {
      store.delete(page);
      store.set(page, c);
      return c;
    }
    if (store.size >= keep) {
      const oldest = store.keys().next().value as number;
      c = store.get(oldest);
      store.delete(oldest);
    }
    c ??= document.createElement("canvas");
    c.width = Math.round(W * scale);
    c.height = Math.round(H * scale);
    const g = c.getContext("2d") as CanvasRenderingContext2D;
    g.setTransform(c.width / W, 0, 0, c.height / H, 0, 0);
    g.fillStyle = tones.paper;
    g.fillRect(0, 0, W, H);
    for (const p of drawing(page)) {
      g.fillStyle = tones[p.tone];
      g.fill(new Path2D(p.d));
    }
    if (folio) {
      g.fillStyle = tones.ink;
      g.font = `800 34px ${tones.font}`;
      g.textAlign = "right";
      g.fillText(String(page + 1), W - 34, WATER + 164);
    }
    store.set(page, c);
    return c;
  };
}

export function makeBook(canvas: HTMLCanvasElement) {
  const g = canvas.getContext("2d");
  if (!g) return null;
  const tones = readTones(canvas);
  const px = canvas.width / BOX.w;
  const picture = makePictures(tones, Math.min(1.6, px), 14);
  const gone: Slice[][] = Array.from({ length: PAGES }, (_, i) => bend(i, 1));
  const goneShape = gone.map((q) => new Path2D(outline(q)));

  /* The shadow on the table is blurred once and then copied. */
  const pad = 90;
  const cast = document.createElement("canvas");
  cast.width = Math.round((W + 2 * pad) * px * 0.25);
  cast.height = Math.round((H + 2 * pad) * px * 0.25);
  const c = cast.getContext("2d") as CanvasRenderingContext2D;
  c.scale(px * 0.25, px * 0.25);
  c.filter = `blur(${(30 * px * 0.25).toFixed(1)}px)`;
  c.globalAlpha = 0.34;
  c.fillStyle = tones.ink;
  c.fillRect(pad, pad, W, H);

  /** Shade along a run of slices, as one gradient so that no seams can show. */
  const shade = (q: Slice[], from: number, to: number) => {
    const a = q[from].x;
    const b = q[to].x;
    if (Math.abs(a - b) < 0.5) return "transparent";
    const grad = g.createLinearGradient(a, 0, b, 0);
    let was = 0;
    for (let i = from; i <= to; i++) {
      const at = Math.max(was, Math.min(1, (q[i].x - a) / (b - a)));
      was = at;
      const dark = Math.round((1 - light(q[i].angle)) * 44);
      grad.addColorStop(at, `color-mix(in srgb, ${tones.ink} ${dark}%, transparent)`);
    }
    return grad;
  };

  const crest = (q: Slice[]) => {
    let m = 0;
    for (let i = 1; i < q.length; i++) if (q[i].x > q[m].x) m = i;
    return m;
  };

  /** `turn` holds, for every page, how far it is on its way over: 0 to 1. */
  return (turn: Float32Array) => {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.setTransform(px, 0, 0, px, -BOX.x * px, -BOX.y * px);
    g.translate(W / 2, H / 2);
    g.rotate((-4 * Math.PI) / 180);
    g.translate(-W / 2, -H / 2);

    let first = PAGES;
    let left = 0;
    for (let i = PAGES - 1; i >= 0; i--) {
      left += 1 - turn[i];
      if (turn[i] === 0) first = i;
    }
    const wide = W + Math.max(0, left - 1) * STEP;
    g.drawImage(cast, -10 - pad, 26 - pad, wide + 20 + 2 * pad, H + 2 * pad);
    g.fillStyle = tones.ink;
    g.beginPath();
    g.roundRect(-18, -9, wide + 34, H + 18, 7);
    g.fill();

    for (let i = PAGES - 1; i > first; i--) {
      const x = wide - (PAGES - 1 - i) * STEP;
      const from = i === first + 1 ? W - 2 : x - STEP;
      if (x <= from) break;
      const inset = ((x - W) / STEP) * 0.35;
      g.fillStyle = i % 2 ? tones.edge : tones.paper;
      g.fillRect(from, inset, x - from + 0.4, H - inset * 2);
      g.fillStyle = i % 2 ? tones.deep : tones.hot;
      g.fillRect(from, edges[i], x - from + 0.4, H - inset - edges[i]);
    }

    if (first < PAGES) g.drawImage(picture(first), 0, 0, W, H);

    const flying: { page: number; q: Slice[]; m: number }[] = [];
    let standing = 0;
    for (let i = 0; i < PAGES; i++) {
      if (turn[i] === 1) standing = i + 1;
      else if (turn[i] > 0) {
        const q = bend(i, turn[i]);
        flying.push({ page: i, q, m: crest(q) });
      }
    }

    if (standing || flying.length) {
      const deep = g.createLinearGradient(0, 0, 230, 0);
      deep.addColorStop(0, `color-mix(in srgb, ${tones.ink} 34%, transparent)`);
      deep.addColorStop(1, `color-mix(in srgb, ${tones.ink} 1%, transparent)`);
      g.fillStyle = deep;
      g.fillRect(0, 0, 230, H);
    }

    for (let f = flying.length - 1; f >= 0; f--) {
      const { page, q, m } = flying[f];
      if (m < 1) continue;
      const shape = new Path2D(outline(q, 0, m));
      const pic = picture(page);
      /* The page darkens what lies under it, most of all close to its edge. */
      const from = q[m].x;
      const soft = g.createLinearGradient(from, 0, from + 90, 0);
      soft.addColorStop(0, `color-mix(in srgb, ${tones.ink} 26%, transparent)`);
      soft.addColorStop(1, `color-mix(in srgb, ${tones.ink} 1%, transparent)`);
      g.fillStyle = soft;
      g.fillRect(from, 0, Math.min(90, Math.max(0, W - from)), H);
      g.save();
      g.clip(shape);
      /* Each slice is cut finer still, or the slanted lines of the drawing would show steps. */
      const fine = 4;
      const part = pic.width / (q.length - 1) / fine;
      for (let j = 0; j < m * fine; j++) {
        const a = q[Math.floor(j / fine)];
        const b = q[Math.floor(j / fine) + 1];
        const u = (j % fine) / fine;
        const x = a.x + (b.x - a.x) * u;
        const wide = (b.x - a.x) / fine;
        if (wide < 0.05) continue;
        const k = a.k + (b.k - a.k) * (u + 0.5 / fine);
        const y = H * 0.52 - H * 0.52 * k;
        g.drawImage(pic, j * part, 0, part, pic.height, x, y, wide + 2.2, H * k);
      }
      g.restore();
      g.fillStyle = shade(q, 0, m);
      g.fill(shape);
    }

    g.lineWidth = 1.1;
    g.strokeStyle = `color-mix(in srgb, ${tones.ink} 30%, transparent)`;
    for (let i = 0; i < standing; i++) {
      if (turn[i] !== 1) continue;
      g.fillStyle = tones.paper;
      g.fill(goneShape[i]);
      if (i > standing - 4) {
        g.fillStyle = shade(gone[i], crest(gone[i]), gone[i].length - 1);
        g.fill(goneShape[i]);
      }
      g.stroke(goneShape[i]);
    }

    for (const { q, m } of flying) {
      if (m >= q.length - 1) continue;
      const shape = new Path2D(outline(q, m, q.length - 1));
      g.fillStyle = tones.paper;
      g.fill(shape);
      g.fillStyle = shade(q, m, q.length - 1);
      g.fill(shape);
      g.stroke(shape);
    }
  };
}
