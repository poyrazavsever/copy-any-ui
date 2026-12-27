"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import { lanes } from "./lido";
import { usePool } from "./store";
import { spread } from "./strokes";
import s from "./swim-lido.module.css";
import { Swimmer } from "./swimmer";
import { runPool } from "./tide";

const paints = ["var(--page-red)", "#ffffff", "var(--page-yellow)", "#10254a"];

/** All the water of the page, with everybody in it. It lies behind the white decks. */
export function Pool() {
  const { caps, mine, hour } = usePool();
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!root.current || !canvas.current) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    return runPool(root.current, canvas.current);
  }, []);

  return (
    <div ref={root} className={s.pool} aria-hidden="true">
      <canvas ref={canvas} />
      <i className={s.rope} data-rope="lane" />
      <div className={s.basin} data-basin>
        <i className={s.rope} data-rope="" style={{ left: 0 }} />
        <i className={s.rope} data-rope="" style={{ left: "33.333%" }} />
        <i className={s.rope} data-rope="" style={{ left: "66.667%" }} />
        {lanes.map((lane, l) => {
          const yours = mine?.lane === lane.id && mine.hour === hour;
          return Array.from({ length: lane.holds }, (_, i) => {
            const at = (spread(i) + l * 0.21 + 0.06) % 1;
            const down = at < 0.5;
            return (
              <div
                key={`${lane.id} ${spread(i)}`}
                className={s.swimmer}
                data-lane={l}
                data-at={at}
                data-pace={(50 / lane.seconds).toFixed(3)}
                data-out={i >= caps[l] || undefined}
                style={
                  {
                    left: `${((l + (down ? 0.26 : 0.74)) * 100) / 3}%`,
                    top: `${(down ? at * 2 : 2 - at * 2) * 86 + 7}%`,
                    "--way": down ? -1 : 1,
                    "--beat": `${lane.seconds / 42}s`,
                  } as CSSProperties
                }
              >
                <Swimmer
                  look={l * 3 + i}
                  cap={
                    yours && i === caps[l] - 1
                      ? "#ff7ad1"
                      : paints[(i * (l + 1) + l) % paints.length]
                  }
                />
              </div>
            );
          });
        })}
      </div>
      <div className={s.friend} data-friend>
        <div className={s.swimmer}>
          <Swimmer look={3} cap="var(--page-red)" />
        </div>
        <span data-metres>0 m</span>
      </div>
    </div>
  );
}
