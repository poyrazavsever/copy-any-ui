"use client";

import s from "./apartment-building.module.css";
import { freeFlats, pounds, RESERVATION } from "./flats";
import { useFlat } from "./home";

const steps = [
  { when: "September 2026", what: "Foundations", text: "Finished.", state: "done" },
  {
    when: "January 2027",
    what: "Brickwork",
    text: "The frame stands. The bricks have reached the third floor.",
    state: "now",
  },
  { when: "April 2027", what: "Roof closed", text: "From here on rain no longer holds us up." },
  {
    when: "September 2027",
    what: "Kitchens and floors",
    text: "Last choice of colours is 30 June.",
  },
  { when: "November 2027", what: "Keys", text: "Expected. Your contract names the latest date." },
];

export function Dates() {
  const { flat } = useFlat();
  const shown = flat.status === "free" ? flat : freeFlats[0];
  const exchange = shown.price / 10 - RESERVATION;
  return (
    <section className={s.dates} id="dates" aria-labelledby="dates-title">
      <h2 id="dates-title">Keys in November, if the winter is kind</h2>
      <ol className={s.steps}>
        {steps.map((step) => (
          <li key={step.when} data-state={step.state}>
            <p>{step.when}</p>
            <div>
              <h3>{step.what}</h3>
              <p>{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className={s.pay}>
        <h3>What you pay, and when, for flat {shown.id}</h3>
        <dl>
          <div>
            <dt>To reserve. You can change your mind for 14 days and get it back.</dt>
            <dd>{pounds(RESERVATION)}</dd>
          </div>
          <div>
            <dt>When contracts are exchanged. With the fee, a tenth of the price.</dt>
            <dd>{pounds(exchange)}</dd>
          </div>
          <div>
            <dt>On the day you get the keys.</dt>
            <dd>{pounds(shown.price - RESERVATION - exchange)}</dd>
          </div>
          <div className={s.total}>
            <dt>Price of flat {shown.id}</dt>
            <dd>{pounds(shown.price)}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
