"use client";

import { useState } from "react";
import { FUNERALS, type Line, OTHERS, OURS, pounds, sum } from "./data";
import s from "./funeral-home.module.css";

const COLUMNS = [0, 1, 2] as const;

function Rows({ lines }: { lines: Line[] }) {
  return lines.map((l) => (
    <tr key={l.label}>
      <th scope="row">
        {l.label}
        {l.note && <small>{l.note}</small>}
      </th>
      {COLUMNS.map((i) => (
        <td data-col={i} key={i}>
          {l.cost[i] ? (
            pounds(l.cost[i])
          ) : (
            <>
              <span aria-hidden="true">–</span>
              <span className={s.hidden}>not needed</span>
            </>
          )}
        </td>
      ))}
    </tr>
  ));
}

function Part({ title, lines, className }: { title: string; lines: Line[]; className?: string }) {
  return (
    <tbody className={className}>
      <tr className={s.group}>
        <th scope="rowgroup">{title}</th>
        {COLUMNS.map((i) => (
          <td data-col={i} key={i}>
            {pounds(sum(lines, i))}
          </td>
        ))}
      </tr>
      <Rows lines={lines} />
    </tbody>
  );
}

export function Costs() {
  const [pick, setPick] = useState(1);
  return (
    <>
      {/* Phones show one funeral at a time */}
      <fieldset className={s.pick}>
        <legend className={s.hidden}>Show the costs of</legend>
        {FUNERALS.map((f, i) => (
          <label key={f.name}>
            <input
              checked={pick === i}
              name="funeral"
              onChange={() => setPick(i)}
              type="radio"
              value={i}
            />
            <span>{f.short}</span>
          </label>
        ))}
      </fieldset>
      <table className={s.costs} data-pick={pick}>
        <caption className={s.hidden}>Three funerals and what each part costs</caption>
        <thead>
          <tr>
            <td />
            {FUNERALS.map((f, i) => (
              <th data-col={i} key={f.name} scope="col">
                {f.name}
              </th>
            ))}
          </tr>
        </thead>
        <Part lines={OURS} title="Paid to us" />
        <Part className={s.others} lines={OTHERS} title="Paid to other people" />
        <tfoot>
          <tr>
            <th scope="row">The whole bill</th>
            {COLUMNS.map((i) => (
              <td data-col={i} key={i}>
                {pounds(sum(OURS, i) + sum(OTHERS, i))}
              </td>
            ))}
          </tr>
        </tfoot>
      </table>
    </>
  );
}
