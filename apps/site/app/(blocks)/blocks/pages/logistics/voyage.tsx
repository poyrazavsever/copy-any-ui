"use client";

import { useEffect, useRef, useState } from "react";
import { legs, ports } from "./data";
import s from "./logistics.module.css";
import { land, route } from "./map-data";

const MAP = { w: 1400, h: 924 };

/** The tracked ship: scrolling the section sails it down its route, and a port can be picked directly. */
export function Voyage() {
  const [stop, setStop] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const world = useRef<SVGGElement>(null);
  const line = useRef<SVGPathElement>(null);
  const ship = useRef<SVGGElement>(null);
  const goal = useRef(0);
  const run = useRef<() => void>(() => {});

  useEffect(() => {
    const el = root.current;
    const path = line.current;
    if (!el || !path || !world.current || !ship.current) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const total = path.getTotalLength();
    path.style.strokeDasharray = `${total}`;
    let p = 0;
    let raf = 0;
    let shown = -1;

    const place = () => {
      const { width: w, height: h } = el.getBoundingClientRect();
      const at = path.getPointAtLength(p * total);
      const a = path.getPointAtLength(Math.max(0, p * total - 5));
      const b = path.getPointAtLength(Math.min(total, p * total + 5));
      const deg = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
      // the camera leans towards the ship and never shows past the edge of the map
      const k = Math.max(w / MAP.w, h / MAP.h) * (w < 700 ? 1 : 1.12);
      const x = Math.min(0, Math.max(w - MAP.w * k, w * 0.58 - at.x * k));
      // on phones the log covers the foot of the map, so the ship rides above it
      const foot = w < 700 ? 280 : 0;
      const y = Math.min(0, Math.max(h - foot - MAP.h * k, (h - foot) * 0.5 - at.y * k));
      world.current?.setAttribute("transform", `translate(${x} ${y}) scale(${k})`);
      ship.current?.setAttribute("transform", `translate(${at.x} ${at.y}) rotate(${deg})`);
      path.style.strokeDashoffset = `${total * (1 - p)}`;
      let i = ports.length - 1;
      while (i > 0 && ports[i].at > p + 0.012) i--;
      if (i !== shown) {
        shown = i;
        setStop(i);
      }
    };
    const tick = () => {
      raf = 0;
      const d = goal.current - p;
      p = still.matches || Math.abs(d) < 0.0004 ? goal.current : p + d * 0.075;
      place();
      if (p !== goal.current) raf = requestAnimationFrame(tick);
    };
    run.current = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const scroll = () => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const from = innerHeight * 0.62;
      const to = innerHeight * 0.5 - r.height * 0.62;
      goal.current = Math.min(1, Math.max(0, (from - r.top) / (from - to)));
      run.current();
    };
    const ro = new ResizeObserver(place);
    ro.observe(el);
    scroll();
    addEventListener("scroll", scroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      removeEventListener("scroll", scroll);
    };
  }, []);

  return (
    <div className={s.voyage} ref={root}>
      <svg className={s.map} aria-hidden="true">
        <g ref={world}>
          <path className={s.land} d={land} />
          <path className={s.routeGhost} d={route} />
          <path className={s.routeLine} d={route} ref={line} />
          {ports.map((p, i) => (
            <g key={p.code} transform={`translate(${p.x} ${p.y})`} data-on={i <= stop}>
              <circle r="7" className={s.port} />
              <text
                className={s.portName}
                x={i === 0 ? 46 : p.side === "right" ? 18 : 0}
                y={p.side === "right" ? 6 : p.side === "above" ? -22 : 34}
                textAnchor={p.side === "right" ? "start" : "middle"}
              >
                {p.name}
              </text>
            </g>
          ))}
          <g ref={ship}>
            <path className={s.wake} d="M-30 -5L-92 -17M-30 5L-92 17" />
            <path
              className={s.hull}
              d="M-34 -10H16C28 -10 36 -4 40 0C36 4 28 10 16 10H-34C-37 6 -37 -6 -34 -10Z"
            />
            {[-28, -16, -4, 8].map((x, i) => (
              <g key={x}>
                <rect x={x} y="-7.500" width="10" height="7" className={i % 2 ? s.boxB : s.boxA} />
                <rect x={x} y="0.500" width="10" height="7" className={i % 3 ? s.boxA : s.boxC} />
              </g>
            ))}
          </g>
        </g>
      </svg>
      <div className={s.log}>
        <p className={s.logDay} aria-live="polite">
          <span>Day {ports[stop].day}</span>
          {ports[stop].name}
        </p>
        <p className={s.logText}>{legs[stop]}</p>
        <div className={s.stops}>
          {ports.map((p, i) => (
            <button
              type="button"
              key={p.code}
              aria-pressed={i === stop}
              data-past={i <= stop}
              onClick={() => {
                goal.current = p.at;
                run.current();
              }}
            >
              <span className={s.sr}>
                Day {p.day}, {p.name}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
