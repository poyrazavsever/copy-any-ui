"use client";

import { useRef, useState } from "react";
import s from "./dash-rent.module.css";
import {
  payments as before,
  repairs as firstRepairs,
  flats,
  money,
  type Payment,
  type Repair,
  standing,
  TODAY,
} from "./data";
import { FlatPanel } from "./flat-panel";
import { Houses, List } from "./houses";

export function Desk() {
  const [payments, setPayments] = useState<Payment[]>(before);
  const [repairs, setRepairs] = useState<Repair[]>(firstRepairs);
  const [visits, setVisits] = useState<Record<string, number>>({ r2: 1 });
  const [reminded, setReminded] = useState<string[]>([]);
  const [chosen, setChosen] = useState("fennel-4");
  const [view, setView] = useState<"houses" | "list">("houses");
  const panel = useRef<HTMLDivElement>(null);

  const flat = flats.find((f) => f.id === chosen) ?? flats[0];
  const due = flats.reduce((sum, f) => sum + f.rent, 0);
  const came = payments.reduce((sum, p) => sum + p.amount, 0);
  const waiting = flats.filter((f) => standing(f, payments).left > 0).length;

  const pick = (id: string) => {
    setChosen(id);
    if (matchMedia("(max-width: 1020px)").matches) {
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      panel.current?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    }
  };
  const pay = (amount: number) =>
    setPayments((all) => [
      ...all,
      { id: Math.max(...all.map((p) => p.id)) + 1, flat: flat.id, amount, day: TODAY },
    ]);
  const look = { payments, chosen, onPick: pick };

  return (
    <div className={s.desk}>
      <div className={s.stage}>
        <header className={s.top}>
          <div>
            <h1>March rent</h1>
            <p>Today is Monday 8 March</p>
          </div>
          <fieldset className={s.views}>
            <legend className={s.hidden}>Show the flats as</legend>
            {(["houses", "list"] as const).map((v) => (
              <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>
                {v === "houses" ? "Houses" : "List"}
              </button>
            ))}
          </fieldset>
        </header>
        {view === "houses" ? <Houses {...look} /> : <List {...look} />}
        <section className={s.sum} aria-label="This month">
          <p>
            <b>{money(came)}</b> of {money(due)} is in
          </p>
          <p>
            {waiting
              ? `${money(due - came)} to come from ${waiting} ${waiting === 1 ? "flat" : "flats"}`
              : "Every flat has paid"}
          </p>
          <span className={s.bar} aria-hidden="true">
            <span style={{ transform: `scaleX(${came / due})` }} />
          </span>
        </section>
      </div>
      <div ref={panel} className={s.side}>
        <FlatPanel
          key={flat.id}
          flat={flat}
          payments={payments}
          repairs={repairs.filter((r) => r.flat === flat.id)}
          visits={visits}
          reminded={reminded.includes(flat.id)}
          onPay={pay}
          onUndo={(id) => setPayments((all) => all.filter((p) => p.id !== id))}
          onRemind={() => setReminded((all) => [...all, flat.id])}
          onMove={(id, state) =>
            setRepairs((all) => all.map((r) => (r.id === id ? { ...r, state } : r)))
          }
          onVisit={(id, visit) => setVisits((all) => ({ ...all, [id]: visit }))}
        />
      </div>
    </div>
  );
}
