"use client";

import { useEffect, useRef, useState } from "react";
import s from "./laundrette.module.css";
import type { Kind } from "./machines";
import { DRUM_SPEED, onFrame, pieces, place, ROUND, spin, transform } from "./tumble";

/** Washers turn one way, rest, then turn back. Dryers keep going. */
const TURN_FOR = 11;
const REST_FOR = 2.2;

const HOLES = [58, 36, 14].flatMap((r) => {
  const n = Math.round(r / 4.6);
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return { x: (Math.cos(a) * r).toFixed(1), y: (Math.sin(a) * r).toFixed(1) };
  });
});

/** Drawn once on the page and used by every door. */
export function DrumParts() {
  return (
    <svg className={s.defs} aria-hidden="true" focusable="false">
      <defs>
        <g id="ld-tee" strokeLinejoin="round" strokeWidth="4">
          <path
            d="M-13-24-31-13-23 4-15-1V24H15V-1L23 4 31-13 13-24Q0-13-13-24Z"
            fill="currentColor"
            stroke="currentColor"
          />
          <path d="M-17 5H17M-17 14H17" stroke="var(--trim)" />
        </g>
        <g id="ld-sock">
          <path
            d="M-15-30H9V2Q9 8 16 10L25 13Q34 17 31 25 29 30 22 30H4Q-15 28-15 9Z"
            fill="currentColor"
          />
          <path d="M-15-30H9V-19H-15Z" fill="var(--trim)" />
        </g>
        <g id="ld-towel">
          <rect x="-21" y="-30" width="42" height="60" rx="4" fill="currentColor" />
          <path d="M-21 15H21M-21 22H21" stroke="var(--trim)" strokeWidth="3.5" />
        </g>
        <g id="ld-shorts" strokeLinejoin="round" strokeWidth="4">
          <path d="M-19-21H19L27 20H6L0-1-6 20H-27Z" fill="currentColor" stroke="currentColor" />
          <path d="M-19-17H19" stroke="var(--trim)" />
        </g>
        <g id="ld-cloth">
          <path
            d="M-26-14Q-12-28 8-23 30-22 28 0 31 21 8 23-14 29-25 14-33 0-26-14Z"
            fill="currentColor"
          />
          <path
            d="M-14-10Q2-4 4 12M8-12Q16-4 14 6"
            fill="none"
            stroke="var(--trim)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </g>
        <g id="ld-holes" fill="var(--sec-hole)">
          {HOLES.map((h) => (
            <circle key={`${h.x} ${h.y}`} cx={h.x} cy={h.y} r="2.6" />
          ))}
        </g>
        <clipPath id="ld-glass">
          <circle r="72" />
        </clipPath>
      </defs>
    </svg>
  );
}

type Props = {
  id: number;
  kind: Kind;
  count: number;
  /** There is laundry behind the glass. */
  loaded: boolean;
  /** The programme is running. */
  running: boolean;
  /** On screen, not paused, movement allowed. */
  live: boolean;
  /** Countdown over the whole glass, for a machine that is held. */
  sign?: string;
  /** The still frame shows laundry in the air. */
  tumbling?: boolean;
};

export function Drum({ id, kind, count, loaded, running, live, sign, tumbling = true }: Props) {
  const [load] = useState(() => pieces(id, count));
  const [still] = useState(() =>
    load.map((p) => {
      const at = place(p, p.phase, tumbling ? 1 : 0, 1);
      return transform(at.x, at.y, p.turn);
    }),
  );
  const plate = useRef<SVGGElement>(null);
  const water = useRef<SVGGElement>(null);
  const cloth = useRef<(SVGGElement | null)[]>([]);
  const motion = useRef({
    force: tumbling && loaded ? 1 : 0,
    way: 1,
    turned: id * 31,
    // each washer is somewhere else in its rhythm
    time: (id * 1.7) % 8,
    phase: load.map((p) => p.phase),
    turn: load.map((p) => p.turn),
  });

  useEffect(() => {
    const m = motion.current;
    const draw = () => {
      load.forEach((p, i) => {
        const at = place(p, m.phase[i], m.force, m.way);
        cloth.current[i]?.setAttribute("transform", transform(at.x, at.y, m.turn[i]));
      });
      plate.current?.setAttribute("transform", `rotate(${m.turned.toFixed(1)})`);
      water.current?.setAttribute("transform", `rotate(${(m.way * m.force * 7).toFixed(1)})`);
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (!running && m.force > 0) {
        m.force = 0;
        draw();
      }
      return;
    }
    const turning = running && live;
    if (!loaded || (!turning && m.force === 0)) return;
    const stop = onFrame((dt) => {
      if (turning) m.time += dt;
      const resting = kind === "wash" && m.time % (TURN_FOR + REST_FOR) > TURN_FOR;
      const goal = turning && !resting ? 1 : 0;
      // a finished machine runs out slowly, a rest between turns comes quicker
      const rate = goal ? 1 / 1.3 : running ? 1 / 1.1 : 1 / 3.8;
      const before = m.force;
      m.force = goal ? Math.min(1, m.force + rate * dt) : Math.max(0, m.force - rate * dt);
      if (before > 0 && m.force === 0 && resting) m.way *= -1;
      const speed = m.force * dt;
      m.turned = (m.turned + m.way * DRUM_SPEED * speed) % 360;
      load.forEach((_, i) => {
        m.turn[i] = (m.turn[i] + m.way * DRUM_SPEED * spin(m.phase[i]) * speed) % 360;
        // each piece hurries and dawdles a little, but they never bunch up for good
        const pace = 1 + 0.07 * Math.sin(m.time * 0.9 + i * 2.1);
        m.phase[i] = (m.phase[i] + (speed * pace) / ROUND) % 1;
      });
      draw();
      if (!turning && m.force === 0) stop();
    });
    return stop;
  }, [kind, live, load, loaded, running]);

  return (
    <svg className={s.drum} viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">
      <circle className={s.rim} r="96" />
      <path className={s.handle} d="M84-20H94Q98-20 98-16V16Q98 20 94 20H84Z" />
      <circle className={s.gasket} r="77" />
      <circle className={s.back} r="72" />
      <g clipPath="url(#ld-glass)">
        <g ref={plate} transform={`rotate(${id * 31}.0)`}>
          <use href="#ld-holes" />
          <path className={s.paddle} d="M-7-74H7L4-58H-4Z" />
          <path className={s.paddle} d="M-7-74H7L4-58H-4Z" transform="rotate(120)" />
          <path className={s.paddle} d="M-7-74H7L4-58H-4Z" transform="rotate(240)" />
        </g>
        <g className={s.load} data-in={loaded}>
          {load.map((p, i) => (
            <g
              key={p.key}
              ref={(el) => {
                cloth.current[i] = el;
              }}
              data-tone={p.tone}
              transform={still[i]}
            >
              <use href={`#ld-${p.shape}`} />
            </g>
          ))}
        </g>
        {kind === "wash" && (
          <g className={s.water} data-in={running}>
            <g ref={water}>
              <path d="M-90 34Q-68 26-45 34T0 34 45 34 90 34V100H-90Z" />
              <circle cx="-34" cy="35" r="7" />
              <circle cx="-22" cy="39" r="5" />
              <circle cx="30" cy="34" r="6" />
              <circle cx="43" cy="38" r="8" />
            </g>
          </g>
        )}
        <path className={s.shine} d="M-58-12A60 60 0 0 1-12-58" />
      </g>
      {sign && (
        <g className={s.sign}>
          <circle r="80" />
          <text y="15" textAnchor="middle">
            {sign}
          </text>
        </g>
      )}
    </svg>
  );
}
