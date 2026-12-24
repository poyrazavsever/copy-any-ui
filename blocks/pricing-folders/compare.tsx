"use client";

import { Check, Minus } from "lucide-react";
import { Price } from "./drawer";
import { groups, type Plan, plans } from "./plans";
import s from "./pricing-folders.module.css";

export function Compare({
  yearly,
  plan,
  onChoose,
}: {
  yearly: boolean;
  plan: Plan["id"];
  onChoose: (id: Plan["id"]) => void;
}) {
  return (
    <section id="compare" className={s.compare} aria-labelledby="folders-compare">
      <h2 id="folders-compare" className={s.h2}>
        What goes in each folder
      </h2>
      {/* Phones and small tablets show one plan at a time, picked by its tab. */}
      <fieldset className={s.pick}>
        <legend className={s.srOnly}>Plan to look at</legend>
        {plans.map((p) => (
          <label key={p.id} data-plan={p.id}>
            <input
              type="radio"
              name="compare-plan"
              checked={p.id === plan}
              onChange={() => onChoose(p.id)}
            />
            {p.name}
          </label>
        ))}
      </fieldset>
      <table className={s.table} data-show={plan}>
        <caption className={s.srOnly}>Tidy, Steady and Ahead compared</caption>
        <thead>
          <tr>
            <td />
            {plans.map((p) => (
              <th key={p.id} scope="col" data-plan={p.id}>
                <div className={s.head}>
                  <span className={s.headName}>{p.name}</span>
                  <Price plan={p} yearly={yearly} />
                </div>
              </th>
            ))}
          </tr>
        </thead>
        {groups.map((g) => (
          <tbody key={g.name}>
            <tr className={s.group}>
              <th scope="colgroup" colSpan={4}>
                {g.name}
              </th>
            </tr>
            {g.rows.map(([label, ...cells]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                {cells.map((c, i) => (
                  <td key={plans[i].id} data-plan={plans[i].id}>
                    {typeof c === "string" ? (
                      c
                    ) : (
                      <>
                        {c ? <Check aria-hidden="true" /> : <Minus aria-hidden="true" data-no />}
                        <span className={s.srOnly}>{c ? "Included" : "Not included"}</span>
                      </>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </section>
  );
}
