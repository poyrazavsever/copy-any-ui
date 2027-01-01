"use client";

import { useState } from "react";
import { AdvertPanel } from "./advert-panel";
import s from "./dash-campaigns.module.css";
import { type MonthId, months, plans, rowsOf, totalOf } from "./data";
import { Flow } from "./flow";
import { Table } from "./table";

export function Board() {
  const [monthId, setMonthId] = useState<MonthId>("may");
  const [may, setMay] = useState(plans.may);
  const [chosen, setChosen] = useState("search");

  const month = months.find((m) => m.id === monthId) ?? months[1];
  const open = monthId === "may";
  const rows = rowsOf(open ? may : plans.april);
  const total = totalOf(rows);
  const left = month.budget - total.spent;
  const row = rows.find((r) => r.id === chosen) ?? rows[0];

  /** One advert gets a new amount, the others keep theirs. It can only take what is left. */
  const give = (id: string, amount: number) => {
    const most = (rows.find((r) => r.id === id)?.spent ?? 0) + left;
    const next = Math.max(0, Math.min(most, amount));
    setMay((p) => ({
      spend: { ...p.spend, [id]: next },
      paused: { ...p.paused, [id]: false },
    }));
  };
  /** A paused advert gives its money back. Switched on again it takes it, as far as it is there. */
  const pause = (id: string, paused: boolean) =>
    setMay((p) => ({
      spend: paused ? p.spend : { ...p.spend, [id]: Math.min(p.spend[id], left) },
      paused: { ...p.paused, [id]: paused },
    }));

  return (
    <div className={s.board}>
      <header className={s.top}>
        <h1>{month.name} adverts</h1>
        <p>
          {open
            ? "Still a plan. A band that widens brings cheap orders."
            : "Closed. A band that widens brought cheap orders."}
        </p>
        <fieldset className={s.months}>
          <legend className={s.hidden}>Month</legend>
          {months.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={m.id === monthId}
              onClick={() => setMonthId(m.id)}
            >
              {m.name}
            </button>
          ))}
        </fieldset>
      </header>
      <Flow
        rows={rows}
        total={total}
        budget={month.budget}
        left={left}
        chosen={row.id}
        onChoose={setChosen}
      />
      <Table rows={rows} total={total} chosen={row.id} onChoose={setChosen} />
      <AdvertPanel
        row={row}
        month={month}
        open={open}
        left={left}
        onGive={(n) => give(row.id, n)}
        onPause={(on) => pause(row.id, on)}
      />
    </div>
  );
}
