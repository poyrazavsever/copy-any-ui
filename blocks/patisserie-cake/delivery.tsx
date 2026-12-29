"use client";

import type { CSSProperties } from "react";
import { BANDS, bandFor, PLACES, pounds, priceOf, SETUP, setupFor, stackFor } from "./cakes";
import s from "./patisserie-cake.module.css";
import { useShop } from "./shop";

export function Delivery() {
  const { cake, place, setPlace } = useShop();
  const { miles, name } = PLACES[place];
  const band = bandFor(miles);
  const fee = BANDS[band].fee;
  const setup = setupFor(cake, miles);
  const tall = stackFor(cake.people).length > 2;

  return (
    <section className={s.delivery} id="delivery" aria-labelledby="delivery-title">
      <h2 id="delivery-title">How far is the party?</h2>

      <fieldset className={s.road} style={{ "--gone": miles / 30 } as CSSProperties}>
        <legend className={s.hidden}>Where the cake is going</legend>
        {PLACES.map((p, i) => (
          <label key={p.name} style={{ "--mile": p.miles / 30 } as CSSProperties}>
            <input type="radio" name="place" checked={place === i} onChange={() => setPlace(i)} />
            <b>{p.name}</b>
            <span>{p.miles ? `${p.miles} miles` : "Our shop"}</span>
          </label>
        ))}
      </fieldset>

      <div className={s.fees}>
        <table>
          <caption className={s.hidden}>Delivery and set-up fees by distance</caption>
          <thead>
            <tr>
              <th scope="col">Distance</th>
              <th scope="col">Delivery</th>
              <th scope="col">Set-up, 3 or 4 tiers</th>
            </tr>
          </thead>
          <tbody>
            {BANDS.map((b, i) => (
              <tr key={b.label} data-on={i === band || undefined}>
                <th scope="row">{b.label}</th>
                <td>{b.fee ? pounds(b.fee) : "Free"}</td>
                <td>{b.fee ? pounds(SETUP) : "None"}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className={s.sum} aria-live="polite">
          <p>
            {miles === 0
              ? "You collect. The cake comes in a tall box that sits flat in a car boot."
              : tall
                ? `We drive to ${name}, stack the tiers at the venue and leave when it stands straight.`
                : `We drive to ${name} and put the cake where you want it. No set-up fee for this size.`}
          </p>
          <dl>
            <div>
              <dt>The cake on the stand</dt>
              <dd>{pounds(priceOf(cake))}</dd>
            </div>
            <div>
              <dt>Delivery</dt>
              <dd>{pounds(fee)}</dd>
            </div>
            <div>
              <dt>Set-up</dt>
              <dd>{pounds(setup)}</dd>
            </div>
            <div>
              <dt>Altogether</dt>
              <dd>{pounds(priceOf(cake) + fee + setup)}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
