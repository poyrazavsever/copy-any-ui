"use client";

import { Bowl } from "./bowl";
import s from "./dog-food.module.css";
import { AGES, KINDS, kilos, MOVES, pounds } from "./food";
import { useDog } from "./store";

export function Guide() {
  const dog = useDog();
  return (
    <section className={s.guide} id="bowl" aria-labelledby="bowl-title">
      <h2 id="bowl-title">How much is enough?</h2>
      <div className={s.stage}>
        <Bowl />
        <p className={s.result} aria-live="polite">
          <span className={s.amount}>
            <b className={s.number}>{dog.grams} g</b> a day
          </span>
          <span className={s.amount}>
            <b className={s.number}>{pounds(dog.month)}</b> a month
          </span>
        </p>
      </div>
      <div className={s.form}>
        <label className={s.slide}>
          <span className={s.label}>
            {dog.called} weighs <b>{dog.kg} kg</b>
          </span>
          <input
            type="range"
            min={2}
            max={60}
            value={dog.kg}
            aria-valuetext={`${dog.kg} kilos`}
            onChange={(e) => dog.set({ kg: Number(e.target.value) })}
          />
        </label>
        <label className={s.name}>
          <span className={s.label}>Name on the bowl</span>
          <input
            value={dog.name}
            maxLength={14}
            onChange={(e) => dog.set({ name: e.target.value })}
          />
        </label>
        <fieldset className={s.pick}>
          <legend className={s.label}>Age</legend>
          {AGES.map((a, i) => (
            <label key={a.name}>
              <input
                type="radio"
                name="age"
                checked={dog.age === i}
                onChange={() => dog.set({ age: i })}
              />
              <span className={s.pill}>{a.name}</span>
            </label>
          ))}
          <p className={s.note}>{AGES[dog.age].note}</p>
        </fieldset>
        <fieldset className={s.pick}>
          <legend className={s.label}>A normal day</legend>
          {MOVES.map((m, i) => (
            <label key={m.name}>
              <input
                type="radio"
                name="move"
                checked={dog.move === i}
                onChange={() => dog.set({ move: i })}
              />
              <span className={s.pill}>{m.name}</span>
            </label>
          ))}
        </fieldset>
        <p className={s.note}>
          {kilos(dog.grams)} of {KINDS[dog.kind].name.toLowerCase()} for 30 days at £
          {KINDS[dog.kind].kilo.toFixed(2)} a kilo. This is a rough guide from body weight, and
          treats count too. Ask your vet if your dog is unwell, expecting, very young or losing
          weight.
        </p>
      </div>
    </section>
  );
}
