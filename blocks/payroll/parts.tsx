"use client";

import { type CSSProperties, useState } from "react";
import s from "./payroll.module.css";
import {
  AFTER,
  BASE,
  FIRST,
  money,
  monthly,
  PEOPLE,
  payDates,
  plain,
  RULES,
  type Rule,
  STEP,
  slip,
  sumOf,
} from "./run";

const leila = slip(280000);
const PARTS = [
  {
    id: "gross",
    name: "Gross pay",
    sum: leila.gross,
    text: "What the contract says. Leila had a raise on 1 May, so it is £150 more than in April.",
  },
  {
    id: "tax",
    name: "Income tax",
    sum: leila.tax,
    text: "The first £1,050 of a month is free of tax. On the other £1,750 she pays 20 percent.",
  },
  {
    id: "insurance",
    name: "National insurance",
    sum: leila.insurance,
    text: "8 percent of the same £1,750. It counts towards her state pension.",
  },
  {
    id: "pension",
    name: "Pension",
    sum: leila.pension,
    text: "5 percent of the gross pay. It is still hers, she just gets it later.",
  },
  {
    id: "net",
    name: "Into her account",
    sum: leila.net,
    text: "What is left arrives on Friday 28 May. This is the number people look for, so it comes last and largest.",
  },
];

/** A payslip as one bar: every line lights up its share. */
export function Payslip() {
  const [on, setOn] = useState("net");
  const part = PARTS.find((p) => p.id === on) ?? PARTS[4];
  return (
    <div className={s.slip} data-on={on}>
      <div className={s.bar} aria-hidden="true">
        {["net", "pension", "insurance", "tax"].map((id) => {
          const p = PARTS.find((x) => x.id === id);
          return (
            <i
              key={id}
              data-lit={on === id || on === "gross"}
              style={{ flexGrow: p?.sum } as CSSProperties}
            />
          );
        })}
      </div>
      <div className={s.slipRow}>
        <ul>
          {PARTS.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                aria-pressed={p.id === on}
                onClick={() => setOn(p.id)}
                onPointerEnter={(e) => e.pointerType === "mouse" && setOn(p.id)}
                onFocus={() => setOn(p.id)}
              >
                <span>{p.name}</span>
                <b>
                  {p.id === "gross" || p.id === "net" ? "" : "−"}
                  {money(p.sum)}
                </b>
              </button>
            </li>
          ))}
        </ul>
        <p className={s.explain} aria-live="polite">
          {part.text}
        </p>
      </div>
    </div>
  );
}

export function Year() {
  const [rule, setRule] = useState<Rule>("friday");
  const dates = payDates(rule);
  const moved = dates.filter((d) => d.moved).length;
  return (
    <>
      <div className={s.yearTop}>
        <h2 id="year-title">Twelve paydays, known in January</h2>
        <fieldset className={s.pick}>
          <legend className={s.hidden}>Pay on</legend>
          {RULES.map((r) => (
            <button
              key={r.id}
              type="button"
              aria-pressed={r.id === rule}
              onClick={() => setRule(r.id)}
            >
              {r.name}
            </button>
          ))}
        </fieldset>
      </div>
      <ol className={s.year}>
        {dates.map((d) => (
          <li key={d.month} data-moved={Boolean(d.moved)}>
            <span>{d.month}</span>
            <b>{d.date}</b>
            <small>{d.moved || d.day}</small>
          </li>
        ))}
      </ol>
      <p className={s.yearNote}>
        {moved === 0
          ? "None of them falls on a weekend or a bank holiday in 2027."
          : `${moved} moved to the working day before. Bank holidays are those of England and Wales, 2027.`}
      </p>
    </>
  );
}

