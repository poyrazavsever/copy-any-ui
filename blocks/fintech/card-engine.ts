/**
 * A bank card made of loose squares. Every square is cut from one drawn card, sits on a spring, and
 * can be let go by scroll, pushed by the pointer or sent to the reader.
 */
export type CardLook = {
  /** Rows of the card: # card face, v violet, l lime, k ink, . missing. */
  map: string[];
  angle: number;
  face: string;
  sheen: string;
  name: string;
  number: string;
  until: string;
  colors: { v: string; l: string; k: string };
  /** Print colours: name, number and chip, date. */
  print: [string, string, string];
  font: string;
  /** Which way released squares fall, in page space. */
  fall: [number, number];
  /** Free squares around the card: x, y in cells from its centre, size, turn, colour. */
  crumbs?: [number, number, number, number, "v" | "l" | "k"][];
};

type Cell = {
  c: number;
  r: number;
  kind: string;
  x: number;
  y: number;
  a: number;
  vx: number;
  vy: number;
  va: number;
  /** Time this square left for the reader, or -1. */
  fly: number;
  n: number;
};

export type Spot = { x: number; y: number; w: number };

const noise = (n: number) => {
  const x = Math.sin(n * 91.7 + 11.3) * 43758.5453;
  return x - Math.floor(x);
};
const inOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

