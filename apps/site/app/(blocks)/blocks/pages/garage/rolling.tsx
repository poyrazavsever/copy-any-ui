"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import s from "./garage.module.css";
import { STAR, Wheel } from "./wheel";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => 1 - (1 - t) ** 3;
/** How far a wheel of this size turns, in degrees, for a distance in pixels. */
const turn = (px: number, size: number) => (px / (Math.PI * size)) * 360;

/** Runs `draw(now)` on scroll, resize and while it returns true, and only while `el` is near the screen. */
function onScroll(el: HTMLElement, draw: (now: number) => boolean) {
  let raf = 0;
  let near = true;
  const tick = (now: number) => {
    raf = 0;
    if (draw(now)) kick();
  };
  const kick = () => {
    if (!raf && near) raf = requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver(
    ([e]) => {
      near = e.isIntersecting;
      kick();
    },
    { rootMargin: "30% 0px" },
  );
  io.observe(el);
  addEventListener("scroll", kick, { passive: true });
  addEventListener("resize", kick);
  return () => {
    io.disconnect();
    cancelAnimationFrame(raf);
    removeEventListener("scroll", kick);
    removeEventListener("resize", kick);
  };
}

/** Hero: the wheel rolls in and parks, then rolls on as you scroll. */
export function HeroWheel() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    const spin = el?.querySelector<HTMLElement>("[data-spin]");
    if (!el || !spin || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let t0 = 0;
    let at = 0;
    return onScroll(el.parentElement ?? el, (now) => {
      t0 ||= now;
      const size = el.offsetWidth;
      const enter = clamp((now - t0) / 1700);
      const from = (1 - ease(enter)) * Math.min(innerWidth * 0.6, 900);
      const to = scrollY * 0.42;
      at += (to - at) * 0.16;
      if (Math.abs(to - at) < 0.3) at = to;
      const x = from - at;
      el.style.transform = `translate3d(${x}px,0,0)`;
      spin.style.transform = `rotate(${turn(x, size)}deg)`;
      return enter < 1 || at !== to;
    });
  }, []);
  return <Wheel ref={ref} className={s.heroWheel} />;
}

/** The wheel rolls in, stops, and its five bolts go down in a star while the wrench counts to 110. */
export function Torque({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(5);
  const dial = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const wheel = el?.querySelector<HTMLElement>("[data-roll]");
    const spin = wheel?.querySelector<HTMLElement>("[data-spin]");
    if (!el || !wheel || !spin || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bolts = STAR.map((i) => spin.querySelector<HTMLElement>(`[data-bolt="${i}"]`));
    const lines = [...el.querySelectorAll<SVGLineElement>("line")];
    let p = -1;
    return onScroll(el, () => {
      const box = wheel.parentElement?.getBoundingClientRect();
      if (!box) return false;
      const middle = box.top + box.height / 2;
      const goal = clamp((innerHeight - middle) / (innerHeight * 0.54));
      p = p < 0 ? goal : p + (goal - p) * 0.12;
      if (Math.abs(goal - p) < 0.0008) p = goal;

      const size = wheel.offsetWidth;
      const x = (1 - ease(clamp(p / 0.4))) * (innerWidth - box.left);
      wheel.style.transform = `translate3d(${x}px,0,0)`;
      spin.style.transform = `rotate(${turn(x, size)}deg)`;

      const run = clamp((p - 0.4) / 0.56) * 5;
      bolts.forEach((b, i) => {
        if (!b) return;
        const t = clamp(run - i);
        b.style.opacity = `${clamp(t * 6)}`;
        b.style.transform = `translate(-50%,-50%) rotate(${(1 - ease(t)) * -620}deg) scale(${1 + (1 - ease(t)) * 1.1})`;
      });
      lines.forEach((l, i) => {
        l.style.strokeDashoffset = `${1 - clamp((run - i - 0.55) / 0.45)}`;
      });
      const now = Math.min(5, Math.floor(run + 0.001));
      setStep(now);
      if (dial.current)
        dial.current.textContent = `${Math.round(now === 5 ? 110 : ease(run % 1) * 110)}`;
      return p !== goal;
    });
  }, []);

  const point = (i: number) => {
    const a = ((36 + STAR[i % 5] * 72) * Math.PI) / 180;
    return [50 + 9.67 * 0.726 * Math.cos(a), 50 + 9.67 * 0.726 * Math.sin(a)];
  };

  return (
    <div ref={ref} className={s.torque}>
      <div className={s.torqueText}>
        {children}
        <div className={s.dial} aria-hidden="true">
          <p>
            <span ref={dial}>110</span> Nm
          </p>
          <ol>
            {STAR.map((n, i) => (
              <li key={n} data-on={step > i || undefined}>
                {i + 1}
              </li>
            ))}
          </ol>
        </div>
      </div>
      <div className={s.torqueStage}>
        <div className={s.torqueBack} />
        <div data-roll className={s.torqueWheel}>
          <Wheel lazy />
          <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
            {STAR.map((n, i) => {
              const [x1, y1] = point(i);
              const [x2, y2] = point(i + 1);
              return (
                <line
                  key={n}
                  x1={x1.toFixed(2)}
                  y1={y1.toFixed(2)}
                  x2={x2.toFixed(2)}
                  y2={y2.toFixed(2)}
                  pathLength={1}
                />
              );
            })}
          </svg>
        </div>
      </div>
    </div>
  );
}
