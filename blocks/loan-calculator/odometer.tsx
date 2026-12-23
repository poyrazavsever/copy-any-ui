"use client";

import { useEffect, useRef, useState } from "react";
import s from "./loan-calculator.module.css";

const strip = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];
const mod = (n: number) => ((n % 10) + 10) % 10;
const digitAt = (value: number, place: number) => Math.floor(value / 10 ** place) % 10;
const shift = (position: number) => `translateY(${(-mod(position) / strip.length) * 100}%)`;

type Wheel = { at: number; to: number; speed: number };

/**
 * Mechanical counter. Every digit is a wheel on its own spring that always turns the way the value
 * moves, so it can be interrupted at any point. `value` is a whole number.
 */
export function Odometer({ value, places }: { value: number; places: number }) {
  // Wheels are moved by hand after the first paint, so React must never rewrite their transform.
  const [first] = useState(value);
  const strips = useRef<(HTMLSpanElement | null)[]>([]);
  const wheels = useRef<Wheel[]>([]);
  const last = useRef(value);
  const frame = useRef(0);

  useEffect(() => {
    if (wheels.current.length === 0)
      wheels.current = Array.from({ length: places }, (_, i) => {
        const d = digitAt(last.current, i);
        return { at: d, to: d, speed: 0 };
      });
    const up = value >= last.current;
    last.current = value;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    wheels.current.forEach((w, i) => {
      const digit = digitAt(value, i);
      w.to += up ? mod(digit - w.to) : -mod(w.to - digit);
      // Never more than one turn behind, or a fast drag would leave the small digits spinning.
      while (w.to - w.at > 10) w.to -= 10;
      while (w.to - w.at < -10) w.to += 10;
      if (still) {
        w.at = w.to;
        w.speed = 0;
      }
    });

    const paint = () => {
      wheels.current.forEach((w, i) => {
        const el = strips.current[i];
        if (el) el.style.transform = shift(w.at);
      });
    };
    if (still) return paint();

    let before = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - before) / 1000);
      before = now;
      let busy = false;
      wheels.current.forEach((w, i) => {
        const stiffness = 210 - i * 18;
        for (let n = 0; n < 2; n++) {
          w.speed += ((w.to - w.at) * stiffness - w.speed * 1.62 * Math.sqrt(stiffness)) * (dt / 2);
          w.at += w.speed * (dt / 2);
        }
        if (Math.abs(w.to - w.at) < 0.002 && Math.abs(w.speed) < 0.02) {
          w.at = w.to;
          w.speed = 0;
        } else busy = true;
      });
      paint();
      if (busy) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);
  }, [value, places]);

  const shown = String(value).length;

  return (
    <span className={s.counter} aria-hidden="true">
      {Array.from({ length: places }, (_, n) => {
        const place = places - 1 - n;
        return (
          <span key={place} className={s.slot} data-on={place < shown || undefined}>
            <span className={s.cell}>
              <span className={s.window}>
                <span
                  ref={(el) => {
                    strips.current[place] = el;
                  }}
                  className={s.strip}
                  style={{ transform: shift(digitAt(first, place)) }}
                >
                  {strip.map((d, i) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: the strip never changes
                    <span key={i}>{d}</span>
                  ))}
                </span>
              </span>
              {place > 0 && place % 3 === 0 && <span>,</span>}
            </span>
          </span>
        );
      })}
    </span>
  );
}
