"use client";

import { type CSSProperties, type PointerEvent, useEffect, useRef, useState } from "react";
import s from "./footer-washing.module.css";
import { type GarmentId, garments } from "./garments";
import { makeYard, type Yard } from "./yard";

export type Group = { garment: GarmentId; name: string; links: { label: string; href: string }[] };

/** A peg that was only tapped stays off this long, so that you see the corner fall. */
const MOMENT = 1100;

function Hanging({ group, onPeg }: { group: Group; onPeg: (side: number, on: boolean) => void }) {
  const g = garments[group.garment];
  const [off, setOff] = useState<number | null>(null);
  const start = useRef({ x: 0, y: 0, t: 0 });
  const wait = useRef(0);
  useEffect(() => () => clearTimeout(wait.current), []);
  const share = (v: number, of: number) => `${((v / of) * 100).toFixed(3)}%`;

  const take = (side: number) => {
    clearTimeout(wait.current);
    if (off !== null && off !== side) onPeg(off, true);
    if (off !== side) onPeg(side, false);
    setOff(side);
  };
  const give = (side: number) => {
    onPeg(side, true);
    setOff(null);
  };
  const drop = (e: PointerEvent<HTMLButtonElement>, side: number) => {
    const el = e.currentTarget;
    if (!el.hasPointerCapture(e.pointerId)) return;
    el.releasePointerCapture(e.pointerId);
    const left = MOMENT - (e.timeStamp - start.current.t);
    const back = () => {
      delete el.dataset.held;
      el.style.translate = "";
      give(side);
    };
    if (left > 0) wait.current = window.setTimeout(back, left);
    else back();
  };

  return (
    <div
      className={s.item}
      data-garment={g.id}
      data-off={off === null ? undefined : off ? "right" : "left"}
      style={{ "--ratio": `${g.w} / ${g.h}` } as CSSProperties}
    >
      <div className={s.cloth}>
        <svg viewBox={`0 0 ${g.w} ${g.h}`} aria-hidden="true" focusable="false">
          {g.layers.map((l) => (
            <path
              key={l.d}
              d={l.d}
              fill={l.line ? "none" : `var(${l.tone})`}
              stroke={l.line ? `var(${l.tone})` : undefined}
              strokeWidth={l.line}
              strokeDasharray={l.dash?.join(" ")}
              opacity={l.alpha}
            />
          ))}
        </svg>
        <div
          className={s.words}
          data-words=""
          style={{
            left: share(g.words[0], g.w),
            top: share(g.words[1], g.h),
            right: share(g.w - g.words[2], g.w),
            bottom: share(g.h - g.words[3], g.h),
          }}
        >
          <h3>{group.name}</h3>
          <ul>
            {group.links.map((l) => (
              <li key={l.label}>
                <a href={l.href}>{l.label}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {g.pegs.map(([x, y], side) => (
        <button
          key={side ? "right" : "left"}
          type="button"
          className={s.peg}
          data-peg=""
          aria-pressed={off === side}
          aria-label={`Take off the ${side ? "right" : "left"} peg, ${group.name}`}
          style={{ left: share(x, g.w), top: share(y, g.h) }}
          onPointerDown={(e) => {
            if (e.button) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            start.current = { x: e.clientX, y: e.clientY, t: e.timeStamp };
            e.currentTarget.dataset.held = "";
            e.currentTarget.style.translate = "0 -14px";
            take(side);
          }}
          onPointerMove={(e) => {
            if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
            const { x: a, y: b } = start.current;
            e.currentTarget.style.translate = `${e.clientX - a}px ${e.clientY - b - 14}px`;
          }}
          onPointerUp={(e) => drop(e, side)}
          onPointerCancel={(e) => drop(e, side)}
          onKeyDown={(e) => {
            if (e.repeat || (e.key !== "Enter" && e.key !== " ")) return;
            e.preventDefault();
            if (off === side) give(side);
            else take(side);
          }}
          onBlur={() => {
            if (off === side && !wait.current) give(side);
          }}
        >
          <svg viewBox="0 0 16 46" aria-hidden="true" focusable="false">
            <path
              className={s.wood}
              d="M3.5 1h4v44h-2Q3 45 3 41L2 16V3Q2 1 3.5 1ZM12.500 1h-4v44h2Q13 45 13 41l1-25V3Q14 1 12.500 1Z"
            />
            <path className={s.spring} d="M1 15.500h14M1 18.500h14" />
          </svg>
        </button>
      ))}
    </div>
  );
}

export function Line({ groups }: { groups: Group[] }) {
  const yard = useRef<HTMLElement>(null);
  const live = useRef<Yard>(null);

  useEffect(() => {
    const root = yard.current?.closest("footer");
    if (!root || !yard.current) return;
    const made = makeYard(root, yard.current);
    live.current = made;
    return () => made?.end();
  }, []);

  const spans = [groups.slice(0, 2), groups.slice(2)];
  return (
    <nav className={s.yard} ref={yard} aria-label="Footer">
      {spans.map((span, k) => (
        <div className={s.span} key={span[0].name}>
          <svg
            className={s.line}
            viewBox="0 0 100 10"
            preserveAspectRatio="none"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M0 0Q50 20 100 0" vectorEffect="non-scaling-stroke" />
          </svg>
          {span.map((g, i) => (
            <Hanging
              key={g.name}
              group={g}
              onPeg={(side, on) => live.current?.peg(k * 2 + i, side, on)}
            />
          ))}
        </div>
      ))}
      <span className={s.prop} aria-hidden="true" />
    </nav>
  );
}
