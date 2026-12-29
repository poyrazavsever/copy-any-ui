"use client";

import { Minus, Plus } from "lucide-react";
import { type CSSProperties, type FormEvent, useEffect, useRef, useState } from "react";
import { bill, clock, DAYS, OPEN, openLine, PHONE, PHONE_LINK, pounds, WORD } from "./food";
import s from "./kebab-grill.module.css";
import { usePlate } from "./plate";

function useNow() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => document.hidden || setNow(new Date()), 60000);
    return () => clearInterval(t);
  }, []);
  return now;
}

export function OpenLine() {
  const now = useNow();
  return <p className={s.openLine}>{now ? openLine(now) : "Fridays until 02:00"}</p>;
}

const WEEK = [1, 2, 3, 4, 5, 6, 0];
const FIRST = 12;
const SPAN = 14;

export function Hours() {
  const now = useNow();
  return (
    <section className={s.hours} id="hours" aria-labelledby="hours-title">
      <h2 id="hours-title">
        Open late. <span>Later on Fridays.</span>
      </h2>
      <div className={s.week}>
        <div className={s.axis} aria-hidden="true">
          {[12, 15, 18, 21, 24].map((h) => (
            <span key={h} style={{ "--x": (h - FIRST) / SPAN } as CSSProperties}>
              {clock(h)}
            </span>
          ))}
        </div>
        <ul>
          {WEEK.map((d) => {
            const [from, to] = OPEN[d];
            return (
              <li key={d} data-today={now?.getDay() === d}>
                <span>
                  {DAYS[d].slice(0, 3)}
                  <span>{DAYS[d].slice(3)}</span>
                </span>
                <span className={s.track}>
                  <span
                    style={
                      {
                        "--from": (from - FIRST) / SPAN,
                        "--long": (to - from) / SPAN,
                      } as CSSProperties
                    }
                  >
                    {clock(from)} to {clock(to)}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
        <p>The last skewers go on half an hour before we close.</p>
      </div>
    </section>
  );
}

type Day = { key: string; weekday: number; date: number | null; long: string; times: number[] };

/** Tables start every half hour, the last one an hour before closing. */
function timesFor(weekday: number, after: number) {
  const [from, to] = OPEN[weekday];
  const list: number[] = [];
  for (let h = from; h <= to - 1; h += 0.5) if (h >= after) list.push(h);
  return list;
}

function daysFrom(now: Date | null): Day[] {
  if (!now)
    return WEEK.map((w) => ({
      key: `w${w}`,
      weekday: w,
      date: null,
      long: DAYS[w],
      times: timesFor(w, 0),
    }));
  const list: Day[] = [];
  for (let i = 0; list.length < 7; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const w = d.getDay();
    const times = timesFor(w, i ? 0 : now.getHours() + now.getMinutes() / 60 + 0.5);
    if (times.length)
      list.push({
        key: `${d.getMonth() + 1}-${d.getDate()}`,
        weekday: w,
        date: d.getDate(),
        long: `${DAYS[w]} ${d.getDate()} ${d.toLocaleString("en-GB", { month: "long" })}`,
        times,
      });
  }
  return list;
}

export function Table() {
  const now = useNow();
  const { size, picks } = usePlate();
  const sum = bill(picks.map((p) => p.id));
  const days = daysFrom(now);

  const [away, setAway] = useState(false);
  const [party, setParty] = useState<number | null>(null);
  const [dayKey, setDayKey] = useState("");
  const [time, setTime] = useState(19);
  const [plate, setPlate] = useState(true);
  const [done, setDone] = useState<string[] | null>(null);
  const [who, setWho] = useState({ name: "", phone: "" });
  const thanks = useRef<HTMLHeadingElement>(null);

  const people = party ?? size;
  const day = days.find((d) => d.key === dayKey) ?? days[0];
  const at = day.times.includes(time) ? time : day.times[0];
  const wantsPlate = picks.length > 0 && (away || plate);
  const ready = !away || picks.length > 0;

  useEffect(() => {
    if (!done) return;
    thanks.current?.focus({ preventScroll: true });
    thanks.current?.scrollIntoView({ block: "center" });
  }, [done]);

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!ready) return;
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name")).trim();
    setWho({ name, phone: String(data.get("phone")) });
    const when = `${day.long} at ${clock(at)}`;
    setDone([
      `Thank you, ${name}.`,
      away
        ? `Your plate for ${WORD[size]} will be wrapped on ${when}. ${pounds(sum.total)}, paid when you collect.`
        : `We have your request for ${people} ${people === 1 ? "person" : "people"}, ${when}. We ring back within the hour while we are open to confirm the table.${wantsPlate ? ` The plate for ${WORD[size]}, ${pounds(sum.total)}, goes on the coals when you sit down.` : ""}`,
    ]);
  };

  return (
    <section className={s.table} id="table" aria-labelledby="table-title">
      <div className={s.where}>
        <h2 id="table-title">{away ? "Take it home" : "Ask for a table"}</h2>
        <address>
          41 Station Parade
          <br />
          Marlbridge MB2 6QT
        </address>
        <p>
          In a hurry? Ring <a href={PHONE_LINK}>{PHONE}</a>. Take away is ready in about 25 minutes.
        </p>
      </div>

      {done ? (
        <div className={s.done}>
          <h3 ref={thanks} tabIndex={-1}>
            {done[0]}
          </h3>
          <p>{done[1]}</p>
          <button type="button" className={s.button} onClick={() => setDone(null)}>
            Change something
          </button>
        </div>
      ) : (
        <form className={s.form} onSubmit={send}>
          <fieldset className={s.mode}>
            <legend>Eat here or take away?</legend>
            <label>
              <input type="radio" name="mode" checked={!away} onChange={() => setAway(false)} />
              <span>Eat here</span>
            </label>
            <label>
              <input type="radio" name="mode" checked={away} onChange={() => setAway(true)} />
              <span>Take away</span>
            </label>
          </fieldset>

          <fieldset className={s.days}>
            <legend>Day</legend>
            {days.map((d) => (
              <label key={d.key}>
                <input
                  type="radio"
                  name="day"
                  checked={d.key === day.key}
                  onChange={() => setDayKey(d.key)}
                  aria-label={d.long}
                />
                <span>
                  {DAYS[d.weekday].slice(0, 3)}
                  <b>{d.date ?? "\u00a0"}</b>
                </span>
              </label>
            ))}
          </fieldset>

          <div className={s.pair}>
            <label className={s.field}>
              Time
              <select name="time" value={at} onChange={(e) => setTime(Number(e.target.value))}>
                {day.times.map((h) => (
                  <option key={h} value={h}>
                    {clock(h)}
                  </option>
                ))}
              </select>
            </label>
            {away ? null : (
              <div className={s.field}>
                <span id="kg-people">People</span>
                <span className={s.people}>
                  <button
                    type="button"
                    aria-label="One person less"
                    disabled={people <= 1}
                    onClick={() => setParty(people - 1)}
                  >
                    <Minus size={20} aria-hidden="true" />
                  </button>
                  <output aria-labelledby="kg-people">{people}</output>
                  <button
                    type="button"
                    aria-label="One person more"
                    disabled={people >= 12}
                    onClick={() => setParty(people + 1)}
                  >
                    <Plus size={20} aria-hidden="true" />
                  </button>
                </span>
              </div>
            )}
          </div>

          {picks.length === 0 ? (
            <p className={s.with}>
              Your plate is empty. <a href="#plate">Put some skewers on it</a>
              {away ? " first." : " or order when you sit down."}
            </p>
          ) : away ? (
            <p className={s.with}>
              Your plate for {WORD[size]}, {picks.length} skewers, <b>{pounds(sum.total)}</b>.{" "}
              <a href="#plate">Change it</a>
            </p>
          ) : (
            <label className={s.check}>
              <input type="checkbox" checked={plate} onChange={(e) => setPlate(e.target.checked)} />
              <span>
                With my plate for {WORD[size]}, <b>{pounds(sum.total)}</b>
              </span>
            </label>
          )}

          <div className={s.pair}>
            <label className={s.field}>
              Name
              <input
                name="name"
                defaultValue={who.name}
                autoComplete="name"
                required
                pattern=".*\S.*"
                maxLength={40}
              />
            </label>
            <label className={s.field}>
              Phone
              <input
                name="phone"
                defaultValue={who.phone}
                type="tel"
                autoComplete="tel"
                required
                pattern="[0-9 +\(\)]{7,20}"
                title="Digits and spaces, at least seven"
              />
            </label>
          </div>
          <button type="submit" className={s.button} disabled={!ready}>
            {away ? "Order for" : "Ask for"} {DAYS[day.weekday]}, {clock(at)}
          </button>
        </form>
      )}
    </section>
  );
}
