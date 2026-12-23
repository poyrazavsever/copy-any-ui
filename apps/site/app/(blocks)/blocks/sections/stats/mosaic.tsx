"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import s from "./stats.module.css";

export type Tile = {
  area: "a" | "b" | "c" | "d" | "e";
  value: string;
  unit?: string;
  label: string;
};

const digits = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

/** One odometer wheel: two full turns of digits, then the turn that stops on the value. */
function Wheel({ digit, order }: { digit: number; order: number }) {
  return (
    <span className={s.wheel} data-one={digit === 1 || undefined}>
      <span className={s.strip} style={{ "--stop": 20 + digit, "--order": order } as CSSProperties}>
        {["first", "second", "third"].map((turn) =>
          digits.map((d) => <span key={`${turn}-${d}`}>{d}</span>),
        )}
      </span>
    </span>
  );
}

/** Rolls every wheel of a tile from zero. Runs on the compositor and leaves the final value behind. */
function roll(tile: Element, wait: number) {
  for (const strip of tile.querySelectorAll<HTMLElement>(`.${s.strip}`)) {
    const order = Number(strip.style.getPropertyValue("--order"));
    for (const a of strip.getAnimations()) a.cancel();
    strip.animate([{ transform: "translateY(0)" }, {}], {
      duration: 1300 + order * 170,
      delay: wait,
      easing: "cubic-bezier(0.16, 0.84, 0.24, 1)",
      fill: "backwards",
    });
  }
}

export function Mosaic({ tiles }: { tiles: Tile[] }) {
  const grid = useRef<HTMLUListElement>(null);
  const [on, setOn] = useState(false);
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    const el = grid.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setOn(true);
        if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
          [...el.children].forEach((tile, i) => {
            roll(tile, 250 + i * 90);
          });
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <ul ref={grid} className={s.grid} data-on={on || undefined}>
      {tiles.map((t) => {
        const chars = [...t.value];
        return (
          <li
            key={t.area}
            className={s.tile}
            data-area={t.area}
            onPointerEnter={(e) => {
              // Rolls again under the cursor, unless it is still rolling.
              const strips = [...e.currentTarget.querySelectorAll(`.${s.strip}`)];
              const busy = strips.some((x) => x.getAnimations().length > 0);
              if (on && !busy && !still()) roll(e.currentTarget, 0);
            }}
          >
            <p className={s.value}>
              <span className={s.srOnly}>{t.value}</span>
              <span className={s.number} aria-hidden="true">
                {chars.map((c, i) => {
                  // The position is the identity here: a figure never reorders its digits.
                  const key = `${t.area}-${i}`;
                  return /\d/.test(c) ? (
                    <Wheel key={key} digit={Number(c)} order={i} />
                  ) : (
                    <span key={key} className={s.sign}>
                      {c}
                    </span>
                  );
                })}
              </span>
            </p>
            <p className={s.label}>
              {t.unit && <strong>{t.unit} </strong>}
              {t.label}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
