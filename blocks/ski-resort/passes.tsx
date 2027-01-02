"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { DAYS, euros, type Party, passPrice, quote, type Who } from "./data";
import s from "./ski-resort.module.css";

const PEOPLE: { who: Who; one: string; many: string; age: string }[] = [
  { who: "adult", one: "adult", many: "Adults", age: "18 and over" },
  { who: "teen", one: "teenager", many: "Teenagers", age: "13 to 17" },
  { who: "child", one: "child", many: "Children", age: "6 to 12" },
];
const MOST = 6;

export function Passes() {
  const [days, setDays] = useState(3);
  const [party, setParty] = useState<Party>({ adult: 2, teen: 0, child: 2 });
  const [held, setHeld] = useState(false);
  const bill = quote(days, party);
  const saved = quote(1, party).total * days - bill.total;
  const heads = party.adult + party.teen + party.child;
  const dayWord = days === 1 ? "1 day" : `${days} days`;

  const change = (who: Who, by: number) => {
    setHeld(false);
    setParty({ ...party, [who]: Math.min(MOST, Math.max(0, party[who] + by)) });
  };

  return (
    <section className={s.passes} id="passes" aria-labelledby="passes-title">
      <h2 id="passes-title">How many days?</h2>
      <fieldset className={s.days}>
        <legend className={s.srOnly}>Days in a row</legend>
        {DAYS.map((day) => (
          <label key={day}>
            <input
              type="radio"
              name="ski-days"
              value={day}
              checked={day === days}
              onChange={() => {
                setHeld(false);
                setDays(day);
              }}
            />
            <span>{day}</span>
          </label>
        ))}
      </fieldset>

      <div className={s.desk}>
        <div className={s.party}>
          {PEOPLE.map(({ who, many, one, age }) => (
            <fieldset key={who} className={s.person} aria-label={many}>
              <p>
                <b>{many}</b>
                <span>
                  {age}, {euros(passPrice(who, days))} each
                </span>
              </p>
              <button
                type="button"
                aria-label={`One ${one} fewer`}
                disabled={party[who] === 0}
                onClick={() => change(who, -1)}
              >
                <Minus size={20} aria-hidden="true" />
              </button>
              <output aria-live="polite">{party[who]}</output>
              <button
                type="button"
                aria-label={`One ${one} more`}
                disabled={party[who] === MOST}
                onClick={() => change(who, 1)}
              >
                <Plus size={20} aria-hidden="true" />
              </button>
            </fieldset>
          ))}
          <p className={s.rule}>
            Under 6 skis free. Bring an adult and two or more under 18, and the cheapest of the
            young ones skis free too.
          </p>
        </div>

        <form
          className={s.bill}
          onSubmit={(event) => {
            event.preventDefault();
            if (heads > 0) setHeld(true);
          }}
        >
          <dl>
            {PEOPLE.filter(({ who }) => party[who] > 0).map(({ who, many, one }) => (
              <div key={who}>
                <dt>
                  {party[who]} {party[who] === 1 ? one : many.toLowerCase()}
                </dt>
                <dd>{euros(party[who] * passPrice(who, days))}</dd>
              </div>
            ))}
            {bill.free > 0 && (
              <div className={s.free}>
                <dt>One skis free</dt>
                <dd>−{euros(bill.free)}</dd>
              </div>
            )}
            <div className={s.total}>
              <dt>{dayWord}, all of you</dt>
              <dd aria-live="polite">{euros(bill.total)}</dd>
            </div>
          </dl>
          <p className={s.saved}>
            {heads === 0
              ? "Add somebody to see a price."
              : saved > 0
                ? `${euros(saved)} less than buying single days.`
                : "Two days or more cost less per day."}
          </p>
          <button type="submit" className={s.cta} disabled={heads === 0}>
            {held ? "Passes reserved" : "Reserve these passes"}
          </button>
          <p className={s.saved} role="status">
            {held
              ? `${heads} ${heads === 1 ? "pass is" : "passes are"} waiting at the gondola desk. Pay when you collect.`
              : ""}
          </p>
        </form>
      </div>
    </section>
  );
}
