"use client";

import { Minus, Plus, X } from "lucide-react";
import { useRef, useState } from "react";
import { BANDS, bandOf, FIRST_AGE, feesFor, LAST_AGE, MAX_CHILDREN, pounds } from "./data";
import s from "./private-school.module.css";

const ORDER = ["First child", "Second child", "Third child", "Fourth child"];

export function Fees() {
  const [children, setChildren] = useState([
    { id: 1, age: 11 },
    { id: 2, age: 7 },
  ]);
  const nextId = useRef(3);
  const add = useRef<HTMLButtonElement>(null);
  const { lines, term, year, month } = feesFor(children);
  const setAge = (id: number, age: number) =>
    setChildren(children.map((c) => (c.id === id ? { ...c, age } : c)));

  return (
    <section className={s.fees} id="fees" aria-labelledby="fees-title">
      <div className={s.feesText}>
        <h2 id="fees-title">What it costs</h2>
        <p>
          Three terms a year. Lunch, books, swimming, clubs and VAT are in the fee. Trips that stay
          overnight are not.
        </p>
        <table>
          <caption className={s.hidden}>Fee for one child</caption>
          <thead className={s.hidden}>
            <tr>
              <th scope="col">Age on 1 September</th>
              <th scope="col">A term</th>
            </tr>
          </thead>
          <tbody>
            {BANDS.map((b) => (
              <tr key={b.name}>
                <th scope="row">
                  {b.name} <span>{b.years}</span>
                </th>
                <td>
                  {pounds(b.term)} <span>a term</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          The eldest pays the whole fee, the second child 10% less, and every further child 20%
          less.
        </p>
      </div>

      <div className={s.sum}>
        <h3>Your family</h3>
        <ul>
          {lines.map((l, n) => (
            <li key={l.id}>
              <div className={s.stepper}>
                <button
                  type="button"
                  aria-label={`${ORDER[n]}, one year younger`}
                  disabled={l.age === FIRST_AGE}
                  onClick={() => setAge(l.id, l.age - 1)}
                >
                  <Minus size={18} aria-hidden="true" />
                </button>
                <output aria-label={`${ORDER[n]}, age`}>{l.age}</output>
                <button
                  type="button"
                  aria-label={`${ORDER[n]}, one year older`}
                  disabled={l.age === LAST_AGE}
                  onClick={() => setAge(l.id, l.age + 1)}
                >
                  <Plus size={18} aria-hidden="true" />
                </button>
              </div>
              <p>
                {ORDER[n]}
                <span>
                  {bandOf(l.age).years}
                  {l.off > 0 && `, ${l.off}% less`}
                </span>
              </p>
              <b>{pounds(l.term)}</b>
              {children.length > 1 && (
                <button
                  type="button"
                  className={s.remove}
                  aria-label={`Remove the ${ORDER[n].toLowerCase()}, age ${l.age}`}
                  onClick={() => {
                    setChildren(children.filter((c) => c.id !== l.id));
                    requestAnimationFrame(() => add.current?.focus({ preventScroll: true }));
                  }}
                >
                  <X size={18} aria-hidden="true" />
                </button>
              )}
            </li>
          ))}
        </ul>
        <button
          type="button"
          ref={add}
          className={s.addChild}
          aria-disabled={children.length === MAX_CHILDREN}
          onClick={() => {
            if (children.length === MAX_CHILDREN) return;
            setChildren([...children, { id: nextId.current++, age: FIRST_AGE }]);
          }}
        >
          <Plus size={18} aria-hidden="true" />
          {children.length === MAX_CHILDREN ? "For more than four, please ring us" : "Add a child"}
        </button>
        <div className={s.total} aria-live="polite">
          <p>
            <b>{pounds(term)}</b> a term
          </p>
          <p>
            {pounds(year)} a year, or {pounds(month)} a month over twelve months
          </p>
        </div>
      </div>
    </section>
  );
}
