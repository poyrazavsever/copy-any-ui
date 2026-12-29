"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import s from "./saas-delivery-route.module.css";
import {
  BASE,
  clock,
  PHONED,
  PLANNED,
  type Point,
  plan,
  STOP,
  STOPS,
  schedule,
  soft,
  trace,
  where,
} from "./town";

const LENGTH = 1500;
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const same = (a: string[], b: string[]) => a.join() === b.join();
const span = (minutes: number) =>
  `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, "0")}`;

/** Quick to let go, then a small overshoot, like a cord pulled tight. */
function pull(t: number) {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return 1 - Math.exp(-6.5 * t) * Math.cos(5.4 * t) * (1 - t);
}

/** A number that runs to its new value. */
function Count({ value, show }: { value: number; show: (n: number) => string }) {
  const [now, setNow] = useState(value);
  const last = useRef(value);
  useEffect(() => {
    const from = last.current;
    if (from === value) return;
    const length = still() ? 0 : 900;
    const start = performance.now();
    let frame = requestAnimationFrame(function tick(time) {
      const t = length ? Math.min(1, Math.max(0, (time - start) / length)) : 1;
      last.current = t === 1 ? value : from + (value - from) * (1 - (1 - t) ** 3);
      setNow(last.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return show(now);
}

/** The orange line. Whenever the order changes it is pulled from where it lies to the new round. */
function Line({ order }: { order: string[] }) {
  const path = useRef<SVGPathElement>(null);
  const now = useRef<Point[]>(null);
  const [first] = useState(() => soft(trace(order)));

  useEffect(() => {
    const target = trace(order);
    if (!now.current || still()) {
      now.current = target;
      path.current?.setAttribute("d", soft(target));
      return;
    }
    const from = now.current;
    const last = from.length - 1;
    // A loop has no fixed direction: take the way round that has less far to go.
    const travel = (flip: boolean) =>
      from.reduce((sum, p, i) => {
        const q = target[flip ? last - i : i];
        return sum + Math.hypot(p[0] - q[0], p[1] - q[1]);
      }, 0);
    const to = travel(true) < travel(false) ? [...target].reverse() : target;
    const start = performance.now();
    let frame = requestAnimationFrame(function tick(time) {
      const t = Math.min(1, Math.max(0, (time - start) / LENGTH));
      let line: Point[] = from.map((p, i) => {
        const k = pull((t - (i / last) * 0.22) / 0.78);
        return [p[0] + (to[i][0] - p[0]) * k, p[1] + (to[i][1] - p[1]) * k];
      });
      // Off the roads it is a loose cord: corners soften on the way and return at the end.
      const slack = Math.round(9 * Math.sin(Math.PI * Math.min(1, t * 1.15)));
      if (slack > 0) {
        const raw = line;
        line = raw.map((_, i) => {
          const reach = Math.min(slack, i, last - i);
          let x = 0;
          let y = 0;
          for (let j = i - reach; j <= i + reach; j++) {
            x += raw[j][0];
            y += raw[j][1];
          }
          return [x / (2 * reach + 1), y / (2 * reach + 1)];
        });
      }
      now.current = line;
      path.current?.setAttribute("d", soft(line));
      if (t < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [order]);

  return <path ref={path} className={s.line} d={first} suppressHydrationWarning />;
}

export function Hero() {
  const [order, setOrder] = useState(PHONED);
  const [before, setBefore] = useState(PHONED);
  const [typed, setTyped] = useState(PHONED.join(""));
  const [over, setOver] = useState("");
  const list = useRef<HTMLOListElement>(null);
  const tops = useRef(new Map<string, number>());
  const pressed = useRef<{ id: string; way: number }>(null);

  const round = schedule(order);
  const planned = same(order, PLANNED);
  const lateOnes = new Set(round.visits.filter((v) => v.late).map((v) => v.id));

  function change(to: string[]) {
    setOrder(to);
    setTyped(to.join(""));
  }

  function type(text: string) {
    const letters = text
      .toUpperCase()
      .replace(/[^A-Z]/g, "")
      .slice(0, 12);
    setTyped(letters);
    const ids = [...letters];
    if (ids.length === 10 && PHONED.every((id) => ids.includes(id))) setOrder(ids);
  }

  function move(i: number, way: number) {
    const to = [...order];
    [to[i], to[i + way]] = [to[i + way], to[i]];
    pressed.current = { id: order[i], way };
    change(to);
  }

  const ids = [...typed];
  const missing = PHONED.filter((id) => !ids.includes(id));
  const extra = ids.filter((id, i) => !PHONED.includes(id) || ids.indexOf(id) !== i);
  let hint = "Type the letters in any order.";
  if (extra.length) {
    hint = `${extra[0]} is ${PHONED.includes(extra[0]) ? "there twice" : "not a stop"}.`;
  } else if (missing.length) hint = `Still to place: ${missing.join(", ")}`;

  // Rows glide to their new place in the list.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the order changes
  useLayoutEffect(() => {
    const quiet = still();
    for (const row of list.current?.children ?? []) {
      const el = row as HTMLElement;
      const id = el.dataset.id ?? "";
      const was = tops.current.get(id);
      const is = el.offsetTop;
      if (!quiet && was !== undefined && was !== is) {
        el.animate([{ transform: `translateY(${was - is}px)` }, { transform: "none" }], {
          duration: 520,
          easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
        });
      }
      tops.current.set(id, is);
    }
    const p = pressed.current;
    pressed.current = null;
    if (!p) return;
    const buttons = list.current?.querySelectorAll<HTMLButtonElement>(`[data-id="${p.id}"] button`);
    const wanted = buttons?.[p.way < 0 ? 0 : 1];
    (wanted?.disabled ? buttons?.[p.way < 0 ? 1 : 0] : wanted)?.focus({ preventScroll: true });
  }, [order]);

  return (
    <section className={s.hero} id="plan" aria-labelledby="hero-title">
      <div className={s.pitch}>
        <h1 id="hero-title">Untangle the morning round.</h1>
        <p>
          Homeby plans deliveries for bakers and florists. Here are ten orders as they were phoned
          in. Press Plan.
        </p>
      </div>

      <div className={s.map}>
        <svg
          viewBox="0 30 1000 560"
          role="img"
          aria-label={`Map of Ravelstow with ten stops. The line runs ${order.join(", ")} and back to the bakery.`}
        >
          <use href="#homeby-town" />
          <Line order={order} />
          <g transform={`translate(${where(BASE).join(" ")})`}>
            <g className={s.pin}>
              <rect x="-21" y="-21" width="42" height="42" rx="4" className={s.baseBox} />
              <path d="M-11 11V-2L0-11 11-2V11Z" className={s.baseHouse} />
            </g>
          </g>
          {STOPS.map(({ id }) => (
            <g key={id} transform={`translate(${where(id).join(" ")})`}>
              <g
                className={s.pin}
                data-late={lateOnes.has(id) || undefined}
                data-over={over === id || undefined}
              >
                <circle r="18" />
                <text y="7" textAnchor="middle">
                  {id}
                </text>
              </g>
            </g>
          ))}
        </svg>
      </div>

      <div className={s.band}>
        <button
          type="button"
          className={s.plan}
          onClick={() => {
            if (planned) change(before);
            else {
              setBefore(order);
              change(plan(order));
            }
          }}
        >
          {planned ? "Tangle it again" : "Plan the round"}
        </button>
        <dl className={s.figures}>
          <div>
            <dt>Kilometres</dt>
            <dd>
              <Count value={round.km} show={(n) => n.toFixed(1)} />
            </dd>
          </div>
          <div>
            <dt>Driving and drops</dt>
            <dd>
              <Count value={round.minutes} show={(n) => span(Math.round(n))} />
            </dd>
          </div>
          <div>
            <dt>Home by</dt>
            <dd>
              <Count value={round.home} show={(n) => clock(Math.round(n))} />
            </dd>
          </div>
          <div>
            <dt>Stops late</dt>
            <dd>
              <Count value={round.late} show={(n) => String(Math.round(n))} />
            </dd>
          </div>
        </dl>
        <p className={s.srOnly} aria-live="polite">
          {`${round.km.toFixed(1)} kilometres, ${span(round.minutes)} minutes, home by ${clock(round.home)}, ${round.late} stops late.`}
        </p>
      </div>

      <div className={s.sheet}>
        <h2>Thursday, leaving at 07:00</h2>
        <div className={s.typed}>
          <label htmlFor="typed-order">Order</label>
          <input
            id="typed-order"
            value={typed}
            onChange={(e) => type(e.target.value)}
            onBlur={() => setTyped(order.join(""))}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            aria-describedby="typed-hint"
          />
          <p id="typed-hint" data-wrong={missing.length + extra.length > 0 || undefined}>
            {hint}
          </p>
        </div>
        <ol ref={list} className={s.stops}>
          {round.visits.map((v, i) => {
            const stop = STOP[v.id];
            return (
              <li
                key={v.id}
                data-id={v.id}
                onPointerEnter={() => setOver(v.id)}
                onPointerLeave={() => setOver("")}
              >
                <b className={s.letter}>{v.id}</b>
                <p>
                  {stop.name}
                  <small>
                    {clock(stop.from)} to {clock(stop.to)}
                  </small>
                </p>
                <p className={s.arrive} data-late={v.late > 0 || undefined}>
                  {clock(v.arrive)}
                  <small>{v.late ? `${v.late} min late` : "on time"}</small>
                </p>
                <button
                  type="button"
                  disabled={i === 0}
                  onClick={() => move(i, -1)}
                  aria-label={`${stop.name}: earlier`}
                >
                  <ArrowUp size={18} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={i === order.length - 1}
                  onClick={() => move(i, 1)}
                  aria-label={`${stop.name}: later`}
                >
                  <ArrowDown size={18} aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
