"use client";

import { useEffect, useRef } from "react";
import s from "./roadmap-quilt.module.css";

/*
 * A running stitch along the edge of a patch, on a square of 100. The seam is a rounded square that
 * starts at the top left; `side` is how far it lies inside the edge. A stitch is on top of the cloth,
 * then the thread runs below it, and the needle does the same a little ahead.
 */

type Seam = { length: number; at: (far: number) => [number, number, number] };

export function seam(side: number, round = 7): Seam {
  const [a, b] = [side, 100 - side];
  const line = b - a - 2 * round;
  const arc = (Math.PI / 2) * round;
  const length = 4 * (line + arc);
  const at = (far: number): [number, number, number] => {
    const place = ((far % length) + length) % length;
    const n = Math.min(3, Math.floor(place / (line + arc)));
    const rest = place - n * (line + arc);
    // Worked out for the upper side, then turned.
    let [x, y, angle] = [a + round + rest, a, 0];
    if (rest > line) {
      angle = (rest - line) / round;
      x = b - round + Math.sin(angle) * round;
      y = a + round - Math.cos(angle) * round;
    }
    for (let i = 0; i < n; i++) [x, y] = [100 - y, x];
    return [x, y, angle + (n * Math.PI) / 2];
  };
  return { length, at };
}

/** A whole number of stitches fits the seam: this is one stitch with its gap, and its visible part. */
const pace = (length: number, wish: number) => length / Math.round(length / wish);
const SHOWN = 0.6;

/**
 * The stitches from one place of a seam to another, each a small filled bar with round ends. They are
 * not a dashed line, because browsers lose the width of a dashed line on a bent patch.
 */
export function stitches(
  { length, at }: Seam,
  step: number,
  from: number,
  to: number,
  width: number,
) {
  const w = width / 2;
  let d = "";
  for (let n = 0; n * step < to - 0.01; n++) {
    const [a, b] = [Math.max(from, n * step), Math.min(to, (n + SHOWN) * step, length)];
    if (b - a < 0.2) continue;
    const [[x0, y0], [x1, y1]] = [at(a), at(b)];
    const long = Math.hypot(x1 - x0, y1 - y0) || 1;
    const [nx, ny] = [(-(y1 - y0) / long) * w, ((x1 - x0) / long) * w];
    const p = [x0 + nx, y0 + ny, x0 - nx, y0 - ny, x1 - nx, y1 - ny, x1 + nx, y1 + ny].map((v) =>
      v.toFixed(2),
    );
    d += `M${p[0]} ${p[1]}A${w} ${w} 0 0 1 ${p[2]} ${p[3]}L${p[4]} ${p[5]}A${w} ${w} 0 0 1 ${p[6]} ${p[7]}z`;
  }
  return d || "M0 0";
}

const NEEDLE = 26;
/** The needle from its eye to its tip, as an outline of half width `w` in its own direction. */
const outline = (from: number, to: number) => {
  const w = (t: number) => (t > NEEDLE - 9 ? ((NEEDLE - t) / 9) * 1.1 : 1.1);
  return `M${from} ${-w(from)}L${Math.min(to, NEEDLE - 9)} ${-w(Math.min(to, NEEDLE - 9))}L${to} ${-w(to)}V${w(to)}L${Math.min(to, NEEDLE - 9)} ${w(Math.min(to, NEEDLE - 9))}L${from} ${w(from)}z`;
};

const status = seam(11.5, 4);
const statusStep = pace(status.length, 6.4);

/** The quiet seam that tells how much of a patch is sewn, with a parked needle when it is not done. */
export function Sewn({ done }: { done: number }) {
  const all = Math.round(status.length / statusStep);
  const far = done >= 1 ? status.length : Math.round(all * done) * statusStep;
  const [x, y, angle] = status.at(far + 3);
  const [ex, ey] = status.at(far - statusStep * (1 - SHOWN));
  return (
    <svg className={s.sewn} viewBox="0 0 100 100" aria-hidden="true">
      <path d={stitches(status, statusStep, 0, far, 1.15)} />
      {done < 1 && (
        <g className={s.parked}>
          <path
            className={s.loop}
            d={`M${ex} ${ey}Q${(x + ex) / 2 + 5} ${(y + ey) / 2 + 9} ${x} ${y}`}
          />
          <g transform={`translate(${x} ${y}) rotate(${(angle * 180) / Math.PI + 16})`}>
            <path className={s.steel} d={outline(0, NEEDLE)} />
            <path className={s.eye} d="M2 0h3.5" />
          </g>
        </g>
      )}
    </svg>
  );
}

const choice = seam(4.6);
const choiceStep = pace(choice.length, 10.4);
const TIME = 2300;

