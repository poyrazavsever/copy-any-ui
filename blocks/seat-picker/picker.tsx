"use client";

import { ArrowRight } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Coach, long } from "./coach";
import { clock, LENGTH, lightPlan, stops, sunOn, trains } from "./journey";
import { RouteMap } from "./route-map";
import s from "./seat-picker.module.css";

const PRICE = 24.5;
const REST = 94;
const STEP = 2;
const ticks = Array.from({ length: LENGTH / STEP + 1 }, (_, i) => i * STEP);
const clamp = (v: number) => Math.min(LENGTH, Math.max(0, v));
const place = (seat: string) => (/[AD]/.test(seat) ? "Window" : "Aisle");

export function Picker() {
  const [back, setBack] = useState(false);
  const [train, setTrain] = useState(0);
  const [minute, setMinute] = useState(REST);
  const [chosen, setChosen] = useState<string[]>([]);
  const [look, setLook] = useState<string | null>(null);
  const [held, setHeld] = useState(false);
  const [drag, setDrag] = useState(false);
  const intro = useRef(0);

  const { leaves, taken } = trains[train];
  const light = useMemo(() => lightPlan(leaves, back), [leaves, back]);
  const best = useMemo(() => {
    // Least sun first, then a window, then the middle of the coach.
    const score = (n: string) =>
      light[n].minutes * 100 +
      (place(n) === "Window" ? 0 : 10) +
      Math.abs(Number.parseInt(n, 10) - 4.5);
    return Object.keys(light)
      .filter((n) => !taken.includes(n))
      .sort((a, b) => score(a) - score(b))[0];
  }, [light, taken]);

  // On arrival the sun runs from the first station to where it rests.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = performance.now() + 250;
    const tick = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - start) / 2600));
      const e = p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2;
      setMinute(e * REST);
      if (p < 1) intro.current = requestAnimationFrame(tick);
    };
    intro.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(intro.current);
  }, []);

  const move = (m: number) => {
    cancelAnimationFrame(intro.current);
    setMinute(clamp(m));
  };
  const read = (e: PointerEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    move(((e.clientX - box.left) / box.width) * LENGTH);
  };
  const keys = (e: KeyboardEvent) => {
    const to: Record<string, number> = {
      ArrowRight: minute + 1,
      ArrowUp: minute + 1,
      ArrowLeft: minute - 1,
      ArrowDown: minute - 1,
      PageUp: minute + 10,
      PageDown: minute - 10,
      Home: 0,
      End: LENGTH,
    };
    if (!(e.key in to)) return;
    e.preventDefault();
    move(Math.round(to[e.key]));
  };

  const change = (run: () => void) => {
    run();
    setChosen([]);
    setHeld(false);
  };
  const pick = (seat: string) => {
    setHeld(false);
    setChosen((all) =>
      all.includes(seat)
        ? all.filter((n) => n !== seat)
        : all.length < 4
          ? [...all, seat]
          : [...all.slice(1), seat],
    );
  };

  const [from, to] = back ? ["Porto", "Lisbon"] : ["Lisbon", "Porto"];
  const path = back ? [...stops].reverse().map((p) => ({ ...p, at: LENGTH - p.at })) : stops;
  const near = path.reduce((a, b) =>
    Math.abs(b.at - minute) < Math.abs(a.at - minute) ? b : a,
  ).name;
  const sun = sunOn(minute, leaves, back);
  const side =
    sun.high < 0
      ? "The sun has set"
      : Math.abs(sun.right) < 0.3
        ? `Sun from ${sun.ahead > 0 ? "ahead" : "behind"}`
        : `Sun on the ${sun.right > 0 ? "right" : "left"}`;
  const shown = look ?? chosen[chosen.length - 1] ?? best;
  const now = clock(leaves + minute);

  return (
    <div className={s.panel}>
      <header className={s.head}>
        <h1>Which side gets the sun?</h1>
        <p>Saturday 19 September, coach 2</p>
      </header>

      <div className={s.trip}>
        <button
          type="button"
          className={s.swap}
          onClick={() => change(() => setBack(!back))}
          aria-label={`${from} to ${to}. Change direction`}
        >
          <span>{from}</span>
          <ArrowRight aria-hidden="true" />
          <span>{to}</span>
        </button>
        <fieldset className={s.times}>
          <legend className={s.srOnly}>Train</legend>
          {trains.map((t, i) => (
            <label key={t.leaves}>
              <input
                type="radio"
                name="seat-train"
                className={s.srOnly}
                checked={i === train}
                onChange={() => change(() => setTrain(i))}
              />
              <span>{clock(t.leaves)}</span>
            </label>
          ))}
        </fieldset>
      </div>

      <Coach
        minute={minute}
        leaves={leaves}
        back={back}
        taken={taken}
        light={light}
        chosen={chosen}
        best={best}
        onPick={pick}
        onLook={setLook}
      />

      <div className={s.side}>
        <RouteMap minute={minute} leaves={leaves} back={back} />
      </div>

      <div className={s.dock}>
        <div className={s.dial}>
          <p className={s.now}>
            <strong>{now}</strong>
            <span>near {near}</span>
            <span>{side}</span>
          </p>
          <div className={s.line}>
            <span>{clock(leaves)}</span>
            <div
              className={s.ticks}
              role="slider"
              tabIndex={0}
              aria-label="Time on the journey"
              aria-valuemin={0}
              aria-valuemax={LENGTH}
              aria-valuenow={Math.round(minute)}
              aria-valuetext={`${now}, near ${near}. ${side}`}
              data-drag={drag || undefined}
              onKeyDown={keys}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                setDrag(true);
                read(e);
              }}
              onPointerMove={(e) => drag && read(e)}
              onPointerUp={() => setDrag(false)}
              onPointerCancel={() => setDrag(false)}
            >
              {ticks.map((m) => (
                <i
                  key={m}
                  data-long={m % 10 === 0 || undefined}
                  data-sun={light[shown].when[Math.min(m, LENGTH - 1)] || undefined}
                />
              ))}
              <span className={s.knob} style={{ left: `${(minute / LENGTH) * 100}%` }} />
            </div>
            <span>{clock(leaves + LENGTH)}</span>
            <ol className={s.stops} aria-hidden="true">
              {path.slice(1, -1).map((p) => (
                <li key={p.name} style={{ "--at": p.at / LENGTH } as CSSProperties}>
                  {p.name}
                </li>
              ))}
            </ol>
          </div>
        </div>

        <form
          className={s.foot}
          onSubmit={(e) => {
            e.preventDefault();
            if (chosen.length) setHeld(true);
            else pick(best);
          }}
        >
          <p aria-live="polite">
            {held ? (
              <>
                <strong>{chosen.join(", ")} held for ten minutes</strong>
                <span>Pay at the counter or on board, €{(PRICE * chosen.length).toFixed(2)}</span>
              </>
            ) : (
              <>
                <strong>
                  {shown} · {place(shown)}
                </strong>
                <span>
                  {light[shown].minutes
                    ? `${long(light[shown].minutes)} in direct sun`
                    : "In the shade all the way"}
                </span>
              </>
            )}
          </p>
          {!held && (
            <button type="submit">
              {chosen.length
                ? `Hold ${chosen.length === 1 ? chosen[0] : `${chosen.length} seats`}, €${(PRICE * chosen.length).toFixed(2)}`
                : `Take ${best}, the shadiest`}
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