const total = (key: "gross" | "tax" | "insurance" | "pension" | "net") => plain(sumOf(key));
const FILES = [
  {
    id: "bank",
    name: "For your bank",
    file: "may-payments.csv",
    note: "One line per person, ready to upload. You approve it at your bank, we never touch the money.",
    head: ["Name", "Reference", "Amount"],
    rows: PEOPLE.map((p) => [p.name, "PAY MAY 27", plain(slip(p.gross).net)]),
    sum: ["8 payments", "", total("net")],
  },
  {
    id: "books",
    name: "For your accountant",
    file: "may-journal.csv",
    note: "Five lines that balance. It opens in any bookkeeping program that reads a table.",
    head: ["Account", "Debit", "Credit"],
    rows: [
      ["Wages", total("gross"), ""],
      ["Tax owed", "", total("tax")],
      ["Insurance owed", "", total("insurance")],
      ["Pension owed", "", total("pension")],
      ["Net pay owed", "", total("net")],
    ],
    sum: ["Balance", total("gross"), total("gross")],
  },
  {
    id: "pension",
    name: "For the pension",
    file: "may-pension.csv",
    note: "Gross and contribution for each person, five percent in this example.",
    head: ["Name", "Gross", "Paid in"],
    rows: PEOPLE.map((p) => [p.name, plain(p.gross), plain(slip(p.gross).pension)]),
    sum: ["8 people", total("gross"), total("pension")],
  },
];

export function Exports() {
  const [on, setOn] = useState("bank");
  const file = FILES.find((f) => f.id === on) ?? FILES[0];
  return (
    <div className={s.files}>
      <div>
        <h2 id="files-title">Three files leave the building</h2>
        <div className={s.fileList}>
          {FILES.map((f) => (
            <button key={f.id} type="button" aria-pressed={f.id === on} onClick={() => setOn(f.id)}>
              {f.name}
            </button>
          ))}
        </div>
        <p>{file.note}</p>
      </div>
      <table className={s.file}>
        <caption>{file.file}</caption>
        <thead>
          <tr>
            {file.head.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {file.rows.map((r) => (
            <tr key={r[0]}>
              <th scope="row">{r[0]}</th>
              <td>{r[1]}</td>
              <td>{r[2]}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">{file.sum[0]}</th>
            <td>{file.sum[1]}</td>
            <td>{file.sum[2]}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

export function Price() {
  const [people, setPeople] = useState(8);
  const [sent, setSent] = useState("");
  const sum = monthly(people);
  const extra = Math.max(0, people - STEP);
  return (
    <div className={s.price}>
      <div className={s.priceLeft}>
        <h2 id="price-title">
          <span>{people === 1 ? "1 person" : `${people} people`}</span>
          <strong>£{sum}</strong>
          <span>a month</span>
        </h2>
        <input
          type="range"
          min={1}
          max={80}
          value={people}
          aria-label="People you pay"
          aria-valuetext={`${people} people, £${sum} a month`}
          style={{ "--at": (people - 1) / 79 } as CSSProperties}
          onChange={(e) => setPeople(Number(e.target.value))}
        />
      </div>
      <div className={s.priceRight}>
        <dl>
          <div>
            <dt>Every month</dt>
            <dd>£{BASE}</dd>
          </div>
          <div>
            <dt>
              {Math.min(people, STEP)} × £{FIRST}
            </dt>
            <dd>£{Math.min(people, STEP) * FIRST}</dd>
          </div>
          <div data-off={extra === 0}>
            <dt>
              {extra > 0 ? `${extra} × £${AFTER}` : `From person ${STEP + 1}, £${AFTER} each`}
            </dt>
            <dd>£{extra * AFTER}</dd>
          </div>
        </dl>
        {sent ? (
          <p role="status" className={s.sent}>
            We wrote to {sent}. Your first two pay runs are free.
          </p>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSent(String(new FormData(e.currentTarget).get("email")));
            }}
          >
            <label htmlFor="payroll-email">Your work email</label>
            <div>
              <input
                id="payroll-email"
                name="email"
                type="email"
                required
                placeholder="you@shop.example"
              />
              <button type="submit">Try two runs free</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
