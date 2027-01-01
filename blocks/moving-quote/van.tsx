"use client";

import { type Ref, useEffect, useImperativeHandle, useLayoutEffect, useRef } from "react";
import { PIECES, type Placed, VAN, volumeOf } from "./model";
import s from "./moving-quote.module.css";
import { Shape } from "./pieces";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** One loaded piece. A new one falls in from above and tells the van when it lands. */
function Piece({
  item,
  delay,
  onLand,
}: {
  item: Placed;
  /** Milliseconds to wait, or null when it was here from the start. */
  delay: number | null;
  onLand: (weight: number) => void;
}) {
  const fall = useRef<SVGGElement>(null);
  const first = useRef({ delay, onLand, item });

  useLayoutEffect(() => {
    const { delay: wait, onLand: land, item: piece } = first.current;
    if (wait === null || !fall.current || calm()) return;
    const height = piece.y + 12;
    const time = 210 + height * 9;
    const drop = fall.current.animate(
      [
        { transform: `translate(0px, ${-height}px) rotate(-5deg)`, opacity: 0, easing: "linear" },
        {
          transform: `translate(0px, ${-height * 0.97}px) rotate(-4deg)`,
          opacity: 1,
          offset: 0.08,
          easing: "cubic-bezier(0.5, 0, 0.9, 0.6)",
        },
        {
          transform: "translate(0px, 0px) rotate(0deg)",
          opacity: 1,
          offset: 0.8,
          easing: "ease-out",
        },
        {
          transform: "translate(0px, -0.5px) rotate(0.6deg)",
          opacity: 1,
          offset: 0.9,
          easing: "ease-in",
        },
        { transform: "translate(0px, 0px) rotate(0deg)", opacity: 1 },
      ],
      { duration: time, delay: wait, fill: "backwards" },
    );
    const timer = setTimeout(() => land(volumeOf(piece.kind)), wait + time * 0.8);
    return () => {
      clearTimeout(timer);
      drop.cancel();
    };
  }, []);

  return (
    <g className={s.piece} style={{ transform: `translate(${item.x}px, ${item.y}px)` }}>
      <g ref={fall} className={s.fall}>
        <Shape kind={item.kind} />
      </g>
    </g>
  );
}

export type VanHandle = { nudge: (push: number) => void };

const COILS = "M-1.5 0h3M-1.3 .2 1.3 .9-1.3 1.6 1.3 2.3-1.3 3 1.3 3.7-1.3 4.4";

/** The van from the side, cut open. Its body rides on two springs. */
export function Van({
  items,
  number,
  delays,
  handle,
}: {
  items: Placed[];
  number: number;
  delays: ReadonlyMap<number, number>;
  handle?: Ref<VanHandle>;
}) {
  const body = useRef<SVGGElement>(null);
  const springs = useRef<SVGGElement>(null);
  const motion = useRef({ at: 0, speed: 0, rest: 0, frame: 0 });
  const weight = items.reduce((sum, item) => sum + volumeOf(item.kind), 0);

  const draw = () => {
    const { at } = motion.current;
    if (body.current) body.current.style.transform = `translate(0px, ${at}px)`;
    for (const coil of springs.current?.children ?? [])
      (coil as SVGElement).style.transform = `scaleY(${Math.max(0.2, 1 - at / 4.5)})`;
  };

  const run = () => {
    const state = motion.current;
    if (state.frame) return;
    let last = performance.now();
    const step = (now: number) => {
      const time = Math.min(0.032, (now - last) / 1000);
      last = now;
      state.speed += ((state.rest - state.at) * 190 - state.speed * 7.5) * time;
      state.at = Math.min(1.9, Math.max(-0.7, state.at + state.speed * time));
      const still = Math.abs(state.speed) < 0.02 && Math.abs(state.rest - state.at) < 0.004;
      if (still) {
        state.at = state.rest;
        state.speed = 0;
      }
      draw();
      state.frame = still ? 0 : requestAnimationFrame(step);
    };
    state.frame = requestAnimationFrame(step);
  };

  const nudge = (push: number) => {
    if (calm()) return;
    motion.current.speed += push;
    run();
  };

  useImperativeHandle(handle, () => ({ nudge }));

  // the more there is in it, the lower it sits
  // biome-ignore lint/correctness/useExhaustiveDependencies: run and draw only read refs
  useEffect(() => {
    const state = motion.current;
    state.rest = Math.min(1, weight / VAN.holds) * 1.1;
    if (calm() || (state.at === 0 && state.speed === 0 && delays.size === 0)) {
      state.at = state.rest;
      draw();
    } else run();
  }, [weight]);

  useEffect(() => {
    const state = motion.current;
    return () => {
      cancelAnimationFrame(state.frame);
      state.frame = 0;
    };
  }, []);

  const names = Object.entries(
    items.reduce<Record<string, number>>((all, { kind }) => {
      const { name } = PIECES[kind];
      all[name] = (all[name] ?? 0) + 1;
      return all;
    }, {}),
  ).map(([name, count]) => (count > 1 ? `${count} × ${name}` : name));

  return (
    <svg
      viewBox="-1 -9 64 45.4"
      className={s.van}
      role="img"
      aria-label={`Van ${number}: ${names.join(", ") || "empty"}`}
    >
      <path d="M-150 35.1h400v.5h-400z" className={s.road} />
      <g ref={body}>
        {/* cab */}
        <path
          d="M43 4.5h7.6q2.6 0 3.6 2.3l3.4 8.4 2.6 1.3q1.4.7 1.4 2.3v6.4H43z"
          className={s.paint}
        />
        <path d="M47 7.2h3.4q1.2 0 1.7 1.1l2.9 7.2H47z" className={s.glass} />
        <path d="M47.2 17.6h2.2v.8h-2.2z" className={s.ink} />
        <path d="M60.2 18.6h1.4v2.6h-1.4z" className={s.lamp} />
        {/* load room, cut open at the side and on top */}
        <path d="M0-1.2h1v23.6h42V-1.2h1v26.4H0z" className={s.paint} />
        <path d="M1-1.2h42v23.6H1z" className={s.room} />
        <path d="M1 7h42v.25H1zM1 14h42v.25H1z" className={s.rail} />
        <path d="M0 25.2h61.6v2.1H0z" className={s.ink} />
        {[9, 50].map((x) => (
          <circle key={x} cx={x} cy="29" r="5.5" className={s.arch} />
        ))}
        <g transform="translate(1 1.4)">
          {items.map((item) => (
            <Piece
              key={item.id}
              item={item}
              delay={delays.get(item.id) ?? null}
              onLand={(heavy) => nudge(3.5 + heavy * 6)}
            />
          ))}
        </g>
      </g>
      <g ref={springs} className={s.springs}>
        {[9, 50].map((x) => (
          <g key={x} style={{ transformOrigin: `${x}px 28.4px` }}>
            <path d={COILS} transform={`translate(${x} 23.9)`} />
          </g>
        ))}
      </g>
      {[9, 50].map((x) => (
        <g key={x}>
          <circle cx={x} cy="31" r="4.1" className={s.tyre} />
          <circle cx={x} cy="31" r="1.9" className={s.hub} />
        </g>
      ))}
    </svg>
  );
}
