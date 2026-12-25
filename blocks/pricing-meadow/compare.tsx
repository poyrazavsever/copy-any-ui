"use client";

import { Check, Minus } from "lucide-react";
import { Fragment, useState } from "react";
import { euro, groups, type PlanId, persons, plans, total } from "./plans";
import s from "./pricing-meadow.module.css";

const Value = ({ v }: { v: string | boolean }) =>
  typeof v === "string" ? (
    v
  ) : (
    <>
      {v ? (
        <Check className={s.yes} aria-hidden="true" />
      ) : (
        <Minus className={s.no} aria-hidden="true" />
      )}
      <span className={s.quiet}>{v ? "Yes" : "No"}</span>
    </>
  );

/** The whole table. On a phone one plan is shown at a time, picked with the buttons above it. */
export function Compare({
  people,
  yearly,
  right,
}: {
  people: number;
  yearly: boolean;
  right: PlanId;
}) {
  const [shown, setShown] = useState<PlanId | null>(null);
  const one = shown ?? right;
  return (
    <section className={s.compare} aria-labelledby="meadow-compare">
      <h2 id="meadow-compare" className={s.heading}>
        What grows where
      </h2>
      <fieldset className={s.switch}>
        <legend className={s.quiet}>Plan to look at</legend>
        {plans.map((p) => (
          <label key={p.id}>
            <input
              type="radio"
              name="shown"
              checked={one === p.id}
              onChange={() => setShown(p.id)}
            />
            <span>{p.name}</span>
          </label>
        ))}
      </fieldset>
      <table className={s.table} data-shown={one}>
        <thead>
          <tr>
            <td />
            {plans.map((p) => (
              <th key={p.id} scope="col" data-plan={p.id} data-right={p.id === right || undefined}>
                {p.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr className={s.priceRow}>
            <th scope="row">
              For {persons(people)}, {yearly ? "a year" : "a month"}
            </th>
            {plans.map((p) => (
              <td key={p.id} data-plan={p.id}>
                {p.id === "patch" && people > 12 ? "Too small" : euro(total(p.id, people, yearly))}
              </td>
            ))}
          </tr>
        </tbody>
        {groups.map((g) => (
          <Fragment key={g.name}>
            <tbody>
              <tr>
                <th scope="rowgroup" colSpan={4} className={s.group}>
                  {g.name}
                </th>
              </tr>
              {g.rows.map((row) => (
                <tr key={row.name}>
                  <th scope="row">{row.name}</th>
                  {plans.map((p, i) => (
                    <td key={p.id} data-plan={p.id}>
                      <Value v={row.values[i]} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </Fragment>
        ))}
      </table>
    </section>
  );
}
