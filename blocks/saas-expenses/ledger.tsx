"use client";

import { Download } from "lucide-react";
import { useState } from "react";
import { add, type Category, pounds, SLIPS, vatOf } from "./data";
import s from "./saas-expenses.module.css";

const CATEGORIES: Category[] = ["Fuel", "Meals", "Supplies", "Travel"];
const plain = (pence: number) => (pence / 100).toFixed(2);
const TOTAL = add(SLIPS.map((x) => x.pence));
const VAT = add(SLIPS.map(vatOf));

function save() {
  const lines = SLIPS.map((x) =>
    [
      `2026-10-${String(x.day).padStart(2, "0")}`,
      x.shop,
      x.category,
      plain(x.pence - vatOf(x)),
      plain(vatOf(x)),
      plain(x.pence),
    ].join(","),
  );
  const csv = ["Date,Supplier,Category,Net,VAT,Total", ...lines].join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "crumple-october.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function Ledger() {
  const [byLine, setByLine] = useState(true);
  return (
    <section className={s.ledger} id="export" aria-labelledby="export-title">
      <div className={s.ledgerHead}>
        <h2 id="export-title">What your accountant opens</h2>
        <div className={s.ledgerTools}>
          <fieldset className={s.views}>
            <legend className={s.hidden}>How the export is grouped</legend>
            <label>
              <input
                type="radio"
                name="expense-export"
                checked={byLine}
                onChange={() => setByLine(true)}
              />
              <span>Line by line</span>
            </label>
            <label>
              <input
                type="radio"
                name="expense-export"
                checked={!byLine}
                onChange={() => setByLine(false)}
              />
              <span>By category</span>
            </label>
          </fieldset>
          <button type="button" className={s.solidInk} onClick={save}>
            <Download size={18} aria-hidden="true" /> Save this CSV
          </button>
        </div>
      </div>
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: the sheet scrolls, so the keyboard must reach it */}
      <section className={s.sheet} tabIndex={0} aria-label="October export, scrolls">
        <table>
          <thead>
            <tr>
              <th scope="col">{byLine ? "Date" : "Category"}</th>
              <th scope="col">{byLine ? "Supplier" : "Receipts"}</th>
              <th scope="col" className={s.wide}>
                {byLine ? "Category" : ""}
              </th>
              <th scope="col" className={s.wide}>
                Net
              </th>
              <th scope="col">VAT</th>
              <th scope="col">Total</th>
            </tr>
          </thead>
          <tbody>
            {byLine
              ? SLIPS.map((x) => (
                  <tr key={x.id}>
                    <td>{x.day} Oct</td>
                    <td>{x.shop}</td>
                    <td className={s.wide}>{x.category}</td>
                    <td className={s.wide}>{plain(x.pence - vatOf(x))}</td>
                    <td>{plain(vatOf(x))}</td>
                    <td>{plain(x.pence)}</td>
                  </tr>
                ))
              : CATEGORIES.map((c) => {
                  const all = SLIPS.filter((x) => x.category === c);
                  const sum = add(all.map((x) => x.pence));
                  const vat = add(all.map(vatOf));
                  return (
                    <tr key={c}>
                      <td>{c}</td>
                      <td>{all.length}</td>
                      <td className={s.wide} />
                      <td className={s.wide}>{plain(sum - vat)}</td>
                      <td>{plain(vat)}</td>
                      <td>{plain(sum)}</td>
                    </tr>
                  );
                })}
          </tbody>
          <tfoot>
            <tr>
              <td>October</td>
              <td>{byLine ? `${SLIPS.length} receipts` : SLIPS.length}</td>
              <td className={s.wide} />
              <td className={s.wide}>{pounds(TOTAL - VAT)}</td>
              <td>{pounds(VAT)}</td>
              <td>{pounds(TOTAL)}</td>
            </tr>
          </tfoot>
        </table>
      </section>
    </section>
  );
}
