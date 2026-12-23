"use client";

import { useEffect, useRef } from "react";
import s from "./tailor.module.css";

/**
 * One basting line down the whole page. It keeps to the margins and only crosses between sections
 * (every element marked data-chalk is a crossing), drawn up to where you are reading.
 */
export function ChalkLine() {
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = svg.current;
    const root = el?.parentElement;
    if (!el || !root) return;
    const [mask, line] = el.querySelectorAll("path");
    const chalk = el.querySelector("g");
    if (!chalk) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let total = 0;
    let table: number[] = [];
    let shown = 0;
    let raf = 0;

    const build = () => {
      const w = root.clientWidth;
      const h = root.clientHeight;
      const top = root.getBoundingClientRect().top;
      const inset = w < 760 ? 9 : Math.max(24, (w - Math.min(1180, w - 96)) / 2 - 46);
      const marks = [...root.querySelectorAll("[data-chalk]")].map(
        (m) => m.getBoundingClientRect().top - top,
      );
      let side = 0;
      const xs = [inset, w - inset];
      let d = `M${xs[0]} ${(marks[0] ?? 0) + 60}`;
      for (const y of marks.slice(1)) {
        const a = xs[side];
        const b = xs[1 - side];
        const r = w < 760 ? 14 : 44;
        const k = side ? -1 : 1;
        d += `V${y - r}Q${a} ${y} ${a + k * r} ${y}H${b - k * r}Q${b} ${y} ${b} ${y + r}`;
        side = 1 - side;
      }
      d += `V${h - 4}`;
      el.setAttribute("viewBox", `0 0 ${w} ${h}`);
      mask.setAttribute("d", d);
      line.setAttribute("d", d);
      total = line.getTotalLength();
      table = [];
      for (let i = 0; i <= 400; i++) table.push(line.getPointAtLength((i / 400) * total).y);
      mask.style.strokeDasharray = `${total}`;
      shown = 0;
      kick();
    };
    const goal = () => {
      if (still.matches) return total;
      const y = innerHeight * 0.62 - root.getBoundingClientRect().top;
      let i = table.findIndex((v) => v > y);
      if (i < 0) i = 400;
      return (i / 400) * total;
    };
    const frame = () => {
      raf = 0;
      if (!total) return;
      const to = goal();
      shown += (to - shown) * (still.matches ? 1 : 0.12);
      if (Math.abs(to - shown) < 0.5) shown = to;
      mask.style.strokeDashoffset = `${total - shown}`;
      const p = line.getPointAtLength(shown);
      const q = line.getPointAtLength(Math.max(0, shown - 6));
      chalk.style.opacity = shown > 4 ? "1" : "0";
      const turn = (Math.atan2(p.y - q.y, p.x - q.x) * 180) / Math.PI;
      chalk.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${turn})`);
      if (shown !== to) kick();
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const size = new ResizeObserver(build);
    size.observe(root);
    addEventListener("scroll", kick, { passive: true });
    return () => {
      size.disconnect();
      removeEventListener("scroll", kick);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <svg ref={svg} className={s.chalk} aria-hidden="true" focusable="false">
      <mask id="tailor-chalk" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
        <path fill="none" stroke="white" strokeWidth="12" />
      </mask>
      <path className={s.baste} mask="url(#tailor-chalk)" />
      <g opacity="0">
        <path className={s.chalkPiece} d="M0 0L20 -11Q27 0 20 11Z" />
      </g>
    </svg>
  );
}
