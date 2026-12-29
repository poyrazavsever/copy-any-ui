"use client";

import s from "./grocer-corner.module.css";
import { pounds, ZONES } from "./products";
import { useShop } from "./shop-state";

export function Streets() {
  const { street, setStreet, minutes, fee } = useShop();
  return (
    <section className={s.streets} id="streets" aria-labelledby="streets-title" data-behind>
      <div className={s.streetsHead}>
        <h2 id="streets-title">Eighteen streets, on foot or by bike</h2>
        <p aria-live="polite">
          {fee && minutes
            ? `${street}: ${pounds(fee)}, at your door in about ${minutes} minutes. It is set in your basket.`
            : "Pick yours and the basket knows what delivery costs."}
        </p>
      </div>
      {ZONES.map((zone) => (
        <div key={zone.id} className={s.zone}>
          <div className={s.zoneFacts}>
            <h3>{zone.name}</h3>
            <p>
              {pounds(zone.fee)}, about {zone.minutes} minutes
            </p>
          </div>
          <ul>
            {zone.streets.map((name) => (
              <li key={name}>
                <button
                  type="button"
                  aria-pressed={street === name}
                  onClick={() => setStreet(street === name ? "" : name)}
                >
                  {name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
