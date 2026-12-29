"use client";

import { type CSSProperties, useState } from "react";
import { LINES, NET, pounds, VAT } from "./data";
import s from "./saas-crm-small.module.css";

const STEPS = [
  {
    name: "Quote",
    date: "8 March",
    title: "Quote for a porch roof",
    text: "She opens it on her phone and says yes with one button. You see when she has read it.",
  },
  {
    name: "Job",
    date: "6 April",
    title: "Porch roof, Tuesday 6 April, 8:00",
    text: "The same three lines, now with names and days. The crew sees the work and the gate, not the money.",
  },
  {
    name: "Invoice",
    date: "8 April",
    title: "Invoice 1190, due Thursday 22 April",
    text: "Nothing to type again. If the 22nd passes, she is on your list the next morning.",
  },
  {
    name: "Paid",
    date: "19 April",
    title: "Invoice 1190, paid Monday 19 April",
    text: "Your bookkeeper gets a file at the end of the month, with this line in it.",
  },
];

export function Once() {
  const [at, setAt] = useState(0);
  const step = STEPS[at];
  const job = at === 1;

  return (
    <section className={s.once} id="money" aria-labelledby="once-title">
      <h2 id="once-title">Type the price once.</h2>
      <fieldset className={s.line} style={{ "--part": at / (STEPS.length - 1) } as CSSProperties}>
        <legend className={s.hidden}>From quote to paid</legend>
        {STEPS.map((x, i) => (
          <label key={x.name} data-past={i <= at || undefined}>
            <input type="radio" name="step" checked={i === at} onChange={() => setAt(i)} />
            <i aria-hidden="true" />
            <b>{x.name}</b>
            <span>{x.date}</span>
          </label>
        ))}
      </fieldset>

      <div className={s.paper}>
        <div className={s.paperText} aria-live="polite">
          <h3>{step.title}</h3>
          <p>{step.text}</p>
        </div>
        <table>
          <caption className={s.hidden}>{step.title}</caption>
          <thead className={s.hidden}>
            <tr>
              <th scope="col">Work</th>
              <th scope="col">{job ? "Who" : "Amount"}</th>
              <th scope="col">{job ? "When" : "Price"}</th>
            </tr>
          </thead>
          <tbody>
            {LINES.map((l) => (
              <tr key={l.what}>
                <th scope="row">{l.what}</th>
                <td>{job ? l.who : l.amount}</td>
                <td>{job ? l.when : pounds(l.price)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot data-quiet={job || undefined}>
            <tr>
              <th scope="row">{job ? "Good to know" : "VAT, 20%"}</th>
              <td />
              <td>{job ? "Lift the gate" : pounds(VAT)}</td>
            </tr>
            <tr>
              <th scope="row">{job ? "Ready by" : at === 3 ? "Paid" : "To pay"}</th>
              <td />
              <td>{job ? "Wed 7 April" : pounds(NET + VAT)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
