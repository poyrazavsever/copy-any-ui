import type { Kind } from "./data";

/**
 * A simit is a torus with two strands twisted round it. Seeds and creases sit on that torus
 * and are projected flat, so a ring can really turn about the pole.
 */
export const R = 160;
export const TUBE = 39;

/** How far we look down on it: 0 is from the side, 1 is from straight above. */
export type View = { sin: number; cos: number };
export const SIDE: View = { sin: 0.36, cos: 0.933 };
export const ABOVE: View = { sin: 1, cos: 0 };

export type Marks = { twist: string; cap: string; seeds: string; bits: string };
export type Drawn = { back: Marks; front: Marks };
type Half = keyof Drawn;

const TAU = Math.PI * 2;

function scatter(count: number, seed: number) {
  let n = seed;
  const next = () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
  return Array.from({ length: count }, (_, i) => ({
    // Even steps with some disorder: no bald patches, no visible grid.
    a: ((i + next()) / count) * TAU,
    b: next() * TAU,
    lean: next() * TAU,
  }));
}
const SEEDS = scatter(200, 77);
const MANY = scatter(620, 31);
const OLIVES = scatter(34, 1213);

const halfOf = (a: number): Half => (Math.sin(a) >= 0 ? "front" : "back");
const facing = (a: number, b: number, v: View) =>
  Math.sin(b) * v.sin + Math.cos(b) * Math.sin(a) * v.cos;

function at(a: number, b: number, v: View) {
  const out = R + TUBE * Math.cos(b);
  return [
    Math.round(out * Math.cos(a)),
    Math.round(out * Math.sin(a) * v.sin - TUBE * Math.sin(b) * v.cos),
  ];
}

export function draw(kind: Kind, turn: number, v: View = SIDE, seeded = true, many = false): Drawn {
  const back: Marks = { twist: "", cap: "", seeds: "", bits: "" };
  const front: Marks = { twist: "", cap: "", seeds: "", bits: "" };
  const halves = { back, front };

  const steps = 144;
  for (const strand of [0, Math.PI]) {
    let last: Half | null = null;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * TAU + turn;
      const b = strand + (i / steps) * TAU * 8;
      if (facing(a, b, v) < 0.05) {
        last = null;
        continue;
      }
      const half = halfOf(a);
      halves[half].twist += `${last === half ? "L" : "M"}${at(a, b, v).join(" ")}`;
      last = half;
    }
  }

  if (seeded) {
    for (const seed of many ? MANY : SEEDS) {
      const a = seed.a + turn;
      if (facing(a, seed.b, v) < 0.12) continue;
      const [x, y] = at(a, seed.b, v);
      const [x2, y2] = at(
        a + (Math.cos(seed.lean) * 8) / R,
        seed.b + (Math.sin(seed.lean) * 8) / TUBE,
        v,
      );
      halves[halfOf(a)].seeds += `M${x} ${y}L${x2} ${y2}`;
    }
  }

  if (kind === "olive") {
    for (const o of OLIVES) {
      const a = o.a + turn;
      if (facing(a, o.b, v) < 0.3) continue;
      halves[halfOf(a)].bits += `M${at(a, o.b, v).join(" ")}h.1`;
    }
  }

  if (kind === "cheese" || kind === "chocolate") {
    for (const half of ["front", "back"] as const) {
      const outer: string[] = [];
      const inner: string[] = [];
      for (let i = 0; i <= 40; i++) {
        const a = (half === "front" ? 0 : Math.PI) + (i / 40) * Math.PI;
        const wave = Math.sin((a - turn) * 7) * 0.2 + Math.sin((a - turn) * 11 + 1) * 0.14;
        // Walk from the top of the dough to the edge of the topping, or to the horizon.
        const reach = (side: 1 | -1) => {
          let b = Math.PI / 2;
          for (let k = 0; k < 12; k++) {
            const next = b - side * 0.1;
            if (facing(a, next, v) < 0.02 || Math.abs(next - Math.PI / 2) > 1.02 + wave) break;
            b = next;
          }
          return at(a, b, v).join(" ");
        };
        outer.push(reach(1));
        inner.push(reach(-1));
      }
      halves[half].cap = `M${outer.join("L")}L${inner.reverse().join("L")}Z`;
    }
  }
  return halves;
}
