"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import s from "./e-bike.module.css";
import { EXTRAS, LEASE_FEE, PRICE, pounds } from "./facts";
import { useBike } from "./store";

const TERMS = [
  { name: "Buy it", months: 0 },
  { name: "12 months", months: 12 },
  { name: "24 months", months: 24 },
];

export function Price() {
  const { paint } = useBike();
  const [months, setMonths] = useState(24);
  const [picked, setPicked] = useState<string[]>([]);
  const extras = EXTRAS.filter((e) => picked.includes(e.id));
  const total = PRICE + extras.reduce((sum, e) => sum + e.price, 0) + (months > 0 ? LEASE_FEE : 0);
  return (
    <section className={s.price} id="price" aria-labelledby="price-title">
      <h2 id="price-title">One bike, one price</h2>
      <div className={s.priceBody}>
        <div>
          <fieldset className={s.choice}>
            <legend>How would you like to pay?</legend>
            {TERMS.map((t) => (
              <label key={t.name}>
                <input
                  type="radio"
                  name="term"
                  checked={months === t.months}
                  onChange={() => setMonths(t.months)}
                />
                <span>{t.name}</span>
              </label>
            ))}
          </fieldset>
          <fieldset className={s.extras}>
            <legend>Worth adding</legend>
            {EXTRAS.map((e) => (
              <label key={e.id}>
                <input
                  type="checkbox"
                  checked={picked.includes(e.id)}
                  onChange={() =>
                    setPicked((now) =>
                      now.includes(e.id) ? now.filter((i) => i !== e.id) : [...now, e.id],
                    )
                  }
                />
                <i>
                  <Check size={18} strokeWidth={3} aria-hidden="true" />
                </i>
                <span>{e.name}</span>
                <b>{pounds(e.price)}</b>
              </label>
            ))}
          </fieldset>
        </div>
        <div className={s.bill}>
          <p className={s.big} aria-live="polite">
            {pounds(months ? total / months : total)}
            {months > 0 && <span> a month</span>}
          </p>
          <dl>
            <div>
              <dt>Ostrey One, {paint.name}</dt>
              <dd>{pounds(PRICE)}</dd>
            </div>
            {extras.map((e) => (
              <div key={e.id}>
                <dt>{e.name}</dt>
                <dd>{pounds(e.price)}</dd>
              </div>
            ))}
            {months > 0 && (
              <div>
                <dt>Lease fee, once</dt>
                <dd>{pounds(LEASE_FEE)}</dd>
              </div>
            )}
            <div className={s.total}>
              <dt>{months ? `${months} payments, all together` : "All together"}</dt>
              <dd>{pounds(total)}</dd>
            </div>
          </dl>
          <p className={s.small}>
            {months
              ? "After the last payment the bike is yours. Leasing depends on a credit check; read the agreement before you sign."
              : "Charger, lock and first service come with it. Fourteen days to change your mind."}
          </p>
        </div>
      </div>
    </section>
  );
}
