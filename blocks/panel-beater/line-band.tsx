"use client";

import { useState } from "react";
import s from "./panel-beater.module.css";
import { useSpring } from "./spring";

const LAMPS = [40, 96, 152, 208, 264, 320, 376];
const [CX, CY] = [720, 214];

/** How far the dent moves a point of the reflection. */
function shift(x: number, y: number, t: number) {
  const u = (x - CX) / 118;
  const v = (y - CY) / 78;
  const near = Math.exp(-(u * u + v * v) / 2);
  return t * near * (34 * (1 - 0.5 * u * u) - 44 * v);
}

function strip(y: number, t: number) {
  const edge = (from: number, reverse: boolean) => {
    const points: string[] = [];
    for (let x = CX - 432; x <= CX + 432; x += 18)
      points.push(`${x} ${(from + shift(x, from, t)).toFixed(1)}`);
    return (reverse ? points.reverse() : points).join("L");
  };
  return `M-1200 ${y}L${edge(y, false)}L2640 ${y}V${y + 13}L${edge(y + 13, true)}L-1200 ${y + 13}Z`;
}

export function LineBand() {
  const [target, setTarget] = useState(1);
  const [depth, setDepth] = useState(1);
  useSpring(target, setDepth);
  const straight = target === 0;

  return (
    <section className={s.band} aria-labelledby="band-title">
      <div className={s.bandText}>
        <h2 id="band-title">We stop when the line is straight</h2>
        <p>
          A lamp with stripes hangs over the panel. In good metal the stripes run true. In a dent
          they bend, and they keep bending until the last tenth of a millimetre is out.
        </p>
      </div>
      <svg
        className={s.lamps}
        viewBox="0 0 1440 430"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label={
          straight ? "Seven straight reflections" : "Seven reflections, bent around a dent"
        }
      >
        {LAMPS.map((y) => (
          <path key={y} d={strip(y, depth)} />
        ))}
      </svg>
      <div className={s.bandControl}>
        <button type="button" className={s.solid} onClick={() => setTarget(straight ? 1 : 0)}>
          {straight ? "Dent it again" : "Pull the dent"}
        </button>
      </div>
    </section>
  );
}
