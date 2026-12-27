import { blades, type ShapeId } from "./shapes";

const TAU = Math.PI * 2;
const path = (count: number, at: (a: number) => [number, number], close = true) =>
  `${Array.from({ length: close ? count : count + 1 }, (_, i) => {
    const [x, y] = at((i / count) * TAU);
    return `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`;
  }).join("")}${close ? "Z" : ""}`;

const round = (r: number) => `M${-r} 0A${r} ${r} 0 1 0 ${r} 0A${r} ${r} 0 1 0 ${-r} 0Z`;

/** The five holes, seen straight on, in a box from -12 to 12. */
const outlines: Record<ShapeId, string> = {
  rigatoni:
    path(168, (a) => {
      const r = 10.1 + 0.75 * Math.cos(a * 14);
      return [Math.cos(a) * r, Math.sin(a) * r];
    }) + round(6.2),
  fusilli: path(120, (a) => {
    const r = blades(a) * 56;
    const b = a + r * 0.075 - 0.5;
    return [Math.cos(b) * r, Math.sin(b) * r];
  }),
  radiatori: (() => {
    const from = 0.42;
    const out: string[] = [];
    for (let i = 0; i <= 120; i++) {
      const a = Math.PI / 2 + from + (i / 120) * (TAU - 2 * from);
      const r = 8.9 + 1.9 * Math.cos((i / 120) * TAU * 9);
      out.push(`${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`);
    }
    for (let i = 40; i >= 0; i--) {
      const a = Math.PI / 2 + from + (i / 40) * (TAU - 2 * from);
      out.push(`${(Math.cos(a) * 3.6).toFixed(2)} ${(Math.sin(a) * 3.6).toFixed(2)}`);
    }
    return `M${out.join("L")}Z`;
  })(),
  bucatini: round(6.6) + round(2.5),
  orecchiette: round(9.6),
};

export function Hole({ id, className }: { id: ShapeId; className?: string }) {
  return (
    <svg viewBox="-12 -12 24 24" className={className} aria-hidden="true">
      <path d={outlines[id]} fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}

/** Foro, Italian for hole: both letters o are openings of the rigatoni die. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={className} aria-hidden="true">
      F<Hole id="rigatoni" />r<Hole id="rigatoni" />
    </span>
  );
}
