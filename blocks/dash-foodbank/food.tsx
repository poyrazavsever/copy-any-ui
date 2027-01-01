"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import s from "./dash-foodbank.module.css";
import { firstIn, firstOut, kilos, type Load, MORNING } from "./data";
import { Roll } from "./roll";

const kg = (n: number) => n.toLocaleString("en-GB");

function Row({
  title,
  list,
  onTick,
}: {
  title: string;
  list: Load[];
  onTick: (id: string) => void;
}) {
  return (
    <div>
      <h3>
        {title} <b>{kg(kilos(list))} kg</b>
      </h3>
      <ul>
        {list.map((l) => (
          <li key={l.id}>
            <button type="button" aria-pressed={l.done} onClick={() => onTick(l.id)}>
              <i>{l.done && <Check aria-hidden="true" />}</i>
              {l.name} <span>{l.kg}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** What arrives and leaves today. Tick it when it happened and the store follows. */
export function Food() {
  const [into, setInto] = useState(firstIn);
  const [out, setOut] = useState(firstOut);
  const tick = (list: Load[], id: string) =>
    list.map((l) => (l.id === id ? { ...l, done: !l.done } : l));
  return (
    <section className={s.food} aria-label="Food today">
      <p>
        <strong>
          <Roll>{kg(MORNING + kilos(into, true) - kilos(out, true))}</Roll> kg
        </strong>
        in the store now, {kg(MORNING + kilos(into) - kilos(out))} kg tonight
      </p>
      <Row title="Coming in today" list={into} onTick={(id) => setInto(tick(into, id))} />
      <Row title="Going out today" list={out} onTick={(id) => setOut(tick(out, id))} />
    </section>
  );
}
