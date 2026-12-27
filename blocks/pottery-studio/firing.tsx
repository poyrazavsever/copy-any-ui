"use client";

import { type CSSProperties, useState } from "react";
import { clockAt, degrees, HOURS, heatAt, newsAt, TOP, TOP_AT } from "./kiln-curve";
import s from "./pottery-studio.module.css";

const W = 1200;
const H = 320;
const x = (hour: number) => (hour / HOURS) * W;
const y = (t: number) => H - (t / 1400) * H;
const curve = Array.from({ length: HOURS * 4 + 1 }, (_, i) => i / 4)
  .map((h) => `${x(h).toFixed(1)} ${y(heatAt(h)).toFixed(1)}`)
  .join("L");

/** The bowl on its way, with the hour at which each picture is fully there. */
const frames: [string, number, number][] = [
  ["/blocks/pottery-studio/copper-raw.webp", 0, 5.8],
  ["/blocks/pottery-studio/kiln-up-700.webp", 7.2, 7.6],
  ["/blocks/pottery-studio/kiln-up-1000.webp", 9.8, 10.4],
  ["/blocks/pottery-studio/kiln-top.webp", TOP_AT, 13],
  ["/blocks/pottery-studio/kiln-down-1000.webp", 16, 16.4],
  ["/blocks/pottery-studio/kiln-down-700.webp", 20.2, 20.6],
  ["/blocks/pottery-studio/copper-fired.webp", 24.5, HOURS],
];
/** Each picture fades in over the one before it, so the bowl never turns see-through. */
const shown = (i: number, hour: number) => {
  if (!i) return 1;
  const [from, to] = [frames[i - 1][2], frames[i][1]];
  return Math.min(1, Math.max(0, (hour - from) / (to - from)));
};

const marks = [
  { hour: 0, name: "Fri 06:00", note: "Gas on" },
  { hour: TOP_AT, name: "18:30", note: "The top" },
  { hour: 30, name: "Sat 12:00", note: "Still shut" },
  { hour: HOURS, name: "Sun 10:00", note: "Door open" },
];

export function Firing() {
  const [hour, setHour] = useState(TOP_AT);
  const t = heatAt(hour);
  const glow = Math.max(0, (t - 480) / (TOP - 480));
  return (
    <section className={s.kiln} id="kiln" aria-labelledby="kiln-title">
      <div className={s.kilnTop}>
        <div className={s.kilnText}>
          <h2 id="kiln-title">One firing a week, fifty-two hours long</h2>
          <p>
            Every Friday at six we light the gas. Drag along the curve and look through the spy
            hole.
          </p>
        </div>
        <div className={s.oven} style={{ "--glow": glow.toFixed(3) } as CSSProperties}>
          {frames.map(([src], i) => (
            // biome-ignore lint/performance/noImgElement: this block is copied into projects without next/image set up
            <img
              key={src}
              src={src}
              width={672}
              height={448}
              loading="lazy"
              alt={i ? "" : "A copper red bowl in the kiln"}
              style={{ opacity: shown(i, hour) }}
            />
          ))}
        </div>
        <div className={s.reading}>
          <p className={s.heat}>{degrees(t)}</p>
          <p className={s.when}>{clockAt(hour)}</p>
          <p className={s.news}>{newsAt(hour)}</p>
        </div>
      </div>

      <div className={s.plot} style={{ "--at": hour / HOURS, "--up": t / 1400 } as CSSProperties}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient
              id="footring-heat"
              x1="0"
              y1={H}
              x2="0"
              y2={y(TOP)}
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0.3" stopColor="var(--page-kiln-line)" />
              <stop offset="0.5" stopColor="var(--page-ember)" />
              <stop offset="0.75" stopColor="var(--page-flame)" />
              <stop offset="1" stopColor="var(--page-white-heat)" />
            </linearGradient>
          </defs>
          <path
            className={s.area}
            d={`M0 ${H}L${curve}L${W} ${H}Z`}
            style={{ clipPath: `inset(0 ${(1 - hour / HOURS) * 100}% 0 0)` }}
          />
          <path className={s.line} d={`M${curve}`} stroke="url(#footring-heat)" />
        </svg>
        <span className={s.needle} aria-hidden="true" />
        <input
          type="range"
          min={0}
          max={HOURS}
          step={0.25}
          value={hour}
          aria-label="Hour of the firing"
          aria-valuetext={`${clockAt(hour)}, ${degrees(t)}`}
          onChange={(e) => setHour(Number(e.target.value))}
        />
      </div>
      <ul className={s.marks}>
        {marks.map((m) => (
          <li key={m.name} style={{ "--at": m.hour / HOURS } as CSSProperties}>
            <button type="button" onClick={() => setHour(m.hour)}>
              <span>{m.name}</span>
              <span>{m.note}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
