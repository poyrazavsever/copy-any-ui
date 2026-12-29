import type { CSSProperties } from "react";
import s from "./dash-restaurant-floor.module.css";
import { covers, hhmm, KITCHEN_LIMIT, NOW, type Shift } from "./shift";

function verdict(slots: ReturnType<typeof covers>) {
  const over = slots.filter((x) => x.from + 30 > NOW && x.total > KITCHEN_LIMIT);
  if (over.length === 0) return "The kitchen can keep up all evening.";
  if (over.length === 1) {
    const extra = over[0].total - KITCHEN_LIMIT;
    return `${hhmm(over[0].from)} is ${extra} ${extra === 1 ? "guest" : "guests"} over the kitchen limit.`;
  }
  const times = over.map((x) => hhmm(x.from));
  return `${times.slice(0, -1).join(", ")} and ${times.at(-1)} are over the kitchen limit.`;
}

/** Guests by the half hour they sit down, one block a party. The chosen party is outlined. */
export function Covers({ shift, chosen }: { shift: Shift; chosen?: string }) {
  const slots = covers(shift);
  return (
    <section className={s.covers} aria-labelledby="dash-restaurant-floor-covers">
      <div className={s.coversText}>
        <h2 id="dash-restaurant-floor-covers">Covers by half hour</h2>
        <p>{verdict(slots)}</p>
        <p className={s.key}>
          <span data-seated>Sat down</span>
          <span>Booked</span>
        </p>
      </div>
      <div className={s.chart} style={{ "--limit": KITCHEN_LIMIT } as CSSProperties}>
        <p className={s.limit}>
          <span>Limit {KITCHEN_LIMIT}</span>
        </p>
        <ol>
          {slots.map((x) => (
            <li key={x.from} data-now={(NOW >= x.from && NOW < x.from + 30) || undefined}>
              <span className={s.bar}>
                <b>
                  {x.total}
                  <span className={s.hidden}> covers at</span>
                </b>
                {x.parts.map((c) => (
                  <i
                    key={c.id}
                    data-seated={c.seated || undefined}
                    data-chosen={c.id === chosen || undefined}
                    style={{ "--n": c.size } as CSSProperties}
                  />
                ))}
              </span>
              <span className={s.slot}>{hhmm(x.from)}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
