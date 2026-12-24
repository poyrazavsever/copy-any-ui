/** A line, four strings and four badges, as points held together by lengths (position based). */

type Dot = { x: number; y: number; px: number; py: number; w: number };

export type Tag = {
  /** The clip at the top of the badge and the middle of its lower edge. */
  top: Dot;
  end: Dot;
  hook: Dot;
  string: number;
  turn: number;
  spin: number;
  side: number;
  lean: number;
  gust: number;
};

export type Row = { dots: Dot[]; links: number[]; tags: Tag[] };
export type Hold = { tag: Tag; along: number; x: number; y: number };

const dot = (x: number, y: number, w: number): Dot => ({ x, y, px: x, py: y, w });
const PIECES = 5;
const GRAVITY = 2400;

/** One line across `width` at height `y`, carrying a badge at every x. */
export function makeRow(
  width: number,
  y: number,
  xs: number[],
  strings: number[],
  tall: number,
  leans: number[],
): Row {
  const stops = [-30, ...xs, width + 30];
  const dots = [dot(stops[0], y, 0)];
  const links: number[] = [];
  const hooks: Dot[] = [];
  for (let i = 1; i < stops.length; i++) {
    const from = stops[i - 1];
    for (let j = 1; j <= PIECES; j++) {
      const pinned = i === stops.length - 1 && j === PIECES;
      dots.push(dot(from + ((stops[i] - from) * j) / PIECES, y, pinned ? 0 : 1));
      links.push(((stops[i] - from) / PIECES) * 1.0012);
    }
    if (i < stops.length - 1) hooks.push(dots[dots.length - 1]);
  }
  const tags = hooks.map((hook, i) => ({
    hook,
    string: strings[i],
    top: dot(hook.x, y + strings[i], 0.32),
    end: dot(hook.x, y + strings[i] + tall, 0.16),
    turn: 0,
    spin: 0,
    side: 0,
    lean: leans[i],
    gust: 0,
  }));
  return { dots, links, tags };
}

function hold(a: Dot, b: Dot, long: number, stiff: number, slack = false) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d = Math.hypot(dx, dy) || 0.001;
  if (slack && d < long) return;
  const f = ((d - long) / d / (a.w + b.w || 1)) * stiff;
  a.x += dx * f * a.w;
  a.y += dy * f * a.w;
  b.x -= dx * f * b.w;
  b.y -= dy * f * b.w;
}

function glide(p: Dot, dt: number, keep: number, ax: number) {
  if (!p.w) return;
  const vx = (p.x - p.px) * keep;
  const vy = (p.y - p.py) * keep;
  p.px = p.x;
  p.py = p.y;
  p.x += vx + ax * dt * dt;
  p.y += vy + GRAVITY * dt * dt;
}

/** Moves one row on by `time` seconds. */
export function advance(row: Row, time: number, wide: number, tall: number, held?: Hold) {
  const turns = 4;
  const dt = time / turns;
  for (let n = 0; n < turns; n++) {
    for (const p of row.dots) glide(p, dt, 0.985, 0);
    for (const t of row.tags) {
      glide(t.top, dt, 0.9952, t.gust);
      glide(t.end, dt, 0.9952, t.gust);
    }
    for (let k = 0; k < 14; k++) {
      row.links.forEach((long, i) => {
        hold(row.dots[i], row.dots[i + 1], long, 1);
      });
      for (const t of row.tags) {
        hold(t.hook, t.top, t.string, held?.tag === t ? 0.35 : 1, true);
        hold(t.top, t.end, tall, 1);
      }
      if (held) {
        const { top, end } = held.tag;
        const s = held.along;
        const ex = (held.x - top.x - (end.x - top.x) * s) * 0.3;
        const ey = (held.y - top.y - (end.y - top.y) * s) * 0.3;
        top.x += ex * (1 - s * 0.6);
        top.y += ey;
        end.x += ex * (0.4 + s * 0.6);
        end.y += ey;
      }
    }
    // Neighbours knock into each other instead of passing through.
    for (let i = 1; i < row.tags.length; i++) {
      const a = row.tags[i - 1];
      const b = row.tags[i];
      for (const at of [0.5, 1]) {
        const ax = a.top.x + (a.end.x - a.top.x) * at;
        const bx = b.top.x + (b.end.x - b.top.x) * at;
        const deep = wide - (bx - ax);
        if (deep <= 0) continue;
        const push = deep * 0.42;
        a.end.x -= push * at;
        a.top.x -= push * (1 - at);
        b.end.x += push * at;
        b.top.x += push * (1 - at);
        a.spin += deep * 0.7;
        b.spin -= deep * 0.7;
      }
    }
  }
  for (const t of row.tags) {
    const pace = (t.end.x - t.end.px) / dt;
    const goal = t.side * 180 + t.lean;
    t.spin += ((goal - t.turn) * 62 - t.spin * 6.2 + pace * 0.55) * time;
    t.turn += t.spin * time;
  }
}
