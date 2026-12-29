"use client";

import { Minus, Plus } from "lucide-react";
import type { CSSProperties } from "react";
import { CakeDrawing } from "./cake-drawing";
import {
  allergensOf,
  EDGES,
  type EdgeId,
  FEWEST,
  FILLINGS,
  type FillingId,
  feeds,
  ICINGS,
  type IcingId,
  listed,
  MOST,
  noticeFor,
  pounds,
  priceOf,
  shortDate,
  stackFor,
  tiersInWords,
  WORDS_MAX,
} from "./cakes";
import s from "./patisserie-cake.module.css";
import { useShop } from "./shop";
import { useFrame } from "./use-frame";

const keys = <T extends string>(o: Record<T, unknown>) => Object.keys(o) as T[];
const capital = (t: string) => t[0].toUpperCase() + t.slice(1);

export function Maker() {
  const { cake, change, earliest, setOrdering } = useShop();
  const frame = useFrame(cake);
  const stack = stackFor(cake.people);
  const price = priceOf(cake);
  const setPeople = (people: number) =>
    change({ people: Math.min(MOST, Math.max(FEWEST, people)) });

  return (
    <section className={s.maker} aria-labelledby="maker-title">
      <h1 id="maker-title">Cake for how many?</h1>

      <div className={s.stage}>
        <svg viewBox="-240 -526 620 640" role="img" aria-labelledby="cake-says">
          <title id="cake-says">
            {`${capital(tiersInWords(stack.length))} in ${ICINGS[cake.icing].name.toLowerCase()} icing, with a slice cut to show ${FILLINGS[cake.filling].name.toLowerCase()}${cake.words.trim() ? `. The plaque says ${cake.words.trim()}` : ""}`}
          </title>
          <CakeDrawing id="maker" frame={frame} words={cake.words} lettering={s.lettering} stand />
        </svg>
      </div>

      <div className={s.count}>
        <div className={s.stepper}>
          <button
            type="button"
            aria-label="One person fewer"
            onClick={() => setPeople(cake.people - 1)}
          >
            <Minus aria-hidden="true" />
          </button>
          <output htmlFor="people">{cake.people}</output>
          <button
            type="button"
            aria-label="One person more"
            onClick={() => setPeople(cake.people + 1)}
          >
            <Plus aria-hidden="true" />
          </button>
        </div>
        <input
          id="people"
          type="range"
          aria-label="How many people"
          min={FEWEST}
          max={MOST}
          value={cake.people}
          onChange={(e) => setPeople(Number(e.target.value))}
          style={{ "--at": (cake.people - FEWEST) / (MOST - FEWEST) } as CSSProperties}
        />
        <p aria-live="polite">
          <b>{capital(tiersInWords(stack.length))}</b>, {listed([...stack].reverse())} cm across.
          Cuts into {feeds(stack)} slices.
        </p>
      </div>

      <div className={s.options}>
        <fieldset className={s.fillings}>
          <legend>Filling</legend>
          {keys<FillingId>(FILLINGS).map((id) => {
            const f = FILLINGS[id];
            return (
              <label key={id}>
                <input
                  type="radio"
                  name="filling"
                  checked={cake.filling === id}
                  onChange={() => change({ filling: id })}
                />
                <span
                  className={s.swatch}
                  aria-hidden="true"
                  style={
                    { "--sponge": f.sponge, "--cream": f.cream, "--jam": f.jam } as CSSProperties
                  }
                />
                <span>{f.name}</span>
                <small>{f.extra ? `+£${f.extra} a tier` : ""}</small>
              </label>
            );
          })}
        </fieldset>

        <fieldset className={s.icings}>
          <legend>
            Icing <span>{ICINGS[cake.icing].name}</span>
          </legend>
          {keys<IcingId>(ICINGS).map((id) => (
            <label key={id} style={{ "--dab": ICINGS[id].color } as CSSProperties}>
              <input
                type="radio"
                name="icing"
                aria-label={ICINGS[id].name}
                checked={cake.icing === id}
                onChange={() => change({ icing: id })}
              />
            </label>
          ))}
        </fieldset>

        <fieldset className={s.edges}>
          <legend>Edge</legend>
          {keys<EdgeId>(EDGES).map((id) => (
            <label key={id}>
              <input
                type="radio"
                name="edge"
                checked={cake.edge === id}
                onChange={() => change({ edge: id })}
              />
              <span>{EDGES[id].name}</span>
              <small>{EDGES[id].extra ? `+£${EDGES[id].extra} a tier` : "No charge"}</small>
            </label>
          ))}
        </fieldset>

        <label className={s.words}>
          <span>
            Words on top <small>{`${WORDS_MAX - cake.words.length} letters left`}</small>
          </span>
          <input
            type="text"
            value={cake.words}
            maxLength={WORDS_MAX}
            placeholder="Leave empty for no plaque"
            autoComplete="off"
            onChange={(e) => change({ words: e.target.value })}
          />
        </label>
      </div>

      <div className={s.till}>
        <p className={s.price} aria-live="polite">
          <b>{pounds(price)}</b>
          <span>{`£${(price / cake.people).toFixed(2)} a person`}</span>
        </p>
        <button type="button" className={s.button} onClick={() => setOrdering(true)}>
          Order this cake
        </button>
      </div>
      <dl className={s.facts}>
        <div>
          <dt>Earliest day</dt>
          <dd>{earliest ? shortDate(earliest) : `In ${noticeFor(cake)} baking days`}</dd>
        </div>
        <div>
          <dt>Contains</dt>
          <dd>
            {capital(listed(allergensOf(cake)))}. Our kitchen uses nuts, so traces are possible.
          </dd>
        </div>
      </dl>
    </section>
  );
}
