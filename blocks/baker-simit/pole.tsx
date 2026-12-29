"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Glass, RingHalf } from "./art";
import type { Kind } from "./data";
import { type Drawn, draw, SIDE } from "./ring";

export type Ring = { key: number; kind: Kind };

const X = 310;
const FLOOR = 796;
const PITCH = 68;
const ABOVE_POLE = -120;
const GRAVITY = 5200;
const GLASSES = [
  { x: 530, y: 716 },
  { x: 92, y: 722 },
  { x: 392, y: 750 },
];

const rest = (index: number) => FLOOR - index * PITCH;
const turnOf = (key: number) => key * 1.7;
export const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Body = {
  y: number;
  v: number;
  turn: number;
  spin: number;
  tilt: number;
  sway: number;
  dip: number;
  dipV: number;
  down: boolean;
};

const settled = (y: number, key: number): Body => ({
  y,
  v: 0,
  turn: turnOf(key),
  spin: 0,
  tilt: 0,
  sway: 0,
  dip: 0,
  dipV: 0,
  down: true,
});

/** The pole. New rings fall from above, spin, and clack onto the ones below. */
export function Pole({
  rings,
  tea,
  label,
  className,
  onClack,
}: {
  rings: Ring[];
  tea: number;
  label: string;
  className?: string;
  onClack: (force: number) => void;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const ghosts = useRef<SVGGElement>(null);
  const bodies = useRef(new Map<number, Body>());
  const shown = useRef<Ring[]>([]);
  const parts = useRef(new Map<number, Element[]>());
  const started = useRef(false);
  const frame = useRef(0);
  const clack = useRef(onClack);
  clack.current = onClack;

  const drawn = useMemo(
    () => new Map(rings.map((r) => [r.key, draw(r.kind, turnOf(r.key))])),
    [rings],
  );

  const place = useCallback((ring: Ring, turned: boolean) => {
    const body = bodies.current.get(ring.key);
    if (!body || !svg.current) return;
    const marks: Drawn | null = turned ? draw(ring.kind, body.turn) : null;
    for (const half of ["back", "front"] as const) {
      const el = svg.current.querySelector(`[data-ring="${ring.key}-${half}"]`);
      if (!el) continue;
      el.setAttribute(
        "transform",
        `translate(${X} ${(body.y + body.dip).toFixed(2)}) rotate(${body.tilt.toFixed(2)})`,
      );
      if (!marks) continue;
      for (const mark of ["twist", "cap", "seeds", "bits"] as const) {
        el.querySelector(`[data-mark="${mark}"]`)?.setAttribute("d", marks[half][mark]);
      }
    }
  }, []);

  const run = useCallback(() => {
    cancelAnimationFrame(frame.current);
    let before = performance.now();

    const step = (dt: number) => {
      const list = shown.current;
      let floor = FLOOR;
      list.forEach((ring, i) => {
        const b = bodies.current.get(ring.key);
        if (!b) return;
        b.v += GRAVITY * dt;
        b.y += b.v * dt;
        if (b.y >= floor) {
          b.y = floor;
          const hit = b.v;
          if (hit > 260) {
            b.v = -hit * 0.2;
            if (!b.down || hit > 700) {
              b.sway += (i % 2 ? 1 : -1) * Math.min(hit, 1800) * 0.075;
              clack.current(Math.min(1, hit / 2000));
              for (let k = i - 1, push = Math.min(hit, 1800) * 0.11; k >= 0; k--, push *= 0.72) {
                const under = bodies.current.get(list[k].key);
                if (under) under.dipV += push;
              }
            }
            b.down = true;
          } else b.v = 0;
        }
        b.spin *= Math.exp(-(b.down ? 4.2 : 0.6) * dt);
        b.turn += b.spin * dt;
        b.sway += (-1100 * b.tilt - 15 * b.sway) * dt;
        b.tilt += b.sway * dt;
        b.dipV += (-2600 * b.dip - 44 * b.dipV) * dt;
        b.dip += b.dipV * dt;
        floor = b.y - PITCH;
      });
    };

    const tick = (now: number) => {
      let left = Math.min(0.05, (now - before) / 1000);
      before = now;
      while (left > 0) {
        step(Math.min(left, 1 / 240));
        left -= 1 / 240;
      }
      let moving = false;
      shown.current.forEach((ring, i) => {
        const b = bodies.current.get(ring.key);
        if (!b) return;
        const spinning = Math.abs(b.spin) > 0.04;
        if (
          spinning ||
          Math.abs(b.y - rest(i)) > 0.1 ||
          Math.abs(b.v) > 25 ||
          Math.abs(b.sway) > 0.4 ||
          Math.abs(b.tilt) > 0.03 ||
          Math.abs(b.dipV) > 0.6
        )
          moving = true;
        place(ring, spinning);
      });
      if (moving) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, [place]);

  useLayoutEffect(() => {
    const still = !started.current || calm();
    started.current = true;

    // A ring that is taken off slides up the pole and is gone.
    for (const ring of shown.current) {
      if (rings.some((n) => n.key === ring.key)) continue;
      bodies.current.delete(ring.key);
      const halves = parts.current.get(ring.key);
      if (still || !halves || !ghosts.current) continue;
      const lift = document.createElementNS("http://www.w3.org/2000/svg", "g");
      for (const el of halves) {
        const copy = el.cloneNode(true) as Element;
        copy.removeAttribute("data-ring");
        lift.append(copy);
      }
      ghosts.current.append(lift);
      lift.animate(
        [
          { transform: "translateY(0)", opacity: 1 },
          { transform: "translateY(-150px)", opacity: 0 },
        ],
        { duration: 260, easing: "cubic-bezier(.3,0,.7,1)", fill: "forwards" },
      ).onfinish = () => lift.remove();
    }
    parts.current = new Map(
      rings.map((r) => [
        r.key,
        [...(svg.current?.querySelectorAll(`[data-ring^="${r.key}-"]`) ?? [])],
      ]),
    );

    let top = ABOVE_POLE;
    rings.forEach((ring, i) => {
      const old = bodies.current.get(ring.key);
      if (still) bodies.current.set(ring.key, settled(rest(i), ring.key));
      else if (!old) {
        const below = i ? bodies.current.get(rings[i - 1].key) : null;
        top = Math.min(ABOVE_POLE, (below?.y ?? 0) - PITCH * 2);
        bodies.current.set(ring.key, {
          ...settled(top, ring.key),
          v: 300,
          spin: ring.key % 2 ? 9 : -9,
          down: false,
        });
      }
    });
    shown.current = rings;
    for (const ring of rings) place(ring, false);
    if (!still) run();
  }, [rings, place, run]);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  return (
    <svg ref={svg} className={className} viewBox="0 0 640 960" role="img" aria-label={label}>
      <ellipse cx={X} cy="872" rx="306" ry="80" fill="#ffc24a" />
      <ellipse cx={X} cy="862" rx="306" ry="80" fill="#fff" />
      <ellipse cx={X} cy="862" rx="276" ry="67" fill="#ffe9df" />
      <path d="M170 842V862A140 48 0 0 0 450 862V842Z" fill="#7a3312" />
      <ellipse cx={X} cy="842" rx="140" ry="48" fill="#b8642a" />

      {rings.map((ring, i) => (
        <g
          key={ring.key}
          data-ring={`${ring.key}-back`}
          transform={`translate(${X} ${rest(i)}) rotate(0)`}
        >
          <RingHalf half="back" kind={ring.kind} view={SIDE} drawn={drawn.get(ring.key) as Drawn} />
        </g>
      ))}
      <path d="M296 844V32A14 14 0 0 1 324 32V844A14 5 0 0 1 296 844Z" fill="#8a3d14" />
      <path d="M296 844V32A14 14 0 0 1 313 18.3V848Q302 848 296 844Z" fill="#c8763a" />
      {rings.map((ring, i) => (
        <g
          key={ring.key}
          data-ring={`${ring.key}-front`}
          transform={`translate(${X} ${rest(i)}) rotate(0)`}
        >
          <RingHalf
            half="front"
            kind={ring.kind}
            view={SIDE}
            drawn={drawn.get(ring.key) as Drawn}
          />
        </g>
      ))}
      <g ref={ghosts} />
      {GLASSES.slice(0, tea).map((g) => (
        <g key={g.x} transform={`translate(${g.x} ${g.y}) scale(.94)`}>
          <Glass />
        </g>
      ))}
    </svg>
  );
}
