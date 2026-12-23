"use client";

import { type ReactNode, useEffect, useRef } from "react";
import s from "./course.module.css";

/** A marker drawing that draws itself, stroke by stroke, the first time it is seen. */
export function Mark({
  box,
  paths,
  className = "",
  delay = 0,
  width = 5,
  stretch = false,
  children,
}: {
  box: string;
  paths: string[];
  className?: string;
  delay?: number;
  width?: number;
  /** Fill the box it is given instead of keeping the drawing's own proportions. */
  stretch?: boolean;
  children?: ReactNode;
}) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lines = [...el.querySelectorAll<SVGPathElement>("[data-line]")];
    let at = delay;
    const runs = lines.map((line) => {
      const time = 180 + Math.min(900, line.getTotalLength() * 1.5);
      const run = line.animate(
        [
          { strokeDasharray: "1 1.1", strokeDashoffset: 1, opacity: 0 },
          { strokeDashoffset: 0.99, opacity: 1, offset: 0.01 },
          { strokeDasharray: "1 1.1", strokeDashoffset: 0, opacity: 1 },
        ],
        { duration: time, delay: at, easing: "cubic-bezier(.5,.1,.3,1)", fill: "backwards" },
      );
      run.pause();
      at += time * 0.82;
      return run;
    });
    const see = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        for (const r of runs) r.play();
        see.disconnect();
      },
      { threshold: 0.35 },
    );
    see.observe(el);
    return () => {
      see.disconnect();
      for (const r of runs) r.cancel();
    };
  }, [delay]);

  return (
    <svg
      ref={ref}
      viewBox={box}
      preserveAspectRatio={stretch ? "none" : undefined}
      className={`${s.mark} ${className}`}
      strokeWidth={width}
      aria-hidden="true"
    >
      {children}
      {paths.map((d) => (
        <path key={d} d={d} data-line pathLength={1} />
      ))}
    </svg>
  );
}

export const loopArrow = [
  "M6 58C40 70 66 58 70 36 73 17 53 14 52 32 51 58 96 66 140 50 164 41 180 30 196 16",
  "M172 13 198 14 191 40",
];
export const ring = [
  "M262 26C190 4 62 6 24 48-14 92 60 128 158 126 252 124 318 92 296 52 280 24 214 10 150 14",
];
export const underline = ["M6 18C80 8 190 5 300 12 210 12 130 18 84 27"];
export const burst = Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * Math.PI * 2 + 0.1;
  const p = (r: number) =>
    `${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`;
  return `M${p(15)}L${p(i % 2 ? 40 : 47)}`;
});
