"use client";

import { count, HELP, HOUR, PRODUCT_IDS, PRODUCTS, pounds } from "./data";
import { useOrder } from "./order";
import s from "./print-shop.module.css";

/** The table the calculator at the top reads from. Every price is a button that picks it. */
export function Prices() {
  const { order, q, set, pick } = useOrder();
  const { p } = q;
  const extras = [...p.papers, ...p.finishes].filter((x) => x.add > 0);
  return (
    <section className={s.prices} id="prices" aria-labelledby="prices-title">
      <div className={s.pricesHead}>
        <h2 id="prices-title">The whole price list</h2>
        <div className={s.tabs}>
          {PRODUCT_IDS.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === order.product}
              onClick={() => id !== order.product && pick(id)}
            >
              {PRODUCTS[id].tab}
            </button>
          ))}
        </div>
      </div>
      <table>
        <caption>
          {p.size}, on {p.papers[0].name} gsm. VAT included where it is due.
        </caption>
        <thead>
          <tr>
            <th scope="col">Amount</th>
            <th scope="col">{p.sides[0]}</th>
            <th scope="col">{p.sides[1]}</th>
            <th scope="col">Working days</th>
          </tr>
        </thead>
        <tbody>
          {p.steps.map((step, i) => (
            <tr key={step.amount}>
              <th scope="row">{count(step.amount)}</th>
              {([0, 1] as const).map((side) => (
                <td key={side}>
                  <button
                    type="button"
                    aria-pressed={order.step === i && order.side === side}
                    aria-label={`${count(step.amount)}, ${p.sides[side]}, £${step.prices[side]}`}
                    onClick={() => set({ step: i, side })}
                  >
                    £{step.prices[side]}
                  </button>
                </td>
              ))}
              <td>{step.days}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={s.extras}>
        {extras.map((x) => (
          <span key={x.name}>
            {x.name} <b>+{x.add}%</b>
            {x.days ? " and a day" : ""}
          </span>
        ))}
      </p>
    </section>
  );
}

export function LayoutHelp() {
  const { order, set } = useOrder();
  return (
    <section className={s.help} id="layout" aria-labelledby="help-title">
      <div>
        <h2 id="help-title">No file yet? Sit down with Oluchi.</h2>
        <p>
          Layout help is {pounds(HOUR)} an hour, billed by the half hour. You sit next to the screen
          and say stop when it looks right. It adds one working day.
        </p>
      </div>
      <fieldset>
        <legend className={s.hidden}>Layout help</legend>
        {HELP.map((h, i) => (
          <label key={h.name}>
            <input
              type="radio"
              name="layout-help"
              checked={order.help === i}
              onChange={() => set({ help: i })}
              className={s.hidden}
            />
            <span>
              <b>{h.name}</b>
              <small>{h.note}</small>
            </span>
            <span>{h.hours ? `${h.hours === 0.5 ? "½" : h.hours} h` : ""}</span>
            <strong>{h.hours ? pounds(h.hours * HOUR) : "Free"}</strong>
          </label>
        ))}
      </fieldset>
    </section>
  );
}
