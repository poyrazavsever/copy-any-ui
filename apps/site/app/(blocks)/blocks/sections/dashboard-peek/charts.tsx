import type { CSSProperties } from "react";
import s from "./dashboard-peek.module.css";

const n = (v: number) => Number(v.toFixed(1));

/** Oxygen, one bar an hour: yesterday, then today up to now. */
const oxygen = [
  7.1, 6.8, 6.6, 6.9, 7.4, 8.2, 8.9, 9.3, 9.6, 9.1, 8.7, 8.4, 8.8, 9.5, 10.1, 10.4, 10.2, 9.7, 9.0,
  8.3, 7.8, 7.4, 7.2, 6.9, 6.7, 6.9, 7.5, 8.4, 9.2, 9.9, 10.3, 10.8, 10.5, 9.8, 9.9, 9.4,
];
const TODAY = 24;

export function Oxygen() {
  const W = 540;
  const H = 180;
  const step = W / oxygen.length;
  const y = (v: number) => H - (v / 12) * H;
  const last = oxygen.length - 1;
  return (
    <svg viewBox={`-30 -6 ${W + 36} ${H + 34}`} className={s.wide} aria-hidden="true">
      {[0, 4, 8, 12].map((v) => (
        <g key={v}>
          <path d={`M0 ${y(v)}H${W}`} className={s.grid} />
          <text x="-12" y={y(v) + 4} textAnchor="end" className={s.tick}>
            {v}
          </text>
        </g>
      ))}
      {oxygen.map((v, i) => (
        <rect
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed hours of the day
          key={i}
          x={n(i * step + 3)}
          y={n(y(v))}
          width={n(step - 6)}
          height={n(H - y(v))}
          rx="2.5"
          className={i < TODAY ? s.barPast : i === last ? s.barNow : s.bar}
          style={{ "--i": i } as CSSProperties}
        />
      ))}
      <path d={`M0 ${y(6)}H${W}`} className={s.limit} />
      <text x="4" y={H + 23} className={s.tick}>
        Yesterday
      </text>
      <text x={TODAY * step + 4} y={H + 23} className={s.tick}>
        Today
      </text>
    </svg>
  );
}

export function Bars({ values, max, tall }: { values: number[]; max: number; tall: number }) {
  const step = 200 / values.length;
  return (
    <svg viewBox={`0 0 200 ${tall}`} className={s.wide} aria-hidden="true">
      {values.map((v, i) => (
        <rect
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed days
          key={i}
          x={n(i * step + step * 0.2)}
          y={n(tall - (v / max) * tall)}
          width={n(step * 0.6)}
          height={n((v / max) * tall)}
          rx="3"
          className={i === values.length - 1 ? s.bar : s.barPast}
          style={{ "--i": i * 3 } as CSSProperties}
        />
      ))}
    </svg>
  );
}

export function Line({ values, fill = false }: { values: number[]; fill?: boolean }) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pts = values.map((v, i) => [
    (i / (values.length - 1)) * 292 + 2,
    88 - ((v - min) / (max - min)) * 76,
  ]);
  const d = pts
    .map(([x, y], i) => {
      if (i === 0) return `M${n(x)} ${n(y)}`;
      const [px, py] = pts[i - 1];
      const m = (px + x) / 2;
      return `C${n(m)} ${n(py)} ${n(m)} ${n(y)} ${n(x)} ${n(y)}`;
    })
    .join("");
  const [ex, ey] = pts[pts.length - 1];
  return (
    <svg viewBox="0 0 304 100" className={s.wide} aria-hidden="true">
      {fill && <path d={`${d}V100H2Z`} className={s.area} />}
      <path d={d} pathLength={1} className={s.stroke} />
      <circle cx={n(ex)} cy={n(ey)} r="5" className={s.end} />
    </svg>
  );
}

const stations = [
  ["Alder Weir", 0.82],
  ["Mill Lane", 0.74],
  ["Stone Bridge", 0.61],
  ["The Ferry", 0.68],
  ["Low Marsh", 0.47],
] as const;

export function Stations() {
  return (
    <span className={s.stations}>
      {stations.map(([name, level], i) => (
        <span key={name} className={s.station} data-on={i === 0}>
          {name}
          <span className={s.gauge}>
            <span style={{ "--level": level, "--i": i * 3 } as CSSProperties} />
          </span>
        </span>
      ))}
    </span>
  );
}
