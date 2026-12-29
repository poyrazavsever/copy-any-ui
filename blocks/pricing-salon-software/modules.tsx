"use client";

import { Count } from "./count";
import s from "./pricing-salon-software.module.css";
import { useSalon } from "./salon";
import { chairsText, type Extra, extraSum, extras, plans, pounds, VAT } from "./sums";

export function Modules() {
  const { chairs, on, toggle, best, cost, times, period, yearly } = useSalon();
  const total = cost(best);
  const others = plans.filter((p) => p.id !== best.id && chairs <= p.upTo);

  const note = (extra: Extra) => {
    if (best.has.includes(extra.id)) return `in ${best.name}`;
    return extra.perChair ? `${chairs} × ${pounds(extra.price * times)}` : `a ${period}`;
  };

  return (
    <div className={s.modules}>
      <ul className={s.switches}>
        {extras.map((extra) => (
          <li key={extra.id}>
            <label className={s.switchRow}>
              <input
                type="checkbox"
                role="switch"
                checked={on.includes(extra.id)}
                aria-checked={on.includes(extra.id)}
                onChange={() => toggle(extra.id)}
              />
              <i aria-hidden="true" />
              <span className={s.switchText}>
                <b>{extra.name}</b>
                <span>{extra.text}</span>
              </span>
              <span className={s.switchSum}>
                <b>
                  {best.has.includes(extra.id)
                    ? "Included"
                    : pounds(extraSum(extra, chairs) * times)}
                </b>
                <span>{note(extra)}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>

      <section className={s.bill} aria-labelledby="bill-title">
        <h3 id="bill-title">
          One {period} on {best.name}
        </h3>
        <dl>
          {best.base > 0 && (
            <div>
              <dt>Base fee</dt>
              <dd>{pounds(best.base * times)}</dd>
            </div>
          )}
          <div>
            <dt>
              {chairsText(chairs)} × {pounds(best.chair * times)}
            </dt>
            <dd>{pounds(chairs * best.chair * times)}</dd>
          </div>
          {extras
            .filter((e) => on.includes(e.id))
            .map((e) => (
              <div key={e.id} className={s.billExtra}>
                <dt>{e.name}</dt>
                <dd>
                  {best.has.includes(e.id) ? "included" : pounds(extraSum(e, chairs) * times)}
                </dd>
              </div>
            ))}
          <div className={s.billTotal}>
            <dt>Total</dt>
            <dd>
              <Count value={total} />
            </dd>
          </div>
        </dl>
        <p>
          {pounds(Math.round(total * (1 + VAT) * 100) / 100)} with VAT at 20%.
          {yearly && ` Before VAT that is ${pounds(Math.round((total / 12) * 100) / 100)} a month.`}
        </p>
        <p>The same salon on {others.map((p) => `${p.name}: ${pounds(cost(p))}`).join(", on ")}.</p>
      </section>
    </div>
  );
}
