/** A flat ribbon: a centre line swept with a nib that keeps its angle, so it turns over at every bend. */

export type Pt = { x: number; y: number };
export type Sample = Pt & { a: number };

const PER = 22;
const round = (n: number) => Math.round(n * 10) / 10;

/** A closed smooth line through the points, PER samples for each stretch. */
export function sampleLoop(points: readonly (readonly [number, number])[]): Sample[] {
  const n = points.length;
  const at = (i: number) => points[((i % n) + n) % n];
  const line: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < PER; k++) {
      const t = k / PER;
      const mix = (c: 0 | 1) =>
        0.5 *
        (2 * p1[c] +
          (p2[c] - p0[c]) * t +
          (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t * t +
          (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * t * t * t);
      line.push({ x: mix(0), y: mix(1) });
    }
  }
  return line.map((p, i) => {
    const q = line[(i + 1) % line.length];
    const o = line[(i - 1 + line.length) % line.length];
    return { ...p, a: Math.atan2(q.y - o.y, q.x - o.x) };
  });
}

/** The same loop with samples at equal distances, for feet that step evenly. */
export function evenLoop(points: readonly (readonly [number, number])[], count: number): Sample[] {
  const raw = sampleLoop(points);
  const far = [0];
  for (let i = 1; i <= raw.length; i++) {
    const p = raw[i - 1];
    const q = raw[i % raw.length];
    far.push(far[i - 1] + Math.hypot(q.x - p.x, q.y - p.y));
  }
  const total = far[raw.length];
  const out: Pt[] = [];
  let j = 0;
  for (let i = 0; i < count; i++) {
    const d = (i / count) * total;
    while (far[j + 1] < d) j++;
    const t = (d - far[j]) / (far[j + 1] - far[j] || 1);
    const p = raw[j];
    const q = raw[(j + 1) % raw.length];
    out.push({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t });
  }
  return out.map((p, i) => {
    const q = out[(i + 1) % count];
    const o = out[(i - 1 + count) % count];
    return { ...p, a: Math.atan2(q.y - o.y, q.x - o.x) };
  });
}

/** A place between two samples of a loop. */
export function along(loop: Sample[], at: number): Sample {
  const n = loop.length;
  const w = ((at % n) + n) % n;
  const i = Math.floor(w);
  const t = w - i;
  const p = loop[i];
  const q = loop[(i + 1) % n];
  const turn = Math.atan2(Math.sin(q.a - p.a), Math.cos(q.a - p.a));
  return { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t, a: p.a + turn * t };
}

/** `d` is the cloth, `edge` its two long sides. */
export type Fold = { face: boolean; d: string; edge: string };

/** Long folds are cut up, so a ribbon that crosses itself shows which part lies on top. */
const LONGEST = 48;

/** The ribbon between two places on the loop, cut into its front and back sides, oldest first. */
export function folds(loop: Sample[], from: number, to: number, nib: [number, number]): Fold[] {
  const marks = [from];
  for (let i = Math.floor(from) + 1; i < to; i++) marks.push(i);
  marks.push(to);
  const out: Fold[] = [];
  let run: Sample[] = [];
  let face: boolean | null = null;
  const close = () => {
    if (run.length > 1 && face !== null) {
      const up = run.map((p) => `${round(p.x + nib[0])} ${round(p.y + nib[1])}`);
      const down = run.map((p) => `${round(p.x - nib[0])} ${round(p.y - nib[1])}`).reverse();
      const [a, b] = [up.join("L"), down.join("L")];
      out.push({ face, d: `M${a}L${b}Z`, edge: `M${a}M${b}` });
    }
  };
  for (const m of marks) {
    const p = along(loop, m);
    const side = Math.cos(p.a) * nib[1] - Math.sin(p.a) * nib[0] > 0;
    if (face !== null && side !== face) {
      run.push(p);
      close();
      run = [];
    }
    if (run.length > LONGEST) {
      close();
      run = run.slice(-1);
    }
    face = side;
    run.push(p);
  }
  close();
  return out;
}
