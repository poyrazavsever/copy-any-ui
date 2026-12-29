"use client";

import { type CSSProperties, type KeyboardEvent, useRef } from "react";
import { useCanteen } from "./canteen";
import s from "./lunch-canteen.module.css";
import { ALLERGENS, KINDS, pounds, TODAY, WEEK } from "./menu";
import { Plate } from "./plates";

const TONES = [s.tomato, s.sky, s.olive, s.white, s.tomato];
const SPOTS = { soup: s.soup, main: s.main, veg: s.veg };

/**
 * Five sheets as wide as the open day lie on top of each other like roof tiles. Opening a day only
 * slides the sheets after it, so the whole motion is made of transforms and can turn back midway.
 */
export function Week() {
  const { day: open, setDay, avoid, toggleAvoid } = useCanteen();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: KeyboardEvent, i: number) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (i + step + WEEK.length) % WEEK.length;
    setDay(next);
    tabs.current[next]?.focus({ preventScroll: true });
  };

  const hits = WEEK.flatMap((d) => KINDS.map((k) => d.dishes[k.id])).filter((dish) =>
    dish.has.some((a) => avoid.includes(a)),
  ).length;

  return (
    <section id="week" aria-label="This week, 11 to 15 January">
      <div className={s.stage}>
        {WEEK.map((d, i) => {
          const isOpen = i === open;
          return (
            <article
              key={d.name}
              className={`${s.day} ${TONES[i]}`}
              data-open={isOpen}
              style={{ "--i": i, "--after": i > open ? 1 : 0 } as CSSProperties}
            >
              <h2 className={s.tabTitle}>
                <button
                  type="button"
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  className={s.tab}
                  aria-expanded={isOpen}
                  aria-controls={`day-${i}`}
                  onClick={() => setDay(i)}
                  onKeyDown={(e) => onKey(e, i)}
                >
                  <span className={s.shortDate}>{d.date.slice(0, 6)}</span>
                  <span className={s.dayName}>{d.name}</span>
                </button>
              </h2>

              <div id={`day-${i}`} className={s.inside} inert={!isOpen}>
                <div className={s.when}>
                  <p>
                    {d.date}
                    {i === TODAY ? ", today" : ""}
                  </p>
                  <a href="#office">
                    Order<span> for the office</span>
                  </a>
                </div>
                <div className={s.wells}>
                  {KINDS.map((k) => {
                    const dish = d.dishes[k.id];
                    const found = dish.has.filter((a) => avoid.includes(a));
                    return (
                      <div key={k.id} className={s.well}>
                        <h3>{dish.name}</h3>
                        <p>
                          {found.length ? (
                            <b>Contains {found.join(", ").toLowerCase()}</b>
                          ) : (
                            dish.with
                          )}
                        </p>
                        <p className={s.price}>
                          {k.label} <span>{pounds(k.pence)}</span>
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {KINDS.map((k) => (
                <div key={k.id} className={`${s.plate} ${SPOTS[k.id]}`}>
                  <Plate
                    day={i}
                    kind={k.id}
                    marked={d.dishes[k.id].has.some((a) => avoid.includes(a))}
                  />
                </div>
              ))}
            </article>
          );
        })}
      </div>

      <div className={s.allergens}>
        <h2 id="avoid-title">Empty any plate with</h2>
        {/* biome-ignore lint/a11y/useSemanticElements: a row of toggles, not a form fieldset */}
        <div role="group" aria-labelledby="avoid-title" className={s.toggles}>
          {ALLERGENS.map((a) => (
            <button
              key={a}
              type="button"
              aria-pressed={avoid.includes(a)}
              onClick={() => toggleAvoid(a)}
            >
              {a}
            </button>
          ))}
        </div>
        <p aria-live="polite">
          {avoid.length
            ? `${15 - hits} of 15 plates this week are made without ${avoid.join(", ").toLowerCase()}.`
            : "It all comes from one kitchen. With a serious allergy, please ring us first."}
        </p>
      </div>
    </section>
  );
}
