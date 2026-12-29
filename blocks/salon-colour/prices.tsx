"use client";

import { fromShade, hours, planCount, planPrice, SERVICES, toShade } from "./plan";
import s from "./salon-colour.module.css";
import { useColour } from "./state";
import { HEM, outline } from "./strands";
import { toneVars } from "./swatches";

const LENGTHS = [
  { name: "Short", note: "to the chin", d: outline(350) },
  { name: "Medium", note: "to the shoulder", d: outline(510) },
  { name: "Long", note: "past the shoulder", d: outline(HEM) },
];

export function Prices() {
  const { from, to, plan } = useColour();
  const goal = toShade(to);
  return (
    <section className={s.prices} id="prices" aria-labelledby="prices-title">
      <div className={s.pricesHead}>
        <h2 id="prices-title">Prices by length</h2>
        <p>
          Thick hair costs the same as fine hair. A wash and a rough dry are included, a cut is not.
        </p>
      </div>
      <table style={toneVars(goal.tones)}>
        <thead>
          <tr>
            <th scope="col">
              <span className={s.hidden}>Service</span>
            </th>
            {LENGTHS.map((l) => (
              <th scope="col" key={l.name}>
                <svg viewBox="300 10 400 780" aria-hidden="true">
                  <path d={l.d} />
                </svg>
                {l.name}
                <small>{l.note}</small>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {SERVICES.map((x) => {
            const count = planCount(plan, x.id);
            return (
              <tr key={x.id} data-used={count > 0 || undefined}>
                <th scope="row">
                  {x.name}
                  {count > 0 && (
                    <em>{count > 1 ? `${count} times in your plan` : "in your plan"}</em>
                  )}
                  <small>
                    {x.note}, {hours(x.minutes)}
                  </small>
                </th>
                {x.price.map((p) => (
                  <td key={p}>£{p}</td>
                ))}
              </tr>
            );
          })}
        </tbody>
        {plan.possible && (
          <tfoot>
            <tr>
              <th scope="row">
                Your plan
                <small>
                  {fromShade(from).name} to {goal.name}, {plan.visits.length}{" "}
                  {plan.visits.length === 1 ? "visit" : "visits"}
                </small>
              </th>
              {([0, 1, 2] as const).map((i) => (
                <td key={i}>£{planPrice(plan, i)}</td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
    </section>
  );
}
