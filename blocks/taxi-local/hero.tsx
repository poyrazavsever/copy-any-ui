"use client";

import { ArrowLeftRight, Moon, Sun } from "lucide-react";
import { type FormEvent, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { CARS, miles, money, placeName, TARIFF } from "./fleet";
import { useRide } from "./ride-context";
import s from "./taxi-local.module.css";
import { carAt, PLACES, type PlaceId, trackFor } from "./town";
import { TownMap } from "./town-map";

const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Pull away gently, brake gently. */
const drive = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
const count = (n: number, one: string, many: string) => `${n || "No"} ${n === 1 ? one : many}`;

export function Hero() {
  const { ride, bill, change } = useRide();
  const { from, to } = ride;
  const [placed, setPlaced] = useState<{ name: string; ride: typeof ride } | null>(null);
  // An order belongs to one exact ride. Any change, here or further down the page, opens the form again.
  const sent = placed?.ride === ride ? placed.name : null;

  const wide = useMemo(() => trackFor("wide", from, to), [from, to]);
  const tall = useMemo(() => trackFor("tall", from, to), [from, to]);
  const wideLine = useRef<SVGPathElement>(null);
  const wideCar = useRef<SVGGElement>(null);
  const tallLine = useRef<SVGPathElement>(null);
  const tallCar = useRef<SVGGElement>(null);
  const price = useRef<HTMLSpanElement>(null);
  const shown = useRef(bill.sum);
  const driven = useRef("");
  const done = useRef<HTMLHeadingElement>(null);

  useBeforePaint(() => {
    const text = price.current?.firstChild;
    const show = (pence: number) => {
      shown.current = pence;
      if (text) text.nodeValue = money(pence);
    };
    const place = (t: number, size = 1) => {
      wideLine.current?.setAttribute("stroke-dashoffset", String(1 - t));
      tallLine.current?.setAttribute("stroke-dashoffset", String(1 - t));
      wideCar.current?.setAttribute("transform", carAt(wide, t, size));
      tallCar.current?.setAttribute("transform", carAt(tall, t, size));
    };

    const key = `${from}-${to}`;
    const first = driven.current === "";
    const newRoad = driven.current !== key;
    if (still()) {
      driven.current = key;
      place(1);
      show(bill.sum);
      return;
    }

    let frame = 0;
    let begin = 0;
    const run = (length: number, step: (t: number, ms: number) => void) => {
      const tick = (now: number) => {
        begin ||= now;
        const ms = now - begin;
        step(Math.min(ms / length, 1), ms);
        if (ms < length) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };

    // A change of people, cases or hour only moves the price. A new road is driven.
    if (!newRoad) {
      const old = shown.current;
      place(1);
      show(old);
      run(380, (t) => show(Math.round((old + (bill.sum - old) * drive(t)) / 5) * 5));
      return () => cancelAnimationFrame(frame);
    }

    const go = () => {
      driven.current = key;
      const base = bill.start + bill.extra;
      place(0, 0);
      show(base);
      run(1100 + bill.tenths * 26, (t, ms) => {
        const d = drive(t);
        place(d, Math.min(ms / 200, 1));
        show(base + Math.floor((bill.road * d) / 5) * 5);
      });
    };
    if (!first) {
      go();
      return () => cancelAnimationFrame(frame);
    }
    // The page opens on the finished picture, then drives it once.
    const wait = setTimeout(go, 700);
    return () => {
      clearTimeout(wait);
      cancelAnimationFrame(frame);
    };
  }, [wide, tall, from, to, bill]);

  useEffect(() => {
    if (sent) done.current?.focus();
  }, [sent]);

  const update = (next: Parameters<typeof change>[0]) => {
    setPlaced(null);
    change(next);
  };
  const order = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPlaced({ name: String(new FormData(e.currentTarget).get("name")).trim(), ride });
  };

  const car = CARS[bill.kind];
  const map = { from, to, onPick: (id: PlaceId) => update({ to: id }) };

  return (
    <section className={s.hero} id="order" aria-labelledby="hero-title">
      <div className={s.stage}>
        <div className={s.stageIn}>
          <TownMap view="wide" track={wide} lineRef={wideLine} carRef={wideCar} {...map} />
          <TownMap view="tall" track={tall} lineRef={tallLine} carRef={tallCar} {...map} />
          <h1 id="hero-title">
            <span>From here</span> <span>to there,</span> <span>one price.</span>
          </h1>
        </div>
      </div>

      <div className={s.meter}>
        <div className={s.controls}>
          <label className={s.field}>
            <span>From</span>
            <select value={from} onChange={(e) => update({ from: e.target.value as PlaceId })}>
              {PLACES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className={s.swap}
            aria-label="Swap from and to"
            onClick={() => update({ from: to, to: from })}
          >
            <ArrowLeftRight size={20} aria-hidden="true" />
          </button>
          <label className={s.field}>
            <span>To</span>
            <select value={to} onChange={(e) => update({ to: e.target.value as PlaceId })}>
              {PLACES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <fieldset className={s.hours}>
            <legend>When</legend>
            <label>
              <input
                type="radio"
                name="hour"
                checked={!ride.night}
                onChange={() => update({ night: false })}
              />
              <Sun size={18} aria-hidden="true" />
              Day
            </label>
            <label>
              <input
                type="radio"
                name="hour"
                checked={ride.night}
                onChange={() => update({ night: true })}
              />
              <Moon size={18} aria-hidden="true" />
              Night
            </label>
          </fieldset>
          <label className={`${s.field} ${s.small}`}>
            <span>People</span>
            <select value={ride.people} onChange={(e) => update({ people: +e.target.value })}>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <option key={n} value={n} disabled={ride.chair && n > 4}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <label className={`${s.field} ${s.small}`}>
            <span>Cases</span>
            <select value={ride.cases} onChange={(e) => update({ cases: +e.target.value })}>
              {[0, 1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n} disabled={ride.chair && n > 2}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <label className={s.tick}>
            <input
              type="checkbox"
              checked={ride.chair}
              onChange={(e) => update({ chair: e.target.checked })}
            />
            <span>Wheelchair</span>
          </label>
        </div>

        <div className={s.result}>
          <p className={s.price} aria-hidden="true">
            <span ref={price}>{money(bill.sum)}</span>
          </p>
          <p className={s.srOnly} role="status">
            {`${placeName(from)} to ${placeName(to)}: ${money(bill.sum)}, ${car.name}, at your door in ${bill.minutes} minutes.`}
          </p>
          {sent === null ? (
            <>
              <div className={s.facts}>
                <p>
                  <b>{bill.minutes} minutes away</b>
                  {`${bill.driver.name}, car ${bill.driver.car}, ${car.name.toLowerCase()}`}
                </p>
                <p>
                  {`${money(bill.start)} to start + ${miles(bill.tenths)} miles at ${money((ride.night ? TARIFF.night : TARIFF.day).mile)}`}
                  {bill.extra > 0 && ` + ${money(bill.extra)} ${car.name.toLowerCase()}`}
                </p>
              </div>
              <form className={s.order} onSubmit={order}>
                <label className={s.field}>
                  <span>Your name</span>
                  <input name="name" required autoComplete="given-name" pattern=".*\S.*" />
                </label>
                <label className={s.field}>
                  <span>Your phone</span>
                  <input
                    name="phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    pattern="[0-9 +()]{7,}"
                  />
                </label>
                <button type="submit" className={s.go}>
                  Order the car
                </button>
              </form>
            </>
          ) : (
            <div className={s.sent}>
              <div>
                <h2 ref={done} tabIndex={-1}>
                  {`${bill.driver.name} is on the way, ${sent}.`}
                </h2>
                <p>
                  {`Car ${bill.driver.car}, a white ${car.name.toLowerCase()}, at ${placeName(from)} in ${bill.minutes} minutes. ${count(ride.people, "person", "people")}, ${count(ride.cases, "case", "cases").toLowerCase()}. Pay ${money(bill.sum)} by card or cash when you get out.`}
                </p>
              </div>
              <button type="button" className={s.plain} onClick={() => setPlaced(null)}>
                Cancel or change
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
