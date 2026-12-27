"use client";

import { useEffect, useRef } from "react";
import s from "./dash-kitchen.module.css";

const SHOWN = 13;
const STEP = 6.5;
/* How far each paper on the pile is turned and shifted. */
const lies = [
  { turn: -2, x: 0 },
  { turn: 3, x: 4 },
  { turn: -5, x: -3 },
  { turn: 1, x: 2 },
  { turn: 5, x: -2 },
];

export function Spike({ papers }: { papers: number }) {
  const art = useRef<SVGSVGElement>(null);
  const before = useRef(papers);
  useEffect(() => {
    if (papers > before.current && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      art.current?.animate(
        [
          { transform: "none" },
          { transform: "translateY(3px) rotate(1.1deg)", offset: 0.14 },
          { transform: "rotate(-0.8deg)", offset: 0.36 },
          { transform: "rotate(0.4deg)", offset: 0.62 },
          { transform: "none" },
        ],
        { duration: 420, easing: "ease-out" },
      );
    before.current = papers;
  }, [papers]);
  const count = Math.min(SHOWN, papers);
  return (
    <svg ref={art} className={s.spike} viewBox="0 0 180 250" aria-hidden="true">
      <ellipse className={s.spikeShade} cx="96" cy="232" rx="78" ry="13" />
      <ellipse className={s.spikeFoot} cx="90" cy="227" rx="62" ry="13" />
      <ellipse className={s.spikeTop} cx="90" cy="222" rx="62" ry="13" />
      <path className={s.needle} d="M88 222 L89.4 14 Q90 6 90.6 14 L92 222Z" />
      {Array.from({ length: count }, (_, i) => papers - count + i).map((n, i) => (
        <polygon
          key={n}
          className={s.sheet}
          points="-58,-6 50,-8 60,7 -52,9"
          transform={`translate(${90 + lies[n % 5].x} ${213 - i * STEP}) rotate(${lies[n % 5].turn})`}
        />
      ))}
      {/* The tip shows again above the pile. */}
      <path
        className={s.needle}
        d={`M88.6 ${214 - (count - 1) * STEP} L89.4 14 Q90 6 90.6 14 L91.4 ${214 - (count - 1) * STEP}Z`}
      />
    </svg>
  );
}

/** Takes a copy of the ticket off the rail, carries it over and pushes it down on the needle. */
export function throwOnSpike(paper: HTMLElement, root: HTMLElement | null, landed: () => void) {
  const spike = root?.querySelector(`.${s.spike}`);
  if (!root || !spike || matchMedia("(prefers-reduced-motion: reduce)").matches) return landed();
  const from = paper.getBoundingClientRect();
  const base = root.getBoundingClientRect();
  const to = spike.getBoundingClientRect();
  const unit = to.height / 250;
  const copy = paper.cloneNode(true) as HTMLElement;
  copy.setAttribute("aria-hidden", "true");
  copy.removeAttribute("data-id");
  copy.inert = true;
  copy.className = `${s.ticket} ${s.flying}`;
  Object.assign(copy.style, {
    left: `${from.left - base.left}px`,
    top: `${from.top - base.top}px`,
    width: `${from.width}px`,
    transform: "none",
  });
  root.append(copy);
  const small = (124 * unit) / from.width;
  const x = to.left + to.width / 2 - (from.left + from.width / 2);
  const middle = from.top + from.height / 2;
  const tip = to.top + 10 * unit - middle;
  const pile = to.top + 126 * unit - middle;
  const at = (dx: number, dy: number, size: number, turn: number, lay: number) =>
    `perspective(900px) translate(${dx}px, ${dy}px) rotate(${turn}deg) rotateX(${lay}deg) scale(${size})`;
  copy
    .animate(
      [
        { transform: at(0, 0, 1, 0, 0), easing: "cubic-bezier(.3,0,.4,1)" },
        { transform: at(0, 16, 1, 2, 0), offset: 0.16, easing: "cubic-bezier(.5,0,.3,1)" },
        { transform: at(x, tip, small, -6, 64), offset: 0.76, easing: "cubic-bezier(.7,0,1,.6)" },
        { transform: at(x, pile, small, 0, 86) },
      ],
      { duration: 640 },
    )
    .finished.catch(() => {})
    .then(() => {
      copy.remove();
      landed();
    });
}
