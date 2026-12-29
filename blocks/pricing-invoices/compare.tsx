"use client";

import { Check, Minus } from "lucide-react";
import { PlanPicker, useMonth } from "./month";
import { type Key, money, number, plans } from "./plans";
import s from "./pricing-invoices.module.css";

const limits: [string, Key][] = [
  ["Invoices a month", "invoices"],
  ["People who can send", "people"],
  ["Currencies", "currencies"],
];

/** A feature and the first plan that has it. */
const features: [string, number][] = [
  ["Your logo, no mention of ours", 0],
  ["Quotes that turn into invoices", 0],
  ["A free login for your accountant", 0],
  ["Reminders for late payers", 0],
  ["Repeating invoices", 1],
  ["Statements for each client", 1],
  ["Matching with your bank feed", 2],
  ["A second pair of eyes before sending", 3],
  ["API and webhooks", 3],
  ["Help by phone", 4],
];

export function Compare() {
  const { plan, view } = useMonth();
  return (
    <section className={s.compare} id="compare" aria-labelledby="compare-title">
      <h2 id="compare-title">What each step adds</h2>
      <PlanPicker from={0} className={s.onPhone} />
      <table className={s.table} data-show={view}>
        <caption className={s.srOnly}>The five plans side by side</caption>
        <thead>
          <tr>
            <td />
            {plans.map((p, i) => (
              <th key={p.name} scope="col" data-i={i} data-yours={i === plan}>
                {p.name}
                {i === plan && <span className={s.srOnly}>, your plan</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr className={s.prices}>
            <th scope="row">Price a month</th>
            {plans.map((p, i) => (
              <td key={p.name} data-i={i} data-yours={i === plan}>
                {money(p.price)}
              </td>
            ))}
          </tr>
          {limits.map(([label, key]) => (
            <tr key={key}>
              <th scope="row">{label}</th>
              {plans.map((p, i) => (
                <td key={p.name} data-i={i} data-yours={i === plan}>
                  {number(p[key])}
                </td>
              ))}
            </tr>
          ))}
          {features.map(([label, from]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              {plans.map((p, i) => (
                <td key={p.name} data-i={i} data-yours={i === plan} data-no={i < from}>
                  {i < from ? <Minus aria-hidden="true" /> : <Check aria-hidden="true" />}
                  <span className={s.srOnly}>{i < from ? "No" : "Yes"}</span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className={s.vat}>Prices in pounds, before VAT.</p>
    </section>
  );
}
