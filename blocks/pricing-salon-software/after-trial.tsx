"use client";

import { useState } from "react";
import s from "./pricing-salon-software.module.css";
import { useSalon } from "./salon";
import { chairsText, pounds } from "./sums";

type Step = { day: number; title: string; text: string };

export function AfterTrial() {
  const { chairs, chosen, cost, period } = useSalon();
  const [stay, setStay] = useState(false);

  const leaving: Step[] = [
    {
      day: 1,
      title: "Everything is on",
      text: "We ask for no card, so there is nothing to cancel.",
    },
    {
      day: 23,
      title: "One email",
      text: "A week’s notice, with a button to download your clients.",
    },
    {
      day: 31,
      title: "The diary turns read-only",
      text: "You can still look up every appointment. Online booking pauses.",
    },
    {
      day: 90,
      title: "We delete it",
      text: "Clients, photos and notes. We write to you a week before.",
    },
  ];
  const staying: Step[] = [
    {
      day: 1,
      title: "Everything is on",
      text: "All five extras too, so you find out which ones you use.",
    },
    {
      day: 23,
      title: "We send you the sum",
      text: `${chairsText(chairs)} on ${chosen.name}: ${pounds(cost(chosen))} a ${period}, plus VAT.`,
    },
    {
      day: 30,
      title: "You add a card",
      text: "Or set up a Direct Debit. Change chairs and extras while you are there.",
    },
    {
      day: 31,
      title: "The first bill",
      text: "Your diary carries on. Nothing has to be set up again.",
    },
  ];

  return (
    <section className={s.after} id="trial" aria-labelledby="after-title">
      <div className={s.afterHead}>
        <h2 id="after-title">
          Day 31 costs nothing <br />
          unless you say so.
        </h2>
        <fieldset className={s.fork}>
          <legend>After 30 free days</legend>
          <label>
            <input type="radio" name="fork" checked={!stay} onChange={() => setStay(false)} />
            <span>I do nothing</span>
          </label>
          <label>
            <input type="radio" name="fork" checked={stay} onChange={() => setStay(true)} />
            <span>I stay</span>
          </label>
        </fieldset>
      </div>
      <ol className={s.days}>
        {(stay ? staying : leaving).map((step) => (
          <li key={`${stay}-${step.day}`}>
            <span className={s.day}>
              <span>Day</span> {step.day}
            </span>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
