"use client";

import { Minus, Plus } from "lucide-react";
import type { CSSProperties } from "react";
import { Plan } from "./plan";
import { bill, dateName, describe, EXTRAS, FOOD, type Layout, MAX, MIN, pounds } from "./seating";
import { useWedding } from "./wedding";
import s from "./wedding-venue.module.css";

const LAYOUTS: { id: Layout; name: string; art: string }[] = [
  { id: "long", name: "Long", art: "M3 5h26v4H3ZM3 15h26v4H3Z" },
  {
    id: "round",
    name: "Round",
    art: "M9 7.500a5 5 0 1 0 0 10a5 5 0 1 0 0-10ZM23 7.500a5 5 0 1 0 0 10a5 5 0 1 0 0-10Z",
  },
  { id: "u", name: "U shape", art: "M4 3h24v4H8v10h20v4H4Z" },
];

export function Hero() {
  const { guests, setGuests, layout, setLayout, extras, toggle, date } = useWedding();
  const { fit, seated, says } = describe(guests, layout);
  const sum = bill(guests, extras, date.month);
  const change = (n: number) => setGuests(Math.min(MAX, Math.max(MIN, n)));

  return (
    <section className={s.hero} aria-labelledby="wv-title">
      <h1 id="wv-title">Dry barn, long table</h1>
      <p className={s.fit} aria-live="polite">
        <b>
          {guests} guests at {seated}.
        </b>{" "}
        {says}
      </p>
      <Plan
        guests={guests}
        layout={layout}
        fit={fit}
        label={`Floor plan of the barn from above, 27 by 11 metres. ${guests} guests at ${seated}. ${says}`}
      />

      <div className={s.guests}>
        <label htmlFor="wv-guests">Guests</label>
        <div className={s.count}>
          <output htmlFor="wv-guests">{guests}</output>
          <button
            type="button"
            aria-label="Two guests fewer"
            disabled={guests === MIN}
            onClick={() => change(guests - 2)}
          >
            <Minus size={20} strokeWidth={1.75} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Two guests more"
            disabled={guests === MAX}
            onClick={() => change(guests + 2)}
          >
            <Plus size={20} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
        <input
          id="wv-guests"
          type="range"
          min={MIN}
          max={MAX}
          step={2}
          value={guests}
          aria-valuetext={`${guests} guests`}
          onChange={(e) => change(Number(e.target.value))}
          style={{ "--at": (guests - MIN) / (MAX - MIN) } as CSSProperties}
        />
      </div>

      <fieldset className={s.seating}>
        <legend>Tables</legend>
        <div>
          {LAYOUTS.map((l) => (
            <label key={l.id}>
              <input
                type="radio"
                name="wv-layout"
                checked={layout === l.id}
                onChange={() => setLayout(l.id)}
              />
              <svg viewBox="0 0 32 24" width="32" height="24" aria-hidden="true">
                <path d={l.art} />
              </svg>
              <span>{l.name}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className={s.extras}>
        <legend>Extras</legend>
        {EXTRAS.map((e) => (
          <label key={e.id}>
            <input type="checkbox" checked={extras.includes(e.id)} onChange={() => toggle(e.id)} />
            <span>{e.name}</span>
            <span className={s.price}>
              {pounds(e.price)}
              {e.perHead ? " each" : ""}
            </span>
          </label>
        ))}
      </fieldset>

      <div className={s.total}>
        <p>
          Total for <a href="#saturdays">{dateName(date)}</a>
        </p>
        <output className={s.sum}>{pounds(sum.total)}</output>
        <dl>
          <div>
            <dt>Hall, noon to three</dt>
            <dd>{pounds(sum.hall)}</dd>
          </div>
          <div>
            <dt>
              Food, {guests} × {pounds(FOOD)}
            </dt>
            <dd>{pounds(sum.food)}</dd>
          </div>
          <div>
            <dt>Extras</dt>
            <dd>{pounds(sum.extra)}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
