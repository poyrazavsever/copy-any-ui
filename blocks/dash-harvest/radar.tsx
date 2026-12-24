"use client";

import { useEffect, useRef, useState } from "react";
import s from "./dash-harvest.module.css";
import { axes } from "./data";

const R = 74;
const turn = (i: number) => (i / axes.length) * Math.PI * 2 - Math.PI / 2;
const at = (i: number, r: number) => [Math.cos(turn(i)) * r, Math.sin(turn(i)) * r];
/** Scores start at 9 in practice, so the web opens there and shapes differ visibly. */
const reach = (v: number) => (Math.max(0, v - 9) / 11) * R;
const ring = (r: number) =>
  `M${axes
    .map((_, i) =>
      at(i, r)
        .map((n) => n.toFixed(2))
        .join(" "),
    )
    .join("L")}Z`;
/** A soft-cornered outline through the five values. */
const shape = (v: number[]) => {
  const p = v.map((n, i) => at(i, reach(n)));
  const mid = (a: number[], b: number[], t: number) =>
    a.map((n, k) => (n + (b[k] - n) * t).toFixed(2)).join(" ");
  return `${p
    .map((a, i) => {
      const before = p[(i + p.length - 1) % p.length];
      const next = p[(i + 1) % p.length];
      return `${i ? "L" : "M"}${mid(a, before, 0.14)}Q${a.map((n) => n.toFixed(2)).join(" ")} ${mid(a, next, 0.14)}`;
    })
    .join("")}Z`;
};

export function Radar({ taste, on }: { taste: number[]; on: boolean }) {
  const [now, setNow] = useState(taste);
  const k = useRef({ at: taste, v: taste.map(() => 0) });

  useEffect(() => {
    const m = k.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      m.at = taste;
      setNow(taste);
      return;
    }
    let frame = 0;
    let last = performance.now();
    const step = (t: number) => {
      const dt = Math.min(0.032, Math.max(0.001, (t - last) / 1000));
      last = t;
      let rest = true;
      m.at = m.at.map((x, i) => {
        // Each corner is a little softer than the one before, so the shape rolls over.
        m.v[i] += ((taste[i] - x) * (190 - i * 22) - m.v[i] * 16) * dt;
        const next = x + m.v[i] * dt;
        if (Math.abs(m.v[i]) > 0.02 || Math.abs(taste[i] - next) > 0.02) rest = false;
        return next;
      });
      if (rest) m.at = taste;
      setNow(m.at);
      if (!rest) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [taste]);

  const total = taste.reduce((a, b) => a + b);
  return (
    <svg
      className={s.radar}
      viewBox="-176 -102 352 192"
      role="img"
      data-on={on || undefined}
      aria-label={`${on ? "Scored" : "Last week"} ${total} of 100: ${axes.map((a, i) => `${a} ${taste[i]}`).join(", ")}`}
    >
      <path className={s.web} d={[1, 2 / 3, 1 / 3].map((f) => ring(R * f)).join("")} />
      <path
        className={s.web}
        d={axes
          .map(
            (_, i) =>
              `M0 0L${at(i, R)
                .map((n) => n.toFixed(2))
                .join(" ")}`,
          )
          .join("")}
      />
      <path className={s.form} d={shape(now)} />
      <text className={s.total} y="11">
        {Math.round(now.reduce((a, b) => a + b))}
      </text>
      {axes.map((a, i) => {
        const [x, y] = at(i, R + 12);
        const end = i === 0 ? "middle" : x > 0 ? "start" : "end";
        return (
          <text
            key={a}
            x={x.toFixed(1)}
            y={(y + (i === 0 ? -2 : i === 2 || i === 3 ? 10 : 3)).toFixed(1)}
            textAnchor={end}
          >
            {a} <tspan>{taste[i]}</tspan>
          </text>
        );
      })}
    </svg>
  );
}
