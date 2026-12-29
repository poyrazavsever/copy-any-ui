"use client";

import { type PointerEvent, useEffect, useRef, useState } from "react";
import type { ValveKind } from "./data";
import s from "./plumber-tonight.module.css";
import { useTonight } from "./tonight";

/** How far each handle turns from open to shut, in degrees. All of them shut clockwise. */
const travel: Record<ValveKind, number> = { wheel: 540, slot: 90, lever: 90 };
const lobes = [0, 45, 90, 135, 180, 225, 270, 315];

function Wheel() {
  return (
    <>
      <circle r="98" fill="none" stroke="currentColor" strokeWidth="32" />
      {lobes.map((a) => (
        <circle key={a} r="21" cy="-106" transform={`rotate(${a})`} fill="currentColor" />
      ))}
      <path d="M-11-92H11L15 0H-15zM-11 92H11L15 0H-15z" fill="currentColor" />
      <path d="M-92-11V11L0 15V-15zM92-11V11L0 15V-15z" fill="currentColor" />
      <circle r="38" fill="currentColor" />
      <path d="M0-20 17.3-10V10L0 20-17.3 10V-10z" className={s.partLight} />
      <circle r="7" cy="-106" className={s.partLight} />
    </>
  );
}

function Slot() {
  return (
    <>
      <circle r="78" className={s.partLight} />
      <rect x="-58" y="-12" width="116" height="24" rx="3" fill="currentColor" />
    </>
  );
}

function Lever() {
  return (
    <>
      <path d="M0-30-104-21A21 21 0 0 0-104 21L0 30A30 30 0 0 0 0-30z" fill="currentColor" />
      <path d="M0-15 13-7.500V7.500L0 15-13 7.500V-7.500z" className={s.partLight} />
    </>
  );
}

/** The part of the valve that does not turn: two nuts on the pipe, and the body behind the handle. */
function Body({ kind }: { kind: ValveKind }) {
  const reach = kind === "wheel" ? 54 : 96;
  return (
    <g>
      <rect x={-reach - 14} y="-34" width="28" height="68" rx="4" className={s.partCopper} />
      <rect x={reach - 14} y="-34" width="28" height="68" rx="4" className={s.partCopper} />
      <rect x={-reach} y="-27" width={reach * 2} height="54" className={s.partCopper} />
      {kind !== "wheel" && <circle r={kind === "slot" ? 92 : 50} className={s.partCopper} />}
    </g>
  );
}

export function Valve({ kind, name }: { kind: ValveKind; name: string }) {
  const { shut, turnValve, holdValve, valveAt, onValve } = useTonight();
  const handle = useRef<SVGGElement>(null);
  const drag = useRef<{ angle: number; moved: number } | null>(null);
  const skipClick = useRef(false);

  useEffect(
    () =>
      onValve((at) => {
        if (handle.current) handle.current.style.transform = `rotate(${at * travel[kind]}deg)`;
      }),
    [kind, onValve],
  );

  const angleOf = (e: PointerEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - box.left - box.width / 2;
    const y = e.clientY - box.top - box.height / 2;
    return (Math.atan2(y, x) * 180) / Math.PI;
  };

  const release = () => {
    const held = drag.current;
    drag.current = null;
    if (!held || held.moved < 6) return;
    skipClick.current = true;
    // Past a third of the way it finishes the job by itself, in the direction you were going.
    turnValve(shut ? valveAt() > 0.67 : valveAt() > 0.33);
  };

  return (
    <button
      type="button"
      data-valve
      className={s.valve}
      aria-pressed={shut}
      aria-label={`${name}, shut`}
      onPointerDown={(e) => {
        skipClick.current = false;
        if (e.button) return;
        drag.current = { angle: angleOf(e), moved: 0 };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const held = drag.current;
        if (!held) return;
        const angle = angleOf(e);
        const by = ((angle - held.angle + 540) % 360) - 180;
        held.angle = angle;
        held.moved += Math.abs(by);
        if (held.moved >= 6) holdValve(valveAt() + by / travel[kind]);
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onClick={() => {
        if (skipClick.current) skipClick.current = false;
        else turnValve(!shut);
      }}
    >
      <svg viewBox="-140 -140 280 280" aria-hidden="true">
        <Body kind={kind} />
        <g ref={handle}>
          {kind === "wheel" && <Wheel />}
          {kind === "slot" && <Slot />}
          {kind === "lever" && <Lever />}
        </g>
        {kind === "wheel" && <path d="M-78-45A90 90 0 0 1-15.600-88.600" className={s.shine} />}
      </svg>
    </button>
  );
}

/** Falls while `on`. When the water stops, the drop already on its way still lands. */
export function Drip({ on, className }: { on: boolean; className: string }) {
  const { onValve } = useTonight();
  const box = useRef<HTMLDivElement>(null);
  const [falling, setFalling] = useState(true);
  const [seen, setSeen] = useState(true);
  if (on && !falling) setFalling(true);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const watch = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting));
    watch.observe(el);
    const stop = onValve((at) => {
      for (const a of el.getAnimations({ subtree: true }))
        if (a instanceof CSSAnimation) a.playbackRate = 1 - 0.5 * at;
    });
    return () => {
      watch.disconnect();
      stop();
    };
  }, [onValve]);

  return (
    <div
      ref={box}
      aria-hidden="true"
      className={`${s.drip} ${className}`}
      data-on={on}
      data-falling={falling}
      data-seen={seen}
    >
      <span className={s.puddle} />
      <span className={s.ripple} />
      <svg
        viewBox="0 0 24 34"
        aria-hidden="true"
        className={s.drop}
        onAnimationIteration={() => {
          if (!on) setFalling(false);
        }}
      >
        <path d="M12 0C13 8 23 14 23 23A11 11 0 0 1 1 23C1 14 11 8 12 0z" />
      </svg>
    </div>
  );
}

/** 0 to 3 bar. While the loop is open the needle climbs, and it stays where you shut it. */
export function Gauge({ filling }: { filling: boolean }) {
  return (
    <svg viewBox="-70 -84 140 154" className={s.gauge} data-filling={filling} aria-hidden="true">
      <rect x="-13" y="-84" width="26" height="24" className={s.partCopper} />
      <circle r="66" className={s.partInk} />
      <circle r="56" className={s.partLight} />
      <path d="M-20.500-34.700A40.300 40.300 0 0 1 0-40.300" className={s.goodBand} />
      <g className={s.needle}>
        <path d="M-4 8 0-40 4 8z" className={s.partInk} />
      </g>
      <circle r="8" className={s.partInk} />
      <text x="0" y="36" textAnchor="middle">
        bar
      </text>
    </svg>
  );
}
