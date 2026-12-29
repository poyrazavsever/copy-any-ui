"use client";

import { useBasket } from "./basket";
import s from "./pide-oven.module.css";
import { BRANCHES, HOURS } from "./shop";

export function Branches() {
  const { branch, setBranch } = useBasket();
  return (
    <section className={s.branches} id="branches" aria-labelledby="branches-title">
      <h2 id="branches-title">Two ovens, eleven minutes apart</h2>
      <div className={s.road}>
        <span>Harbour</span>
        <i />
        <b>Ferry Steps</b>
        <i data-long="">
          <em>11 minutes on foot</em>
        </i>
        <b>Kiln Yard</b>
        <i />
        <span>Railway station</span>
      </div>
      <div className={s.pair}>
        {BRANCHES.map((b) => (
          <article key={b.id}>
            <h3>{b.name}</h3>
            <address>{b.address}</address>
            <dl>
              <div>
                <dt>Open</dt>
                <dd>Every day, {HOURS}</dd>
              </div>
              <div>
                <dt>Seats</dt>
                <dd>{b.seats}</dd>
              </div>
              <div>
                <dt>Parking</dt>
                <dd>{b.parking}</dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd>
                  <a href={`tel:${b.tel}`}>{b.phone}</a>
                </dd>
              </div>
            </dl>
            <button
              type="button"
              className={s.button}
              aria-pressed={branch.id === b.id}
              onClick={() => setBranch(b.id)}
            >
              {branch.id === b.id ? "Your pickup counter" : `Pick up at ${b.name}`}
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
