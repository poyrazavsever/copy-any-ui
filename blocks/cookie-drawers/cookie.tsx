import type { Bake } from "./drawers";

/* Four bakes, drawn from above, light from the upper left. */
const wavy = (n: number, r: number, deep: number) =>
  `${Array.from({ length: n * 8 }, (_, i) => {
    const a = (i / (n * 8)) * Math.PI * 2;
    const d = r + deep * Math.cos(a * n);
    return `${i ? "L" : "M"}${(50 + Math.cos(a) * d).toFixed(1)} ${(50 + Math.sin(a) * d).toFixed(1)}`;
  }).join("")}Z`;

const crumbs = [
  [33, 28, 6.5, 20],
  [61, 24, 5, 70],
  [74, 45, 6.5, 10],
  [48, 47, 7, 40],
  [27, 55, 5.5, 80],
  [63, 68, 7, 25],
  [40, 76, 5.5, 60],
] as const;

export function CookieDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <defs>
        <radialGradient id="cd-dough" cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#f3c987" />
          <stop offset="0.7" stopColor="#dfa256" />
          <stop offset="1" stopColor="#bd7a35" />
        </radialGradient>
        <radialGradient id="cd-butter" cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fde9b8" />
          <stop offset="0.72" stopColor="#f3cf86" />
          <stop offset="1" stopColor="#d6a04e" />
        </radialGradient>
        <radialGradient id="cd-jam" cx="0.38" cy="0.32" r="0.8">
          <stop offset="0" stopColor="#f2604f" />
          <stop offset="1" stopColor="#b3202f" />
        </radialGradient>
        <radialGradient id="cd-cocoa" cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#8a5a48" />
          <stop offset="0.75" stopColor="#5f3830" />
          <stop offset="1" stopColor="#452520" />
        </radialGradient>
        <symbol id="cd-chip" viewBox="0 0 100 100">
          <path d={wavy(9, 46.5, 1.4)} fill="url(#cd-dough)" />
          {crumbs.map(([x, y, r, a]) => (
            <g key={x} transform={`translate(${x} ${y}) rotate(${a})`}>
              <rect
                x={-r}
                y={-r * 0.8}
                width={r * 2}
                height={r * 1.6}
                rx={r * 0.55}
                fill="#4a2620"
              />
              <rect
                x={-r * 0.6}
                y={-r * 0.55}
                width={r * 0.8}
                height={r * 0.35}
                rx={r * 0.17}
                fill="#8a5a4a"
              />
            </g>
          ))}
        </symbol>
        <symbol id="cd-jam-cookie" viewBox="0 0 100 100">
          <path d={wavy(14, 46, 2.4)} fill="url(#cd-butter)" />
          <circle cx="50" cy="50" r="24" fill="#c98f45" />
          <circle cx="50" cy="51" r="22" fill="url(#cd-jam)" />
          <path
            d="M36 45A17 17 0 0 1 47 35"
            fill="none"
            stroke="#ffd3c4"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </symbol>
        <symbol id="cd-ring" viewBox="0 0 100 100">
          <path
            d={`${wavy(16, 46.5, 1.6)}M50 36a14 14 0 1 0 0 28 14 14 0 1 0 0-28Z`}
            fillRule="evenodd"
            fill="url(#cd-cocoa)"
          />
          <g stroke="#fbe9d2" strokeWidth="4.5" strokeLinecap="round" fill="none">
            <path d="M20 36Q30 30 38 22M16 56Q34 46 44 28M27 75Q31 66 34 60M58 34Q66 28 72 20M66 47Q76 40 83 32M44 84Q58 78 63 64M67 57Q80 54 87 48M66 84Q78 76 85 64" />
          </g>
        </symbol>
        <symbol id="cd-butter-cookie" viewBox="0 0 100 100">
          <path d={wavy(20, 46, 2)} fill="url(#cd-butter)" />
          <circle cx="50" cy="50" r="35" fill="none" stroke="#d6a04e" strokeWidth="1.8" />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return (
              <circle
                // biome-ignore lint/suspicious/noArrayIndexKey: eight fixed holes
                key={i}
                cx={(50 + Math.cos(a) * 21).toFixed(1)}
                cy={(50 + Math.sin(a) * 21).toFixed(1)}
                r="3"
                fill="#b67c34"
              />
            );
          })}
          <circle cx="50" cy="50" r="3" fill="#b67c34" />
        </symbol>
      </defs>
    </svg>
  );
}

const ids: Record<Bake, string> = {
  chip: "#cd-chip",
  jam: "#cd-jam-cookie",
  ring: "#cd-ring",
  butter: "#cd-butter-cookie",
};

export function CookieArt({ bake }: { bake: Bake }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <use href={ids[bake]} />
    </svg>
  );
}
