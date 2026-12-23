"use client";

import { useEffect, useRef } from "react";
import { CLASSES, type ClassId } from "./data";
import s from "./gym.module.css";

// Front view of a loaded bar on a rack, in SVG units (1 unit is about 1.6 mm).
const MID = 720;
const HOOK = 262; // rack hooks, left and right of the middle
const SLEEVE = 418; // where plates start
const END = 690; // end of the sleeve
const Y = 190;

type Plate = { key: string; w: number; h: number; kg: string };

const PLATES: Plate[] = [
  ...[1, 2, 3, 4, 5].map((n) => ({ key: `s${n}`, w: 31, h: 282, kg: "20" })),
  ...CLASSES.map((c) => ({ key: c.id, w: 19, h: 172, kg: "5" })),
];

const active = (p: Plate, sessions: number, classes: readonly ClassId[]) =>
  p.key[0] === "s" && p.key.length === 2
    ? Number(p.key[1]) <= sessions
    : classes.includes(p.key as ClassId);

/** Height of the bar at a distance u from the middle: arched between the hooks, drooping outside. */
function sag(u: number, bend: number) {
  const a = Math.abs(u);
  const lift = 13 * bend;
  if (a < HOOK) return -lift * (1 - (a / HOOK) ** 2);
  const t = a - HOOK;
  return ((2 * lift) / HOOK) * t + 0.00019 * bend * t * t;
}

const slope = (u: number, bend: number) =>
  (Math.atan2(sag(u + 2, bend) - sag(u - 2, bend), 4) * 180) / Math.PI;

function curve(from: number, to: number, bend: number, dy = 0) {
  let d = "";
  for (let i = 0; i <= 24; i++) {
    const u = from + ((to - from) * i) / 24;
    d += `${i ? "L" : "M"}${(MID + u).toFixed(1)} ${(Y + dy + sag(u, bend)).toFixed(2)}`;
  }
  return d;
}

const place = (u: number, bend: number) =>
  `translate(${(MID + u).toFixed(2)} ${(Y + sag(u, bend)).toFixed(2)}) rotate(${slope(u, bend).toFixed(2)})`;

function rest(sessions: number, classes: readonly ClassId[]) {
  let at = SLEEVE + 8;
  let load = 0;
  const x = PLATES.map((p) => {
    if (!active(p, sessions, classes)) return END + 150;
    const here = at + p.w / 2;
    at += p.w + 2;
    load += p.h > 200 ? 1 : 0.3;
    return here;
  });
  return { x, load: load / 5, collar: at + 11 };
}

// [part, stroke width, offset, colour, from, to]
const STEEL: [string, number, number, string, number, number][] = [
  ["shaft-a", 17, 0, "var(--steel-dark)", -SLEEVE, SLEEVE],
  ["shaft-b", 9, -2, "var(--steel)", -SLEEVE, SLEEVE],
  ["shaft-c", 2.5, -4, "var(--steel-light)", -SLEEVE, SLEEVE],
  ...[-1, 1].flatMap((d) => [
    [`sleeve-a${d}`, 31, 0, "var(--steel-dark)", d * SLEEVE, d * END],
    [`sleeve-b${d}`, 19, -3, "var(--steel)", d * SLEEVE, d * END],
    [`sleeve-c${d}`, 5, -8, "var(--steel-light)", d * SLEEVE, d * END],
  ]),
] as [string, number, number, string, number, number][];

/**
 * The bar is a small spring simulation: every plate slides along the sleeve to its slot, and each
 * landing kicks the bar, which whips and settles into the bend its load asks for.
 */
