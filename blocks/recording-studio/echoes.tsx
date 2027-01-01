"use client";

import { Hand } from "lucide-react";
import { type CSSProperties, useEffect, useRef } from "react";
import { type Clap, useClapper } from "./clapper";
import { LONGEST, ROOMS, type Room } from "./data";
import s from "./recording-studio.module.css";

/** One stroke for every twentieth of a second. */
const STEP = 0.05;
const ALL = Math.round(LONGEST / STEP);

function Falling({ room, clap }: { room: Room; clap: Clap }) {
  const svg = useRef<SVGSVGElement>(null);
  const strokes = Math.round(room.echo / STEP);

  useEffect(() => {
    const el = svg.current;
    if (!el || clap.count === 0 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const runs = [...el.querySelectorAll("path")].map((line, i) =>
      line.animate([{ stroke: "var(--page-accent)", strokeWidth: 9 }, {}], {
        delay: (clap.delay + i * STEP) * 1000,
        duration: 700,
        easing: "ease-out",
      }),
    );
    return () => {
      for (const r of runs) r.cancel();
    };
  }, [clap]);

  return (
    <svg ref={svg} viewBox={`0 0 ${ALL * 16} 200`} preserveAspectRatio="none" aria-hidden="true">
      {Array.from({ length: strokes }, (_, i) => {
        const high = Math.round(196 * (1 - i / strokes));
        return <path key={high} d={`M${i * 16 + 6} 200V${200 - high}`} />;
      })}
    </svg>
  );
}

export function Echoes() {
  const { clap, claps, pick } = useClapper();
  const hire = (id: Room["id"]) => {
    pick(id);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    document
      .getElementById("dates")
      ?.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
  };
  return (
    <section className={s.echoes} id="rooms" aria-labelledby="echoes-title">
      <h2 id="echoes-title">One clap, three rooms</h2>
      <p className={s.lead}>
        Every stroke is a twentieth of a second. Where they end, the room is silent again.
      </p>
      <ul>
        {ROOMS.map((r) => (
          <li key={r.id} style={{ "--far": r.echo / LONGEST } as CSSProperties}>
            <div className={s.roomHead}>
              <h3>{r.name}</h3>
              <p>{r.short}</p>
            </div>
            <div className={s.fall}>
              <Falling room={r} clap={claps[r.id]} />
              <p className={s.time}>{r.echo} s</p>
            </div>
            <p className={s.words}>{r.sound}</p>
            <div className={s.roomAct}>
              <button
                type="button"
                className={s.link}
                aria-label={`Clap in ${r.name}`}
                onClick={() => clap([{ id: r.id }])}
              >
                <Hand aria-hidden="true" />
                Clap
              </button>
              <button
                type="button"
                className={s.link}
                aria-label={`Hire ${r.name}, £${r.half} a half day`}
                onClick={() => hire(r.id)}
              >
                £{r.half} a half day
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
