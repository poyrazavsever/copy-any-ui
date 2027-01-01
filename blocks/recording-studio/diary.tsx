"use client";

import { type FormEvent, useState } from "react";
import { useClapper } from "./clapper";
import { ENGINEER, HALVES, MONTH, MOST, price, ROOMS, room, weekday } from "./data";
import s from "./recording-studio.module.css";

const DAYS = Array.from({ length: MONTH.days }, (_, i) => i + 1);
const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const order = (c: string) => Number.parseInt(c, 10) * 2 + (c.endsWith("p") ? 1 : 0);

export function Diary() {
  const { picked: roomId, pick } = useClapper();
  const here = room(roomId);
  const [wanted, setWanted] = useState<string[]>(["13a", "13p"]);
  const [engineer, setEngineer] = useState(true);
  const [held, setHeld] = useState<string | null>(null);

  // A half day that is taken in the chosen room falls out of the list.
  const halves = wanted.filter((c) => !here.taken.includes(c)).sort((a, b) => order(a) - order(b));
  const p = price(here, halves, engineer);

  const toggle = (code: string) => {
    setHeld(null);
    setWanted(halves.includes(code) ? halves.filter((c) => c !== code) : [...halves, code]);
  };
  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (halves.length) setHeld(String(new FormData(e.currentTarget).get("name") ?? "").trim());
  };
  const say = (code: string) => {
    const day = Number.parseInt(code, 10);
    return `${weekday(day)} ${day}, ${code.endsWith("a") ? "morning" : "afternoon"}`;
  };

  return (
    <section className={s.diary} id="dates" aria-labelledby="diary-title">
      <div className={s.month}>
        <h2 id="diary-title">{MONTH.name}</h2>
        <fieldset className={s.which}>
          <legend className={s.hide}>Room</legend>
          {ROOMS.map((r) => (
            <button
              key={r.id}
              type="button"
              aria-pressed={r.id === roomId}
              onClick={() => {
                setHeld(null);
                pick(r.id);
              }}
            >
              {r.name}, £{r.half}
            </button>
          ))}
        </fieldset>
        <div className={s.weekRow} aria-hidden="true">
          {WEEK.map((w) => (
            <span key={w}>{w}</span>
          ))}
        </div>
        <ol className={s.days}>
          {DAYS.map((d) => {
            const sunday = weekday(d) === "Sunday";
            return (
              <li key={d} data-closed={sunday}>
                <span className={s.number}>{d}</span>
                {!sunday &&
                  HALVES.map((h) => {
                    const code = `${d}${h.id}`;
                    const gone = here.taken.includes(code);
                    return (
                      <button
                        key={h.id}
                        type="button"
                        disabled={gone || (halves.length >= MOST && !halves.includes(code))}
                        data-gone={gone}
                        aria-pressed={halves.includes(code)}
                        aria-label={`${weekday(d)} ${d}, ${h.name.toLowerCase()}${gone ? ", taken" : ""}`}
                        onClick={() => toggle(code)}
                      />
                    );
                  })}
              </li>
            );
          })}
        </ol>
        <p className={s.legend}>
          Upper bar {HALVES[0].hours}, lower bar {HALVES[1].hours}. <i data-key="gone" /> taken{" "}
          <i data-key="mine" /> yours. Closed on Sundays. Up to {MOST} half days at a time.
        </p>
      </div>

      <form className={s.bill} onSubmit={send}>
        {held === null ? (
          <>
            <h3>{here.name}</h3>
            {halves.length ? (
              <ul>
                {halves.map((c) => (
                  <li key={c}>{say(c)}</li>
                ))}
              </ul>
            ) : (
              <p>Nothing picked yet. Press a free bar.</p>
            )}
            <label className={s.engineer}>
              <input
                type="checkbox"
                checked={engineer}
                onChange={(e) => setEngineer(e.target.checked)}
              />
              <span>Somebody at the desk, £{ENGINEER} a half day</span>
            </label>
            <dl>
              <div>
                <dt>
                  Room, {halves.length} × £{here.half}
                </dt>
                <dd>£{p.hire.toLocaleString("en-GB")}</dd>
              </div>
              {p.off > 0 && (
                <div>
                  <dt>{p.whole === 1 ? "Whole day" : `${p.whole} whole days`}, 10% off</dt>
                  <dd>−£{p.off}</dd>
                </div>
              )}
              {engineer && (
                <div>
                  <dt>
                    Desk, {halves.length} × £{ENGINEER}
                  </dt>
                  <dd>£{p.desk.toLocaleString("en-GB")}</dd>
                </div>
              )}
            </dl>
            <p className={s.sum}>£{p.sum.toLocaleString("en-GB")}</p>
            <div className={s.fields}>
              <label>
                Name or band
                <input name="name" type="text" required autoComplete="name" />
              </label>
              <label>
                Email
                <input name="email" type="email" required autoComplete="email" />
              </label>
            </div>
            <button type="submit" className={s.button} disabled={!halves.length}>
              Hold {halves.length === 1 ? "it" : "them"} for three days
            </button>
            <p className={s.small}>Holding costs nothing. After three days we ask, or let go.</p>
          </>
        ) : (
          <div role="status" className={s.held}>
            <h3>
              {here.name} is on hold for {held}.
            </h3>
            <ul>
              {halves.map((c) => (
                <li key={c}>{say(c)}</li>
              ))}
            </ul>
            <p>
              £{p.sum.toLocaleString("en-GB")}, {engineer ? "with" : "without"} somebody at the
              desk. Say yes within three days and it is yours.
            </p>
            <button type="button" className={s.link} onClick={() => setHeld(null)}>
              Change it
            </button>
          </div>
        )}
      </form>
    </section>
  );
}