export function Barbell({ sessions, classes }: { sessions: number; classes: ClassId[] }) {
  const svg = useRef<SVGSVGElement>(null);
  const first = useRef(rest(sessions, classes));
  const want = useRef({ sessions, classes });
  const wake = useRef<() => void>(() => {});

  useEffect(() => {
    want.current = { sessions, classes };
    wake.current();
  }, [sessions, classes]);

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const q = (sel: string) => [...el.querySelectorAll<SVGElement>(sel)];
    const paths = q("[data-steel]");
    const right = q("[data-plate='1']");
    const left = q("[data-plate='-1']");
    const collars = q("[data-collar]");
    const rims = q("[data-rim]");
    const start = rest(want.current.sessions, want.current.classes);
    const x = [...start.x];
    const v = x.map(() => 0);
    const landed = x.map(() => true);
    let bend = start.load;
    let bendV = 0;
    let collar = start.collar;
    let collarV = 0;
    let raf = 0;
    let last = 0;
    // While the entrance plays, only the first `shown` plates are asked for.
    let shown = PLATES.length;
    let seen = false;
    let timers: number[] = [];

    const draw = () => {
      paths.forEach((p, i) => {
        const [, , dy, , from, to] = STEEL[i];
        p.setAttribute("d", curve(from, to, bend, dy));
      });
      x.forEach((px, i) => {
        const o = Math.max(0, Math.min(1, (END + 130 - px) / 70));
        for (const [node, side] of [
          [right[i], 1],
          [left[i], -1],
        ] as const) {
          node.setAttribute("transform", place(side * px, bend));
          node.setAttribute("opacity", o.toFixed(2));
        }
      });
      rims[0].setAttribute("transform", place(SLEEVE, bend));
      rims[1].setAttribute("transform", place(-SLEEVE, bend));
      collars[0].setAttribute("transform", place(collar, bend));
      collars[1].setAttribute("transform", place(-collar, bend));
    };

    const target = () => {
      const w = want.current;
      if (shown >= PLATES.length) return rest(w.sessions, w.classes);
      return rest(
        Math.min(w.sessions, shown),
        shown > w.sessions ? w.classes.slice(0, shown - w.sessions) : [],
      );
    };

    const step = (t: number) => {
      const dt = Math.min(0.033, (t - (last || t - 16)) / 1000);
      last = t;
      const goal = target();
      let busy = false;
      for (let n = 0; n < 4; n++) {
        const h = dt / 4;
        for (let i = 0; i < x.length; i++) {
          const gap = goal.x[i] - x[i];
          v[i] += (gap * 190 - v[i] * 25) * h;
          x[i] += v[i] * h;
          const on = goal.x[i] < END;
          if (on && !landed[i] && Math.abs(gap) < 9) {
            landed[i] = true;
            bendV += PLATES[i].h > 200 ? 3.4 : 1.3;
          }
          if (Math.abs(gap) > 30) landed[i] = false;
          if (Math.abs(gap) > 0.1 || Math.abs(v[i]) > 0.5) busy = true;
        }
        collarV += ((goal.collar - collar) * 170 - collarV * 24) * h;
        collar += collarV * h;
        bendV += ((goal.load - bend) * 240 - bendV * 5.2) * h;
        bend += bendV * h;
      }
      if (Math.abs(goal.load - bend) > 0.002 || Math.abs(bendV) > 0.01) busy = true;
      draw();
      raf = busy ? requestAnimationFrame(step) : 0;
      if (!busy) last = 0;
    };

    wake.current = () => {
      if (still) {
        const goal = rest(want.current.sessions, want.current.classes);
        goal.x.forEach((gx, i) => {
          x[i] = gx;
        });
        bend = goal.load;
        collar = goal.collar;
        draw();
      } else if (!raf) raf = requestAnimationFrame(step);
    };

    // The first time the bar comes into view it loads itself, one pair at a time.
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || seen || still) return;
        seen = true;
        io.disconnect();
        shown = 0;
        x.fill(END + 150);
        landed.fill(false);
        collar = END + 20;
        bend = 0;
        const total = want.current.sessions + want.current.classes.length;
        timers = Array.from({ length: total + 1 }, (_, i) =>
          window.setTimeout(
            () => {
              shown = i >= total ? PLATES.length : i + 1;
              wake.current();
            },
            250 + i * 260,
          ),
        );
        wake.current();
      },
      { threshold: 0.45 },
    );
    io.observe(el);

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      for (const t of timers) clearTimeout(t);
      wake.current = () => {};
    };
  }, []);

  const at = first.current;
  return (
    <svg
      ref={svg}
      className={s.barbell}
      viewBox="0 0 1440 430"
      role="img"
      aria-label={`A bar with ${sessions} large plates and ${classes.length} small plates on each side`}
    >
      <defs>
        <linearGradient id="gym-rubber" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="var(--rubber-edge)" />
          <stop offset="0.27" stopColor="var(--rubber-light)" />
          <stop offset="0.5" stopColor="var(--rubber)" />
          <stop offset="1" stopColor="var(--rubber-edge)" />
        </linearGradient>
        <linearGradient id="gym-round" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="var(--rubber-edge)" stopOpacity="0.9" />
          <stop offset="0.22" stopColor="var(--rubber-edge)" stopOpacity="0" />
          <stop offset="0.78" stopColor="var(--rubber-edge)" stopOpacity="0" />
          <stop offset="1" stopColor="var(--rubber-edge)" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="gym-post" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="var(--rubber-edge)" />
          <stop offset="0.12" stopColor="var(--rubber-light)" />
          <stop offset="0.2" stopColor="var(--rubber)" />
          <stop offset="1" stopColor="var(--rubber-edge)" />
        </linearGradient>
      </defs>

      {[-HOOK, HOOK].map((u) => (
        <g key={u} transform={`translate(${MID + u} 0)`}>
          <rect x="-24" y="46" width="48" height="384" fill="url(#gym-post)" />
          {[80, 120, 160, 280, 320, 360, 400].map((y) => (
            <circle key={y} cy={y} r="6.500" fill="var(--page-bg)" />
          ))}
        </g>
      ))}

      {STEEL.map(([key, width, dy, stroke, from, to]) => (
        <path
          key={key}
          data-steel
          d={curve(from, to, at.load, dy)}
          fill="none"
          stroke={stroke}
          strokeWidth={width}
        />
      ))}
      {[-HOOK, HOOK].map((u) => (
        <path
          key={u}
          transform={`translate(${MID + u} ${Y})`}
          d="M-17 -16v26q0 10 10 10h14q10 0 10-10v-26h-7v24h-20v-24z"
          fill="var(--rubber-edge)"
        />
      ))}
      {[SLEEVE, -SLEEVE].map((u) => (
        <g key={u} data-rim transform={place(u, at.load)}>
          <rect x="-7" y="-24" width="14" height="48" rx="3" fill="var(--steel-dark)" />
        </g>
      ))}

      {[1, -1].map((side) =>
        PLATES.map((p, i) => (
          <g
            key={`${p.key}${side}`}
            data-plate={side}
            transform={place(side * at.x[i], at.load)}
            opacity={at.x[i] < END ? 1 : 0}
          >
            <rect
              x={-p.w / 2}
              y={-p.h / 2}
              width={p.w}
              height={p.h}
              rx="6"
              fill="url(#gym-rubber)"
            />
            <rect
              x={-p.w / 2}
              y={-p.h / 2}
              width={p.w}
              height={p.h}
              rx="6"
              fill="url(#gym-round)"
            />
            <text transform="rotate(90)" y="5" x={p.h * 0.27} className={s.plateText}>
              {p.kg}
            </text>
          </g>
        )),
      )}
      {[1, -1].map((side) => (
        <g key={side} data-collar transform={place(side * at.collar, at.load)}>
          <rect x="-8" y="-25" width="16" height="50" rx="4" fill="var(--steel)" />
          <rect x="-8" y="-17" width="16" height="7" fill="var(--steel-light)" />
        </g>
      ))}
    </svg>
  );
}
