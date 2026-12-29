"use client";

import { Check } from "lucide-react";
import { type CSSProperties, type FormEvent, useEffect, useRef, useState } from "react";
import { CLOSE, clock, HOURS, OPEN, SERVICES, type ServiceId, STAFF, still } from "./data";
import s from "./saas-appointments.module.css";

/** Free time per day and person, [from, to] in minutes. Friday is the full day from the top. */
const DAYS = [
  { id: "fri", short: "Fri", date: 11, long: "Friday 11 June", free: [[], []] },
  {
    id: "sat",
    short: "Sat",
    date: 12,
    long: "Saturday 12 June",
    free: [
      [
        [540, 630],
        [840, 960],
      ],
      [
        [660, 720],
        [900, 1020],
      ],
    ],
  },
  {
    id: "tue",
    short: "Tue",
    date: 15,
    long: "Tuesday 15 June",
    free: [
      [[600, 780]],
      [
        [540, 585],
        [810, 1020],
      ],
    ],
  },
  {
    id: "wed",
    short: "Wed",
    date: 16,
    long: "Wednesday 16 June",
    free: [
      [
        [540, 660],
        [900, 1020],
      ],
      [[540, 690]],
    ],
  },
];

const OFFERED: ServiceId[] = ["cut", "both", "roots", "full"];

type Slot = { at: number; staff: number };

function slotsFor(free: number[][][], len: number, staff: number | null): Slot[] {
  const found = new Map<number, Slot>();
  free.forEach((windows, who) => {
    if (staff !== null && who !== staff) return;
    for (const [from, to] of windows)
      for (let at = from; at + len <= to; at += 30)
        if (!found.has(at)) found.set(at, { at, staff: who });
  });
  return [...found.values()].sort((a, b) => a.at - b.at);
}

/** The booked time is whatever is not free. */
function busy(windows: number[][]) {
  const out: number[][] = [];
  let at = OPEN;
  for (const [from, to] of windows) {
    if (from > at) out.push([at, from]);
    at = to;
  }
  if (at < CLOSE) out.push([at, CLOSE]);
  return out;
}

const place = (at: number, len: number) => ({ "--at": at - OPEN, "--len": len }) as CSSProperties;

