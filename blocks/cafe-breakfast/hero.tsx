"use client";

import { Minus, Plus } from "lucide-react";
import { type CSSProperties, useRef } from "react";
import s from "./cafe-breakfast.module.css";
import { PlateArt } from "./crockery";
import {
  bill,
  CUP,
  cups,
  DISH,
  DISHES,
  enough,
  exact,
  MAX_PEOPLE,
  type Plate,
  pounds,
  radius,
  seatAngle,
} from "./table";
import { useTable } from "./table-context";

/** Table units to a share of the table top, so the drawing scales with its box. */
const place = (x: number, y: number, r: number, R: number) =>
  ({
    "--x": `${((x / R) * 50).toFixed(2)}cqw`,
    "--y": `${((y / R) * 50).toFixed(2)}cqw`,
    "--k": (r / R).toFixed(4),
  }) as CSSProperties;

function OnTable({ plate, R, onTake }: { plate: Plate; R: number; onTake: () => void }) {
  const { send } = useTable();
  const dish = DISH[plate.dish];
  return (
    <button
      type="button"
      className={s.plate}
      data-leaving={plate.leaving || undefined}
      disabled={plate.leaving}
      aria-label={`Take ${dish.name.toLowerCase()} off the table`}
      title={dish.name}
      style={
        { ...place(plate.x, plate.y, dish.r, R), "--wait": `${plate.wait * 65}ms` } as CSSProperties
      }
      onClick={onTake}
    >
      <span className={s.shade} />
      <span
        className={s.turning}
        style={{ "--turn": `${plate.turn}deg` } as CSSProperties}
        onAnimationEnd={() => plate.leaving && send({ type: "gone", key: plate.key })}
      >
        <PlateArt dish={plate.dish} />
      </span>
    </button>
  );
}

export function Hero() {
  const { table, dishes, send } = useTable();
  const top = useRef<HTMLDivElement>(null);
  const { people, plates, note } = table;
  const R = radius(people);
  const sums = bill(dishes, people);
  const fill = enough(dishes, people);

  return (
    <section className={s.hero} aria-labelledby="cafe-title">
      <div className={s.title}>
        <h1 id="cafe-title">
          Eggs <span>until</span> <span>three</span>
        </h1>
        <p>All-day breakfast in small plates, put in the middle and shared. Lay your table.</p>
      </div>

      <div className={s.stage}>
        {/* biome-ignore lint/a11y/useSemanticElements: a fieldset cannot be a size container in every browser */}
        <div
          className={s.room}
          id="table"
          ref={top}
          role="group"
          tabIndex={-1}
          aria-label={`Table for ${people} with ${dishes.length} plates`}
        >
          {Array.from({ length: people }, (_, seat) => `chair ${seat + 1}`).map((name, seat) => (
            <span
              key={name}
              className={s.chair}
              style={{ "--angle": `${seatAngle(seat, people)}deg` } as CSSProperties}
            />
          ))}
          <div className={s.top}>
            {cups(people).map((cup, seat) => (
              <span
                // biome-ignore lint/suspicious/noArrayIndexKey: a cup belongs to its seat number
                key={seat}
                className={`${s.plate} ${s.cup}`}
                style={place(cup.x, cup.y, CUP, R)}
              >
                <span className={s.shade} />
                <PlateArt dish="cup" />
              </span>
            ))}
            {plates.map((plate) => (
              <OnTable
                key={plate.key}
                plate={plate}
                R={R}
                onTake={() => {
                  send({ type: "take", dish: plate.dish, key: plate.key });
                  top.current?.focus({ preventScroll: true });
                }}
              />
            ))}
          </div>
        </div>
      </div>

      <div className={s.bill}>
        {/* biome-ignore lint/a11y/useSemanticElements: two buttons and a number, not a form */}
        <div className={s.people} role="group" aria-label="People at the table">
          <button
            type="button"
            aria-label="One person fewer"
            disabled={people === 1}
            onClick={() => send({ type: "people", people: people - 1 })}
          >
            <Minus size={18} aria-hidden="true" />
          </button>
          <span>
            {people} {people === 1 ? "person" : "people"}
          </span>
          <button
            type="button"
            aria-label="One person more"
            disabled={people === MAX_PEOPLE}
            onClick={() => send({ type: "people", people: people + 1 })}
          >
            <Plus size={18} aria-hidden="true" />
          </button>
        </div>
        <dl className={s.sums}>
          <div>
            <dt>Each</dt>
            <dd className={s.each}>{exact(sums.each)}</dd>
          </div>
          <div>
            <dt>The table</dt>
            <dd>{exact(sums.total)}</dd>
          </div>
        </dl>
        <p className={s.enough}>
          <b>{fill.title}.</b> {fill.hint}
          {sums.saving > 0 && ` Set price, ${pounds(sums.saving)} saved.`}
        </p>
        <p className={s.note} role="status">
          {note}
        </p>
      </div>

      <div className={s.list}>
        <div className={s.listHead}>
          <h2>Small plates</h2>
          <button type="button" onClick={() => send({ type: "clear" })} disabled={!dishes.length}>
            Clear table
          </button>
        </div>
        <ul>
          {DISHES.map((dish) => {
            const count = dishes.filter((id) => id === dish.id).length;
            return (
              <li key={dish.id} data-on={count > 0 || undefined}>
                <button
                  type="button"
                  className={s.add}
                  aria-label={`Add ${dish.name.toLowerCase()}, ${pounds(dish.price)}`}
                  onClick={() => send({ type: "add", dish: dish.id })}
                >
                  <span>{dish.name}</span>
                  <span className={s.price}>{exact(dish.price)}</span>
                  <Plus size={18} aria-hidden="true" />
                </button>
                {count > 0 && (
                  <span className={s.count}>
                    <button
                      type="button"
                      aria-label={`One ${dish.name.toLowerCase()} fewer`}
                      onClick={() => send({ type: "take", dish: dish.id })}
                    >
                      <Minus size={18} aria-hidden="true" />
                    </button>
                    <span>
                      {count}
                      <span className={s.unseen}> on the table</span>
                    </span>
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
