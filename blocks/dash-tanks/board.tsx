"use client";

import { type CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import s from "./dash-tanks.module.css";
import { createPool, type Goal, type Inks, ROOM } from "./liquid";
import { date, FULL, forecast, LAST, type Order, tanks } from "./stock";

const CHART = { w: 340, h: 132 };
const span = Array.from({ length: LAST + 1 }, (_, i) => i);

function Level({ plan, day }: { plan: ReturnType<typeof forecast>; day: number }) {
  const x = (d: number) => (d / LAST) * CHART.w;
  const y = (l: number) => CHART.h - (l / FULL) * CHART.h;
  const line = span
    .map((d) => {
      const jump = plan.morning[d] !== plan.before[d] ? `${x(d)} ${y(plan.before[d])}L` : "";
      return `${jump}${x(d).toFixed(1)} ${y(plan.morning[d]).toFixed(1)}`;
    })
    .join("L");
  return (
    <figure className={s.chart}>
      <svg
        viewBox={`0 0 ${CHART.w} ${CHART.h}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={`Litres in the tank from ${date(0).tiny} to ${date(LAST).tiny}`}
      >
        <path className={s.area} d={`M0 ${CHART.h}L${line}L${CHART.w} ${CHART.h}Z`} />
        <path className={s.order} d={`M0 ${y(plan.line)}H${CHART.w}`} />
        <path className={s.trace} d={`M${line}`} />
        <path className={s.floor} d={`M0 ${CHART.h}H${CHART.w}`} />
        <path className={s.now} d={`M${x(day)} 0V${CHART.h}`} />
      </svg>
      <i
        className={s.dot}
        style={{
          left: `${(day / LAST) * 100}%`,
          top: `calc(var(--plot) * ${1 - plan.morning[day] / FULL})`,
        }}
      />
      <figcaption>
        <span>{date(0).tiny}</span>
        <span>Dotted: order at {plan.line} l</span>
        <span>{date(LAST).tiny}</span>
      </figcaption>
    </figure>
  );
}

export function Board() {
  const [day, setDay] = useState(0);
  const [chosen, setChosen] = useState("elderflower");
  const [orders, setOrders] = useState<Order[]>([]);
  const [said, setSaid] = useState("");
  const rack = useRef<HTMLDivElement>(null);
  const side = useRef<HTMLElement>(null);
  const glass = useRef(new Map<string, HTMLCanvasElement>());
  const pool = useRef<ReturnType<typeof createPool> | null>(null);

  const all = useMemo(
    () =>
      tanks.map((t) => {
        const plan = forecast(t, orders);
        const mine = orders.find((o) => o.tank === t.id && o.arrives > day);
        const placed = mine && mine.day <= day;
        const litres = plan.morning[day];
        const low = !placed && !mine && day >= plan.last;
        const late = day - plan.last;
        const goal: Goal = {
          level: litres / FULL,
          coming: placed ? mine.litres / FULL : 0,
          line: plan.line / FULL,
          low,
        };
        const note = mine
          ? placed
            ? `Arrives ${date(mine.arrives).tiny}`
            : `Planned ${date(mine.day).tiny}`
          : litres < t.use
            ? "Dry"
            : late > 0
              ? `Order ${late} ${late === 1 ? "day" : "days"} late`
              : late === 0
                ? "Order today"
                : `Order by ${date(plan.last).tiny}`;
        return { ...t, plan, mine, placed, litres, low, late, goal, note };
      }),
    [day, orders],
  );
  const latest = useRef(all);
  latest.current = all;

  const tank = all.find((t) => t.id === chosen) ?? all[0];
  const first = all.reduce((a, b) => (b.plan.empty < a.plan.empty ? b : a));
  const arrives = day + tank.lead;
  const size = Math.floor((FULL - tank.plan.before[arrives]) / 10) * 10;
  const verb = first.plan.empty < day ? "ran" : "runs";

  useEffect(() => {
    const el = rack.current;
    if (!el) return;
    const css = getComputedStyle(el);
    const ink = (name: string) => css.getPropertyValue(name).trim();
    const inks: Inks = {
      liquid: ink("--sec-liquid"),
      deep: ink("--sec-liquid-deep"),
      hot: ink("--sec-hot"),
      hotDeep: ink("--sec-hot-deep"),
      glass: ink("--sec-glass"),
      light: ink("--sec-liquid-light"),
    };
    const p = createPool(inks, matchMedia("(prefers-reduced-motion: reduce)").matches);
    pool.current = p;
    latest.current.forEach((t, i) => {
      const canvas = glass.current.get(t.id);
      if (canvas) p.add(t.id, canvas, t.goal, i * 3 + 1);
    });
    p.fit();
    const size_ = new ResizeObserver(() => p.fit());
    size_.observe(el);
    const sight = new IntersectionObserver(([e]) => p.see(e.isIntersecting));
    sight.observe(el);
    document.addEventListener("visibilitychange", p.wake);
    return () => {
      size_.disconnect();
      sight.disconnect();
      document.removeEventListener("visibilitychange", p.wake);
      p.stop();
      pool.current = null;
    };
  }, []);

  useEffect(() => {
    for (const t of all) pool.current?.aim(t.id, t.goal);
  }, [all]);

  const turn = (next: number) => {
    if (next === day) return;
    pool.current?.push(Math.max(-1.5, Math.min(1.5, (next - day) * 0.55)));
    setDay(next);
  };

  const order = () => {
    setOrders([...orders, { tank: tank.id, day, arrives, litres: size }]);
    setSaid(`${size} litres of ${tank.name} ordered, arriving ${date(arrives).long}.`);
    pool.current?.pour(tank.id);
  };

  const deadlines = new Set(all.filter((t) => !t.mine).map((t) => t.plan.last));

  return (
    <>
      <section className={s.hall} aria-labelledby="tanks-title">
        <header className={s.head}>
          <p className={s.brand}>Tansy Syrup Works</p>
          <h1 id="tanks-title">
            {first.name} {verb} dry
            <br />
            on {date(first.plan.empty).long}
          </h1>
        </header>

        <div ref={rack} className={s.rack} style={{ "--room": ROOM } as CSSProperties}>
          {all.map((t) => (
            <button
              key={t.id}
              type="button"
              className={s.tank}
              aria-pressed={t.id === chosen}
              data-low={t.low || undefined}
              onPointerEnter={() => pool.current?.nudge(t.id)}
              onClick={() => {
                setChosen(t.id);
                pool.current?.nudge(t.id);
                if (matchMedia("(max-width: 1020px)").matches)
                  side.current?.scrollIntoView({
                    block: "nearest",
                    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                      ? "auto"
                      : "smooth",
                  });
              }}
            >
              <span className={s.ring}>
                <canvas
                  ref={(el) => {
                    if (el) glass.current.set(t.id, el);
                  }}
                />
              </span>
              <span className={s.name}>{t.name}</span>
              <span className={s.note}>{t.note}</span>
            </button>
          ))}
        </div>

        <div className={s.days}>
          <label htmlFor="tanks-day">
            {day === 0 ? "Today, " : ""}
            {date(day).long}
          </label>
          <div className={s.slide}>
            <div className={s.marks} aria-hidden="true">
              {span.map((d) => (
                <i
                  key={d}
                  data-week={d % 7 === 0 || undefined}
                  data-due={deadlines.has(d) || undefined}
                />
              ))}
            </div>
            <input
              id="tanks-day"
              type="range"
              min={0}
              max={LAST}
              value={day}
              aria-valuetext={date(day).long}
              style={{ "--at": day / LAST } as CSSProperties}
              onChange={(e) => turn(Number(e.target.value))}
            />
          </div>
        </div>
      </section>

      <aside ref={side} className={s.side} aria-labelledby="tanks-chosen">
        <h2 id="tanks-chosen">{tank.name}</h2>
        <p className={s.litres}>
          {tank.litres}
          <span>of {FULL} litres</span>
        </p>
        <Level plan={tank.plan} day={day} />
        <dl className={s.facts}>
          <div>
            <dt>Goes out</dt>
            <dd>{tank.use} l a day</dd>
          </div>
          <div>
            <dt>Delivery takes</dt>
            <dd>{tank.lead} days</dd>
          </div>
          <div>
            <dt>Runs dry</dt>
            <dd>{date(tank.plan.empty).short}</dd>
          </div>
          <div data-low={tank.low || undefined}>
            <dt>Last day to order</dt>
            <dd>{date(tank.plan.last).short}</dd>
          </div>
        </dl>
        {tank.mine ? (
          <div className={s.placed}>
            <p>
              <strong>{tank.mine.litres} litres on order</strong>
              {tank.placed ? "Arrives" : `Goes out ${date(tank.mine.day).tiny}, arrives`}{" "}
              {date(tank.mine.arrives).short}
            </p>
            <button
              type="button"
              onClick={() => {
                setOrders(orders.filter((o) => o !== tank.mine));
                setSaid(`Order for ${tank.name} cancelled.`);
              }}
            >
              Cancel
            </button>
          </div>
        ) : (
          <>
            <button type="button" className={s.buy} disabled={size <= 0} onClick={order}>
              {size > 0 ? `Order ${size} litres` : "Tank is full"}
            </button>
            <p className={s.when}>Fills it up on {date(arrives).long}</p>
          </>
        )}
        <p className={s.hidden} role="status">
          {said}
        </p>
      </aside>
    </>
  );
}