export function Book() {
  const [service, setService] = useState<ServiceId>("both");
  const [staff, setStaff] = useState<number | null>(null);
  const [dayId, setDayId] = useState("sat");
  const [time, setTime] = useState<number | null>(840);
  const [name, setName] = useState("");
  const [done, setDone] = useState(false);
  const [missing, setMissing] = useState(false);
  const screen = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);

  const day = DAYS.find((d) => d.id === dayId) ?? DAYS[1];
  const { name: what, len, pay } = SERVICES[service];
  const slots = slotsFor(day.free, len, staff);
  const slot = slots.find((x) => x.at === time) ?? null;
  const full = slots.length === 0;
  const first = name.trim().split(" ")[0];

  useEffect(() => {
    if (!done) return;
    title.current?.focus({ preventScroll: true });
    const top = screen.current?.getBoundingClientRect().top ?? 0;
    if (top < 0)
      screen.current?.scrollIntoView({ block: "start", behavior: still() ? "auto" : "smooth" });
  }, [done]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!first) {
      setMissing(true);
      document.getElementById("book-name")?.focus();
      return;
    }
    if (slot || full) setDone(true);
  };

  return (
    <section className={s.book} id="booking" aria-labelledby="book-title">
      <div className={s.phone} ref={screen}>
        {done ? (
          <div className={s.booked}>
            <Check size={44} strokeWidth={2.5} aria-hidden="true" />
            <h3 ref={title} tabIndex={-1}>
              {slot
                ? `See you ${day.long.split(" ")[0]} at ${clock(slot.at)}, ${first}.`
                : `You are on the list, ${first}.`}
            </h3>
            <p>
              {slot
                ? `${what} with ${STAFF[slot.staff]}, ${len} min, £${pay}. You pay at the salon.`
                : `${day.long}, ${what.toLowerCase()}. When ${len} min come free, we ask you by text.`}
            </p>
            <button type="button" className={s.outline} onClick={() => setDone(false)}>
              Change it
            </button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <h3>Weir Lane Hair</h3>
            <fieldset className={s.services}>
              <legend>What shall we do?</legend>
              {OFFERED.map((id) => (
                <label key={id}>
                  <input
                    type="radio"
                    name="book-service"
                    checked={service === id}
                    onChange={() => setService(id)}
                  />
                  <span>{SERVICES[id].name}</span>
                  <span>{SERVICES[id].len} min</span>
                  <b>£{SERVICES[id].pay}</b>
                </label>
              ))}
            </fieldset>
            <fieldset className={s.choice}>
              <legend>With whom?</legend>
              {[null, 0, 1].map((n) => (
                <label key={n ?? "any"}>
                  <input
                    type="radio"
                    name="book-staff"
                    checked={staff === n}
                    onChange={() => setStaff(n)}
                  />
                  <span>{n === null ? "Anyone" : STAFF[n]}</span>
                </label>
              ))}
            </fieldset>
            <fieldset className={s.choice}>
              <legend>When?</legend>
              {DAYS.map((d) => (
                <label key={d.id}>
                  <input
                    type="radio"
                    name="book-day"
                    checked={dayId === d.id}
                    onChange={() => setDayId(d.id)}
                    aria-label={d.long}
                  />
                  <span>
                    {d.short} <b>{d.date}</b>
                  </span>
                </label>
              ))}
            </fieldset>
            {full ? (
              <p className={s.full}>
                No {len} min free on {day.long.split(" ")[0]}. Leave your name and we text you when
                there are.
              </p>
            ) : (
              <fieldset className={s.times}>
                <legend className={s.hidden}>Time</legend>
                {slots.map((x) => (
                  <label key={x.at}>
                    <input
                      type="radio"
                      name="book-time"
                      checked={slot?.at === x.at}
                      onChange={() => setTime(x.at)}
                    />
                    <span>{clock(x.at)}</span>
                  </label>
                ))}
              </fieldset>
            )}
            <label className={s.field} htmlFor="book-name">
              Your name
            </label>
            <input
              id="book-name"
              type="text"
              autoComplete="given-name"
              value={name}
              aria-invalid={missing || undefined}
              aria-describedby={missing ? "book-missing" : undefined}
              onChange={(e) => {
                setName(e.target.value);
                setMissing(false);
              }}
            />
            {missing && (
              <p className={s.error} id="book-missing">
                We need a name for the diary.
              </p>
            )}
            <button type="submit" className={s.solid} disabled={!slot && !full}>
              {full
                ? "Join the waiting list"
                : slot
                  ? `Book ${day.short} ${clock(slot.at)} for £${pay}`
                  : "Pick a time"}
            </button>
          </form>
        )}
      </div>

      <div className={s.arrives}>
        <h2 id="book-title">They book on the phone. You see it here.</h2>
        <p>
          One link for your door, your profile and your voicemail. It only shows times that are long
          enough, so nobody books a colour into half an hour.
        </p>
        <div className={s.diary}>
          <h3>{day.long}</h3>
          <div className={s.diaryAxis} aria-hidden="true">
            {HOURS.filter((h) => h % 2).map((h) => (
              <span key={h} style={place(h * 60, 0)}>
                {h}:00
              </span>
            ))}
          </div>
          {STAFF.map((who, n) => (
            <div key={who} className={s.diaryStaff}>
              <h4>{who}</h4>
              <div className={s.diaryColumn}>
                {busy(day.free[n]).map(([from, to]) => (
                  <span key={from} className={s.busy} style={place(from, to - from)}>
                    <span className={s.hidden}>
                      Booked from {clock(from)} to {clock(to)}
                    </span>
                  </span>
                ))}
                {slot?.staff === n && (
                  <span
                    className={s.fresh}
                    data-done={done || undefined}
                    style={place(slot.at, len)}
                  >
                    <b>{first || "Your visit"}</b>
                    <span>
                      {clock(slot.at)} to {clock(slot.at + len)}
                    </span>
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
