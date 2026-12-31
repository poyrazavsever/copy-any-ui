"use client";

import { ChevronLeft, ChevronRight, Minus, Plus } from "lucide-react";
import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { useStay } from "./doors";
import s from "./lake-cabins.module.css";
import {
  bill,
  CABINS,
  CLEANING,
  canArrive,
  canLeave,
  DAYS,
  dateOf,
  firstOf,
  isTaken,
  LINEN,
  longDate,
  MONTHS,
  monthDays,
  monthOf,
  nightPrice,
  pounds,
  weekday,
  YEAR_DAYS,
} from "./stay";

export function Nights() {
  const { cabin, month, from, to, guests, setCabin, setMonth, setDates, setGuests } = useStay();
  const [cursor, setCursor] = useState(from);
  const [asked, setAsked] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const leaving = to === null;
  const shown = Math.min(month, 10);

  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    box.current?.querySelector<HTMLButtonElement>(`[data-day="${cursor}"]`)?.focus();
  }, [cursor]);

  const open = (day: number) => (leaving && canLeave(cabin, from, day)) || canArrive(cabin, day);
  const pick = (day: number) => {
    if (!open(day)) return;
    setAsked("");
    setCursor(day);
    if (leaving && canLeave(cabin, from, day)) setDates(from, day);
    else setDates(day, null);
  };
  const keys = (e: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!step) return;
    e.preventDefault();
    const start = Number((e.target as HTMLElement).dataset.day ?? cursor);
    const next = Math.max(0, Math.min(YEAR_DAYS - 1, start + step));
    const m = monthOf(next);
    if (m < shown || m > shown + 1) setMonth(m > shown ? m - 1 : m);
    moved.current = true;
    setCursor(next);
  };
  const inView = monthOf(cursor) === shown || monthOf(cursor) === shown + 1;
  const stop = inView ? cursor : firstOf(shown);

  const say = (day: number) => {
    if (day === from) return ", you arrive";
    if (day === to) return ", you leave";
    if (leaving && canLeave(cabin, from, day)) return ", leave on this day";
    if (isTaken(cabin, day)) return ", taken";
    return open(day) ? `, ${pounds(nightPrice(cabin, day))} a night` : ", one night only, not free";
  };

  const sum = to === null ? null : bill(cabin, from, to, guests);

  return (
    <div className={s.nights}>
      <fieldset className={s.which}>
        <legend className={s.hidden}>Cabin</legend>
        {CABINS.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={c.id === cabin.id}
            onClick={() => {
              setCabin(c.id);
              setAsked("");
            }}
          >
            {c.name}
          </button>
        ))}
      </fieldset>

      <div className={s.calendar}>
        <div className={s.turn}>
          <button
            type="button"
            aria-label="Earlier month"
            disabled={shown === 0}
            onClick={() => setMonth(shown - 1)}
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Later month"
            disabled={shown === 10}
            onClick={() => setMonth(shown + 1)}
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
        {/* biome-ignore lint/a11y/noStaticElementInteractions: arrow keys move between the day buttons inside */}
        <div className={s.months} ref={box} onKeyDown={keys}>
          {[shown, shown + 1].map((m) => (
            <section key={m} aria-label={`${MONTHS[m]} 2027`}>
              <h3>
                {MONTHS[m]} <span>2027</span>
              </h3>
              <div className={s.grid}>
                {DAYS.map((d) => (
                  <span key={d} className={s.dayName} aria-hidden="true">
                    {d}
                  </span>
                ))}
                {monthDays(m).map((day) => {
                  const inside = to !== null && day > from && day < to;
                  const ok = open(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      className={s.day}
                      style={dateOf(day) === 1 ? { gridColumnStart: weekday(day) + 1 } : undefined}
                      data-day={day}
                      data-state={
                        day === from
                          ? "from"
                          : day === to
                            ? "to"
                            : inside
                              ? "in"
                              : ok
                                ? "free"
                                : "taken"
                      }
                      data-single={day === from && to === null}
                      tabIndex={day === stop ? 0 : -1}
                      aria-disabled={!ok}
                      aria-pressed={day === from || day === to || inside}
                      aria-label={`${longDate(day)}${say(day)}`}
                      onClick={() => pick(day)}
                    >
                      <b>{dateOf(day)}</b>
                      <small>
                        {isTaken(cabin, day) || !(ok || inside)
                          ? ""
                          : pounds(nightPrice(cabin, day))}
                      </small>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
        <p className={s.hint}>
          {leaving
            ? `You arrive on ${longDate(from)}. Now press the day you leave, two nights later or more.`
            : "Prices are for the night that starts on that day. Struck days are taken."}
        </p>
      </div>

      <form
        className={s.bill}
        onSubmit={(e) => {
          e.preventDefault();
          setAsked(String(new FormData(e.currentTarget).get("email")));
        }}
      >
        <h3>{cabin.name}</h3>
        <p className={s.stay}>
          {longDate(from)}
          <br />
          {to === null ? "to the day you choose" : `to ${longDate(to)}`}
        </p>
        <div className={s.guests}>
          <span>
            Guests <small>up to {cabin.sleeps}</small>
          </span>
          <button
            type="button"
            aria-label="One guest less"
            disabled={guests === 1}
            onClick={() => setGuests(guests - 1)}
          >
            <Minus size={18} aria-hidden="true" />
          </button>
          <output aria-label="Guests">{guests}</output>
          <button
            type="button"
            aria-label="One guest more"
            disabled={guests === cabin.sleeps}
            onClick={() => setGuests(guests + 1)}
          >
            <Plus size={18} aria-hidden="true" />
          </button>
        </div>
        <dl>
          {sum?.lines.map((l) => (
            <div key={l.key}>
              <dt>
                {l.label}
                <small>
                  {l.count} {l.count === 1 ? "night" : "nights"} at {pounds(l.each)}
                </small>
              </dt>
              <dd>{pounds(l.count * l.each)}</dd>
            </div>
          ))}
          <div>
            <dt>
              Sheets and towels
              <small>
                {guests} at {pounds(LINEN)}
              </small>
            </dt>
            <dd>{pounds(LINEN * guests)}</dd>
          </div>
          <div>
            <dt>
              Cleaning<small>once</small>
            </dt>
            <dd>{pounds(CLEANING)}</dd>
          </div>
          <div className={s.total}>
            <dt>All of it</dt>
            <dd aria-live="polite">{sum ? pounds(sum.total) : "Pick a day"}</dd>
          </div>
        </dl>
        {asked ? (
          <p className={s.done} role="status">
            Held until tomorrow evening. We wrote to {asked} with the way to pay.
          </p>
        ) : (
          <>
            <label>
              Your email
              <input name="email" type="email" required placeholder="you@home.example" />
            </label>
            <button type="submit" className={s.ask} disabled={!sum}>
              Hold these nights
            </button>
          </>
        )}
      </form>
    </div>
  );
}

const STARTS = [
  { id: "car", name: "Car park", extra: 0, note: "Gravel all the way. We lend you a hand cart." },
  { id: "bus", name: "Bus stop", extra: 640, note: "Bus 14, six times a day, five on Sundays." },
  { id: "shop", name: "Village shop", extra: 2000, note: "Bread until noon, and the last milk." },
];
const PACE = 80;

/** Every walk is measured in metres and divided by eighty metres a minute. */
export function Walk() {
  const [start, setStart] = useState(STARTS[0]);
  const far = CABINS[CABINS.length - 1].walk + start.extra;
  return (
    <div className={s.walk}>
      <fieldset className={s.starts}>
        <legend>Start at the</legend>
        {STARTS.map((x) => (
          <button
            key={x.id}
            type="button"
            aria-pressed={x.id === start.id}
            onClick={() => setStart(x)}
          >
            {x.name}
          </button>
        ))}
      </fieldset>
      <ol className={s.path}>
        {CABINS.map((c) => {
          const metres = c.walk + start.extra;
          return (
            <li key={c.id}>
              <span className={s.walkName}>{c.name}</span>
              <span className={s.track} aria-hidden="true">
                <i style={{ transform: `scaleX(${metres / far})` }} />
              </span>
              <span className={s.minutes}>
                <b>{metres / PACE}</b> min
                <small>{metres.toLocaleString("en-GB")} m</small>
              </span>
            </li>
          );
        })}
      </ol>
      <p className={s.walkNote} aria-live="polite">
        {start.note}
      </p>
    </div>
  );
}

export function Facts({ rows }: { rows: { what: string; is: string[] }[] }) {
  const { cabin } = useStay();
  return (
    <div className={s.scroll}>
      <table className={s.facts}>
        <thead>
          <tr>
            <th scope="col">
              <span className={s.hidden}>Fact</span>
            </th>
            {CABINS.map((c) => (
              <th key={c.id} scope="col" data-on={c.id === cabin.id}>
                {c.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.what}>
              <th scope="row">{r.what}</th>
              {CABINS.map((c, i) => (
                <td key={c.id} data-on={c.id === cabin.id} data-cabin={c.name}>
                  {r.is[i]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
