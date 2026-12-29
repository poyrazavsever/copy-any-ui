"use client";

import { ArrowDown } from "lucide-react";
import { type CSSProperties, useEffect, useLayoutEffect, useRef } from "react";
import s from "./car-dealer-used.module.css";
import { CarView } from "./car-view";
import { CARS, ownersText, pounds, title } from "./cars";
import { type Filter, goTo, MAX_BUDGET, matches, NO_FILTER, useYard } from "./yard-context";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const CAR_BOX = 490;

/** The place of a car in its row, counted from the left. The row closes up towards the right. */
function place(index: number, columns: number, filter: Filter) {
  const end = (Math.floor(index / columns) + 1) * columns;
  const ahead = CARS.slice(index + 1, end).filter((c) => matches(c, filter)).length;
  return columns - 1 - ahead;
}

/** Position and speed of one car, in places and places per second. */
type Moving = {
  x: number;
  speed: number;
  delay: number;
  lean: number;
  lane: number;
  turn: number;
  mode: "parked" | "leaving" | "gone";
};

function useDriving(filter: Filter) {
  const list = useRef<HTMLUListElement>(null);
  const cars = useRef<Moving[]>([]);
  const columnsRef = useRef(0);
  const frame = useRef(0);
  const before = useRef(filter);

  useIsoLayoutEffect(() => {
    const ul = list.current;
    if (!ul) return;
    const items = [...ul.children] as HTMLElement[];
    const columns = Number(getComputedStyle(ul).getPropertyValue("--columns")) || 6;
    const rest = (i: number, f: Filter): Moving => ({
      x: place(i, columns, f),
      speed: 0,
      delay: 0,
      lean: 0,
      lane: 0,
      turn: 0,
      mode: matches(CARS[i], f) ? "parked" : "gone",
    });
    if (columnsRef.current !== columns) {
      columnsRef.current = columns;
      cars.current = CARS.map((_, i) => rest(i, before.current));
    }
    if (before.current === filter) return;
    before.current = filter;

    const clear = () => {
      for (const li of items) {
        li.style.transform = "";
        li.style.visibility = "";
        li.style.zIndex = "";
      }
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cars.current = CARS.map((_, i) => rest(i, filter));
      clear();
      return;
    }

    const slot = items[0].offsetWidth;
    const box = ul.getBoundingClientRect();
    const exit = columns + (innerWidth - box.right) / slot + 0.1;
    const entry = -1 - box.left / slot - 0.1;
    let leaving = 0;
    const entering: Record<number, number> = {};
    // From the front of each row to the back: the first in line goes first.
    for (let i = CARS.length - 1; i >= 0; i--) {
      const m = cars.current[i];
      if (!matches(CARS[i], filter)) {
        if (m.mode === "parked") {
          m.mode = "leaving";
          m.delay = 0.05 * leaving++;
        }
      } else if (m.mode === "gone") {
        const row = Math.floor(i / columns);
        entering[row] = (entering[row] ?? 0) + 1;
        Object.assign(m, rest(i, filter));
        m.x = entry - (entering[row] - 1) * 1.05;
      } else {
        m.mode = "parked";
        m.delay = Math.abs(m.speed) > 0.01 ? 0 : 0.28;
      }
    }

    const parts = items.map((li) => ({
      chassis: li.querySelector("[data-chassis]"),
      wheels: [...li.querySelectorAll<SVGGElement>("[data-wheel]")],
    }));
    const targets = CARS.map((_, i) => place(i, columns, filter));

    const draw = () => {
      cars.current.forEach((m, i) => {
        const li = items[i];
        li.style.transform = `translate3d(${m.x * 100}%, ${m.lane * 9}px, 0)`;
        li.style.visibility = m.mode === "gone" ? "hidden" : "visible";
        li.style.zIndex = m.mode === "leaving" ? "2" : "1";
        parts[i].chassis?.setAttribute("transform", `rotate(${m.lean} 0 -30)`);
        for (const w of parts[i].wheels) {
          const degrees = ((m.turn * CAR_BOX) / Number(w.dataset.wheel)) * (180 / Math.PI);
          w.setAttribute("transform", `rotate(${degrees % 360})`);
        }
      });
    };

    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.034, Math.max(0, (now - last) / 1000));
      last = now;
      let busy = false;
      cars.current.forEach((m, i) => {
        if (m.mode === "gone") return;
        if (m.delay > 0) {
          m.delay -= dt;
          busy = true;
          return;
        }
        const was = m.speed;
        if (m.mode === "leaving") {
          m.speed = Math.min(10, m.speed + 8.5 * dt);
          m.lane += (1 - m.lane) * Math.min(1, dt * 7);
          busy = true;
        } else {
          const gap = targets[i] - m.x;
          const far = Math.abs(gap);
          const wish = Math.sign(gap) * Math.min(7, Math.sqrt(14 * far), 6 * far);
          m.speed += Math.max(-16 * dt, Math.min(16 * dt, wish - m.speed));
          m.lane += (0 - m.lane) * Math.min(1, dt * 7);
          if (far < 0.002 && Math.abs(m.speed) < 0.03 && Math.abs(m.lean) < 0.02 && m.lane < 0.02) {
            Object.assign(m, { x: targets[i], speed: 0, lean: 0, lane: 0 });
            return;
          }
          busy = true;
        }
        m.x += m.speed * dt;
        m.turn += m.speed * dt;
        // The nose lifts when it pulls away and dips when it brakes.
        const pull = dt > 0 ? (m.speed - was) / dt : 0;
        m.lean += (Math.max(-1.6, Math.min(1.6, pull * -0.14)) - m.lean) * Math.min(1, dt * 10);
        if (m.mode === "leaving" && m.x > exit) m.mode = "gone";
      });
      draw();
      if (busy) frame.current = requestAnimationFrame(tick);
      else clear();
    };
    draw();
    frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);
  }, [filter]);

  return list;
}

