"use client";

import { ChevronDown } from "lucide-react";
import s from "./car-dealer-used.module.css";
import { CarView } from "./car-view";
import { byId, CARS, type Car, number, pounds, title } from "./cars";
import { useYard } from "./yard-context";

/** A plain select with every car in it. Used wherever the page asks "which one?". */
export function CarSelect({
  id,
  label,
  value,
  onChange,
  without,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (id: string) => void;
  without?: string;
}) {
  return (
    <span className={s.select}>
      <label className={s.hidden} htmlFor={id}>
        {label}
      </label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
        {CARS.filter((c) => c.id !== without).map((c) => (
          <option key={c.id} value={c.id}>
            {title(c)}
          </option>
        ))}
      </select>
      <ChevronDown size={20} aria-hidden="true" />
    </span>
  );
}

export function Compare() {
  const { pair, setPair, runCost } = useYard();
  const left = byId(pair[0]);
  const right = byId(pair[1]);

  /** A row where the lower number is the better one, unless both are equal. */
  const lower = (name: string, of: (c: Car) => number, show: (n: number) => string) => {
    const [a, b] = [Math.round(of(left)), Math.round(of(right))];
    return { name, a: show(a), b: show(b), best: a === b ? "" : a < b ? "a" : "b" };
  };
  const plain = (name: string, of: (c: Car) => string) => ({
    name,
    a: of(left),
    b: of(right),
    best: "",
  });
  const rows = [
    lower("Price", (c) => c.price, pounds),
    lower("Fuel and tax a month", runCost, pounds),
    lower("Miles", (c) => c.miles, number),
    lower("Owners", (c) => c.owners, String),
    plain("Seats", (c) => String(c.seats)),
    plain("Runs on", (c) => `${c.fuel}, ${c.gearbox}`),
    plain("MOT until", (c) => c.mot),
  ];

  return (
    <section className={s.compare} id="compare" aria-labelledby="compare-title">
      <h2 id="compare-title">Nose to nose</h2>
      <div className={s.duel}>
        <CarView car={left} dots="numbered" />
        <CarView car={right} dots="numbered" flip />
      </div>
      <div className={s.duelTable}>
        <table>
          <caption className={s.hidden}>Two cars compared</caption>
          <thead>
            <tr>
              <th scope="col">
                <CarSelect
                  id="pair-a"
                  label="First car"
                  value={left.id}
                  without={right.id}
                  onChange={(id) => setPair([id, right.id])}
                />
              </th>
              <td />
              <th scope="col">
                <CarSelect
                  id="pair-b"
                  label="Second car"
                  value={right.id}
                  without={left.id}
                  onChange={(id) => setPair([left.id, id])}
                />
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.name}>
                <td data-best={r.best === "a" ? "" : undefined}>{r.a}</td>
                <th scope="row">{r.name}</th>
                <td data-best={r.best === "b" ? "" : undefined}>{r.b}</td>
              </tr>
            ))}
            <tr className={s.duelFaults}>
              {[left, right].map((c, i) => [
                i === 1 && (
                  <th scope="row" key="faults">
                    Faults
                  </th>
                ),
                <td key={c.id}>
                  <ol className={s.faults}>
                    {c.faults.map((f) => (
                      <li key={f.text}>{f.text}</li>
                    ))}
                  </ol>
                </td>,
              ])}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
