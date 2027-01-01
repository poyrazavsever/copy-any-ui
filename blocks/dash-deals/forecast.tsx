import type { CSSProperties } from "react";
import s from "./dash-deals.module.css";
import { chanceOf, expected, months, type Offer, pounds, ROOM, worth } from "./data";

/** Three months as one long bar. Every block is an offer, as wide as its sum times its chance. */
export function Forecast({
  offers,
  chosen,
  flying,
  onChoose,
}: {
  offers: Offer[];
  chosen: string | null;
  /** This one is on its way, its place in the bar is kept free. */
  flying: string | null;
  onChoose: (id: string) => void;
}) {
  const live = offers.filter((o) => o.stage !== "lost");
  const all = expected(live);
  const scale = Math.max(ROOM, all);
  const sure = (o: Offer) => chanceOf(o.stage);
  let begin = 0;
  /** Names of short months keep their distance from each other. */
  let free = 0;
  const groups = months.map((name, m) => {
    // The surest stand first, so the bar gets paler to the right within a month.
    const list = live
      .filter((o) => o.month === m)
      .sort((a, b) => sure(b) - sure(a) || b.sum - a.sum || a.name.localeCompare(b.name));
    const label = Math.max(free, begin / scale);
    const group = { name, list, sum: expected(list), begin, label };
    if (group.sum) free = label + 0.15;
    begin += group.sum;
    return group;
  });

  return (
    <section className={s.forecast} aria-label="Forecast for spring">
      <p className={s.sum}>
        <strong aria-live="polite">{pounds(all)}</strong>
        <span>
          {all <= ROOM
            ? `expected this spring. Our teams can build ${pounds(ROOM)}.`
            : `expected this spring, ${pounds(all - ROOM)} more than our teams can build.`}
        </span>
      </p>
      <div
        className={s.bar}
        // On a phone every month has its own bar, and the fullest one sets the scale.
        style={{ "--zoom": scale / Math.max(1, ...groups.map((g) => g.sum)) } as CSSProperties}
      >
        {groups.map((g) => {
          let from = 0;
          return (
            <div
              key={g.name}
              className={s.month}
              data-empty={!g.sum}
              style={{ "--begin": g.begin / scale, "--label": g.label } as CSSProperties}
            >
              <p>
                <b>{g.name}</b> {pounds(g.sum)}
              </p>
              <div>
                {g.list.map((o) => {
                  const at = from;
                  from += worth(o);
                  const part = worth(o) / scale;
                  return (
                    <button
                      key={o.id}
                      type="button"
                      className={s.block}
                      data-block={o.id}
                      data-stage={o.stage}
                      data-on={o.id === chosen}
                      data-flying={o.id === flying}
                      aria-label={`${o.name}, ${pounds(worth(o))} of ${pounds(o.sum)}`}
                      style={{ "--from": at / scale, "--size": part } as CSSProperties}
                      onClick={() => onChoose(o.id)}
                    >
                      <span>{o.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