function Choice<K extends "seats" | "fuel" | "gearbox">({
  name,
  legend,
  options,
}: {
  name: K;
  legend: string;
  options: [Filter[K], string][];
}) {
  const { filter, setFilter } = useYard();
  return (
    <fieldset className={s.choice}>
      <legend>{legend}</legend>
      <div>
        {options.map(([value, label]) => (
          <label key={value}>
            <input
              type="radio"
              name={`yard-${name}`}
              checked={filter[name] === value}
              onChange={() => setFilter({ ...filter, [name]: value })}
            />
            <span>{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Yard() {
  const { filter, setFilter, shown, setOpenAll } = useYard();
  const list = useDriving(filter);
  const count = shown.length;

  return (
    <>
      <div className={s.yard}>
        <ul ref={list} className={s.cars} aria-label="Cars in the yard, cheapest first">
          {CARS.map((car, i) => {
            const here = matches(car, filter);
            return (
              <li
                key={car.id}
                data-out={here ? undefined : ""}
                style={
                  {
                    "--x6": place(i, 6, filter),
                    "--x4": place(i, 4, filter),
                    "--x3": place(i, 3, filter),
                    "--r6": Math.floor(i / 6),
                    "--r4": Math.floor(i / 4),
                    "--r3": Math.floor(i / 3),
                  } as CSSProperties
                }
              >
                <button
                  type="button"
                  disabled={!here}
                  aria-label={`${title(car)}, ${pounds(car.price)}, ${ownersText(car.owners)}. See its faults`}
                  onClick={() => {
                    setOpenAll(true);
                    goTo(`car-${car.id}`, "center");
                  }}
                >
                  <CarView car={car} />
                  <span className={s.tag}>
                    <b>{pounds(car.price)}</b>
                    <span>
                      {car.name}
                      <span className={s.tagYear}>, {car.year}</span>
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        {count === 0 && (
          <p className={s.empty}>
            Nothing like that in the yard this week.{" "}
            <button type="button" onClick={() => setFilter(NO_FILTER)}>
              Bring them all back
            </button>
          </p>
        )}
      </div>

      <div className={s.filters}>
        <div className={s.budget}>
          <label htmlFor="yard-budget">Budget</label>
          <output htmlFor="yard-budget">up to {pounds(filter.budget)}</output>
          <input
            id="yard-budget"
            type="range"
            min={3500}
            max={MAX_BUDGET}
            step={500}
            value={filter.budget}
            aria-valuetext={`up to ${pounds(filter.budget)}`}
            style={
              {
                "--fill": `${((filter.budget - 3500) / (MAX_BUDGET - 3500)) * 100}%`,
              } as CSSProperties
            }
            onChange={(e) => setFilter({ ...filter, budget: Number(e.target.value) })}
          />
        </div>
        <Choice
          name="seats"
          legend="Seats"
          options={[
            ["any", "Any"],
            ["4", "4"],
            ["5", "5"],
            ["7", "7"],
          ]}
        />
        <Choice
          name="fuel"
          legend="Fuel"
          options={[
            ["any", "Any"],
            ["petrol", "Petrol"],
            ["diesel", "Diesel"],
            ["hybrid", "Hybrid"],
            ["electric", "Electric"],
          ]}
        />
        <Choice
          name="gearbox"
          legend="Gearbox"
          options={[
            ["any", "Any"],
            ["manual", "Manual"],
            ["automatic", "Automatic"],
          ]}
        />
        <a className={s.primary} href="#cars">
          <span aria-live="polite">
            {count === 1 ? "See the one left" : count === 0 ? "No cars left" : `See all ${count}`}
          </span>
          <ArrowDown size={18} aria-hidden="true" />
        </a>
      </div>
    </>
  );
}
