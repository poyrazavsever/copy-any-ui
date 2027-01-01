import { useState } from "react";
import { AIRLINES, clock, DAYS, ENDS, endOf, euros, startOf, type Way } from "./data";
import s from "./flight-results.module.css";
import { bagCost, costOf, type Search } from "./search";

const WAYS: [Way, string][] = [
  ["out", "Out"],
  ["back", "Back"],
];

/** What you have taken so far and the true sum. */
export function Foot({ search }: { search: Search }) {
  const { picks, total } = search;
  const [held, setHeld] = useState(0);
  const ready = !!picks.out && !!picks.back;

  return (
    <footer className={s.foot}>
      <p className={s.total} role="status">
        <strong>{euros(total)}</strong>
        {ready ? "for one, both ways" : "for one, so far"}
      </p>
      {WAYS.map(([way, name]) => {
        const p = picks[way];
        const [from, to] = ENDS[way];
        const extra = p ? bagCost(p.flight, p.bags) : 0;
        const day = DAYS[way].find((d) => d.date === p?.date);
        return (
          <button
            aria-current={search.way === way || undefined}
            className={s.taken}
            data-picked={!!p || undefined}
            key={way}
            onClick={() => search.setWay(way)}
            type="button"
          >
            <strong>
              {name}
              {p && day
                ? ` ${day.name} ${day.date} May, ${clock(startOf(p.flight), from)} to ${clock(endOf(p.flight), to)}`
                : ""}
            </strong>
            <span>
              {p
                ? `${AIRLINES[p.flight.airline].name}, ${euros(p.flight.price)}${extra ? ` and ${euros(extra)} for bags` : ""}`
                : "Take a flight by its price"}
            </span>
          </button>
        );
      })}
      <button
        className={s.go}
        disabled={!ready || held === total}
        onClick={() => picks.out && picks.back && setHeld(costOf(picks.out) + costOf(picks.back))}
        type="button"
      >
        {ready && held === total ? "Held for 20 min" : "Continue"}
      </button>
    </footer>
  );
}