export function createCard(canvas: HTMLCanvasElement, look: CardLook, still: boolean) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const COLS = look.map[0].length;
  const ROWS = look.map.length;
  const face = document.createElement("canvas");
  /** The card at rest, loose squares included, so a still card costs one copy. */
  const rest = document.createElement("canvas");
  let last = 0;
  let resting = false;
  let spot: Spot = { x: 0, y: 0, w: 100 };
  let dpr = 1;
  let width = 0;
  let height = 0;
  const pointer = { x: -9999, y: -9999 };
  let reader = { x: 0, y: 0 };
  let paidAt = -1;

  const cells: Cell[] = [];
  look.map.forEach((row, r) => {
    [...row].forEach((kind, c) => {
      if (kind !== ".")
        cells.push({
          c,
          r,
          kind,
          x: 0,
          y: 0,
          a: 0,
          vx: 0,
          vy: 0,
          va: 0,
          fly: -1,
          n: noise(r * 31 + c * 7),
        });
    });
  });

  /** Draws the whole card flat; the squares are then copied out of it. */
  function paint() {
    const f = face.getContext("2d");
    if (!f) return;
    const s = spot.w / COLS;
    const w = spot.w;
    const h = s * ROWS;
    face.width = Math.ceil(w * dpr);
    face.height = Math.ceil(h * dpr);
    f.scale(dpr, dpr);
    f.beginPath();
    f.roundRect(0, 0, w, h, s * 1.9);
    f.clip();
    f.fillStyle = look.face;
    f.fillRect(0, 0, w, h);
    const g = f.createLinearGradient(0, 0, 0, h * 0.34);
    g.addColorStop(0, look.sheen);
    g.addColorStop(1, look.face);
    f.fillStyle = g;
    f.fillRect(0, 0, w, h * 0.34);

    const type = (t: string, x: number, y: number, size: number, color: string, space: string) => {
      f.font = `500 ${size}px ${look.font}`;
      f.letterSpacing = space;
      f.fillStyle = color;
      f.fillText(t, x, y, w - x - s);
    };
    const u = w / 274;
    type(look.name, 26 * u, 47 * u, 23 * u, look.print[0], "-0.02em");
    type(look.number, 26 * u, 78 * u, 17 * u, look.print[1], "0.01em");
    type(look.until, 26 * u, 103 * u, 16 * u, look.print[2], "0.02em");

    // Chip
    const x = 222 * u;
    const y = 100 * u;
    const k = 28 * u;
    f.strokeStyle = look.print[1];
    f.lineWidth = 1.3 * u;
    f.beginPath();
    f.roundRect(x, y, k, k, 4 * u);
    f.moveTo(x, y + k * 0.35);
    f.lineTo(x + k * 0.32, y + k * 0.35);
    f.moveTo(x, y + k * 0.65);
    f.lineTo(x + k * 0.32, y + k * 0.65);
    f.moveTo(x + k * 0.68, y + k * 0.35);
    f.lineTo(x + k, y + k * 0.35);
    f.moveTo(x + k * 0.68, y + k * 0.65);
    f.lineTo(x + k, y + k * 0.65);
    f.roundRect(x + k * 0.32, y + k * 0.25, k * 0.36, k * 0.5, 3 * u);
    f.moveTo(x + k * 0.5, y);
    f.lineTo(x + k * 0.5, y + k * 0.25);
    f.moveTo(x + k * 0.5, y + k * 0.75);
    f.lineTo(x + k * 0.5, y + k);
    f.stroke();

    const g2 = rest.getContext("2d");
    if (!g2) return;
    rest.width = face.width;
    rest.height = face.height;
    g2.drawImage(face, 0, 0);
    g2.scale(dpr, dpr);
    look.map.forEach((row, r) => {
      [...row].forEach((kind, c) => {
        if (kind === ".") g2.clearRect(c * s, r * s, s, s);
        else if (kind !== "#") {
          g2.fillStyle = look.colors[kind as "v" | "l" | "k"];
          g2.fillRect(c * s + 0.7, r * s + 0.7, s - 1.4, s - 1.4);
        }
      });
    });
  }

  function resize(w: number, h: number, at: Spot) {
    width = w;
    height = h;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    spot = at;
    resting = false;
    paint();
  }

  /** One frame. `loose` runs from 0, a whole card, to 1, nothing left of it. */
  function draw(t: number, loose: number) {
    if (!ctx) return;
    const s = spot.w / COLS;
    const over =
      !still &&
      Math.hypot(pointer.x - spot.x, pointer.y - spot.y) < s * Math.hypot(COLS, ROWS) * 0.5 + s * 5;
    const idle = resting && !over && loose === 0 && (paidAt < 0 || t - paidAt > 2.4);
    // At rest only the crumbs drift, slowly enough for twenty frames a second.
    if (idle && t - last < 0.045 && t > last) return;
    const cos = Math.cos(look.angle);
    const sin = Math.sin(look.angle);
    let busy = false;

    // Paying: the card dips toward the reader and comes back.
    const since = paidAt < 0 ? 9 : t - paidAt;
    const dip = since < 1.1 ? Math.sin(inOut(Math.min(1, since / 1.1)) * Math.PI) : 0;
    const cx = spot.x + dip * (reader.x - spot.x) * 0.16;
    const cy = spot.y + dip * (reader.y - spot.y) * 0.16;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    for (const [i, b] of (look.crumbs ?? []).entries()) {
      const drift = still ? 0 : Math.sin(t * 0.8 + i * 2.1) * 4;
      const out = 1 + loose * 0.5;
      ctx.save();
      ctx.translate(cx + b[0] * s * out, cy + b[1] * s * out + drift + loose * 160 * noise(i));
      ctx.rotate(b[3] + (still ? 0 : Math.sin(t * 0.5 + i) * 0.12) + loose * 2);
      ctx.fillStyle = look.colors[b[4]];
      ctx.fillRect((-b[2] * s) / 2, (-b[2] * s) / 2, b[2] * s, b[2] * s);
      ctx.restore();
    }

    // Springs run on their own fixed clock, so a slow screen sees the same move.
    const steps = resting ? 1 : Math.max(1, Math.min(6, Math.round((t - last) * 60)));
    last = t;
    if (idle) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(look.angle);
      ctx.drawImage(rest, -spot.w / 2, (-s * ROWS) / 2, spot.w, s * ROWS);
      ctx.restore();
      return;
    }

    for (const q of cells) {
      const hx = (q.c + 0.5 - COLS / 2) * s;
      const hy = (q.r + 0.5 - ROWS / 2) * s;
      const wx = cx + hx * cos - hy * sin;
      const wy = cy + hx * sin + hy * cos;

      // Where this square wants to be, as an offset from its place in the card.
      const order = (ROWS - q.r) / ROWS;
      const free = Math.max(0, loose * 1.75 - order * 0.95 - q.n * 0.28);
      const go = free * free * height * 0.9;
      let tx = look.fall[0] * go + (q.n - 0.5) * free * width * 0.24;
      let ty = look.fall[1] * go + (noise(q.n * 97) - 0.5) * free * 160;
      let ta = (q.n - 0.5) * free * 7;
      const dx = wx + q.x - pointer.x;
      const dy = wy + q.y - pointer.y;
      const d = Math.hypot(dx, dy) || 1;
      const reach = s * 4.2;
      if (d < reach && !still) {
        const p = (1 - d / reach) ** 2 * s * 3.4;
        tx += (dx / d) * p;
        ty += (dy / d) * p;
        ta += (q.n - 0.5) * 1.6 * (1 - d / reach);
      }

      let size = 1 - Math.min(0.55, free * 0.55);
      let alpha = 1;
      if (still) {
        q.x = tx;
        q.y = ty;
        q.a = ta;
      } else {
        for (let k = 0; k < steps; k++) {
          q.vx = (q.vx + (tx - q.x) * 0.055) * 0.8;
          q.vy = (q.vy + (ty - q.y) * 0.055) * 0.8;
          q.va = (q.va + (ta - q.a) * 0.055) * 0.8;
          q.x += q.vx;
          q.y += q.vy;
          q.a += q.va;
        }
      }
      if (q.fly >= 0 || Math.abs(q.x) + Math.abs(q.y) + Math.abs(q.a) * 20 > 0.4) busy = true;
      if (Math.abs(q.vx) + Math.abs(q.vy) > 0.02) busy = true;

      let px = wx + q.x;
      let py = wy + q.y;
      let turn = look.angle + q.a;
      if (q.fly >= 0) {
        const f = (t - q.fly) / 0.75;
        if (f > 1.7) q.fly = -1;
        else if (f > 1) size = inOut((f - 1) / 0.7);
        else if (f > 0) {
          const e = inOut(f);
          px += (reader.x - px) * e;
          py += (reader.y - py) * e - Math.sin(e * Math.PI) * 90 * (0.4 + q.n);
          turn += e * (2 + q.n * 3);
          size = 1 - e * 0.45;
          if (f > 0.92) alpha = 1 - (f - 0.92) / 0.08;
        }
      }
      if (py > height + 40 || size <= 0) continue;

      const quiet = Math.abs(q.x) + Math.abs(q.y) < 2.5 && Math.abs(q.a) < 0.05 && size === 1;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(px, py);
      ctx.rotate(turn);
      ctx.scale(size, size);
      const bleed = quiet ? 0.5 : 0;
      const cut = s * dpr;
      // The face is cut with a hair of overlap, so a whole card shows no seams.
      ctx.drawImage(
        face,
        Math.max(0, q.c * cut - bleed),
        Math.max(0, q.r * cut - bleed),
        cut + bleed * 2,
        cut + bleed * 2,
        -s / 2 - bleed,
        -s / 2 - bleed,
        s + bleed * 2,
        s + bleed * 2,
      );
      if (q.kind !== "#") {
        ctx.fillStyle = look.colors[q.kind as "v" | "l" | "k"];
        ctx.fillRect(-s / 2 + 0.7, -s / 2 + 0.7, s - 1.4, s - 1.4);
      }
      ctx.restore();
    }
    resting = !busy;
  }

  return {
    resize,
    draw,
    /** Puts every square back at once. */
    settle() {
      for (const q of cells) {
        q.x = q.y = q.a = q.vx = q.vy = q.va = 0;
        q.fly = -1;
      }
      draw(0, 0);
    },
    print(name: string) {
      look.name = name;
      paint();
    },
    point(x: number, y: number) {
      pointer.x = x;
      pointer.y = y;
    },
    pay(t: number, x: number, y: number) {
      reader = { x, y };
      paidAt = t;
      const send = cells.filter((q) => q.kind !== "#" && q.fly < 0);
      send.forEach((q, i) => {
        if (i % 2 === 0 || q.kind === "l") q.fly = t + 0.22 + q.n * 0.6;
      });
    },
  };
}

export type Card = NonNullable<ReturnType<typeof createCard>>;
