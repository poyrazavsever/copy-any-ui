import type { Garment } from "./garments";

/*
 * One piece of cloth: a net of points held together by threads, in the units of its drawing. The wind
 * presses on it where it faces the wind, and the pegs are the only things that hold it.
 */

export const COLS = 16;
export const ROWS = 20;
const NX = COLS + 1;
const COUNT = NX * (ROWS + 1);
export const DT = 1 / 120;
const PULL = 1500;
const ROUNDS = 9;

export type Peg = {
  /** The point of the net it holds, and where on the line it sits. */
  node: number;
  x: number;
  y: number;
  /** 1 is on the line, 0 is in somebody's hand. In between it is on its way back. */
  on: number;
  from: [number, number, number];
};
export type Cloth = ReturnType<typeof makeCloth>;

export function makeCloth(g: Garment, seed: number) {
  const now = new Float32Array(COUNT * 3);
  const was = new Float32Array(COUNT * 3);
  const push = new Float32Array(COUNT * 3);
  const dx = g.w / COLS;
  const dy = g.h / ROWS;
  const at = (i: number, j: number) => j * NX + i;
  for (let j = 0; j <= ROWS; j++)
    for (let i = 0; i <= COLS; i++) {
      const k = at(i, j) * 3;
      now[k] = i * dx;
      now[k + 1] = j * dy;
      /* Never quite flat, or nothing would know which way to fold. */
      now[k + 2] = Math.sin(i * 0.9 + seed) * 5 * (j / ROWS);
    }
  was.set(now);

  const threads: [number, number, number, number][] = [];
  const tie = (a: number, b: number, stiff: number) => {
    const [p, q] = [a * 3, b * 3];
    const far = Math.hypot(
      (Math.abs((a % NX) - (b % NX)) || 0) * dx,
      (Math.floor(a / NX) - Math.floor(b / NX)) * dy,
    );
    threads.push([p, q, far, stiff]);
  };
  for (let j = 0; j <= ROWS; j++)
    for (let i = 0; i <= COLS; i++) {
      if (i < COLS) tie(at(i, j), at(i + 1, j), 1);
      if (j < ROWS) tie(at(i, j), at(i, j + 1), 1);
      if (i < COLS && j < ROWS) {
        tie(at(i, j), at(i + 1, j + 1), 0.45);
        tie(at(i + 1, j), at(i, j + 1), 0.45);
      }
      if (i < COLS - 1) tie(at(i, j), at(i + 2, j), g.firm);
      if (j < ROWS - 1) tie(at(i, j), at(i, j + 2), 0.05);
    }

  /* The pegs sit a little closer than the cloth is wide, so it hangs in folds. */
  const slack = g.w * (0.034 - g.firm * 0.05);
  const pegs = g.pegs.map(([x, y], side): Peg => {
    const node = at(Math.round(x / dx), Math.round(y / dy));
    return {
      node,
      x: now[node * 3] + (side ? -slack : slack),
      y: now[node * 3 + 1],
      on: 1,
      from: [0, 0, 0],
    };
  });
  const held = { node: -1, x: 0, y: 0 };

  const press = (time: number, wind: number) => {
    for (let j = 0; j <= ROWS; j++)
      for (let i = 0; i <= COLS; i++) {
        const k = at(i, j) * 3;
        const l = at(Math.max(0, i - 1), j) * 3;
        const r = at(Math.min(COLS, i + 1), j) * 3;
        const u = at(i, Math.max(0, j - 1)) * 3;
        const d = at(i, Math.min(ROWS, j + 1)) * 3;
        const [ax, ay, az] = [now[r] - now[l], now[r + 1] - now[l + 1], now[r + 2] - now[l + 2]];
        const [bx, by, bz] = [now[d] - now[u], now[d + 1] - now[u + 1], now[d + 2] - now[u + 2]];
        let nx = ay * bz - az * by;
        let ny = az * bx - ax * bz;
        let nz = ax * by - ay * bx;
        const len = Math.hypot(nx, ny, nz) || 1;
        nx /= len;
        ny /= len;
        nz /= len;
        const x = now[k] + seed * 260;
        /* Gusts come from the left and run through one piece after the other. */
        const gust = 0.55 + 0.45 * Math.sin(time * 0.9 - x * 0.0042) * Math.sin(time * 0.37 + 1.3);
        const wx = 210 * wind * gust;
        const wz =
          wind *
          gust *
          (120 +
            190 * Math.sin(time * 2.7 - x * 0.021 + now[k + 1] * 0.011 + seed) +
            60 * Math.sin(time * 4.3 - x * 0.037));
        const vx = (now[k] - was[k]) / DT;
        const vy = (now[k + 1] - was[k + 1]) / DT;
        const vz = (now[k + 2] - was[k + 2]) / DT;
        const f = (nx * (wx - vx) + ny * -vy + nz * (wz - vz)) * 2.2;
        push[k] = nx * f;
        push[k + 1] = ny * f;
        push[k + 2] = nz * f;
      }
  };

  const hold = () => {
    for (const p of pegs) {
      if (p.on <= 0) continue;
      const k = p.node * 3;
      const t = p.on >= 1 ? 1 : 1 - (1 - p.on) ** 3;
      now[k] = p.from[0] + (p.x - p.from[0]) * t;
      now[k + 1] = p.from[1] + (p.y - p.from[1]) * t;
      now[k + 2] = p.from[2] * (1 - t);
    }
    if (held.node >= 0) {
      const k = held.node * 3;
      now[k] += (held.x - now[k]) * 0.3;
      now[k + 1] += (held.y - now[k + 1]) * 0.3;
      now[k + 2] += (34 - now[k + 2]) * 0.2;
    }
  };

  return {
    g,
    now,
    pegs,
    held,
    step(time: number, wind: number) {
      press(time, wind);
      for (const p of pegs) if (p.on > 0 && p.on < 1) p.on = Math.min(1, p.on + DT / 0.42);
      for (let k = 0; k < now.length; k += 3)
        for (let q = 0; q < 3; q++) {
          const v = (now[k + q] - was[k + q]) * 0.9955;
          was[k + q] = now[k + q];
          now[k + q] += v + (push[k + q] + (q === 1 ? PULL : 0)) * DT * DT;
        }
      for (let round = 0; round < ROUNDS; round++) {
        for (const [a, b, far, stiff] of threads) {
          const x = now[b] - now[a];
          const y = now[b + 1] - now[a + 1];
          const z = now[b + 2] - now[a + 2];
          const len = Math.sqrt(x * x + y * y + z * z) || 1;
          const by = ((len - far) / len) * 0.5 * stiff;
          now[a] += x * by;
          now[a + 1] += y * by;
          now[a + 2] += z * by;
          now[b] -= x * by;
          now[b + 1] -= y * by;
          now[b + 2] -= z * by;
        }
        hold();
      }
    },
    /** A hand that sweeps past. */
    brush(x: number, y: number, vx: number, vy: number) {
      const force = Math.min(1, 600 / (Math.hypot(vx, vy) || 1));
      for (let k = 0; k < now.length; k += 3) {
        const d = Math.hypot(now[k] - x, now[k + 1] - y) / 80;
        if (d >= 1) continue;
        const by = (1 - d * d) ** 2 * force * DT;
        was[k] -= vx * by * 0.2;
        was[k + 1] -= vy * by * 0.12;
        was[k + 2] += Math.hypot(vx, vy) * by * 0.26;
      }
    },
    nearest(x: number, y: number) {
      let best = 0;
      let far = Infinity;
      for (let k = 0; k < now.length; k += 3) {
        const d = Math.hypot(now[k] - x, now[k + 1] - y);
        if (d < far) [best, far] = [k / 3, d];
      }
      return { node: best, far };
    },
    unpeg(i: number) {
      pegs[i].on = 0;
    },
    peg(i: number) {
      const p = pegs[i];
      const k = p.node * 3;
      p.from = [now[k], now[k + 1], now[k + 2]];
      p.on = 0.001;
    },
    /** How far the middle of the words has moved, and how the cloth is turned there. */
    lie() {
      const [l, t, r, b] = g.words;
      const look = (x: number, y: number) => {
        const k = at(Math.round(x / dx), Math.round(y / dy)) * 3;
        return [now[k], now[k + 1]];
      };
      const [cx, cy] = [(l + r) / 2, (t + b) / 2];
      const [L, R, T, B] = [look(l, cy), look(r, cy), look(cx, t), look(cx, b)];
      const [w, h] = [
        Math.round(r / dx) * dx - Math.round(l / dx) * dx,
        Math.round(b / dy) * dy - Math.round(t / dy) * dy,
      ];
      const ex = [(R[0] - L[0]) / w, (R[1] - L[1]) / w];
      const ey = [(B[0] - T[0]) / h, (B[1] - T[1]) / h];
      const rx = ((Math.round(l / dx) + Math.round(r / dx)) / 2) * dx;
      const ry = ((Math.round(t / dy) + Math.round(b / dy)) / 2) * dy;
      return {
        x: (L[0] + R[0] + T[0] + B[0]) / 4 - (rx + Math.round(cx / dx) * dx) / 2,
        y: (L[1] + R[1] + T[1] + B[1]) / 4 - (ry + Math.round(cy / dy) * dy) / 2,
        turn: Math.atan2(ex[1] - ey[0], ex[0] + ey[1]),
        /** The bent cloth as a matrix, for a piece that hangs by one corner. */
        bent: [ex[0], ex[1], ey[0], ey[1]],
      };
    },
  };
}
