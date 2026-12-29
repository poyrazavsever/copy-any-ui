"use client";

import { Minus, Plus } from "lucide-react";
import { type CSSProperties, type KeyboardEvent, type MouseEvent, useRef } from "react";
import { BigBag } from "./bag";
import s from "./bakery-preorder.module.css";
import { BREADS, DAYS, pounds } from "./bread";
import { PotBack, PotFront } from "./drawings";
import { hop } from "./hop";
import { MOST, useOrder } from "./order-context";

export function Shelf() {
  const { day, setDay, of, add, remove } = useOrder();
  const tabs = useRef<HTMLDivElement>(null);

  const arrows = (e: KeyboardEvent) => {
    const now = DAYS.indexOf(day);
    const next = { ArrowRight: now + 1, ArrowLeft: now - 1, Home: 0, End: DAYS.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const at = (next + DAYS.length) % DAYS.length;
    setDay(DAYS[at].id);
    tabs.current?.querySelectorAll("button")[at].focus();
  };

  const put = (e: MouseEvent<HTMLElement>, id: (typeof day.shelf)[number]) => {
    if (of(id) >= MOST) return;
    const cell = e.currentTarget.closest<HTMLElement>("li");
    const root = e.currentTarget.closest<HTMLElement>("[data-oddney]");
    if (cell && root) hop(cell, root);
    add(id);
  };

  return (
    <section className={s.opening} aria-labelledby="day-title">
      <h1 id="day-title" className={s.title}>
        {day.id === "tue" ? (
          <>
            <span>Tomorrow,</span> <span>Tuesday</span>
          </>
        ) : (
          <>
            <span>This</span> <span>{day.name}</span>
          </>
        )}
      </h1>

      <div className={s.bar}>
        {/* biome-ignore lint/a11y/useSemanticElements: the days are tabs of one shelf */}
        <div
          ref={tabs}
          className={s.days}
          role="tablist"
          aria-label="Baking day"
          onKeyDown={arrows}
        >
          {DAYS.map((d) => (
            <button
              key={d.id}
              type="button"
              role="tab"
              id={`day-${d.id}`}
              aria-selected={d === day}
              aria-controls="shelf"
              aria-label={d.special ? `${d.name}, ${d.special}` : d.name}
              tabIndex={d === day ? 0 : -1}
              onClick={() => setDay(d.id)}
            >
              {d.name.slice(0, 3)}
              <span>{d.name.slice(3)}</span>
              {d.special && <i>{d.special}</i>}
            </button>
          ))}
        </div>
        <p className={s.deadline}>
          Order before <b>8 {day.id === "tue" ? "this" : `on ${day.before}`} evening</b>, collect
          from <b>7 in the morning</b>.
        </p>
      </div>

      <div className={s.counter}>
        <div className={s.cabinet} id="shelf" role="tabpanel" aria-labelledby={`day-${day.id}`}>
          <ul>
            {day.shelf.map((id, i) => {
              const bread = BREADS[id];
              const count = of(id);
              return (
                <li key={id} data-size={i < 4 ? "big" : "small"}>
                  <button
                    type="button"
                    className={s.bread}
                    aria-label={`Put a ${bread.name} in the bag, ${pounds(bread.price)}`}
                    onClick={(e) => put(e, id)}
                  >
                    <span
                      className={s.lean}
                      data-lean
                      style={{ "--w": bread.w, "--h": bread.h } as CSSProperties}
                    >
                      {id === "baton" && <PotBack className={s.pot} />}
                      <span className={s.spot}>
                        <svg viewBox={`0 0 ${bread.w} ${bread.h}`} aria-hidden="true" data-bread>
                          <use href={`#bread-${id}`} />
                        </svg>
                      </span>
                      {id === "baton" && <PotFront className={s.pot} />}
                    </span>
                  </button>
                  <div className={s.ticket}>
                    <div>
                      <h2>{bread.name}</h2>
                      <p className={s.price}>
                        {pounds(bread.price)} <span>{bread.grams} g</span>
                      </p>
                      <p className={s.allergens}>{bread.allergens.join(", ")}</p>
                    </div>
                    <div className={s.stepper} data-on={count > 0}>
                      <button
                        type="button"
                        aria-label={`One more: ${bread.name}`}
                        disabled={count >= MOST}
                        onClick={(e) => put(e, id)}
                      >
                        {count ? <b>{count}</b> : <Plus aria-hidden />}
                      </button>
                      {count > 0 && (
                        <button
                          type="button"
                          aria-label={`One less: ${bread.name}`}
                          onClick={() => remove(id)}
                        >
                          <Minus aria-hidden />
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
        <BigBag />
      </div>
    </section>
  );
}
