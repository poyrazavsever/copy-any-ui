import type { CSSProperties } from "react";
import s from "./dash-garage-jobs.module.css";
import {
  type Car,
  CLOSE,
  clock,
  DAY_HOURS,
  hoursOf,
  lateBy,
  MECHANICS,
  NOW,
  OPEN,
  type Plan,
} from "./jobs";

type Props = { cars: Car[]; plan: Plan; picked?: string; onPick: (id: string) => void };

const at = (t: number) => `${(((t - OPEN) / (CLOSE - OPEN)) * 100).toFixed(3)}%`;
const TICKS = [480, 600, 720, 840, 960];

/** When a car is in its mechanic's hands: from the first spanner to the last, past and planned. */
function spans(car: Car, plan: Plan) {
  const slot = plan[car.id];
  if (car.doneAt) return [[car.from ?? NOW, car.doneAt]];
  if (!slot || (slot.start >= CLOSE && car.place.at === "yard")) return [];
  if (car.place.at === "lift") return [[car.from ?? NOW, slot.finish]];
  const ahead = [slot.start, slot.finish];
  return car.from !== undefined && car.from < NOW ? [ahead, [car.from, NOW]] : [ahead];
}

export function MechanicDay({ cars, plan, picked, onPick }: Props) {
  return (
    <section className={s.day} aria-labelledby="garage-day">
      <h2 id="garage-day">Work for today</h2>
      <p className={s.axis} aria-hidden="true">
        {TICKS.map((t) => (
          <span key={t} style={{ left: at(t) }}>
            {clock(t)}
          </span>
        ))}
      </p>
      <ul className={s.rows} style={{ "--now": at(NOW), "--lunch": at(750) } as CSSProperties}>
        {MECHANICS.map((m) => {
          const mine = cars.filter((c) => c.mechanic === m);
          const hours = mine.reduce((n, c) => n + hoursOf(c), 0);
          return (
            <li key={m}>
              <p>
                <b>{m}</b>
                <span data-late={hours > DAY_HOURS || undefined}>
                  {hours} of {DAY_HOURS} hours
                </span>
              </p>
              <div className={s.track}>
                {mine.flatMap((c) =>
                  spans(c, plan).map(([from, to], i) => {
                    const style = {
                      left: at(from),
                      width: `calc(${at(OPEN + Math.min(to, CLOSE) - from)} - 2px)`,
                    };
                    const look = {
                      className: s.stint,
                      style,
                      "data-late": lateBy(c, plan) > 0 || undefined,
                      "data-done": c.doneAt || i > 0 || undefined,
                      "data-picked": c.id === picked || undefined,
                    };
                    const number = <span key="number">{c.plate.slice(3)}</span>;
                    return c.place.at === "gone" || i > 0 ? (
                      <div key={`${c.id}${from}`} {...look} aria-hidden="true">
                        {to - from >= 45 && number}
                      </div>
                    ) : (
                      <button
                        key={c.id}
                        type="button"
                        {...look}
                        aria-pressed={c.id === picked}
                        aria-label={`${c.plate}, ${c.job}, ${clock(from)} to ${clock(to)}${lateBy(c, plan) ? ", late" : ""}`}
                        onClick={() => onPick(c.id)}
                      >
                        {to - from >= 45 && number}
                      </button>
                    );
                  }),
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
