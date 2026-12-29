"use client";

import { useState } from "react";
import s from "./saas-stock.module.css";

type Field = "name" | "count" | "cost" | "supplier" | "none";

const FIELDS: Record<Field, string> = {
  name: "Name",
  count: "Count",
  cost: "Cost",
  supplier: "Supplier",
  none: "Leave out",
};
const NEEDED = ["name", "count", "cost"] as const;

const COLUMNS = [
  { head: "what", cells: ["Oat biscuits", "Lamp oil", "Rye flour", "Clothes pegs"] },
  { head: "pcs now", cells: ["14", "6", "a few", "31"] },
  { head: "ex VAT", cells: ["1.35", "4.80", "2.20", "0.75"] },
  { head: "who", cells: ["Hobday", "Fenn", "Hobday", "Fenn"] },
  { head: "Dad’s notes", cells: ["top shelf", "keep upright", "", "blue ones"] },
];

export function Bring() {
  const [match, setMatch] = useState<Field[]>(["name", "none", "cost", "supplier", "none"]);
  const [done, setDone] = useState(false);

  const missing = NEEDED.filter((f) => !match.includes(f));
  const choose = (at: number, field: Field) => {
    setDone(false);
    // A field belongs to one column, so choosing it again moves it.
    setMatch((all) => all.map((f, i) => (i === at ? field : f === field ? "none" : f)));
  };
  const cell = (field: Field, row: number) => COLUMNS[match.indexOf(field)]?.cells[row];
  const count = (row: number) => {
    const v = cell("count", row);
    return v && /^\d+$/.test(v) ? v : null;
  };
  const uncounted = COLUMNS[0].cells.filter((_, row) => !count(row)).length;

  return (
    <section className={s.bring} id="import" aria-labelledby="import-title">
      <div className={s.bringHead}>
        <h2 id="import-title">Bring the spreadsheet, mess and all</h2>
        <p>
          Tell us once what each column means. We guessed most of this one. Which column is the
          count?
        </p>
      </div>

      <ul className={s.sheet}>
        {COLUMNS.map((c, i) => (
          <li key={c.head} data-off={match[i] === "none" || undefined}>
            <label>
              <span>{c.head}</span>
              <select value={match[i]} onChange={(e) => choose(i, e.target.value as Field)}>
                {Object.entries(FIELDS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <ol>
              {c.cells.map((v, row) => (
                <li key={COLUMNS[0].cells[row]}>{v || "\u00a0"}</li>
              ))}
            </ol>
          </li>
        ))}
      </ul>

      <div className={s.bringEnd}>
        <p role="status">
          {missing.length
            ? `Still missing: ${missing.map((f) => FIELDS[f].toLowerCase()).join(", ")}.`
            : done
              ? `4 products are in.${uncounted ? ` ${uncounted} waits for its first count.` : ""}`
              : uncounted
                ? `Ready. “a few” is not a number, so rye flour comes in uncounted.`
                : "Ready."}
        </p>
        <button type="button" disabled={missing.length > 0 || done} onClick={() => setDone(true)}>
          {done ? "Done" : "Bring in 4 products"}
        </button>
      </div>
    </section>
  );
}
