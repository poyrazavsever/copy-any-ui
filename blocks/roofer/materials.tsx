"use client";

import { type CSSProperties, useState } from "react";
import { MATERIALS } from "./data";
import s from "./roofer.module.css";

const SORTS = [
  { id: "weight", name: "Lightest first" },
  { id: "life", name: "Longest life first" },
] as const;

function Range({ from, to, max, unit }: { from: number; to: number; max: number; unit: string }) {
  return (
    <div
      className={s.range}
      style={{ "--from": from / max, "--to": to / max } as CSSProperties}
      title={`${from} to ${to} ${unit}`}
    >
      <i aria-hidden="true" />
      <span>
        {from} to {to}
      </span>
    </div>
  );
}

export function Materials() {
  const [sort, setSort] = useState<"weight" | "life">("life");
  const rows = [...MATERIALS].sort((a, b) =>
    sort === "weight" ? a.weight[0] - b.weight[0] : b.life[1] - a.life[1],
  );
  return (
    <section className={s.materials} id="materials" aria-labelledby="materials-title">
      <div className={s.materialsHead}>
        <h2 id="materials-title">What it weighs, how long it lasts</h2>
        <fieldset className={s.sort} aria-label="Order of the table">
          {SORTS.map((o) => (
            <button
              key={o.id}
              type="button"
              aria-pressed={sort === o.id}
              onClick={() => setSort(o.id)}
            >
              {o.name}
            </button>
          ))}
        </fieldset>
      </div>
      <table>
        <thead>
          <tr>
            <th scope="col">Covering</th>
            <th scope="col">Weight, kg per m²</th>
            <th scope="col">Life, years</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((m) => (
            <tr key={m.name}>
              <th scope="row">
                {m.name}
                <span>{m.note}</span>
              </th>
              <td>
                <Range from={m.weight[0]} to={m.weight[1]} max={80} unit="kg per square metre" />
              </td>
              <td>
                <Range from={m.life[0]} to={m.life[1]} max={120} unit="years" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={s.small}>
        Usual ranges for a roof that is looked after. If you change to something heavier, the
        rafters must be checked first.
      </p>
    </section>
  );
}
