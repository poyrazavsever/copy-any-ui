"use client";

import { Minus, Plus } from "lucide-react";
import { type FormEvent, useState } from "react";
import { DAYS, PRICE, SEATS, TIMES } from "./data";
import s from "./lake-sauna.module.css";

const BENCHES = [
  { name: "Upper bench, 90°", seats: [0, 1, 2, 3] },
  { name: "Lower bench, 70°", seats: [4, 5, 6, 7] },
];

export function Book() {
  const [day, setDay] = useState(DAYS[0]);
  const [slot, setSlot] = useState(3);
  const [whole, setWhole] = useState(false);
  const [people, setPeople] = useState(2);
  const [name, setName] = useState<string | null>(null);

  const open = (taken: number) => (whole ? taken === 0 : taken < SEATS);
  const taken = day.taken[slot];
  const possible = open(taken);
  const most = whole ? SEATS : SEATS - taken;
  const count = Math.max(1, Math.min(people, most));
  const total = whole ? PRICE.hut : count * PRICE.seat;

  /** Keeps the chosen hour if it is still possible, else takes the first that is. */
  const settle = (nextDay: (typeof DAYS)[number], hut: boolean) => {
    const fits = (n: number) => (hut ? n === 0 : n < SEATS);
    setDay(nextDay);
    setWhole(hut);
    setName(null);
    if (!fits(nextDay.taken[slot])) setSlot(Math.max(0, nextDay.taken.findIndex(fits)));
  };

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (possible) setName(String(new FormData(e.currentTarget).get("name") ?? "").trim());
  };

  return (
    <section className={s.book} id="book" aria-labelledby="book-title">
      <h2 id="book-title">Two hours, three rounds</h2>

      <div className={s.choices}>
        <fieldset className={s.ways}>
          <legend className={s.hide}>Shared or for yourself</legend>
          <label>
            <input type="radio" name="way" checked={!whole} onChange={() => settle(day, false)} />
            <b>A seat</b>
            <span>€{PRICE.seat} each, with whoever comes</span>
          </label>
          <label>
            <input type="radio" name="way" checked={whole} onChange={() => settle(day, true)} />
            <b>The hut</b>
            <span>€{PRICE.hut} for one to eight of you</span>
          </label>
        </fieldset>

        <fieldset className={s.days}>
          <legend className={s.hide}>Day</legend>
          {DAYS.map((d) => (
            <label key={d.id}>
              <input
                type="radio"
                name="day"
                checked={d.id === day.id}
                onChange={() => settle(d, whole)}
              />
              <b>{d.name}</b>
              <span>{d.date}</span>
            </label>
          ))}
        </fieldset>

        <fieldset className={s.hours}>
          <legend className={s.hide}>Hour</legend>
          {TIMES.map((t, i) => {
            const n = day.taken[i];
            const free = SEATS - n;
            return (
              <label key={t}>
                <input
                  type="radio"
                  name="hour"
                  checked={i === slot && possible}
                  disabled={!open(n)}
                  onChange={() => {
                    setSlot(i);
                    setName(null);
                  }}
                />
                <b>{t}</b>
                <span>{whole ? (n ? "Shared" : "Free") : free ? `${free} free` : "Full"}</span>
              </label>
            );
          })}
        </fieldset>
      </div>

      <div className={s.hut}>
        {BENCHES.map((bench) => (
          <div key={bench.name} className={s.bench}>
            <div>
              {bench.seats.map((i) => (
                <i
                  key={i}
                  data-seat={
                    i < taken && !whole
                      ? "taken"
                      : i < (whole ? 0 : taken) + count
                        ? "mine"
                        : "free"
                  }
                />
              ))}
            </div>
            <p>{bench.name}</p>
          </div>
        ))}
        <p className={s.say}>A folded towel is a taken place. The orange ones are yours.</p>
      </div>

      {name === null ? (
        <form className={s.form} onSubmit={send}>
          <div className={s.people}>
            <button
              type="button"
              aria-label="One person fewer"
              disabled={count <= 1}
              onClick={() => setPeople(count - 1)}
            >
              <Minus aria-hidden="true" />
            </button>
            <output aria-live="polite">{count === 1 ? "1 person" : `${count} people`}</output>
            <button
              type="button"
              aria-label="One person more"
              disabled={count >= most}
              onClick={() => setPeople(count + 1)}
            >
              <Plus aria-hidden="true" />
            </button>
          </div>
          <label>
            Name
            <input name="name" required autoComplete="name" />
          </label>
          <label>
            Email
            <input name="email" type="email" required autoComplete="email" />
          </label>
          <button type="submit" className={s.button} disabled={!possible}>
            {possible ? `Book for €${total}` : "Try another day"}
          </button>
          <p>
            {!possible
              ? `The hut is never empty on ${day.name} ${day.date}. Thursday, Friday and Sunday have room.`
              : !whole && total > PRICE.hut
                ? `The whole hut would be €${PRICE.hut}, if that hour is still free of others.`
                : "You pay at the door. Free to cancel until the evening before."}
          </p>
        </form>
      ) : (
        <div className={s.done} role="status">
          <p className={s.doneBig}>
            {day.name} {day.date}, {TIMES[slot]}.
          </p>
          <p>
            {name}, {whole ? "the hut is" : count === 1 ? "one place is" : `${count} places are`}{" "}
            yours. €{total} at the door. Bring two towels each.
          </p>
          <button type="button" className={s.plain} onClick={() => setName(null)}>
            Change something
          </button>
        </div>
      )}
    </section>
  );
}