/**
 * The bold seam of the chosen patch. `tug` is called at every stitch with the place of the needle,
 * so that the cloth can pucker there.
 */
export function Chosen({
  on,
  still,
  tug,
}: {
  on: boolean;
  still: boolean;
  tug: (x: number, y: number) => void;
}) {
  const box = useRef<SVGSVGElement>(null);
  const range = useRef({ from: 0, to: on ? 1 : 0, was: on });
  const pull = useRef(tug);
  pull.current = tug;

  useEffect(() => {
    const [svg, now] = [box.current, range.current];
    if (!svg || now.was === on) return;
    now.was = on;
    const [low, top, needle, loop, steel] = ["low", "top", "needle", "loop", "steel"].map((name) =>
      svg.querySelector<SVGGraphicsElement>(`[data-part="${name}"]`),
    );
    if (!low || !top || !needle || !loop || !steel) return;
    const { length } = choice;
    const show = () => {
      const d = stitches(choice, choiceStep, now.from * length, now.to * length, 2.9);
      low.setAttribute("d", d);
      top.setAttribute("d", d);
    };
    const hide = () => {
      needle.style.opacity = "0";
    };
    if (still || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      now.from = 0;
      now.to = on ? 1 : 0;
      show();
      hide();
      return;
    }
    let frame = 0;
    let last = 0;
    let beat = -1;
    // The slack of the thread follows the needle like a weight.
    let slack = 0;
    if (on) now.from = now.to = 0;
    const start = now.from;
    const run = (time: number) => {
      last ||= time;
      const t = Math.min(1, (time - last) / (on ? TIME : 380));
      if (!on) {
        // Pulled out from where it began.
        now.from = start + (now.to - start) * t * t;
        show();
        hide();
        if (t < 1) frame = requestAnimationFrame(run);
        else {
          now.from = now.to = 0;
          show();
        }
        return;
      }
      const eased =
        t < 0.5
          ? 2.4 * t * t * (1.25 - t * 0.833)
          : 1 - 2.4 * (1 - t) ** 2 * (1.25 - (1 - t) * 0.833);
      const all = length / choiceStep;
      const whole = Math.floor(eased * all);
      const part = eased * all - whole;
      // Every stitch is a small push: quick through the cloth, slower on top.
      const push = part * part * (3 - 2 * part);
      const far = (whole + push) * choiceStep;
      now.to = Math.min(1, far / length);
      show();
      if (whole !== beat) {
        beat = whole;
        const [px, py] = choice.at(far);
        pull.current(px / 100, py / 100);
        slack = 1;
      }
      slack *= 0.94;
      const [x, y, angle] = choice.at(far + 7);
      const [bx, by] = choice.at(Math.min(far, (whole + SHOWN) * choiceStep));
      const swing = Math.sin(part * Math.PI * 2);
      needle.style.opacity = String(Math.min(1, t * 14, (1 - t) * 14));
      steel.setAttribute(
        "transform",
        `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${((angle * 180) / Math.PI + swing * 7).toFixed(2)})`,
      );
      // What is below the cloth is not drawn: first the tip dives, then the eye follows.
      const dive = Math.max(0, Math.sin(part * Math.PI)) * 11;
      steel.children[0].setAttribute("d", outline(0, NEEDLE));
      steel.children[1].setAttribute("d", outline(0, NEEDLE - dive));
      const [mx, my] = [(x + bx) / 2, (y + by) / 2];
      const out = 3 + slack * 7;
      loop.setAttribute(
        "d",
        `M${bx.toFixed(2)} ${by.toFixed(2)}Q${(mx + Math.sin(angle) * out).toFixed(2)} ${(my - Math.cos(angle) * out).toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)}`,
      );
      if (t < 1) frame = requestAnimationFrame(run);
      else {
        now.to = 1;
        show();
        hide();
      }
    };
    frame = requestAnimationFrame(run);
    return () => cancelAnimationFrame(frame);
  }, [on, still]);

  // Only what the first picture needs; from then on the effect above keeps the stitches.
  const first = useRef(stitches(choice, choiceStep, 0, on ? choice.length : 0, 2.9)).current;
  return (
    <svg ref={box} className={s.chosen} viewBox="0 0 100 100" aria-hidden="true">
      <path data-part="low" className={s.low} d={first} />
      <path data-part="top" className={s.top} d={first} />
      <g data-part="needle" className={s.needle}>
        <path data-part="loop" className={s.loop} d="M0 0" />
        <g data-part="steel">
          <path className={s.shadow} d={outline(0, NEEDLE)} transform="translate(1 2)" />
          <path className={s.steel} d={outline(0, NEEDLE)} />
          <path className={s.eye} d="M2 0h3.5" />
        </g>
      </g>
    </svg>
  );
}
