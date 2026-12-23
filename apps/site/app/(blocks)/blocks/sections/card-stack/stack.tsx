"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import s from "./card-stack.module.css";

export type Service = { title: [string, string]; parts: string[]; text: string };

/** The first card starts behind the second one, so the stack is there before any scroll. */
const FIRST = 1;

/** Each card rests for a moment before the next one moves over it. */
function settle(p: number) {
  const whole = Math.floor(p);
  const t = Math.min(1, Math.max(0, (p - whole - 0.12) / 0.76));
  return whole + t * t * (3 - 2 * t);
}

export function Stack({ services, children }: { services: Service[]; children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const lifted = useRef<{ index: number; from: number } | null>(null);
  const wake = useRef(() => {});
  const [active, setActive] = useState(FIRST);
  const last = services.length - 1;

  useEffect(() => {
    const el = track.current;
    const stage = view.current;
    if (!el || !stage || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let before = 0;
    let shown = FIRST;
    let seen = true;

    const goal = () => {
      if (lifted.current) {
        if (Math.abs(scrollY - lifted.current.from) < 8) return lifted.current.index;
        lifted.current = null;
      }
      const box = el.getBoundingClientRect();
      const run = box.height - stage.offsetHeight;
      const p = Math.min(1, Math.max(0, -box.top / run));
      return settle(FIRST + p * (last - FIRST));
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - before) / 1000);
      before = now;
      const to = goal();
      // A short follow keeps wheel steps smooth and lets a pressed card travel on its own.
      shown += (to - shown) * (1 - Math.exp(-dt * (lifted.current ? 7 : 13)));
      if (Math.abs(to - shown) < 0.0006) shown = to;
      stage.style.setProperty("--p", shown.toFixed(4));
      setActive(Math.round(shown));
      frame = shown !== to && seen ? requestAnimationFrame(tick) : 0;
    };
    const start = () => {
      if (frame) return;
      before = performance.now();
      frame = requestAnimationFrame(tick);
    };
    wake.current = start;

    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) start();
    });
    io.observe(el);
    addEventListener("scroll", start, { passive: true });
    addEventListener("resize", start);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      removeEventListener("scroll", start);
      removeEventListener("resize", start);
    };
  }, [last]);

  const open = (i: number) => {
    const el = track.current;
    const stage = view.current;
    if (!el || !stage || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (i < FIRST) {
      // The first card has no scroll position of its own: the others make way until the next scroll.
      lifted.current = { index: i, from: scrollY };
      wake.current();
      return;
    }
    lifted.current = null;
    const top = el.getBoundingClientRect().top + scrollY;
    const run = el.offsetHeight - stage.offsetHeight;
    scrollTo({ top: top + (run * (i - FIRST)) / (last - FIRST), behavior: "smooth" });
    wake.current();
  };

  return (
    <div ref={track} className={s.track} style={{ "--steps": last - FIRST } as CSSProperties}>
      <div ref={view} className={s.view}>
        {children}
        <ol className={s.cards}>
          {services.map((service, i) => (
            <li
              key={service.title[0]}
              className={s.card}
              data-tone={i}
              data-active={i === active || undefined}
              style={{ "--i": i } as CSSProperties}
            >
              <h3 className={s.name}>
                <button
                  type="button"
                  aria-current={i === active || undefined}
                  onClick={() => i !== active && open(i)}
                  onFocus={(e) => {
                    if (i !== active && e.currentTarget.matches(":focus-visible")) open(i);
                  }}
                >
                  <span>{service.title[0]} </span>
                  <span>{service.title[1]}</span>
                </button>
              </h3>
              <div className={s.body}>
                <p className={s.text}>{service.text}</p>
                <ul className={s.parts}>
                  {service.parts.map((part) => (
                    <li key={part}>{part}</li>
                  ))}
                </ul>
              </div>
              <span className={s.shade} aria-hidden="true" />
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
