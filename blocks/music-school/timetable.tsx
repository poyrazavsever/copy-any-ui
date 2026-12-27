"use client";

import { type CSSProperties, type FormEvent, useEffect, useRef, useState } from "react";
import s from "./music-school.module.css";
import {
  byId,
  clock,
  type DayId,
  days,
  FIRST_HALF_HOUR,
  firstFree,
  instruments,
  ROWS,
  type Slot,
  slotId,
  slotWords,
  teacher,
} from "./school";
import { strike } from "./sound";
import { useSchool } from "./state";

const rows = Array.from({ length: ROWS }, (_, i) => i);

export function Timetable() {
  const { filter, setFilter, sound } = useSchool();
  const [slot, setSlot] = useState<Slot>({ day: "tue", who: "IV", row: 5 });
  const [day, setDay] = useState<DayId>("tue");
  const [booked, setBooked] = useState<{ slot: Slot; name: string; email: string } | null>(null);
  const done = useRef<HTMLHeadingElement>(null);

  // A filter from elsewhere on the page may hide the chosen hole: move to the first one that fits.
  useEffect(() => {
    if (filter === "all") return;
    setSlot((now) => {
      if (teacher(now.who).teaches === filter) return now;
      const next = firstFree(filter);
      setDay(next.day);
      return next;
    });
  }, [filter]);

  useEffect(() => {
    if (booked) done.current?.focus({ preventScroll: true });
  }, [booked]);

  const t = teacher(slot.who);
  const words = slotWords(slot);
  const picked = slotId(slot);

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setBooked({ slot, name: String(data.get("name")), email: String(data.get("email")) });
    if (sound) for (const up of [0, 4, 7]) strike(t.key + up, 1.4, 0.4);
  };

  const showDay = days.find((d) => d.id === day) ?? days[0];
  const nothing = filter !== "all" && !showDay.lanes.some((l) => teacher(l.who).teaches === filter);

  return (
    <section className={s.trial} id="trial" aria-labelledby="trial-title">
      <div className={s.trialHead}>
        <h2 id="trial-title">Pick a hole in the week</h2>
        <p>
          Trial week, 8 to 13 March. A trial lesson is £10, and comes off your first term if you
          stay.
        </p>
      </div>

      <fieldset className={s.filters}>
        <legend className={s.srOnly}>Show one instrument</legend>
        {[{ id: "all" as const, name: "Everything" }, ...instruments].map((i) => (
          <label key={i.id}>
            <input
              type="radio"
              name="instrument"
              checked={filter === i.id}
              onChange={() => setFilter(i.id)}
            />
            <span>{i.name}</span>
          </label>
        ))}
      </fieldset>

      <div className={s.week}>
        <fieldset className={s.dayTabs}>
          <legend className={s.srOnly}>Day</legend>
          {days.map((d) => (
            <label key={d.id}>
              <input type="radio" name="day" checked={day === d.id} onChange={() => setDay(d.id)} />
              <span>
                {d.name.slice(0, 3)} <b>{d.date}</b>
              </span>
            </label>
          ))}
        </fieldset>

        <fieldset className={s.sheet} disabled={!!booked}>
          <legend className={s.srOnly}>Free trial lessons</legend>
          <div className={s.times} aria-hidden="true">
            {rows.map((r) => (
              <span key={r}>{r % 2 ? "" : clock(FIRST_HALF_HOUR + r)}</span>
            ))}
          </div>
          {days.map((d) => (
            <div
              key={d.id}
              className={s.day}
              data-shown={d.id === day}
              style={{ "--lanes": d.lanes.length } as CSSProperties}
            >
              <h3>
                {d.name} {d.date}
              </h3>
              {d.lanes.map((l) => {
                const who = teacher(l.who);
                const off = filter !== "all" && who.teaches !== filter;
                return (
                  <div key={l.who} className={s.lane} data-off={off || undefined}>
                    <abbr title={who.name}>{l.who}</abbr>
                    {rows.map((r) => {
                      const one: Slot = { day: d.id, who: l.who, row: r };
                      const id = slotId(one);
                      const state = l.plan[r];
                      if (state !== "o")
                        return <i key={r} data-taken={state === "x" || undefined} />;
                      const w = slotWords(one);
                      return (
                        <label key={r}>
                          <input
                            type="radio"
                            name="slot"
                            checked={id === picked}
                            disabled={off}
                            aria-label={`${w.day}, ${w.time}, ${byId(who.teaches).name} with ${who.name}`}
                            onChange={() => {
                              setSlot(one);
                              if (sound) strike(who.key, 0.6, 0.5);
                            }}
                          />
                          <span>
                            <b>{w.time}</b>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          ))}
          {nothing && (
            <p className={s.nothing}>
              No {byId(filter).name.toLowerCase()} on {showDay.name}. Try{" "}
              {days.find((d) => d.lanes.some((l) => teacher(l.who).teaches === filter))?.name}.
            </p>
          )}
        </fieldset>

        <div className={s.ticket}>
          {booked ? (
            <div className={s.done}>
              <h3 ref={done} tabIndex={-1}>
                It is yours, {booked.name.split(" ")[0]}
              </h3>
              <p>
                {words.day} at {words.time}, {byId(t.teaches).name.toLowerCase()} with {t.name}. We
                lend you the instrument.
              </p>
              <p>A note is on its way to {booked.email}. You pay the £10 when you come.</p>
              <button type="button" className={s.quiet} onClick={() => setBooked(null)}>
                Change the time
              </button>
            </div>
          ) : (
            <form onSubmit={send}>
              <p className={s.slotDay} aria-live="polite">
                <b>{words.time}</b>
                <span>
                  {words.day}
                  <br />
                  {byId(t.teaches).name} with {t.name}
                </span>
              </p>
              <label>
                Who is coming?
                <input name="name" required autoComplete="name" placeholder="First name will do" />
              </label>
              <label>
                Email
                <input
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@home.example"
                />
              </label>
              <button type="submit" className={s.button}>
                Take this half hour
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
