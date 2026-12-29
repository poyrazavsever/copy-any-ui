"use client";

import type { CSSProperties } from "react";
import { shareOf, TallCoast, WideCoast } from "./coast";
import { type Road, TALL, WIDE } from "./road";
import s from "./scooter-rental.module.css";
import {
  clock,
  hoursFor,
  LAST_BACK,
  MAX_HOURS,
  price,
  STOPS,
  span,
  trip,
  WHEELS,
  wheels,
} from "./shop";
import { useTrip } from "./trip";
import { Vehicle } from "./vehicles";

const TICKS = Array.from({ length: MAX_HOURS }, (_, i) => i + 1);

/** Stop names over the drawing. Press one and the hours follow. */
function Stops({ road, index, className }: { road: Road; index: number; className: string }) {
  const { kind, setHours } = useTrip();
  return (
    <ol className={`${s.stops} ${className}`} aria-label="Stops along the bay">
      {STOPS.map((stop, i) => {
        const p = road.stops[i];
        const need = hoursFor(kind, i);
        return (
          <li
            key={stop.name}
            data-side={p.side}
            style={
              {
                left: `${(p.x / road.view.w) * 100}%`,
                top: `${((p.y - road.view.y) / road.view.h) * 100}%`,
              } as CSSProperties
            }
          >
            <button
              type="button"
              data-on={i <= index}
              aria-label={`${stop.name}, ${stop.miles} miles out. Set the hire to ${need} ${need === 1 ? "hour" : "hours"}`}
              aria-current={i === index ? "location" : undefined}
              onClick={() => setHours(need)}
            >
              <b>{stop.name}</b>
              <span>{stop.miles} miles</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

export function Hero() {
  const { kind, setKind, hours, setHours } = useTrip();
  const w = wheels(kind);
  const t = trip(kind, hours);
  const scene = {
    kind,
    index: t.index,
    share: shareOf(t.stop.miles),
    low: (hours - 1) / (MAX_HOURS - 1),
  };

  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <div className={s.stage}>
        <div className={s.wide}>
          <WideCoast road={WIDE} {...scene} />
        </div>
        <div className={s.tall}>
          <TallCoast road={TALL} {...scene} />
        </div>
        <h1 id="hero-title">
          Back by <span>sunset</span>
        </h1>
        <Stops road={WIDE} index={t.index} className={s.wide} />
        <Stops road={TALL} index={t.index} className={s.tall} />
      </div>
      <p className={s.lead}>
        Bikes, e-bikes and scooters by the hour, from the harbour in Lavick Bay. One road, six
        stops, sea on one side all the way.
      </p>

      <div className={s.desk}>
        <fieldset className={s.pick}>
          <legend>Pick your wheels</legend>
          <div>
            {WHEELS.map((x) => (
              <label key={x.kind}>
                <input
                  type="radio"
                  name="hero-wheels"
                  value={x.kind}
                  checked={x.kind === kind}
                  onChange={() => setKind(x.kind)}
                />
                <svg viewBox="0 4 120 78" aria-hidden="true">
                  <Vehicle kind={x.kind} frame="currentColor" />
                </svg>
                <b>{x.name}</b>
                <span>£{x.hour} an hour</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className={s.hours}>
          <label htmlFor="hero-hours">
            For how long? <b>{hours === 1 ? "1 hour" : `${hours} hours`}</b>
          </label>
          <input
            id="hero-hours"
            type="range"
            min={1}
            max={MAX_HOURS}
            step={1}
            value={hours}
            aria-valuetext={`${hours} ${hours === 1 ? "hour" : "hours"}`}
            style={{ "--fill": (hours - 1) / (MAX_HOURS - 1) } as CSSProperties}
            onChange={(e) => setHours(Number(e.target.value))}
          />
          <div className={s.ticks} aria-hidden="true">
            {TICKS.map((h) => (
              <span key={h} data-on={h === hours}>
                {h}
              </span>
            ))}
          </div>
          <p>Leave by {clock(LAST_BACK - hours * 60)} and you are home in daylight.</p>
        </div>

        <div className={s.answer}>
          <p aria-live="polite">
            <b>
              {t.stop.name} and back, {t.stop.miles * 2} miles
            </b>
            <span>
              {span(t.riding)} riding, {span(t.resting)} to stop and swim
            </span>
          </p>
          <p className={s.sum}>
            £{price(w, hours)}
            {w.hour * hours > w.day && <small>day price</small>}
          </p>
          <a className={s.button} href="#book">
            Book it
          </a>
        </div>
      </div>
    </section>
  );
}
