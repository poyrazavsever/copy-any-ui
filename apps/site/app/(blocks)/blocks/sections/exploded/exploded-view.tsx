"use client";

import { type ReactNode, useLayoutEffect, useRef } from "react";
import s from "./exploded.module.css";
import { labels, Paint, parts } from "./lantern";

/** How far the lantern stands open before any scrolling. */
const REST = 0.42;
const NARROW = 700;

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (t: number) => 1 - (1 - t) ** 3;

export function ExplodedView({ children }: { children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const model = useRef<SVGGElement>(null);
  const partEls = useRef(new Map<string, SVGGElement>());
  const lineEls = useRef<(SVGPathElement | null)[]>([]);
  const dotEls = useRef<(SVGCircleElement | null)[]>([]);
  const textEls = useRef<(HTMLLIElement | null)[]>([]);

  useLayoutEffect(() => {
    const box = track.current;
    const view = stage.current;
    if (!box || !view) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let open = reduced ? 1 : 0;
    let speed = 0;
    let raf = 0;
    let last = 0;
    let fit = { x: 0, y: 0, k: 1, elbow: 0, end: 0, rise: 0 };

    const draw = () => {
      const { x, y, k, elbow, end, rise } = fit;
      const heights = new Map<string, number>();
      for (const part of parts) {
        const h = mix(part.shut, part.open, open);
        heights.set(part.id, h);
        partEls.current.get(part.id)?.setAttribute("transform", `translate(0 ${h.toFixed(2)})`);
      }
      labels.forEach((label, i) => {
        const px = x + label.x * k;
        const py = y + ((heights.get(label.part) ?? 0) + label.y) * k;
        const t = clamp((open - label.from) / 0.12, 0, 1);
        const line = lineEls.current[i];
        const text = textEls.current[i];
        line?.setAttribute(
          "d",
          `M${px.toFixed(1)} ${py.toFixed(1)}L${(x + elbow).toFixed(1)} ${(py - rise).toFixed(1)}H${(x + end).toFixed(1)}`,
        );
        line?.setAttribute("stroke-dashoffset", (1 - easeOut(t)).toFixed(3));
        dotEls.current[i]?.setAttribute(
          "transform",
          `translate(${px.toFixed(1)} ${py.toFixed(1)}) scale(${easeOut(clamp(t * 4, 0, 1))})`,
        );
        if (text) {
          const shown = easeOut(clamp((t - 0.55) / 0.45, 0, 1));
          text.style.transform = `translate(${(x + end + 8 - (1 - shown) * 8).toFixed(1)}px, ${(py - rise).toFixed(1)}px)`;
          text.style.opacity = shown.toFixed(3);
        }
      });
    };

    const goal = () => {
      if (reduced) return 1;
      const room = box.offsetHeight - view.offsetHeight;
      const done = room > 0 ? clamp(-box.getBoundingClientRect().top / (room * 0.92), 0, 1) : 0;
      return mix(REST, 1, done);
    };

    const loop = (now: number) => {
      const steps = 4;
      const dt = Math.min(0.04, (now - last) / 1000) / steps;
      last = now;
      const to = goal();
      for (let i = 0; i < steps; i++) {
        speed += ((to - open) * 70 - speed * 16) * dt;
        open += speed * dt;
      }
      draw();
      const calm = Math.abs(to - open) < 0.0002 && Math.abs(speed) < 0.001;
      raf = calm ? 0 : requestAnimationFrame(loop);
    };
    const wake = () => {
      if (raf || reduced) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };

    const measure = () => {
      const w = view.offsetWidth;
      const h = view.offsetHeight;
      if (w < NARROW) {
        const top = 176;
        const k = Math.min((h - top - 24) / 1076, w / 640);
        fit = { x: 215 * k + 10, y: top, k, elbow: 232 * k, end: 243 * k, rise: 22 };
      } else {
        const k = Math.min((h - 44) / 1076, w / 1240);
        fit = { x: w * 0.56, y: 18, k, elbow: 288 * k, end: 344 * k, rise: 52 * k };
      }
      model.current?.setAttribute("transform", `translate(${fit.x} ${fit.y}) scale(${fit.k})`);
      draw();
      view.dataset.ready = "true";
    };

    measure();
    wake();
    const ro = new ResizeObserver(() => {
      measure();
      wake();
    });
    ro.observe(view);
    addEventListener("scroll", wake, { passive: true });
    return () => {
      ro.disconnect();
      removeEventListener("scroll", wake);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={track} className={s.track}>
      <div ref={stage} className={s.stage}>
        {children}
        <svg
          className={s.drawing}
          role="img"
          aria-label="Line drawing of a camping lantern with its parts lifted apart along one axis"
        >
          <Paint />
          <g ref={model}>
            <path d="M0 -10V1086" className={s.axis} />
            {parts.map(({ id, shut, art }) => (
              <g
                key={id}
                ref={(el) => {
                  if (el) partEls.current.set(id, el);
                }}
                transform={`translate(0 ${shut})`}
              >
                {art}
              </g>
            ))}
            <path d="M0 -10V1086" className={s.axisFront} />
          </g>
          {labels.map(({ text }, i) => (
            <g key={text}>
              <path
                ref={(el) => {
                  lineEls.current[i] = el;
                }}
                pathLength={1}
                strokeDasharray="1 1"
                strokeDashoffset={1}
                className={s.leader}
              />
              <circle
                ref={(el) => {
                  dotEls.current[i] = el;
                }}
                r="2"
                className={s.dot}
              />
            </g>
          ))}
        </svg>
        <ul className={s.labels}>
          {labels.map(({ text }, i) => (
            <li
              key={text}
              ref={(el) => {
                textEls.current[i] = el;
              }}
            >
              {text}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
