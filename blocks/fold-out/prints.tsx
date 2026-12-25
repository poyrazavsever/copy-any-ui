import { places } from "./programme";

/** The sheet is six panels of 300 by 540. Both prints run across all six and are cut by the folds. */
export const W = 300;
export const H = 540;
export const SHEET = W * 6;

const round = (v: number) => Math.round(v * 10) / 10;

/** Water level for an hour, counted from midnight on Wednesday. Low water comes every 12 h 25 min. */
const level = (hour: number) => {
  const swell = 36 + (hour / 120) * 12;
  return 80 + Math.cos(((hour - 11.03) / 12.417) * Math.PI * 2) * swell;
};

const tide = (() => {
  const points: string[] = [];
  for (let x = 0; x <= SHEET; x += 12) points.push(`${x} ${round(level(((x - W) / W) * 24))}`);
  return `M${points.join("L")}V200H0Z`;
})();

/** Lines in the sand, pushed apart by the bars and drawn in where a pool lies. */
const contours = Array.from({ length: 13 }, (_, i) => {
  const points: string[] = [];
  for (let x = 0; x <= SHEET; x += 25) {
    let y = 182 + i * 28 + Math.sin(x / 210 + i * 0.35) * 13 + Math.sin(x / 83 + i * 0.8) * 4;
    for (const p of places) {
      const dx = (x - p.x) / 130;
      const dy = (y - p.y) / 74;
      y += (dy < 0 ? -34 : 34) * Math.exp(-dx * dx - dy * dy) * Math.min(1, Math.abs(dy) * 5);
    }
    points.push(`${x} ${round(y)}`);
  }
  return `M${points.join("L")}`;
});

const land = (() => {
  const points: string[] = [];
  for (let x = 0; x <= SHEET; x += 20)
    points.push(`${x} ${round(112 + Math.sin(x / 170) * 16 + Math.sin(x / 47) * 5)}`);
  return `M0 0V112L${points.join("L")}V0Z`;
})();

const route = `M${places.map((p) => `${p.x} ${p.y}`).join("L")}`;

export function Prints({ className }: { className: string }) {
  return (
    <svg className={className} aria-hidden="true">
      <symbol id="fold-tide" viewBox={`0 0 ${SHEET} 200`} preserveAspectRatio="none">
        <path d={tide} fill="var(--sec-fg)" />
      </symbol>
      <symbol id="fold-map" viewBox={`0 0 ${SHEET} ${H}`}>
        <path d={contours.join("")} fill="none" stroke="var(--sec-fg)" strokeWidth="1.2" />
        <path d={land} fill="var(--sec-fg)" />
        <path d="M426 100L434 236H446L450 100Z" fill="var(--sec-fg)" />
        <path
          d={route}
          fill="none"
          stroke="var(--sec-fg)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="0.1 11"
        />
        {places.map((p) => (
          <circle
            key={p.name}
            cx={p.x}
            cy={p.y}
            r="15"
            fill="var(--sec-paper)"
            stroke="var(--sec-fg)"
            strokeWidth="9"
          />
        ))}
      </symbol>
    </svg>
  );
}
