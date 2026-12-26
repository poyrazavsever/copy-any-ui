/*
 * What lies in the glass box at the end of the tube: about fifty pieces in oil. They fall slowly,
 * push each other aside and are carried along when the box turns. Lengths are in box radii, y is up.
 */
export type Hue = "vermilion" | "turquoise" | "saffron" | "pink" | "ink";
export const hues: Hue[] = ["vermilion", "turquoise", "saffron", "pink", "ink"];

export type Piece = {
  kind: "cut" | "lens" | "rod" | "bead";
  /** Index in `hues`; beads are clear. */
  hue: number;
  /** How far it reaches and how much room it takes. */
  size: number;
  room: number;
  /** The edges of a cut piece: a direction and a distance from the middle. */
  edges: [number, number, number][];
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  spin: number;
};

export const MIRRORS = [3, 5, 6] as const;
export type Mirrors = (typeof MIRRORS)[number];

/** Where the mirrors meet, above the middle of the box, and how deep the wedge between them is. */
export const APEX = 0.24;
export const DEPTH = 1.02;

/** Always the same box of glass, so the still picture and the first frame are one. */
function chance(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makePieces(): Piece[] {
  const next = chance(188);
  const recipe: [Piece["kind"], number][] = [];
  for (let i = 0; i < 25; i++) recipe.push(["cut", i % 5]);
  for (let i = 0; i < 8; i++) recipe.push(["lens", (i * 2 + 1) % 5]);
  for (let i = 0; i < 7; i++) recipe.push(["rod", (i * 3 + 1) % 5]);
  for (let i = 0; i < 9; i++) recipe.push(["bead", 0]);
  // Shuffled, so that every colour is everywhere in the box.
  for (let i = recipe.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [recipe[i], recipe[j]] = [recipe[j], recipe[i]];
  }
  return recipe.map(([kind, hue], i) => {
    const size =
      kind === "cut"
        ? 0.17 + next() * 0.11
        : kind === "lens"
          ? 0.075 + next() * 0.06
          : kind === "rod"
            ? 0.16 + next() * 0.08
            : 0.04 + next() * 0.035;
    const sides = 3 + Math.floor(next() * 3.4);
    const edges: Piece["edges"] = [];
    const lean = next() * Math.PI;
    for (let k = 0; k < sides; k++) {
      const a = lean + ((k + (next() - 0.5) * 0.45) / sides) * Math.PI * 2;
      const far = size * (sides === 3 ? 0.5 : 0.66) * (0.86 + next() * 0.28);
      edges.push([Math.cos(a), Math.sin(a), far]);
    }
    const turn = i * 2.39996;
    const out = 0.86 * Math.sqrt((i + 0.5) / recipe.length);
    return {
      kind,
      hue,
      size,
      room: kind === "cut" ? size * 0.66 : kind === "rod" ? size * 0.5 : size * 0.95,
      edges,
      x: out * Math.cos(turn),
      y: out * Math.sin(turn),
      vx: 0,
      vy: 0,
      angle: next() * 6.283,
      spin: 0,
    };
  });
}

const FALL = 3.4;
const OIL = 3.2;
/** Seconds after the last turn until the oil has stopped everything. */
const REST = 4.2;
export const STEP = 1 / 120;

export class Box {
  pieces: Piece[];
  /** How far the box has been turned, in radians, and how fast it turns. */
  turn = 0;
  private idle = 0;

  constructor(from?: Box) {
    this.pieces = from ? from.pieces.map((p) => ({ ...p })) : makePieces();
    if (from) this.turn = from.turn;
  }

  get resting() {
    return this.idle > REST;
  }

  /** One step, while the box turns by `by`. */
  step(by = 0) {
    const dt = STEP;
    this.turn += by;
    const w = by / dt;
    const { pieces } = this;
    this.idle = Math.abs(w) > 0.015 ? 0 : this.idle + dt;
    const late = Math.min(1, Math.max(0, (this.idle - 1.8) / (REST - 1.8)));
    const flow = 1 - late * late * (3 - 2 * late);
    const from = pieces.map((p) => [p.x, p.y]);
    for (const p of pieces) {
      // The oil turns with the box and slows everything that moves through it.
      const [ox, oy] = [-w * p.y * 0.85, w * p.x * 0.85];
      const heavy = p.kind === "bead" ? 0.75 : p.kind === "rod" ? 1.15 : 1;
      p.vx += (ox - p.vx) * OIL * dt;
      p.vy += (oy - p.vy) * OIL * dt - FALL * heavy * dt;
      p.spin += (w * 0.85 - p.spin) * 2.4 * dt;
      p.x += p.vx * dt * flow;
      p.y += p.vy * dt * flow;
    }
    for (let round = 0; round < 5; round++) {
      for (let i = 0; i < pieces.length; i++) {
        const a = pieces[i];
        for (let j = i + 1; j < pieces.length; j++) {
          const b = pieces[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const reach = a.room + b.room;
          const far2 = dx * dx + dy * dy;
          if (far2 >= reach * reach || far2 < 1e-9) continue;
          const far = Math.sqrt(far2);
          const ma = a.room * a.room;
          const mb = b.room * b.room;
          const push = ((reach - far) * 0.55 * flow) / (far * (ma + mb));
          a.x -= dx * push * mb;
          a.y -= dy * push * mb;
          b.x += dx * push * ma;
          b.y += dy * push * ma;
          if (round) continue;
          // Pieces that slide along each other turn each other.
          const slip = ((b.vx - a.vx) * -dy + (b.vy - a.vy) * dx) / far;
          a.spin += (slip * 0.05) / a.room;
          b.spin += (slip * 0.05) / b.room;
        }
      }
      for (const p of pieces) {
        const far = Math.hypot(p.x, p.y);
        const max = 1 - p.room * 0.86;
        if (far <= max) continue;
        p.x *= max / far;
        p.y *= max / far;
        if (round) continue;
        const along = (p.vx * -p.y + p.vy * p.x) / far - w * far;
        p.spin += ((along / p.room) * 0.4 + w - p.spin) * 0.06;
      }
    }
    pieces.forEach((p, i) => {
      p.vx = ((p.x - from[i][0]) / dt) * flow;
      p.vy = ((p.y - from[i][1]) / dt) * flow;
      p.spin *= 0.995 * (0.9 + 0.1 * flow);
      p.angle += p.spin * dt;
    });
  }

  settle(seconds = 8) {
    for (let i = 0; i < seconds / STEP && !this.resting; i++) this.step();
    return this;
  }

  /** How good the picture is: many colours in balance and glass near the middle. */
  worth(mirrors: Mirrors) {
    const share = [0, 0, 0, 0, 0];
    let middle = 0;
    const open = Math.tan(Math.PI / (2 * mirrors));
    for (const p of this.pieces) {
      const down = APEX - p.y;
      const beside = Math.abs(p.x) - Math.max(0, down) * open;
      const inside = Math.min(1, Math.max(0, (p.room - beside) / (2 * p.room)));
      if (down < -p.room || down > DEPTH + p.room || p.kind === "bead") continue;
      const area = p.room * p.room * inside;
      share[p.hue] += area;
      if (down < 0.45) middle += area;
    }
    const all = share.reduce((a, b) => a + b, 0) || 1;
    const parts = share.map((v) => v / all);
    const mix = parts.reduce((sum, v) => sum - (v ? v * Math.log(v) : 0), 0);
    return mix + Math.min(0.05, middle) * 14;
  }
}
