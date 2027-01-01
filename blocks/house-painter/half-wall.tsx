"use client";

import { type CSSProperties, useState } from "react";
import s from "./house-painter.module.css";

/** One wall, half done. The edge can be dragged. */
export function HalfWall() {
  const [at, setAt] = useState(62);
  return (
    <section
      className={s.half}
      aria-labelledby="half-title"
      style={{ "--at": `${at}%` } as CSSProperties}
    >
      <svg viewBox="0 0 1600 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="1600" height="700" fill="#d9cfb8" />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((i) => (
          <rect key={i} x={i * 120} width="52" height="700" fill="#cfc3a7" />
        ))}
        <rect x="560" y="120" width="300" height="210" fill="#ece5d4" />
        <rect x="980" y="90" width="170" height="240" fill="#ece5d4" />
        <path
          d="M1240 0C1268 90 1226 150 1262 240C1284 310 1246 360 1272 430"
          fill="none"
          stroke="#7d725c"
          strokeWidth="5"
        />
        <path d="M1262 240L1340 286" fill="none" stroke="#7d725c" strokeWidth="3" />
        <path d="M0 0H210L180 60L196 120L120 176L60 150L0 190Z" fill="#b9ad96" />
        <rect y="628" width="1600" height="72" fill="#c9bfa9" />
        <rect y="628" width="1600" height="5" fill="#14171a" opacity="0.2" />
      </svg>
      <div className={s.done}>
        <svg viewBox="0 0 1600 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect width="1600" height="700" className={s.paint} />
          <rect y="628" width="1600" height="72" fill="#f6f6f3" />
          <rect y="628" width="1600" height="5" fill="#14171a" opacity="0.14" />
        </svg>
        <h2 id="half-title">
          After.
          <br />
          Drag it back
          <br />
          if you miss it
        </h2>
      </div>
      <span className={s.edge} aria-hidden="true" />
      <input
        type="range"
        min={4}
        max={100}
        value={at}
        aria-label="How much of the wall is painted"
        aria-valuetext={`${at} per cent painted`}
        onChange={(e) => setAt(Number(e.target.value))}
      />
    </section>
  );
}
