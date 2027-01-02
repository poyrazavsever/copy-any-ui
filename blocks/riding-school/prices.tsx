"use client";

import { Minus, Plus } from "lucide-react";
import { KINDS, type Kind, pounds, priceFor } from "./lessons";
import s from "./riding-school.module.css";
import { showWeek, useSchool } from "./school-context";

export function Riders() {
  const { riders, most, setRiders } = useSchool();
  return (
    <fieldset className={s.riders}>
      <legend className={s.hidden}>Number of riders</legend>
      <button
        type="button"
        aria-label="One rider fewer"
        disabled={riders === 1}
        onClick={() => setRiders(riders - 1)}
      >
        <Minus size={18} aria-hidden="true" />
      </button>
      <output aria-live="polite">
        {riders} {riders === 1 ? "rider" : "riders"}
      </output>
      <button
        type="button"
        aria-label="One rider more"
        disabled={riders >= most}
        onClick={() => setRiders(riders + 1)}
      >
        <Plus size={18} aria-hidden="true" />
      </button>
    </fieldset>
  );
}

export function Prices() {
  const { kind, ten, riders, filter, setPrice, setFilter } = useSchool();
  const sum = priceFor(kind, ten, riders);
  return (
    <div className={s.prices}>
      <fieldset className={s.table}>
        <legend className={s.hidden}>Lesson and number of lessons</legend>
        <div className={s.heads} aria-hidden="true">
          <span>One</span>
          <span>Ten</span>
        </div>
        {(Object.keys(KINDS) as Kind[]).map((id) => (
          <div className={s.price} key={id}>
            <p>
              <b>{KINDS[id].name}</b>
              {KINDS[id].minutes} minutes. {KINDS[id].note}
            </p>
            {[false, true].map((pack) => (
              <label key={String(pack)}>
                <input
                  type="radio"
                  name="price"
                  aria-label={`${KINDS[id].name}, ${pack ? "ten lessons" : "one lesson"}, ${pounds(priceFor(id, pack, 1).each)}`}
                  checked={kind === id && ten === pack}
                  onChange={() => setPrice(id, pack)}
                />
                <span>{pounds(priceFor(id, pack, 1).each)}</span>
              </label>
            ))}
          </div>
        ))}
      </fieldset>
      <div className={s.sum}>
        <Riders />
        <p className={s.total} aria-live="polite">
          {pounds(sum.total)}
        </p>
        <p>
          {ten
            ? `${pounds(sum.perLesson)} a lesson for each rider. That is ${pounds(sum.saved)} less than paying one by one.`
            : `For ${riders === 1 ? "one rider" : `${riders} riders`}, one lesson, helmet included.`}
        </p>
        <button
          type="button"
          className={s.button}
          onClick={() => {
            if (kind !== "group") setFilter(kind);
            else if (filter === "private" || filter === "lead") setFilter("all");
            showWeek();
          }}
        >
          Pick a time
        </button>
      </div>
    </div>
  );
}
