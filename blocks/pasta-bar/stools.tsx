"use client";

import { Check } from "lucide-react";
import { type FormEvent, useState } from "react";
import { clock, days, STOOLS, sittingsOn, taken } from "./menu";
import s from "./pasta-bar.module.css";

/** Fourteen stools round three sides of the counter, in percent of the plan. */
const seats = Array.from({ length: STOOLS }, (_, i) => {
  if (i < 4) return { x: 7, y: 20 + i * 19 };
  if (i < 10) return { x: 20.5 + (i - 4) * 11.8, y: 92 };
  return { x: 93, y: 77 - (i - 10) * 19 };
});

export function Stools() {
  const [day, setDay] = useState(days[2]);
  const [hour, setHour] = useState(19.5);
  const [mine, setMine] = useState<number[]>([]);
  const [booked, setBooked] = useState("");
  const [missing, setMissing] = useState(false);

  const gone = taken(day.id, hour);
  const pick = (i: number) => {
    setMissing(false);
    setMine((list) => (list.includes(i) ? list.filter((x) => x !== i) : [...list, i]));
  };
  const move = (nextDay: typeof day, nextHour: number) => {
    const hours = sittingsOn(nextDay.name);
    const at = hours.includes(nextHour) ? nextHour : hours[hours.length - 1];
    setDay(nextDay);
    setHour(at);
    setMine((list) => list.filter((i) => !taken(nextDay.id, at).includes(i)));
  };
  const stools = `${mine.length} ${mine.length === 1 ? "stool" : "stools"}`;
  const when = `${day.name} ${day.id} March, ${clock(hour)}`;

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!mine.length) return setMissing(true);
    setBooked(
      `${stools} on ${when}. Sit down at ${mine
        .map((i) => i + 1)
        .sort((a, b) => a - b)
        .join(", ")
        .replace(/, (\d+)$/, " and $1")}.`,
    );
  };

  return (
    <section className={s.booking} id="stools" aria-labelledby="stools-title">
      <h2 id="stools-title">Pull up a stool</h2>

      <div className={s.plan}>
        <div className={s.bar} aria-hidden="true">
          <span>
            <i />
            The press
          </span>
        </div>
        <fieldset disabled={booked !== ""}>
          <legend className={s.hidden}>Stools, {when}</legend>
          {seats.map(({ x, y }, i) => (
            <button
              // biome-ignore lint/suspicious/noArrayIndexKey: the number is the name of the stool
              key={`stool-${i + 1}`}
              type="button"
              style={{ left: `${x}%`, top: `${y}%` }}
              aria-pressed={mine.includes(i)}
              disabled={gone.includes(i)}
              aria-label={`Stool ${i + 1}${gone.includes(i) ? ", taken" : ""}`}
              onClick={() => pick(i)}
            >
              {gone.includes(i) ? "" : i + 1}
            </button>
          ))}
        </fieldset>
      </div>

      {booked ? (
        <div className={s.booked} role="status">
          <Check aria-hidden="true" />
          <h3>See you then</h3>
          <p>{booked}</p>
          <button
            type="button"
            className={s.button}
            onClick={() => {
              setBooked("");
              setMine([]);
            }}
          >
            Book another
          </button>
        </div>
      ) : (
        <form onSubmit={submit}>
          <fieldset className={s.days}>
            <legend>March</legend>
            {days.map((d) => (
              <label key={d.id}>
                <input
                  type="radio"
                  name="day"
                  checked={day.id === d.id}
                  onChange={() => move(d, hour)}
                />
                <span>{d.short}</span>
                <b>{d.id}</b>
              </label>
            ))}
          </fieldset>
          <fieldset className={s.chips}>
            <legend>Ninety minutes from</legend>
            {sittingsOn(day.name).map((h) => (
              <label key={h}>
                <input
                  type="radio"
                  name="hour"
                  checked={hour === h}
                  onChange={() => move(day, h)}
                />
                {clock(h)}
              </label>
            ))}
          </fieldset>
          <div className={s.fields}>
            <label>
              Name
              <input name="name" autoComplete="name" required />
            </label>
            <label>
              Email
              <input name="email" type="email" autoComplete="email" required />
            </label>
          </div>
          <button type="submit" className={s.button}>
            {mine.length ? `Book ${stools}` : "Book"}
          </button>
          <p className={s.hint} role="status" data-warn={missing}>
            {missing
              ? "Tap a free stool on the plan first."
              : mine.length
                ? when
                : `${STOOLS - gone.length} stools free, ${when}`}
          </p>
        </form>
      )}
    </section>
  );
}
