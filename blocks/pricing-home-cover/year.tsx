"use client";

import { systems } from "./plan";
import { usePlan } from "./plan-state";
import s from "./pricing-home-cover.module.css";

const months =
  "January February March April May June July August September October November December".split(
    " ",
  );

export function Year() {
  const { plan, toggle } = usePlan();
  const inOrder = [...systems].sort((a, b) => a.month - b.month);
  const count = plan.on.length;
  return (
    <section className={s.year} id="checks" aria-labelledby="year-title">
      <div className={s.yearHead}>
        <h2 id="year-title">A year of checks</h2>
        <p>
          Every part you cover gets one visit a year, in the month that suits it. Your plan has{" "}
          <b>
            {count === 1
              ? "one visit"
              : `${["no", "", "two", "three", "four", "five"][count]} visits`}
          </b>
          .
        </p>
      </div>
      <ol className={s.months} aria-hidden="true">
        {months.map((m, i) => {
          const x = systems.find((y) => y.month === i);
          return (
            <li key={m} data-on={!!x && plan.on.includes(x.id)} data-visit={!!x}>
              {m.slice(0, 3)}
            </li>
          );
        })}
      </ol>
      <ul className={s.visits}>
        {inOrder.map((x) => {
          const on = plan.on.includes(x.id);
          return (
            <li key={x.id} data-on={on}>
              <h3>{months[x.month]}</h3>
              <p>{x.check}</p>
              {!on && (
                <button type="button" onClick={() => toggle(x.id)}>
                  Add {x.name.toLowerCase()}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
