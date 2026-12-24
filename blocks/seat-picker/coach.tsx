"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import { COACH, LETTERS, ROWS, type SeatLight, sunOn } from "./journey";
import { createScene, type Palette } from "./scene";
import s from "./seat-picker.module.css";

type Props = {
  minute: number;
  leaves: number;
  back: boolean;
  taken: string[];
  light: Record<string, SeatLight>;
  chosen: string[];
  best: string;
  onPick: (seat: string) => void;
  onLook: (seat: string | null) => void;
};

const full = COACH.width + COACH.wall * 2;
const share = (v: number, of: number) => `${((v / of) * 100).toFixed(3)}%`;

export const long = (m: number) =>
  m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60}` : ""}`;

export function Coach(props: Props) {
  const { minute, leaves, back, taken, light, chosen, best, onPick, onLook } = props;
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ReturnType<typeof createScene>>(null);
  const goal = useRef(sunOn(minute, leaves, back));
  const wake = useRef(() => {});

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const css = getComputedStyle(el);
    const palette = Object.fromEntries(
      ["floor", "aisle", "seat", "taken", "trim", "wall"].map((k) => [
        k,
        css.getPropertyValue(`--sec-${k}`).trim(),
      ]),
    ) as Palette;
    const made = createScene(el, palette);
    scene.current = made;
    if (!made) return;

    // The light glides to where the sun should be, also when another train is chosen.
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const now = { ...goal.current };
    let frame = 0;
    const tick = () => {
      const to = goal.current;
      const ease = still.matches ? 1 : 0.24;
      let left = 0;
      for (const k of ["ahead", "right", "high"] as const) {
        const d = to[k] - now[k];
        now[k] += Math.abs(d) < 0.0004 ? d : d * ease;
        left += Math.abs(to[k] - now[k]);
      }
      made.draw(now);
      frame = left ? requestAnimationFrame(tick) : 0;
    };
    wake.current = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const ro = new ResizeObserver(() => made.draw(now));
    ro.observe(el);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame);
      wake.current = () => {};
    };
  }, []);

  const key = taken.join();
  useEffect(() => {
    scene.current?.paint(key.split(","));
    wake.current();
  }, [key]);

  useEffect(() => {
    goal.current = sunOn(minute, leaves, back);
    wake.current();
  }, [minute, leaves, back]);

  return (
    <div className={s.coach}>
      <canvas
        ref={canvas}
        aria-label="The carriage from above, with the sun coming in"
        role="img"
      />
      <fieldset className={s.seats}>
        <legend className={s.srOnly}>Seats, up to four</legend>
        {Array.from({ length: ROWS }, (_, row) =>
          LETTERS.map((letter, lane) => {
            const name = `${row + 1}${letter}`;
            const gone = taken.includes(name);
            const sun = light[name].minutes;
            const place = lane === 0 || lane === 3 ? "window" : "aisle";
            return (
              <button
                key={name}
                type="button"
                className={s.seat}
                disabled={gone}
                aria-pressed={chosen.includes(name)}
                aria-label={`${name}, ${place}, ${gone ? "taken" : `${sun} minutes in the sun`}${name === best ? ", most shade" : ""}`}
                data-best={(name === best && !chosen.length) || undefined}
                style={
                  {
                    "--x": share(COACH.first + row * COACH.pitch, COACH.length),
                    "--y": share(COACH.lanes[lane] - 0.24 + COACH.wall, full),
                    "--l": share(0.84, COACH.length),
                    "--w": share(0.48, full),
                  } as CSSProperties
                }
                onClick={() => onPick(name)}
                onPointerEnter={(e) => e.pointerType === "mouse" && onLook(name)}
                onPointerLeave={() => onLook(null)}
                onFocus={(e) => e.currentTarget.matches(":focus-visible") && onLook(name)}
                onBlur={() => onLook(null)}
              >
                <span>
                  <b>{name}</b>
                  {gone ? "taken" : long(sun)}
                </span>
              </button>
            );
          }),
        )}
      </fieldset>
    </div>
  );
}
