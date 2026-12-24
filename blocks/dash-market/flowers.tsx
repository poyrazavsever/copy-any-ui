import type { LotId } from "./data";

type Ring = {
  n: number;
  /** Length and half width of a petal; the centre of the flower is 0, its edge about 50. */
  l: number;
  w: number;
  turn?: number;
  tip: string;
  root: string;
  /** 0 is a round petal, 1 a pointed one, below 0 a notched one. */
  point?: number;
};

const rings: Record<LotId, Ring[]> = {
  tulip: [
    { n: 6, l: 49, w: 21, tip: "#f6cdb2", root: "#c98079", point: 0.7 },
    { n: 6, l: 42, w: 19, turn: 30, tip: "#fadcc3", root: "#cf8a7c", point: 0.6 },
    { n: 5, l: 32, w: 16, turn: 12, tip: "#f3c0a4", root: "#b96b6c", point: 0.5 },
    { n: 5, l: 23, w: 12, turn: 48, tip: "#f8d3b6", root: "#b7676a", point: 0.4 },
    { n: 3, l: 14, w: 8, turn: 20, tip: "#eeb596", root: "#a4585f", point: 0.4 },
  ],
  ranunculus: [
    { n: 7, l: 49, w: 23, tip: "#fdeef0", root: "#e8a9b8" },
    { n: 7, l: 43, w: 21, turn: 26, tip: "#fce3e8", root: "#e39db0" },
    { n: 7, l: 36, w: 18, turn: 8, tip: "#fdeaec", root: "#dc90a6" },
    { n: 6, l: 29, w: 16, turn: 34, tip: "#fbdbe2", root: "#d7859d" },
    { n: 6, l: 22, w: 13, turn: 10, tip: "#fbe6e4", root: "#cb8a92" },
    { n: 5, l: 15, w: 9, turn: 40, tip: "#e9e3b8", root: "#a9ad6b" },
    { n: 4, l: 9, w: 6, turn: 5, tip: "#c9d391", root: "#7e9150" },
  ],
  anemone: [
    { n: 6, l: 49, w: 23, tip: "#ffffff", root: "#cfc9e2" },
    { n: 6, l: 44, w: 20, turn: 30, tip: "#fdfcff", root: "#b9b2d6" },
  ],
  peony: [
    { n: 7, l: 49, w: 23, tip: "#ffab93", root: "#dd5550", point: -0.5 },
    { n: 7, l: 42, w: 20, turn: 25, tip: "#ffb8a0", root: "#e05a53", point: -0.6 },
    { n: 6, l: 33, w: 17, turn: 6, tip: "#ffa58c", root: "#d64a4b", point: -0.7 },
    { n: 6, l: 25, w: 13, turn: 38, tip: "#ffc0a6", root: "#d5494b", point: -0.7 },
  ],
};

const petal = ({ l, w, point = 0 }: Ring) => {
  const shoulder = l * (point > 0 ? 0.74 - point * 0.08 : 0.82);
  const dip = -l + (point < 0 ? -point * l * 0.09 : 0);
  const cap = w * (point > 0 ? 0.52 - point * 0.34 : 0.62);
  return `M0 0C${-w * 0.5} ${-l * 0.16} ${-w * 1.12} ${-shoulder * 0.72} ${-w * 0.86} ${-shoulder}C${-w * 0.7} ${-l * 0.96} ${-cap} ${-l} 0 ${dip}C${cap} ${-l} ${w * 0.7} ${-l * 0.96} ${w * 0.86} ${-shoulder}C${w * 1.12} ${-shoulder * 0.72} ${w * 0.5} ${-l * 0.16} 0 0Z`;
};

const dots = (n: number, r: number) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + r;
    const d = r + (i % 3) * 1.7;
    return [+(Math.cos(a) * d).toFixed(1), +(Math.sin(a) * d).toFixed(1)];
  });

/** A bloom seen from above. The clock turns and opens its rings. */
export function Bloom({ id, className }: { id: LotId; className?: string }) {
  return (
    <svg viewBox="-52 -52 104 104" className={className} aria-hidden="true">
      {rings[id].map((r, i) => (
        <g key={r.l} data-ring>
          <radialGradient id={`${id}-${i}`} gradientUnits="userSpaceOnUse" cx="0" cy="0" r={r.l}>
            <stop offset="0.2" stopColor={r.root} />
            <stop offset="0.72" stopColor={r.tip} stopOpacity="1" />
            <stop offset="1" stopColor={r.tip} />
          </radialGradient>
          {Array.from({ length: r.n }, (_, p) => (
            <path
              // biome-ignore lint/suspicious/noArrayIndexKey: petals never move
              key={p}
              d={petal(r)}
              fill={`url(#${id}-${i})`}
              stroke={r.root}
              strokeOpacity="0.55"
              strokeWidth="0.7"
              transform={`rotate(${(r.turn ?? 0) + (p * 360) / r.n})`}
            />
          ))}
        </g>
      ))}
      {id === "anemone" && (
        <g fill="#2b2645">
          <circle r="7.5" />
          {[13, 17].flatMap((r) =>
            dots(20, r).map(([x, y]) => <circle key={`${x} ${y}`} cx={x} cy={y} r="1.25" />),
          )}
        </g>
      )}
      {id === "peony" && (
        <g fill="#ffd36b">
          {[1.5, 6, 10].flatMap((r) =>
            dots(r * 2 + 4, r).map(([x, y]) => (
              <circle key={`${x} ${y}`} cx={x} cy={y} r="1.7" stroke="#d98a32" strokeWidth="0.5" />
            )),
          )}
        </g>
      )}
    </svg>
  );
}
