"use client";

import { useRef, useState } from "react";
import { Column, FREE } from "./column";
import s from "./dash-budget.module.css";
import {
  euros,
  firstPlan,
  firstPots,
  firstPurchases,
  INCOME,
  income,
  type MonthId,
  months,
  type Plan,
  placed,
  sum,
  TODAY,
} from "./data";
import { OpenPot } from "./pot";
import { Roll } from "./roll";

export function Budget() {
  const [pots, setPots] = useState(firstPots);
  const [month, setMonth] = useState<MonthId>("oct");
  const [plans, setPlans] = useState<Record<MonthId, Plan>>({ oct: firstPlan, nov: firstPlan });
  const [purchases, setPurchases] = useState(firstPurchases);
  const [chosen, setChosen] = useState("food");
  const count = useRef(0);
  const side = useRef<HTMLElement>(null);

  const plan = plans[month];
  const free = INCOME - placed(plan);
  const pot = pots.find((p) => p.id === chosen) ?? pots[0];
  const spent = Object.fromEntries(
    pots.map((p) => [p.id, month === "oct" ? sum(purchases[p.id]) : 0]),
  );
  const allSpent = Object.values(spent).reduce((a, b) => a + b, 0);

  /** Every change goes through here: nothing is lost and no pot drops below what is spent. */
  const move = (from: string, to: string, change: (now: number) => number) =>
    setPlans((all) => {
      const now = all[month];
      const has = (id: string) => (id === FREE ? INCOME - placed(now) : now[id]);
      const spare = (id: string) => Math.max(0, has(id) - (spent[id] ?? 0));
      const by = Math.max(-spare(to), Math.min(spare(from), change(has(to)) - has(to)));
      if (!by) return all;
      const next = { ...now };
      if (from !== FREE) next[from] -= by;
      if (to !== FREE) next[to] += by;
      return { ...all, [month]: next };
    });
  const pick = (id: string) => {
    setChosen(id);
    if (!matchMedia("(max-width: 900px)").matches) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    side.current?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
  };

  return (
    <div className={s.budget}>
      <header className={s.top}>
        <h1>{months[month].name}</h1>
        <p>
          {euros(INCOME)} {month === "oct" ? "came in" : "will come in"}
          <span>{income.map((i) => `${i.from} ${euros(i.cents)}`).join(", ")}</span>
        </p>
        <button type="button" onClick={() => setMonth(month === "oct" ? "nov" : "oct")}>
          {month === "oct" ? "Plan November" : "Back to October"}
        </button>
      </header>

      <section className={s.free} aria-label="Money without a place">
        <p data-some={free > 0}>
          <strong>
            <Roll>{euros(free)}</Roll>
          </strong>
          {free > 0 ? " has no place yet" : " left over. Every euro has a place."}
        </p>
        {free > 0 && (
          <button type="button" onClick={() => move(FREE, pot.id, (now) => now + free)}>
            Put it into {pot.name}
          </button>
        )}
      </section>

      <section className={s.stack} aria-label={`The pots of ${months[month].name}`}>
        <Column
          pots={pots}
          plan={plan}
          free={free}
          spent={spent}
          chosen={pot.id}
          word={month === "oct" ? "left" : "planned"}
          onPick={pick}
          onMove={move}
        />
        <p className={s.key}>
          {month === "oct" ? (
            <>
              <i /> {euros(allSpent)} spent by 17 October
            </>
          ) : (
            "Starts as a copy of October. Changes here stay in November."
          )}
        </p>
      </section>

      <section ref={side} className={s.side} aria-label={`Pot: ${pot.name}`}>
        <OpenPot
          key={`${pot.id}${month}`}
          pot={pot}
          month={month}
          plan={plan[pot.id]}
          free={free}
          list={month === "oct" ? purchases[pot.id] : []}
          saved={(pot.saving?.saved ?? 0) + (month === "nov" ? plans.oct[pot.id] : 0)}
          onPlan={(by) => move(FREE, pot.id, (now) => now + by)}
          onBuy={(what, cents) => {
            count.current += 1;
            const id = `new${count.current}`;
            setPurchases((all) => ({
              ...all,
              [pot.id]: [{ id, day: TODAY, what, cents }, ...all[pot.id]],
            }));
          }}
          onBack={(id) =>
            setPurchases((all) => ({ ...all, [pot.id]: all[pot.id].filter((p) => p.id !== id) }))
          }
          onSaving={(goal) =>
            setPots((all) =>
              all.map((p) =>
                p.id === pot.id
                  ? { ...p, saving: goal ? { goal, saved: p.saving?.saved ?? 0 } : null }
                  : p,
              ),
            )
          }
        />
      </section>
    </div>
  );
}
