import {
  add,
  ball,
  between,
  Clay,
  cells,
  corner,
  cross,
  type Mesh,
  onBall,
  times,
  unit,
  type V3,
} from "./clay";
import type { FormId } from "./forms";

/*
 * Six bodies, each built from the rules its group really follows. The shell of the first one has
 * a radius of 1, which stands for 0.07 mm.
 */

const makers: Record<FormId, (c: Clay) => void> = {
  // Balls of lattice inside each other, held together by six beams at right angles.
  spumellaria(c) {
    const wall = c.fine < 0.5 ? 3 : 4;
    for (const cell of cells(wall)) c.cell(cell, onBall(1), 0.24, 0.036);
    for (const cell of cells(2)) c.cell(cell, onBall(0.56), 0.24, 0.026);
    c.alive(0.4);
    for (let k = 0; k < 6; k++) {
      const d: V3 = [0, 0, 0];
      d[k >> 1] = k % 2 ? 1 : -1;
      c.tube([times(d, 0.36), times(d, 1)], () => 0.028, { light: () => 0.55 });
      c.spine(times(d, 0.96), times(d, k >> 1 === 1 ? 2.35 : 2.15), 0.12);
    }
    const seen = new Set<string>();
    for (const cell of cells(wall))
      for (const p of cell.corners) {
        const key = p.map((x) => Math.round(x * 200)).join();
        if (seen.has(key) || Math.max(...p.map(Math.abs)) > 0.985) continue;
        seen.add(key);
        c.tube([times(p, 1.02), times(p, 1.09), times(p, 1.19)], (t) => 0.017 * (1 - t) + 0.001, {
          sides: 6,
        });
      }
  },

  // One axis: a small head, a chest, a wide skirt, a horn on top and three feet.
  nassellaria(c) {
    const line: [number, number][] = [
      [0.06, 1.2],
      [0.2, 1.12],
      [0.25, 0.94],
      [0.2, 0.78],
      [0.4, 0.58],
      [0.6, 0.28],
      [0.63, 0.02],
      [0.57, -0.14],
      [0.7, -0.36],
      [0.83, -0.66],
      [0.86, -0.92],
      [0.78, -1.08],
    ];
    const at = (v: number): [number, number] => {
      const k = Math.min(line.length - 2, Math.max(0, Math.floor(v)));
      const t = v - k;
      const p = [k - 1, k, k + 1, k + 2].map(
        (i) => line[Math.min(line.length - 1, Math.max(0, i))],
      );
      return [0, 1].map(
        (d) =>
          0.5 *
          (2 * p[1][d] +
            (p[2][d] - p[0][d]) * t +
            (2 * p[0][d] - 5 * p[1][d] + 4 * p[2][d] - p[3][d]) * t * t +
            (3 * p[1][d] - p[0][d] - 3 * p[2][d] + p[3][d]) * t ** 3),
      ) as [number, number];
    };
    const place = (p: V3, lift: number): V3 => {
      const [r, y] = at(p[1]);
      const [r2, y2] = at(p[1] + 0.02);
      const [r1, y1] = at(p[1] - 0.02);
      const [dr, dy] = [r2 - r1, y2 - y1];
      const l = Math.hypot(dr, dy);
      const out = r - (dy / l) * lift;
      return [Math.cos(p[0]) * out, y + (dr / l) * lift, Math.sin(p[0]) * out];
    };
    const band = (from: number, to: number, across: number, rows: number, thick: number) => {
      const [du, dv] = [(Math.PI * 2) / across, (to - from) / rows];
      const keep = (v: number) => Math.min(to, Math.max(from, v));
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < across; i++) {
          const [u, v] = [(i + (j % 2) / 2) * du, from + (j + 0.5) * dv];
          const corners = (
            [
              [0, -2],
              [0.5, -1],
              [0.5, 1],
              [0, 2],
              [-0.5, 1],
              [-0.5, -1],
            ] as const
          ).map(([a, b]): V3 => [u + a * du, keep(v + (b * dv) / 3), 0]);
          c.cell({ centre: [u, v, 0], corners }, place, 0.26, thick, 0.35);
        }
    };
    const hoop = (v: number, r: number) => {
      const [out, y] = at(v);
      c.turned(
        Array.from({ length: 9 }, (_, i): [number, number] => {
          const a = (-i / 8) * Math.PI * 2;
          return [out + Math.cos(a) * r, y + Math.sin(a) * r];
        }),
        72,
      );
    };
    band(0.35, 3, 9, 4, 0.02);
    band(3, 7, 18, 6, 0.026);
    band(7, 11, 27, 6, 0.028);
    hoop(0.3, 0.03);
    hoop(3, 0.034);
    hoop(7, 0.042);
    hoop(11, 0.05);
    c.spine([0, 1.12, 0], [0, 2.05, 0], 0.11, 3, 0.3);
    c.alive(0.36, [0, 0.3, 0], 1.25);
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2 + Math.PI / 6;
      const path = Array.from({ length: 23 }, (_, i): V3 => {
        const t = i / 22;
        const out = 0.78 + Math.sin(t * 2.5) * 0.42;
        return [Math.cos(a) * out, -1.04 - t * 1.12, Math.sin(a) * out];
      });
      c.tube(path, (t) => 0.1 * (1 - t) ** 0.7 + 0.001, {
        sides: 18,
        form: (x) => 0.5 + 0.5 * (0.5 + 0.5 * Math.cos(x * 3)) ** 1.4,
      });
    }
  },

  // Twenty spines from one centre, always in the same five rings: 4, 4, 4, 4 and 4.
  acantharia(c) {
    for (const cell of cells(3)) c.cell(cell, onBall(0.78), 0.17, 0.02);
    c.alive(0.42);
    const ring = (tilt: number, turn: number, long: number) => {
      for (let k = 0; k < 4; k++) {
        const [a, b] = [((k * 90 + turn) * Math.PI) / 180, (tilt * Math.PI) / 180];
        const d: V3 = [Math.cos(b) * Math.cos(a), Math.sin(b), Math.cos(b) * Math.sin(a)];
        c.spine(times(d, 0.3), times(d, long), 0.095, 4, 0);
        // Where a spine goes through the shell it carries four short side branches.
        const [side, other] = corner(d);
        for (const w of [side, other, times(side, -1), times(other, -1)])
          c.tube(
            [times(d, 0.78), add(times(d, 0.83), w, 0.1), add(times(d, 0.86), w, 0.2)],
            (t) => 0.024 * (1 - t) + 0.002,
            { sides: 6 },
          );
      }
    };
    ring(0, 0, 2.4);
    ring(30, 45, 2.05);
    ring(-30, 45, 2.05);
    ring(60, 0, 2.05);
    ring(-60, 0, 2.05);
  },

  // A wide net of hollow rods, triangle by triangle, with a tube standing on every knot.
  phaeodaria(c) {
    const { points, faces } = ball(3);
    const seen = new Set<string>();
    for (const f of faces)
      for (let k = 0; k < 3; k++) {
        const pair = [f[k], f[(k + 1) % 3]].sort((a, b) => a - b);
        if (seen.has(pair.join())) continue;
        seen.add(pair.join());
        const [a, b] = pair.map((p) => times(points[p], 1.42));
        c.tube(
          Array.from({ length: 5 }, (_, i) => between(a, b, i / 4)),
          (t) => 0.017 + 0.016 * (Math.abs(t - 0.5) * 2) ** 3,
          { sides: 8 },
        );
      }
    for (const p of points) {
      const foot = times(p, 1.4);
      c.tube([foot, times(p, 1.55), times(p, 1.8), times(p, 1.96)], (t) => 0.034 - 0.017 * t, {
        sides: 8,
      });
      const [side, other] = corner(p);
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2;
        const w = add(times(side, Math.cos(a)), other, Math.sin(a));
        c.tube(
          [times(p, 1.94), add(times(p, 2.02), w, 0.05), add(times(p, 2.05), w, 0.13)],
          (t) => 0.015 * (1 - t) + 0.001,
          { sides: 6 },
        );
      }
    }
    c.alive(0.5);
  },

  // A glass box with a lid: two sieves and the bands that slide over each other.
  diatom(c) {
    const step = 0.148;
    const wide = 1.62;
    const dome = (r: number) => 0.46 - 0.13 * (r / wide) ** 4 - 0.05 * Math.exp(-((r / 0.5) ** 2));
    for (const lid of [1, -1]) {
      const place = (p: V3, lift: number): V3 => {
        const r = Math.hypot(p[0], p[2]);
        return [p[0], lid * (dome(r) + lift), lid * p[2]];
      };
      for (let j = -13; j <= 13; j++)
        for (let i = -12; i <= 12; i++) {
          const [x, z] = [(i + (Math.abs(j) % 2) / 2) * step, j * step * 0.866];
          const r = Math.hypot(x, z);
          if (r > wide - 0.1) continue;
          const corners = Array.from({ length: 6 }, (_, k): V3 => {
            const a = ((k * 60 + 30) * Math.PI) / 180;
            return [x + (Math.cos(a) * step) / 1.732, 0, z + (Math.sin(a) * step) / 1.732];
          });
          c.cell({ centre: [x, 0, z], corners }, place, 0.3 + 0.12 * (r / wide) ** 3, 0.026);
        }
      const rim: [number, number][] = [
        [1.47, 0.37],
        [1.5, 0.4],
        [1.6, 0.375],
        [1.69, 0.31],
        [1.72, 0.22],
        [1.72, 0.16],
        [1.69, 0.13],
      ];
      const hoops: [number, number][] = [
        [1.66, 0.13],
        [1.66, 0.03],
        [1.62, 0.02],
      ];
      for (const [k, profile] of [rim, hoops].entries())
        c.turned(
          (lid > 0 ? profile : [...profile].reverse()).map(([r, y]) => [r, y * lid]),
          k ? 160 : 432,
          k ? undefined : (a, t) => 0.014 * Math.cos(a * 72) * Math.sin(t * Math.PI),
        );
      for (let k = 0; k < 24; k++) {
        const a = (k / 24) * Math.PI * 2;
        const d: V3 = [Math.cos(a), 0, Math.sin(a)];
        c.tube(
          [
            add(times(d, 1.66), [0, lid * 0.3, 0]),
            add(times(d, 1.78), [0, lid * 0.42, 0]),
            add(times(d, 1.86), [0, lid * 0.56, 0]),
          ],
          (t) => 0.028 * (1 - t) + 0.002,
          { sides: 8 },
        );
      }
    }
    c.alive(0.62, [0, 0, 0], 0.4);
  },

  // Not glass but chalk: oval plates that overlap like roof tiles.
  coccolith(c) {
    const { points } = ball(2);
    const profile: [number, number][] = [
      [0.34, -0.06],
      [0.32, 0.02],
      [0.36, 0.075],
      [0.44, 0.09],
      [0.62, 0.07],
      [0.82, 0.02],
      [0.97, -0.05],
      [1, -0.075],
      [0.97, -0.095],
      [0.7, -0.05],
      [0.42, -0.02],
    ];
    points.forEach((p, k) => {
      const [side, other] = corner(p);
      const spin = k * 2.4;
      const u = add(times(side, Math.cos(spin)), other, Math.sin(spin));
      const v = cross(u, p);
      const lift = 1.36 + (k % 3) * 0.055;
      const tip = 0.1;
      const up = unit(add(p, u, tip));
      const flat = unit(add(u, p, -tip));
      const put = (x: number, y: number, z: number): V3 =>
        add(add(add(times(p, lift), flat, x * 0.56), v, z * 0.46), up, y * 0.72);
      const n = c.steps(112, 16);
      c.skin(
        profile.map(([r, y], j) =>
          Array.from({ length: n }, (_, i) => {
            const a = (i / n) * Math.PI * 2 - r * 0.5;
            const groove = j > 2 && j < 7 ? 0.017 * Math.cos((i / n) * Math.PI * 2 * 28) : 0;
            return put(Math.cos(a) * r, y + groove, Math.sin(a) * r);
          }),
        ),
        (t) => (t > 0.7 ? 0.35 : 1),
      );
      for (const w of [-1, 1])
        c.tube([put(-0.34, 0, w * 0.1), put(0, 0.04, 0), put(0.34, 0, -w * 0.1)], () => 0.02, {
          sides: 6,
        });
    });
    c.alive(1.08);
  },
};

export function build(form: FormId, fine = 1): Mesh {
  const clay = new Clay(fine);
  makers[form](clay);
  return clay.done();
}
