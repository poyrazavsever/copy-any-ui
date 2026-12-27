/* The surface of the pond: a round sheet of small columns, each pulled towards its neighbours. */

export const CELLS = 112;
const N = CELLS;
const PULL = 0.23;
const LOSS = 0.982;

export type Water = ReturnType<typeof makeWater>;

export function makeWater() {
  const high = new Float32Array(N * N);
  const speed = new Float32Array(N * N);
  const cells: number[] = [];
  const inside = (i: number, j: number) =>
    Math.hypot((i + 0.5) / N - 0.5, (j + 0.5) / N - 0.5) < 0.5;
  for (let j = 1; j < N - 1; j++)
    for (let i = 1; i < N - 1; i++) if (inside(i, j)) cells.push(j * N + i);
  /* At the kerb a wave meets itself and comes back. */
  const around = new Int32Array(cells.length * 4);
  cells.forEach((c, k) => {
    [c - 1, c + 1, c - N, c + N].forEach((q, d) => {
      around[k * 4 + d] = inside(q % N, Math.floor(q / N)) ? q : c;
    });
  });
  /* Cells just outside repeat the last one inside, so that the picture has a clean edge. */
  const rim: [number, number][] = [];
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const [x, y] = [(i + 0.5) / N - 0.5, (j + 0.5) / N - 0.5];
      const far = Math.hypot(x, y);
      if (inside(i, j) || far > 0.56) continue;
      const k = 0.485 / far;
      rim.push([j * N + i, Math.floor((y * k + 0.5) * N) * N + Math.floor((x * k + 0.5) * N)]);
    }
  const cell = (v: number) => Math.min(N - 2, Math.max(1, Math.floor((v * 0.5 + 0.5) * N)));

  return {
    high,
    /** Push the surface down (below zero) or up around a point. */
    push(x: number, z: number, by: number, wide = 0.045) {
      const r = Math.ceil((wide * N) / 2);
      const [ci, cj] = [cell(x), cell(z)];
      for (let j = Math.max(1, cj - r); j <= Math.min(N - 2, cj + r); j++)
        for (let i = Math.max(1, ci - r); i <= Math.min(N - 2, ci + r); i++) {
          const d = Math.hypot(((i + 0.5) / N) * 2 - 1 - x, ((j + 0.5) / N) * 2 - 1 - z) / wide;
          if (d < 1 && inside(i, j)) speed[j * N + i] += by * (1 - d * d) ** 2;
        }
    },
    step() {
      for (let k = 0; k < cells.length; k++) {
        const c = cells[k];
        const q = k * 4;
        const mean =
          high[around[q]] + high[around[q + 1]] + high[around[q + 2]] + high[around[q + 3]];
        speed[c] = (speed[c] + (mean - 4 * high[c]) * PULL) * LOSS;
      }
      for (let k = 0; k < cells.length; k++) {
        const c = cells[k];
        high[c] = (high[c] + speed[c]) * 0.9985;
      }
      for (const [out, from] of rim) high[out] = high[from];
    },
    /** Height and slope, smoothed over a hull. */
    feel(x: number, z: number) {
      const at = (dx: number, dz: number) => high[cell(z + dz) * N + cell(x + dx)];
      const r = 0.07;
      const [e, w, s, n] = [at(r, 0), at(-r, 0), at(0, r), at(0, -r)];
      return { y: (e + w + s + n) / 4, sx: (e - w) / (2 * r), sz: (s - n) / (2 * r) };
    },
    rest() {
      high.fill(0);
      speed.fill(0);
    },
  };
}
