"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { type KeyboardEvent, useCallback, useEffect, useRef } from "react";
import s from "./car-hire.module.css";
import { CarView } from "./car-view";
import { addDays, cars, type PlaceId, places, seasonOf, weekday } from "./fleet";
import { FIRST, LAST, LONGEST, useHire } from "./hire";

/** The road: one car at a time drives in, the wheels turn exactly as far as the car travels. */
export function Road() {
  const hire = useHire();
  const { car, setCar } = hire;
  const road = useRef<HTMLDivElement>(null);
  const before = useRef(car.id);
  const way = useRef(1);
  const runs = useRef<Animation[]>([]);
  const touch = useRef<number | null>(null);

  const go = useCallback(
    (step: number) => {
      way.current = step;
      const i = cars.findIndex((c) => c.id === car.id);
      const next = cars[(i + step + cars.length) % cars.length];
      if (next) setCar(next.id);
    },
    [car.id, setCar],
  );

  useEffect(() => {
    const el = road.current;
    const old = before.current;
    before.current = car.id;
    if (!el || old === car.id) return;
    for (const run of runs.current) run.cancel();
    runs.current = [];
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const dir = way.current;
    way.current = 1;
    const drive = (id: string, leaving: boolean) => {
      const box = el.querySelector<HTMLElement>(`[data-car="${id}"]`);
      if (!box) return;
      const far = (el.clientWidth + box.clientWidth) / 2 + 40;
      const scale = box.clientWidth / 560;
      const a = leaving ? 0 : -far * dir;
      const b = leaving ? far * dir : 0;
      const time: KeyframeAnimationOptions = {
        duration: leaving ? 620 : 1050,
        delay: leaving ? 0 : 260,
        easing: leaving ? "cubic-bezier(0.5, 0, 0.9, 0.6)" : "cubic-bezier(0.12, 0.6, 0.2, 1)",
        fill: "backwards",
      };
      runs.current.push(
        box.animate(
          [
            { transform: `translateX(${a}px)`, visibility: "visible" },
            { transform: `translateX(${b}px)`, visibility: "visible" },
          ],
          time,
        ),
      );
      for (const wheel of box.querySelectorAll<SVGGElement>("[data-wheel]")) {
        const turn = (px: number) => (px / (Number(wheel.dataset.wheel) * scale)) * (180 / Math.PI);
        runs.current.push(
          wheel.animate(
            [{ transform: `rotate(${turn(a)}deg)` }, { transform: `rotate(${turn(b)}deg)` }],
            time,
          ),
        );
      }
    };
    drive(old, true);
    drive(car.id, false);
  }, [car.id]);

  const keys = (e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    go(e.key === "ArrowRight" ? 1 : -1);
  };

  const season = seasonOf(Number(hire.from.slice(5, 7)) - 1);

  return (
    <div className={s.hero}>
      <h1>Pick it up at nine</h1>
      <section
        className={s.road}
        ref={road}
        aria-roledescription="carousel"
        aria-label="Our cars, use the left and right arrow keys"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the carousel answers to the arrow keys
        tabIndex={0}
        onKeyDown={keys}
        onPointerDown={(e) => {
          touch.current = e.clientX;
        }}
        onPointerUp={(e) => {
          const dx = touch.current === null ? 0 : e.clientX - touch.current;
          touch.current = null;
          if (Math.abs(dx) > 40) go(dx > 0 ? 1 : -1);
        }}
        onPointerCancel={() => {
          touch.current = null;
        }}
      >
        {cars.map((c) => (
          <div key={c.id} className={s.lane} data-car={c.id} data-on={c.id === car.id || undefined}>
            <CarView car={c} id="road" />
          </div>
        ))}
        <div className={s.about} aria-live="polite">
          <b>{car.name}</b>
          <span>
            {car.seats}, room for {car.boot}
          </span>
        </div>
        <div className={s.daily}>
          <b>£{car.rate[season]}</b>
          <span>a day</span>
        </div>
        <div className={s.arrows}>
          <button type="button" aria-label="Previous car" onClick={() => go(-1)}>
            <ArrowLeft size={22} />
          </button>
          <button type="button" aria-label="Next car" onClick={() => go(1)}>
            <ArrowRight size={22} />
          </button>
        </div>
      </section>

      <div className={s.row}>
        <label>
          <span>Pick-up place</span>
          <select value={hire.place} onChange={(e) => hire.setPlace(e.target.value as PlaceId)}>
            {places.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>Collect, {weekday(hire.from)} at 9.00</span>
          <input
            type="date"
            value={hire.from}
            min={FIRST}
            max={addDays(LAST, -1)}
            onChange={(e) => hire.setFrom(e.target.value)}
          />
        </label>
        <label>
          <span>Bring back, {weekday(hire.to)} by 9.00</span>
          <input
            type="date"
            value={hire.to}
            min={addDays(hire.from, 1)}
            max={addDays(hire.from, LONGEST)}
            onChange={(e) => hire.setTo(e.target.value)}
          />
        </label>
        <a className={s.see} href="#receipt">
          <span>
            <b>£{hire.total}</b> for {hire.days} {hire.days === 1 ? "day" : "days"}, all in
          </span>
          See the receipt
        </a>
      </div>
    </div>
  );
}
