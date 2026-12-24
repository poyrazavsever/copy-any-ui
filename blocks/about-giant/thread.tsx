"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import s from "./about-giant.module.css";

type Step = { name: string; text: string };

/** The line on wide screens, in a box of 1000 by 900. The dots sit on it. */
const wide = {
  w: 1000,
  h: 900,
  d: "M430 8V70C430 130 388 158 340 146C290 133 298 78 350 78C416 78 442 146 458 200C472 246 482 272 530 291C570 307 610 314 645 330C748 377 752 500 650 511C606 516 572 513 535 520C420 542 296 580 262 618C238 648 288 674 330 658C374 640 334 612 288 624C236 638 206 660 215 700C234 786 500 760 500 892",
  dots: [
    [458, 200],
    [645, 330],
    [535, 520],
    [215, 700],
  ],
};
/** On phones it runs down the left side, in real pixels. */
const narrow = {
  w: 80,
  h: 860,
  d: "M40 6C40 30 20 34 20 56C20 110 64 120 58 160C52 196 18 190 22 164C26 140 60 160 52 206C46 236 20 226 20 256C20 330 66 330 60 384C56 420 20 410 20 456C20 520 62 520 58 566C54 600 24 596 26 572C28 552 58 572 48 612C40 640 20 630 20 656C20 740 60 760 60 854",
  dots: [
    [20, 56],
    [20, 256],
    [20, 456],
    [20, 656],
  ],
};
const lines = [
  { ...wide, className: "wide" },
  { ...narrow, className: "narrow" },
];

/** One line that draws itself through the four steps while the page scrolls. */
export function Thread({ steps }: { steps: Step[] }) {
  const box = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.setProperty("--drawn", "1");
      el.dataset.reached = "4";
      return;
    }
    let frame = 0;
    let last = 0;
    let at = 0;
    let to = 0;
    let line: { svg: SVGSVGElement; path: SVGPathElement; tip: SVGGElement } | null = null;
    let low: number[] = [];
    let marks: number[] = [];
    let total = 0;

    /** Notes how low the line has been at every hundredth, and where along it the dots are. */
    const measure = () => {
      const svg = [...el.querySelectorAll<SVGSVGElement>("svg")].find((n) => n.clientHeight > 0);
      const path = svg?.querySelector<SVGPathElement>("[data-line]");
      const tip = svg?.querySelector<SVGGElement>("[data-tip]");
      if (!svg || !path || !tip) return;
      if (line?.svg !== svg) {
        line = { svg, path, tip };
        total = path.getTotalLength();
        const points = Array.from({ length: 401 }, (_, i) =>
          path.getPointAtLength((total * i) / 400),
        );
        let deepest = 0;
        low = points.map((p) => {
          deepest = Math.max(deepest, p.y);
          return deepest;
        });
        marks = [...svg.querySelectorAll<SVGCircleElement>("[data-dot]")].map((c) => {
          const [x, y] = [c.cx.baseVal.value, c.cy.baseVal.value];
          let best = 0;
          points.forEach((p, i) => {
            if (Math.hypot(p.x - x, p.y - y) < Math.hypot(points[best].x - x, points[best].y - y))
              best = i;
          });
          return best / 400;
        });
      }
      aim();
    };
    const aim = () => {
      if (!line) return;
      const r = line.svg.getBoundingClientRect();
      const y = ((innerHeight * 0.64 - r.top) / r.height) * line.svg.viewBox.baseVal.height;
      let i = low.findIndex((v) => v > y);
      if (i < 0) i = 400;
      to = i / 400;
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    };
    const draw = (now: number) => {
      const dt = Math.min(now - last, 50);
      last = now;
      at += (to - at) * (1 - Math.exp(-dt / 170));
      if (Math.abs(to - at) < 0.0004) at = to;
      el.style.setProperty("--drawn", at.toFixed(4));
      el.dataset.reached = `${marks.filter((m) => at >= m - 0.002).length}`;
      if (line) {
        const p = line.path.getPointAtLength(total * at);
        line.tip.setAttribute("transform", `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)})`);
      }
      frame = at === to ? 0 : requestAnimationFrame(draw);
    };
    measure();
    addEventListener("scroll", aim, { passive: true });
    addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", aim);
      removeEventListener("resize", measure);
    };
  }, []);

  return (
    <section ref={box} className={s.thread} aria-labelledby="thread-title" data-reached="0">
      <h2 id="thread-title" className={s.how}>
        how an evening is made
      </h2>
      {lines.map((l) => (
        <svg
          key={l.className}
          viewBox={`0 0 ${l.w} ${l.h}`}
          className={s[l.className]}
          aria-hidden="true"
        >
          <path d={l.d} className={s.track} />
          <path d={l.d} pathLength={1} className={s.drawn} data-line="" />
          {l.dots.map(([x, y], i) => (
            <circle key={y} cx={x} cy={y} r={5} className={s.dot} data-dot={i} />
          ))}
          <g
            data-tip=""
            className={s.tip}
            transform={`translate(${l.d.slice(1, 8).split(/[VC]/)[0]})`}
          >
            <circle r={26} />
            <circle r={3.6} />
          </g>
        </svg>
      ))}
      <ol>
        {steps.map((step, i) => (
          <li key={step.name} style={{ "--n": i } as CSSProperties} data-step={i}>
            <h3>{step.name}</h3>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
