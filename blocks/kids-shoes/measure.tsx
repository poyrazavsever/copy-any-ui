"use client";

import { Minus, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Board } from "./board";
import s from "./kids-shoes.module.css";
import { AGES, type AgeId, MAX, MIN, ROOM, SIZES } from "./sizes";
import { useShop } from "./state";

/** The shoe waits this long after the last move before it closes. */
const REST = 240;

export function Measure() {
  const { mm, setMm, size, setOnly } = useShop();
  const [open, setOpen] = useState(false);
  const [age, setAge] = useState<AgeId>("middle");
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const move = (next: number) => {
    const value = Math.min(MAX, Math.max(MIN, next));
    if (value === mm) return;
    setMm(value);
    setOpen(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(false), REST);
  };

  const showShoes = () => {
    setOnly(size.eu);
    document.getElementById("shoes")?.scrollIntoView();
  };

  const weeks = AGES.find((x) => x.id === age)?.weeks;

  return (
    <section className={s.hero} id="measure" aria-labelledby="hero-title">
      <h1 id="hero-title">How long is that foot?</h1>
      <p className={s.lead}>
        Children’s shoes from EU {SIZES[0].eu} to {SIZES[SIZES.length - 1].eu}. Slide to the longest
        toe, we add the room to grow.
      </p>

      <div className={s.plank}>
        <div className={s.plankInner}>
          <Board mm={mm} size={size} open={open} />
          <div className={s.controls}>
            <div className={s.stepper}>
              <button
                type="button"
                aria-label="One millimetre shorter"
                onClick={() => move(mm - 1)}
              >
                <Minus aria-hidden="true" size={20} strokeWidth={2.5} />
              </button>
              <output htmlFor="foot-length">
                {mm} <span>mm</span>
              </output>
              <button type="button" aria-label="One millimetre longer" onClick={() => move(mm + 1)}>
                <Plus aria-hidden="true" size={20} strokeWidth={2.5} />
              </button>
            </div>
            <input
              id="foot-length"
              className={s.slider}
              type="range"
              min={MIN}
              max={MAX}
              value={mm}
              aria-label="Length of the foot"
              aria-valuetext={`${mm} millimetres`}
              onChange={(e) => move(Number(e.target.value))}
            />
          </div>
        </div>
      </div>

      <div className={s.result}>
        <dl className={s.numbers} aria-live="polite">
          <div>
            <dt>EU</dt>
            <dd>{size.eu}</dd>
          </div>
          <div>
            <dt>UK</dt>
            <dd>{size.uk}</dd>
          </div>
        </dl>
        <p className={s.roomLine}>
          <b>{size.inner - mm} mm</b> to grow in. We never sell less than {ROOM}.
        </p>
        <button type="button" className={s.solid} onClick={showShoes}>
          See shoes in {size.eu}
        </button>
        <fieldset className={s.age}>
          <legend>How old is the foot?</legend>
          <div>
            {AGES.map((x) => (
              <label key={x.id}>
                <input
                  type="radio"
                  name="age"
                  value={x.id}
                  checked={age === x.id}
                  onChange={() => setAge(x.id)}
                />
                <span>{x.label}</span>
              </label>
            ))}
          </div>
          <p role="status">
            Measure again in <b>{weeks} weeks</b>.
          </p>
        </fieldset>
      </div>
    </section>
  );
}
