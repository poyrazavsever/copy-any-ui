"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import s from "./dash-focus.module.css";
import { long } from "./plan";
import { calm, fit, Water } from "./water";

/** The week as one glass: what the timer drains arrives here, thesis below, radio play on top. */
export function Vessel({
  thesis,
  radio,
  planned,
}: {
  thesis: number;
  radio: number;
  planned: number;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pour = useRef((_low: number, _high: number) => {});
  const [low, high] = [thesis / planned, (thesis + radio) / planned];

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const css = getComputedStyle(el);
    const [clay, foam] = ["--sec-clay", "--sec-foam"].map((n) => css.getPropertyValue(n));
    const still = calm();
    const [under, over] = [new Water(), new Water()];
    let [frame, last, seen, first] = [0, 0, true, true];

    const show = () => {
      const pen = fit(el);
      if (!pen) return;
      const { c, w, h } = pen;
      c.fillStyle = foam;
      over.trace(c, w, h);
      c.fill();
      c.fillStyle = clay;
      under.trace(c, w, h);
      c.fill();
    };
    const step = (now: number) => {
      const dt = Math.min(0.033, (now - (last || now - 16)) / 1000);
      last = now;
      const busy = [under.step(dt, 3.2), over.step(dt, 3.2)].some(Boolean);
      show();
      frame = busy && seen && !document.hidden ? requestAnimationFrame(step) : 0;
      if (!frame) last = 0;
    };
    const wake = () => {
      if (!frame && seen && !document.hidden && !still) frame = requestAnimationFrame(step);
    };
    pour.current = (a, b) => {
      const by = [a - under.goal, b - a - (over.goal - under.goal)];
      under.goal = a;
      over.goal = b;
      if (first || still) {
        first = false;
        under.rest();
        over.rest();
        return show();
      }
      // The stream lands left of the middle.
      if (Math.abs(by[0]) > 0.0001) under.poke(0.3, 3 + Math.min(16, Math.abs(by[0]) * 160));
      if (Math.abs(by[0]) + Math.abs(by[1]) > 0.0001)
        over.poke(0.3, 3 + Math.min(16, Math.abs(by[1]) * 160));
      wake();
    };
    const stir = (e: PointerEvent) => {
      const x = e.offsetX / el.clientWidth;
      const force = Math.max(-2.5, Math.min(2.5, e.movementY * 0.4 + Math.abs(e.movementX) * 0.15));
      under.poke(x, force);
      over.poke(x, force);
      wake();
    };
    const size = new ResizeObserver(() => !frame && show());
    size.observe(el);
    const eye = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      wake();
    });
    eye.observe(el);
    el.addEventListener("pointermove", stir);
    document.addEventListener("visibilitychange", wake);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      eye.disconnect();
      el.removeEventListener("pointermove", stir);
      document.removeEventListener("visibilitychange", wake);
    };
  }, []);

  useEffect(() => pour.current(low, high), [low, high]);

  return (
    <div className={s.vessel} style={{ "--low": low, "--high": high } as CSSProperties}>
      <canvas ref={canvas} />
      <p>
        <span>Radio play</span>
        <b>{long(radio)}</b>
      </p>
      <p>
        <span>Thesis</span>
        <b>{long(thesis)}</b>
      </p>
    </div>
  );
}
