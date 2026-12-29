"use client";

import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import s from "./butcher-halal.module.css";
import { CutView, LifeSize } from "./cut-view";
import { DISHES, type DishId, dishOf, dishPence, pounds, weight } from "./data";
import { Pan } from "./pans";
import { Stepper, useShop } from "./shop";

export function Chooser() {
  const { add } = useShop();
  const [id, setId] = useState<DishId>("biryani");
  const [people, setPeople] = useState(4);
  const [apart, setApart] = useState(true);
  /** The first picture is finished; only a picked dish plays the cutting. */
  const [picked, setPicked] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const dish = dishOf(id);
  const pence = dishPence(dish, people);

  useEffect(() => {
    if (!picked) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => setApart(true), still ? 0 : 560);
    return () => window.clearTimeout(timer);
  }, [picked]);

  const pick = (next: DishId) => {
    if (next === id) return;
    setId(next);
    setApart(false);
    setPicked((n) => n + 1);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const now = DISHES.findIndex((item) => item.id === id);
    const next = {
      ArrowRight: (now + 1) % DISHES.length,
      ArrowLeft: (now + DISHES.length - 1) % DISHES.length,
      Home: 0,
      End: DISHES.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    pick(DISHES[next].id);
    tabs.current[next]?.focus();
  };

  return (
    <>
      <div className={s.stove} role="tablist" aria-label="Dishes" onKeyDown={onKeyDown}>
        {DISHES.map((item, i) => (
          <button
            key={item.id}
            ref={(node) => {
              tabs.current[i] = node;
            }}
            type="button"
            role="tab"
            id={`dish-${item.id}`}
            aria-selected={item.id === id}
            aria-controls="board"
            tabIndex={item.id === id ? 0 : -1}
            onClick={() => pick(item.id)}
          >
            <Pan id={item.id} />
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      <div className={s.board} id="board" role="tabpanel" aria-labelledby={`dish-${id}`}>
        <div className={s.stage}>
          <CutView key={id} dish={id} apart={apart} fresh={picked > 0} />
          <button type="button" className={s.quiet} onClick={() => setApart((now) => !now)}>
            {apart ? "Put it back together" : "Cut it"}
          </button>
        </div>

        <div className={s.lifeColumn}>
          <LifeSize dish={id} />
          <p>
            {id === "roast" ? "Shank end" : "One piece"}, {dish.cm} cm.{" "}
            <a href="#sizes">Check it on your screen</a>
          </p>
        </div>

        <div className={s.answer}>
          <h2>{dish.cut}</h2>
          <p className={s.why}>{dish.why}</p>
          <dl className={s.facts}>
            <div>
              <dt>Bone</dt>
              <dd>{dish.bone}</dd>
            </div>
            <div>
              <dt>Cut</dt>
              <dd>{dish.size}</dd>
            </div>
            <div>
              <dt>Each person</dt>
              <dd>{dish.grams} g</dd>
            </div>
            <div>
              <dt>A kilo</dt>
              <dd>{pounds(dish.perKilo)}</dd>
            </div>
          </dl>
          <div className={s.order}>
            <div className={s.people}>
              <span aria-hidden="true">People</span>
              <Stepper
                label="People"
                value={people}
                min={1}
                max={20}
                less={() => setPeople((n) => n - 1)}
                more={() => setPeople((n) => n + 1)}
              />
            </div>
            <p className={s.price} aria-live="polite">
              <b>{pounds(pence)}</b>
              <span>{weight(dish.grams * people)}</span>
            </p>
          </div>
          <button
            type="button"
            className={s.solid}
            onClick={() =>
              add({
                id: `${id}-${people}`,
                name: `${dish.cut} for ${dish.label.toLowerCase()}`,
                note: `${weight(dish.grams * people)}, ${dish.bone.toLowerCase()}, ${dish.size.toLowerCase()}`,
                pence,
              })
            }
          >
            Add to basket
          </button>
        </div>
      </div>
    </>
  );
}
