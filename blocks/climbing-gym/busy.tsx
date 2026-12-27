"use client";

import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import { type Ends, poseOf, standing } from "./body";
import s from "./climbing-gym.module.css";
import { Figure, paintFigure } from "./figure";
import { clock, DAYS, FIRST_HOUR, HOURS, peopleAt, ROOM } from "./hours";

const list = Array.from({ length: HOURS }, (_, i) => FIRST_HOUR + i);
const share = (day: number, hour: number) => (peopleAt(day, hour) ?? 0) / ROOM;

/** The figure from the wall, standing; lift 0 to 1 throws the arms up, dip bends the knees. */
function stand(lift: number, dip: number) {
  const { body, ends } = standing(120, 340);
  body.hip.y += dip;
  body.chest.y += dip * 1.1;
  const moved = ends.map((e, limb) => {
    const side = limb % 2 ? 1 : -1;
    return limb < 2
      ? { x: e.x + side * (26 * lift + dip * 0.4), y: e.y - 120 * lift + dip * 0.6 }
      : { x: e.x + side * 6 * lift, y: e.y - 30 * lift };
  }) as Ends;
  return poseOf(body, moved, 1);
}

const still = stand(0, 0);

const remark = (people: number) => {
  if (people < 20) return "You can hear the kettle.";
  if (people < 45) return "Room on every wall.";
  if (people < 66) return "Friendly queues at the easy ones.";
  return "Lively. Bring patience or a friend.";
};

export function Busy() {
  const [day, setDay] = useState(2);
  const [hour, setHour] = useState(19);
  const plot = useRef<HTMLDivElement>(null);
  const walker = useRef<HTMLDivElement>(null);
  const figure = useRef<SVGGElement>(null);
  const spot = useRef<{ x: number; y: number } | null>(null);
  const frame = useRef(0);

  /** Where the feet belong, in pixels of the plot. */
  const target = useCallback(() => {
    const box = plot.current;
    if (!box) return { x: 0, y: 0 };
    return {
      x: ((hour - FIRST_HOUR + 0.5) / HOURS) * box.clientWidth,
      y: (1 - share(day, hour)) * box.clientHeight,
    };
  }, [day, hour]);

  useEffect(() => {
    const put = (p: { x: number; y: number }) => {
      spot.current = p;
      if (walker.current) walker.current.style.transform = `translate(${p.x}px, ${p.y}px)`;
    };
    const paint = (lift: number, dip: number) =>
      figure.current && paintFigure(figure.current, stand(lift, dip));
    const from = spot.current;
    const to = target();
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!from || calm) {
      put(to);
      paint(0, 0);
    } else {
      const far = Math.hypot(to.x - from.x, to.y - from.y);
      const time = Math.min(620, 320 + far * 0.5);
      const high = 26 + far * 0.16;
      let start = 0;
      const tick = (now: number) => {
        start ||= now;
        const t = Math.min(1, (now - start) / time);
        const after = Math.min(1, Math.max(0, now - start - time) / 260);
        const up = Math.sin(Math.PI * t);
        put({
          x: from.x + (to.x - from.x) * t,
          y: from.y + (to.y - from.y) * t - up * high,
        });
        paint(up * 0.95, t < 1 ? 0 : Math.sin(Math.PI * after ** 0.6) * 38);
        if (after < 1) frame.current = requestAnimationFrame(tick);
      };
      frame.current = requestAnimationFrame(tick);
    }
    const fit = new ResizeObserver(() => {
      const box = target();
      if (spot.current && Math.abs(spot.current.x - box.x) > 0.5 && !from) put(box);
    });
    if (plot.current) fit.observe(plot.current);
    return () => {
      cancelAnimationFrame(frame.current);
      fit.disconnect();
    };
  }, [target]);

  // a new size of the window moves the bars, so the figure goes with them
  useEffect(() => {
    const moved = () => {
      cancelAnimationFrame(frame.current);
      const p = target();
      spot.current = p;
      if (walker.current) walker.current.style.transform = `translate(${p.x}px, ${p.y}px)`;
      if (figure.current) paintFigure(figure.current, still);
    };
    window.addEventListener("resize", moved);
    return () => window.removeEventListener("resize", moved);
  }, [target]);

  const choose = (next: number, on = day) =>
    setHour(Math.max(DAYS[on].open, Math.min(DAYS[on].close - 1, next)));

  const read = (e: React.PointerEvent) => {
    const box = plot.current?.getBoundingClientRect();
    if (box) choose(FIRST_HOUR + Math.floor(((e.clientX - box.left) / box.width) * HOURS));
  };

  const people = peopleAt(day, hour) ?? 0;
  return (
    <section className={s.busy} aria-labelledby="busy-title">
      <div className={s.busyHead}>
        <h2 id="busy-title">When is it quiet?</h2>
        <div className={s.busyNow} aria-live="polite">
          <strong>{people}</strong>
          <p>
            of {ROOM} people, {DAYS[day].name} at {clock(hour)}
            <br />
            <span>{remark(people)}</span>
          </p>
        </div>
      </div>
      <div
        className={s.plot}
        ref={plot}
        role="slider"
        tabIndex={0}
        aria-label="Hour of the day"
        aria-valuemin={DAYS[day].open}
        aria-valuemax={DAYS[day].close - 1}
        aria-valuenow={hour}
        aria-valuetext={`${clock(hour)}, ${people} people`}
        onKeyDown={(e) => {
          const step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
          if (step) choose(hour + step);
          else if (e.key === "Home") choose(0);
          else if (e.key === "End") choose(23);
          else return;
          e.preventDefault();
        }}
        onPointerDown={(e) => {
          if (e.pointerType === "mouse") e.currentTarget.setPointerCapture(e.pointerId);
          read(e);
        }}
        onPointerMove={(e) => e.buttons && read(e)}
      >
        {list.map((h) => (
          <span
            key={h}
            data-on={h === hour ? "" : undefined}
            style={{ "--share": share(day, h) } as CSSProperties}
          />
        ))}
        <div className={s.walker} ref={walker} aria-hidden="true">
          <svg viewBox="0 0 240 344" aria-hidden="true">
            <g ref={figure}>
              <Figure pose={still} />
            </g>
          </svg>
        </div>
      </div>
      <div className={s.plotHours} aria-hidden="true">
        {[7, 11, 15, 19].map((h) => (
          <span key={h}>{clock(h)}</span>
        ))}
      </div>
      <fieldset className={s.days}>
        <legend className={s.hiddenText}>Day of the week</legend>
        {DAYS.map((one, i) => (
          <button
            key={one.name}
            type="button"
            aria-pressed={i === day}
            aria-label={one.name}
            onClick={() => {
              setDay(i);
              choose(hour, i);
            }}
          >
            {one.short}
          </button>
        ))}
      </fieldset>
    </section>
  );
}
