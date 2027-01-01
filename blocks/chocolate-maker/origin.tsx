"use client";

import type { CSSProperties } from "react";
import s from "./chocolate-maker.module.css";
import { useChoice } from "./choice";
import { BARS } from "./data";

const WEST = -100;
const EAST = 70;
const TOP = 26;

export function Origin() {
  const { bar, choose } = useChoice();
  return (
    <section className={s.origin} id="beans" aria-labelledby="beans-title">
      <div className={s.originHead}>
        <h2 id="beans-title">Never far from the equator</h2>
        <p>
          Cocoa wants heat, shade and rain all year. It gets them in one belt around the world,
          twenty degrees to each side. The dots sit where our beans grow, north up, west left.
        </p>
      </div>
      <div className={s.belt}>
        <span style={{ "--y": (TOP - 20) / (2 * TOP) } as CSSProperties}>20° north</span>
        <span data-middle style={{ "--y": 0.5 } as CSSProperties}>
          Equator
        </span>
        <span style={{ "--y": (TOP + 20) / (2 * TOP) } as CSSProperties}>20° south</span>
        {BARS.map((b) => (
          <button
            key={b.id}
            type="button"
            aria-pressed={b.id === bar.id}
            onClick={() => choose(b.id)}
            data-side={b.lon > 20 ? "left" : "right"}
            style={
              {
                "--x": (b.lon - WEST) / (EAST - WEST),
                "--y": (TOP - b.lat) / (2 * TOP),
                "--paper": b.paper,
              } as CSSProperties
            }
          >
            <i />
            <span>
              <b>{b.from}</b>
              <small>
                {b.region}, {Math.abs(b.lat)}° {b.lat > 0 ? "north" : "south"}
              </small>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
