"use client";

import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import { pounds, SKEWERS, type Skewer } from "./food";
import s from "./kebab-grill.module.css";

/** One skewer of food: a strip of both sides slides under a fixed outline and fixed light. */
export function Food({ of }: { of: Skewer }) {
  return (
    <span
      className={s.food}
      style={{ "--strip": of.strip, "--mask": of.mask, "--shade": of.shade } as CSSProperties}
    >
      <span className={s.strip} data-strip="" />
      <span className={s.shade} />
    </span>
  );
}

type Roll = { at: number; speed: number; to: number };

export function Mangal() {
  const box = useRef<HTMLDivElement>(null);
  const rolls = useRef<Roll[]>(SKEWERS.map(() => ({ at: 0, speed: 0, to: 0 })));
  const frame = useRef(0);
  const cool = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [hot, setHot] = useState(-1);
  const [told, setTold] = useState(-1);

  const draw = useCallback((i: number, at: number) => {
    const el = box.current?.querySelectorAll<HTMLElement>("[data-skewer]")[i];
    const strip = el?.querySelector<HTMLElement>("[data-strip]");
    const blade = el?.querySelector<HTMLElement>("[data-blade]");
    if (!el || !strip || !blade) return;
    const lift = Math.abs(Math.sin(at * Math.PI));
    strip.style.transform = `translate3d(${-(((at % 2) + 2) % 2) * 33.3333}%, 0, 0)`;
    blade.style.transform = `scaleX(${Math.max(0.16, Math.abs(Math.cos(at * Math.PI)))})`;
    el.style.transform = `translate3d(0, ${-lift * 1.6}%, 0) scale(${1 + lift * 0.07})`;
  }, []);

  const run = useCallback(() => {
    if (frame.current) return;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      let busy = false;
      rolls.current.forEach((r, i) => {
        if (r.at === r.to && r.speed === 0) return;
        // two half steps keep the spring steady on slow screens
        for (let n = 0; n < 2; n++) {
          r.speed += ((r.to - r.at) * 88 - r.speed * 14.5) * (dt / 2);
          r.at += r.speed * (dt / 2);
        }
        if (Math.abs(r.to - r.at) < 0.002 && Math.abs(r.speed) < 0.02) {
          r.to %= 2;
          r.at = r.to;
          r.speed = 0;
        } else busy = true;
        draw(i, r.at);
      });
      frame.current = busy ? requestAnimationFrame(tick) : 0;
    };
    frame.current = requestAnimationFrame(tick);
  }, [draw]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const eye = new IntersectionObserver(([e]) => {
      el.dataset.live = String(e.isIntersecting);
    });
    eye.observe(el);
    return () => {
      eye.disconnect();
      cancelAnimationFrame(frame.current);
      frame.current = 0;
      clearTimeout(cool.current);
    };
  }, []);

  const warm = (i: number, stay: boolean) => {
    clearTimeout(cool.current);
    setHot(i);
    setTold(i);
    if (!stay) cool.current = setTimeout(() => setHot(-1), 2200);
  };
  const leave = () => {
    clearTimeout(cool.current);
    cool.current = setTimeout(() => setHot(-1), 350);
  };
  const turn = (i: number, stay: boolean) => {
    warm(i, stay);
    const r = rolls.current[i];
    // a second tap while it is still rolling adds one more turn, never a queue
    r.to = Math.min(r.to + 1, Math.floor(r.at) + 2);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      r.to %= 2;
      r.at = r.to;
      r.speed = 0;
      draw(i, r.at);
    } else run();
  };

  const about = SKEWERS[told];

  return (
    <>
      <p className={s.told} aria-live="polite">
        {about ? (
          <>
            <b>
              {about.name}, {about.grams} g.
            </b>{" "}
            {about.note}
          </>
        ) : (
          <>
            <b>Six skewers, one long fire.</b> Sit down or take away, at 41 Station Parade,
            Marlbridge. Touch a skewer to turn it.
          </>
        )}
      </p>
      <div className={s.mangal} ref={box} data-live="false">
        <div className={s.bed} aria-hidden="true">
          <span className={s.flickerA} />
          <span className={s.flickerB} />
          <div className={s.spots}>
            {SKEWERS.map((k, i) => (
              <span
                key={k.id}
                className={s.spot}
                data-hot={hot === i}
                style={{ "--i": i } as CSSProperties}
              />
            ))}
          </div>
        </div>
        <span className={s.railTop} aria-hidden="true" />
        <span className={s.railLow} aria-hidden="true" />
        <ul className={s.skewers}>
          {SKEWERS.map((k, i) => (
            <li key={k.id}>
              <button
                type="button"
                aria-label={`Turn the ${k.name} skewer, ${pounds(k.pence)}`}
                onPointerEnter={(e) => e.pointerType === "mouse" && turn(i, true)}
                onPointerLeave={(e) => e.pointerType === "mouse" && leave()}
                onFocus={(e) => e.currentTarget.matches(":focus-visible") && warm(i, true)}
                onBlur={leave}
                onClick={(e) =>
                  turn(i, e.currentTarget.matches(":hover") && matchMedia("(hover: hover)").matches)
                }
              >
                <span className={s.skewer} data-skewer="">
                  <span className={s.blade} data-blade="">
                    <i />
                  </span>
                  <Food of={k} />
                </span>
                <span className={s.label}>
                  <span>{k.short}</span>
                  <b>{pounds(k.pence)}</b>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
