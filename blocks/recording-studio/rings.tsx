"use client";

import { useEffect, useRef } from "react";
import type { Clap } from "./clapper";
import type { Room } from "./data";
import s from "./recording-studio.module.css";
import { fronts, lasts, ORDERS } from "./wave";

/** What is drawn while nobody claps: the moment just after one. Only the big room keeps it. */
const STILL = { slip: 0.62, boiler: 0, rope: 0 };
const FADE = [1, 0.8, 0.62, 0.46, 0.32];

export function Rings({ room, clap }: { room: Room; clap: Clap }) {
  const group = useRef<SVGGElement>(null);
  const still = fronts(room, STILL[room.id]);

  useEffect(() => {
    const g = group.current;
    if (!g || clap.count === 0) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const draw = (t: number, lift = 0) => {
      const { paths, level } = fronts(room, t, clap.at);
      paths.forEach((d, i) => {
        g.children[i].setAttribute("d", d);
      });
      g.style.opacity = String(Math.max(level, lift));
    };
    if (reduced) {
      draw(Math.min(0.62, lasts(room) * 0.6));
      return;
    }
    let frame = 0;
    let start = 0;
    const end = lasts(room);
    const tick = (now: number) => {
      start ||= now + clap.delay * 1000;
      const t = (now - start) / 1000;
      if (t < 0) {
        g.style.opacity = "0";
      } else if (t < end) {
        draw(t);
      } else if (STILL[room.id]) {
        // The big room settles on its still picture again.
        const back = Math.min(1, (t - end) / 0.7);
        draw(STILL[room.id]);
        g.style.opacity = String(back);
        if (back === 1) return;
      } else {
        g.style.opacity = "0";
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [room, clap]);

  return (
    <g ref={group} className={s.rings} clipPath={`url(#clip-${room.id})`}>
      {Array.from({ length: ORDERS }, (_, i) => (
        <path key={FADE[i]} d={still.paths[i]} opacity={FADE[i]} />
      ))}
    </g>
  );
}
