"use client";

import { type RefObject, useEffect, useRef } from "react";
import { compose, type Kind, shapes, stock, THICK } from "./letters";
import s from "./synth-type.module.css";

type Spot = { x: number; y: number; turn: number; size: number };
type Piece = {
  kind: Kind;
  el: SVGPathElement;
  /** Its own place in the case. */
  home: Spot;
  now: Spot;
  from: Spot;
  to: Spot;
  wait: number;
  /** Which way first: along the rail, or up and down. */
  rail: boolean;
  used: boolean;
  light?: boolean;
};

const kinds = Object.keys(shapes) as Kind[];
/** Seconds one part needs, and how much later the last part starts. */
const TRIP = 0.95;
const SPREAD = 0.42;

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const glide = (v: number) => {
  const t = clamp(v);
  return t < 0.5 ? 16 * t ** 5 : 1 - (2 - 2 * t) ** 5 / 2;
};
/** A quarter turn that goes a hair too far and clicks back. */
const click = (v: number) => {
  const t = clamp(v) - 1;
  return 1 + 2.4 * t ** 3 + 1.4 * t ** 2;
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Sets a word from loose parts. Every part lives in the coloured case; a word borrows what it needs.
 * Parts slide along the five rails, turn, and drop into place. A new word can interrupt at any time.
 */
export function Machine({
  word,
  frame,
  tray,
}: {
  word: string;
  frame: RefObject<HTMLElement | null>;
  tray: RefObject<HTMLElement | null>;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const set = useRef((_: string) => {});
  const first = useRef(word);

  useEffect(() => {
    const el = svg.current;
    const board = frame.current;
    const box = tray.current;
    if (!el || !board || !box) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const [rails, marks, parts] = [...el.children] as SVGGElement[];
    const lines = [...rails.children] as SVGLineElement[];
    const ticks = [...marks.children] as SVGLineElement[];
    const paths = [...parts.children] as SVGPathElement[];
    const nowhere = (): Spot => ({ x: 0, y: 0, turn: 0, size: 1 });
    const pieces: Piece[] = paths.map((path) => ({
      kind: path.dataset.kind as Kind,
      el: path,
      home: nowhere(),
      now: nowhere(),
      from: nowhere(),
      to: nowhere(),
      wait: 0,
      rail: true,
      used: false,
    }));
    /** Rails and ticks glide too: their from, to and now. */
    const guide = { from: [] as number[], to: [] as number[], now: [] as number[] };
    let area = { left: 0, right: 0, top: 0, bottom: 0 };
    let panel = area;
    let current = first.current;
    let clock = 99;
    let ticking = 0;
    let last = 0;

    /** Finds where everything belongs: the case on its panel, the word in its frame. */
    const place = () => {
      const root = el.getBoundingClientRect();
      const f = board.getBoundingClientRect();
      const t = box.getBoundingClientRect();
      area = {
        left: f.left - root.left,
        right: f.right - root.left,
        top: f.top - root.top,
        bottom: f.bottom - root.top,
      };
      const c = (box.parentElement ?? box).getBoundingClientRect();
      panel = {
        left: c.left - root.left,
        right: c.right - root.left,
        top: c.top - root.top,
        bottom: c.bottom - root.top,
      };
      // The largest square cell that still lets every part have its own.
      let cell = 60;
      while (cell > 6 && Math.floor(t.width / cell) * Math.floor(t.height / cell) < pieces.length)
        cell -= 0.25;
      const across = Math.floor(t.width / cell);
      const down = Math.ceil(pieces.length / across);
      const stepX = t.width / across;
      const stepY = Math.min(t.height / down, stepX * 1.25);
      pieces.forEach((p, i) => {
        p.home = {
          x: t.left - root.left + stepX * ((i % across) + 0.5),
          y:
            t.top -
            root.top +
            (t.height - stepY * down) / 2 +
            stepY * (Math.floor(i / across) + 0.5),
          turn: p.kind === "bar" ? 1 : 0,
          size: cell * 0.62,
        };
      });

      const { parts: wanted, edges, wide } = compose(current);
      const wideRoom = f.width - Math.max(32, f.width * 0.07);
      const unit = Math.min(wide ? wideRoom / wide : 99, (f.height * 0.86) / 4.6, f.width * 0.082);
      const x0 = area.left + (f.width - wide * unit) / 2;
      const y0 = area.top + f.height / 2 + unit;
      guide.to = [-1, 0, 1, 2, 3].map((r) => y0 - r * unit);
      for (let i = 0; i < ticks.length; i++)
        guide.to.push(x0 + (edges[Math.min(i, edges.length - 1)] ?? 0) * unit);

      const free = new Set(pieces);
      const goals = new Map<Piece, Spot>();
      for (const w of wanted) {
        const goal = { x: x0 + w.x * unit, y: y0 - w.y * unit, turn: w.turn, size: unit };
        // The nearest part that is not needed elsewhere; the ones already in the word come first.
        let best: Piece | undefined;
        let least = Number.POSITIVE_INFINITY;
        for (const p of free) {
          if (p.kind !== w.kind) continue;
          const d = Math.hypot(p.now.x - goal.x, (p.now.y - goal.y) * 0.6) + (p.used ? 0 : 5000);
          if (d < least) {
            least = d;
            best = p;
          }
        }
        if (!best) continue;
        free.delete(best);
        goals.set(best, goal);
      }
      return { goals, x0, span: wide * unit };
    };

    const write = (p: Piece) => {
      const { x, y, turn, size } = p.now;
      p.el.setAttribute(
        "transform",
        `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(turn * -90).toFixed(2)}) scale(${size.toFixed(3)})`,
      );
      // Light on the coloured panel, ink on the sheet.
      const light = x > panel.left && x < panel.right && y > panel.top && y < panel.bottom;
      if (p.light !== light) {
        p.light = light;
        p.el.style.stroke = light ? "var(--sec-accent-fg)" : "var(--sec-fg)";
      }
    };
    const guides = () => {
      lines.forEach((l, i) => {
        l.setAttribute("x1", `${area.left}`);
        l.setAttribute("x2", `${area.right}`);
        l.setAttribute("y1", guide.now[i].toFixed(1));
        l.setAttribute("y2", guide.now[i].toFixed(1));
      });
      ticks.forEach((l, i) => {
        const x = guide.now[5 + i].toFixed(1);
        l.setAttribute("x1", x);
        l.setAttribute("x2", x);
        l.setAttribute("y1", `${area.top}`);
        l.setAttribute("y2", `${area.top + 16}`);
      });
    };

    const jump = () => {
      const { goals } = place();
      for (const p of pieces) {
        const goal = goals.get(p);
        p.used = !!goal;
        p.now = { ...(goal ?? p.home) };
        p.to = p.now;
        p.from = p.now;
        write(p);
      }
      guide.now = [...guide.to];
      guide.from = guide.now;
      clock = 99;
      guides();
      el.dataset.on = "";
      board.dataset.on = "";
    };

    const step = (t: number) => {
      clock += Math.min(0.034, (t - (last || t - 16)) / 1000);
      last = t;
      for (const p of pieces) {
        if (p.wait < 0) continue;
        const k = clamp((clock - p.wait) / TRIP);
        const along = glide(p.rail ? k / 0.72 : (k - 0.28) / 0.72);
        const across = glide(p.rail ? (k - 0.42) / 0.58 : k / 0.58);
        p.now = {
          x: mix(p.from.x, p.to.x, along),
          y: mix(p.from.y, p.to.y, across),
          turn: mix(p.from.turn, p.to.turn, click((k - 0.3) / 0.62)),
          size: mix(p.from.size, p.to.size, glide(k)),
        };
        write(p);
        if (k === 1) p.wait = -1;
      }
      const g = glide(clock / (TRIP + SPREAD * 0.6));
      guide.now = guide.to.map((to, i) => mix(guide.from[i], to, g));
      guides();
      ticking = clock < TRIP + SPREAD + 0.05 ? requestAnimationFrame(step) : 0;
    };

    set.current = (next) => {
      if (next === current) return;
      current = next;
      if (still) return jump();
      const { goals, x0, span } = place();
      guide.from = [...guide.now];
      for (const p of pieces) {
        const goal = goals.get(p);
        const to = goal ?? p.home;
        // Nothing to do for a part that is resting where it should be.
        const rests =
          Math.hypot(p.now.x - to.x, p.now.y - to.y) < 0.5 &&
          p.now.size === to.size &&
          p.now.turn === to.turn;
        p.from = { ...p.now };
        // Round parts look the same after a half or full turn: take the shortest way.
        const turns = p.kind === "bar" ? 2 : 4;
        const by = (((to.turn - p.now.turn) % turns) + turns) % turns;
        p.to = { ...to, turn: p.now.turn + (by > turns / 2 ? by - turns : by) };
        p.rail = p.used;
        p.used = !!goal;
        const order = goal ? (to.x - x0) / (span || 1) : 0;
        p.wait = rests ? -1 : clamp(order) * SPREAD;
      }
      clock = 0;
      last = 0;
      if (!ticking && !document.hidden) ticking = requestAnimationFrame(step);
    };

    jump();
    const fit = new ResizeObserver(() => {
      cancelAnimationFrame(ticking);
      ticking = 0;
      jump();
    });
    for (const e of [el, board, box]) fit.observe(e);
    const hide = () => {
      if (!document.hidden) return;
      cancelAnimationFrame(ticking);
      ticking = 0;
      jump();
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      cancelAnimationFrame(ticking);
      fit.disconnect();
      document.removeEventListener("visibilitychange", hide);
      set.current = () => {};
    };
  }, [frame, tray]);

  useEffect(() => set.current(word), [word]);

  return (
    <svg ref={svg} className={s.machine} aria-hidden="true">
      <g className={s.rails}>
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} />
        ))}
      </g>
      <g className={s.ticks}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <line key={i} />
        ))}
      </g>
      <g fill="none" strokeWidth={THICK}>
        {kinds.flatMap((kind) =>
          Array.from({ length: stock[kind] }, (_, i) => (
            <path
              // biome-ignore lint/suspicious/noArrayIndexKey: the parts of a kind are all alike
              key={`${kind}-${i}`}
              data-kind={kind}
              d={shapes[kind]}
              strokeLinecap={kind === "dot" ? "round" : undefined}
            />
          )),
        )}
      </g>
    </svg>
  );
}
