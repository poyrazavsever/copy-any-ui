"use client";

import { useState } from "react";
import s from "./florist-weekly.module.css";
import { Head } from "./flowers";
import {
  CARD,
  dayName,
  days,
  fridays,
  isOn,
  longDate,
  pounds,
  rhythms,
  sizes,
  type Week,
} from "./fridays";
import { OrderButton, useOrder } from "./order";

const posy = [
  { flower: "daisy", x: 34, y: 52 },
  { flower: "allium", x: 86, y: 40 },
  { flower: "ranunculus", x: 60, y: 76 },
] as const;

function Posy() {
  return (
    <svg className={s.posy} viewBox="0 0 120 170" aria-hidden="true">
      <path d="M34 52L66 164M86 40L54 164M60 76V164" className={s.stem} />
      {posy.map((p) => (
        <g key={p.flower} transform={`translate(${p.x} ${p.y}) scale(0.62)`}>
          <Head flower={p.flower} />
        </g>
      ))}
    </svg>
  );
}

function stateOf(week: Week, on: boolean) {
  if (!on) return week.on === false ? "Skipped" : "No flowers";
  if (week.gift) return week.to.trim() ? `For ${week.to.trim()}` : "A present";
  return dayName(week.shift);
}

const spoken = (week: Week, on: boolean) =>
  on && !week.gift ? "flowers for you" : stateOf(week, on);

export function Calendar() {
  const { every, setEvery, weeks, setWeek, size, mood, sum } = useOrder();
  const [picked, setPicked] = useState(1);
  const week = weeks[picked];
  const on = isOn(week, picked, every);

  return (
    <section
      className={s.calendar}
      id="fridays"
      aria-labelledby="fw-fridays-title"
      data-mood={mood}
    >
      <div className={s.calendarHead}>
        <h2 id="fw-fridays-title">Your next eight Fridays</h2>
        <fieldset className={s.choice}>
          <legend>How often</legend>
          {rhythms.map((r) => (
            <label key={r.every}>
              <input
                type="radio"
                name="fw-rhythm"
                className={s.hidden}
                checked={every === r.every}
                onChange={() => setEvery(r.every)}
              />
              <span>{r.name}</span>
            </label>
          ))}
        </fieldset>
      </div>

      <ol className={s.weeks}>
        {fridays.map((f, i) => {
          const w = weeks[i];
          const live = isOn(w, i, every);
          return (
            <li key={`${f.month}${f.date}`}>
              <button
                type="button"
                aria-pressed={picked === i}
                aria-label={`${longDate(i, w.shift)}, ${spoken(w, live)}`}
                data-off={!live || undefined}
                data-shift={w.shift}
                onClick={() => setPicked(i)}
              >
                <span className={s.month}>{f.month}</span>
                <span className={s.date}>{f.date + w.shift}</span>
                <Posy />
                <span className={s.state}>{stateOf(w, live)}</span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className={s.desk}>
        <div className={s.editor}>
          <h3>{longDate(picked, week.shift)}</h3>
          <fieldset className={s.choice}>
            <legend>This week</legend>
            {[true, false].map((v) => (
              <label key={String(v)}>
                <input
                  type="radio"
                  name="fw-on"
                  className={s.hidden}
                  checked={on === v}
                  onChange={() => setWeek(picked, { on: v })}
                />
                <span>{v ? "Bring flowers" : "Skip it"}</span>
              </label>
            ))}
          </fieldset>
          <fieldset className={s.choice} disabled={!on}>
            <legend>Which day</legend>
            {days.map((d) => (
              <label key={d.name}>
                <input
                  type="radio"
                  name="fw-day"
                  className={s.hidden}
                  checked={week.shift === d.shift}
                  onChange={() => setWeek(picked, { shift: d.shift })}
                />
                <span>{d.name}</span>
              </label>
            ))}
          </fieldset>
          <fieldset className={s.choice} disabled={!on}>
            <legend>Who gets it</legend>
            {[false, true].map((v) => (
              <label key={String(v)}>
                <input
                  type="radio"
                  name="fw-gift"
                  className={s.hidden}
                  checked={week.gift === v}
                  onChange={() => setWeek(picked, { gift: v })}
                />
                <span>{v ? "Somebody else" : "Me"}</span>
              </label>
            ))}
          </fieldset>
          {on && week.gift && (
            <div className={s.gift}>
              <label>
                Their name
                <input
                  value={week.to}
                  maxLength={18}
                  autoComplete="off"
                  onChange={(e) => setWeek(picked, { to: e.target.value })}
                />
              </label>
              <label>
                On the card, {pounds(CARD)}
                <input
                  value={week.words}
                  maxLength={80}
                  autoComplete="off"
                  placeholder="Happy Friday"
                  onChange={(e) => setWeek(picked, { words: e.target.value })}
                />
              </label>
              <p>We ring you for the address, so it stays a surprise.</p>
            </div>
          )}
        </div>

        <div className={s.sum}>
          <dl aria-live="polite">
            <div>
              <dt>
                {sum.bunches} {sizes[size].name} {sum.bunches === 1 ? "bunch" : "bunches"} at{" "}
                {pounds(sizes[size].price)}
              </dt>
              <dd>{pounds(sum.bunchSum)}</dd>
            </div>
            {sum.cards > 0 && (
              <div>
                <dt>
                  {sum.cards} written {sum.cards === 1 ? "card" : "cards"}
                </dt>
                <dd>{pounds(sum.cardSum)}</dd>
              </div>
            )}
            {sum.singlesCount > 0 && (
              <div>
                <dt>
                  {sum.singlesCount} single {sum.singlesCount === 1 ? "bunch" : "bunches"}
                </dt>
                <dd>{pounds(sum.singlesSum)}</dd>
              </div>
            )}
            <div>
              <dt>Delivery</dt>
              <dd>Included</dd>
            </div>
            <div className={s.total}>
              <dt>Until 25 June</dt>
              <dd>{pounds(sum.total)}</dd>
            </div>
          </dl>
          <OrderButton>{sum.total ? "Order these" : "Pick a week first"}</OrderButton>
          <p>You pay on the day, one bunch at a time. Change a week until noon on Wednesday.</p>
        </div>
      </div>
    </section>
  );
}
