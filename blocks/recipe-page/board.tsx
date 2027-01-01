"use client";

import { Check, Minus, Plus } from "lucide-react";
import { amount, INGREDIENTS, PEOPLE, type Step, usedUp } from "./recipe";
import s from "./recipe-page.module.css";
import { Roll } from "./roll";

export function People({ value, onChange }: { value: number; onChange: (next: number) => void }) {
  return (
    <fieldset className={s.people}>
      <legend className={s.srOnly}>How many people</legend>
      <button
        type="button"
        aria-label="One person fewer"
        disabled={value <= PEOPLE.min}
        onClick={() => onChange(value - 1)}
      >
        <Minus size={20} />
      </button>
      <output aria-live="polite">
        <b>
          <Roll text={String(value)} />
        </b>{" "}
        people
      </output>
      <button
        type="button"
        aria-label="One person more"
        disabled={value >= PEOPLE.max}
        onClick={() => onChange(value + 1)}
      >
        <Plus size={20} />
      </button>
    </fieldset>
  );
}

type BoardProps = {
  people: number;
  current: Step | undefined;
  done: ReadonlySet<string>;
  ready: ReadonlySet<string>;
  onReady: (id: string) => void;
};

/** What is still on the board, and what already went into the pan. */
export function Board({ people, current, done, ready, onReady }: BoardProps) {
  const used = INGREDIENTS.filter((item) => usedUp(item.id, done));
  const left = INGREDIENTS.filter((item) => !used.includes(item));
  return (
    <>
      <ul className={s.board}>
        {left.map((item) => (
          <li
            key={item.id}
            data-flip={item.id}
            data-place="board"
            data-now={current?.uses.includes(item.id)}
          >
            <label>
              <input
                type="checkbox"
                checked={ready.has(item.id)}
                onChange={() => onReady(item.id)}
              />
              <span className={s.tick} aria-hidden="true">
                <Check size={16} strokeWidth={3} />
              </span>
              <span className={s.itemName}>
                {item.name}
                {item.note && <small>{item.note}</small>}
              </span>
              <span className={s.itemAmount}>
                <Roll text={amount(item, people)} />
              </span>
            </label>
          </li>
        ))}
        {left.length === 0 && <li className={s.boardEmpty}>The board is empty. Wipe it.</li>}
      </ul>
      <div className={s.pan}>
        <h3>In the pan</h3>
        {used.length === 0 ? (
          <p>Nothing yet. Tick off a step and its things move here.</p>
        ) : (
          <ul>
            {used.map((item) => (
              <li key={item.id} data-flip={item.id} data-place="pan">
                {item.name}
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
