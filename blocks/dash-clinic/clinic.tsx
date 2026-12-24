"use client";

import { ArrowLeft, ArrowRight, Check, Stethoscope, Video } from "lucide-react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import s from "./dash-clinic.module.css";
import { clock, now, type Patient, patients, today, type Visit, visitsOn } from "./data";
import { Vitals } from "./vitals";

const find = (id: string) => patients.find((p) => p.id === id) as Patient;
const words = ["No", "One", "Two", "Three", "Four", "Five", "Six"];
const OPEN = 540;
const CLOSE = 960;

type Day = typeof today;
const same = (a: Day, b: Day) => a.year === b.year && a.month === b.month && a.day === b.day;
const stamp = (d: Day) => d.year * 10000 + d.month * 100 + d.day;
const say = (d: Day, options: Intl.DateTimeFormatOptions) =>
  new Date(Date.UTC(d.year, d.month, d.day)).toLocaleDateString("en-GB", {
    ...options,
    timeZone: "UTC",
  });

const filters = [
  { id: "all", label: "Everyone" },
  { id: "room", label: "In the room" },
  { id: "video", label: "On video" },
  { id: "done", label: "Finished" },
] as const;
type Filter = (typeof filters)[number]["id"];

export function Clinic() {
  const [day, setDay] = useState(today);
  const [filter, setFilter] = useState<Filter>("all");
  const [chosen, setChosen] = useState("samir");
  const [finished, setFinished] = useState<Record<string, boolean>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});

  const isToday = same(day, today);
  const visits = visitsOn(day.year, day.month, day.day);
  const keyOf = (id: string, d = day) => `${stamp(d)} ${id}`;
  const isDone = (v: Visit) =>
    finished[keyOf(v.id)] ?? (stamp(day) < stamp(today) || (isToday && v.to < now));
  const passes = (v: Visit, f: Filter) =>
    f === "all" ||
    (f === "done" ? isDone(v) : f === "video" ? !!find(v.id).video : !find(v.id).video);
  const list = visits.filter((v) => passes(v, filter));
  const at = list.findIndex((v) => v.id === chosen);
  const current = find(chosen);
  const visit = visits.find((v) => v.id === chosen);
  const open = visits.filter((v) => !isDone(v));

  // On phones the list is a strip: keep the chosen patient in view.
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = strip.current;
    const row = el?.querySelectorAll("button")[at];
    if (!el || !row || el.scrollWidth <= el.clientWidth) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: row.offsetLeft - 40, behavior: still ? "auto" : "smooth" });
  }, [at]);

  const pickDay = (next: Day) => {
    setDay(next);
    setFilter("all");
    const there = visitsOn(next.year, next.month, next.day);
    if (there.length && !there.some((v) => v.id === chosen)) setChosen(there[0].id);
  };
  const pickFilter = (f: Filter) => {
    setFilter(f);
    const there = visits.filter((v) => passes(v, f));
    if (there.length && !there.some((v) => v.id === chosen)) setChosen(there[0].id);
  };
  const finish = () => {
    if (!visit) return;
    const done = !isDone(visit);
    setFinished({ ...finished, [keyOf(chosen)]: done });
    const next = visits.find((v) => v.id !== chosen && !isDone(v));
    if (done && next && filter === "all") setChosen(next.id);
  };

  return (
    <>
      <aside className={s.rail}>
        <p className={s.brand}>fennel</p>
        <fieldset className={s.filters}>
          <legend className={s.srOnly}>Which visits to show</legend>
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => pickFilter(f.id)}
            >
              {f.label}
              <span>{visits.filter((v) => passes(v, f.id)).length}</span>
            </button>
          ))}
        </fieldset>
        <p className={s.doctor}>
          <span aria-hidden="true">IB</span>
          <span>
            Dr. Imke Brandt
            <br />
            Room 4
          </span>
        </p>
      </aside>

      <main className={s.main}>
        <header className={s.hello}>
          <h1>Good morning, Imke</h1>
          <p aria-live="polite">
            {visits.length === 0
              ? `No visits on ${say(day, { weekday: "long" })}. Enjoy it.`
              : `${words[visits.length]} ${visits.length === 1 ? "patient" : "patients"} ${isToday ? "today" : `on ${say(day, { weekday: "long", day: "numeric", month: "long" })}`}. ${
                  open.length
                    ? `${find(open[0].id).name.split(" ")[0]} is next, at ${clock(open[0].from)}.`
                    : "All of them are finished."
                }`}
          </p>
        </header>

        <Vitals patient={current} />

        <section
          className={s.desk}
          aria-label="Visits"
          style={{ "--at": Math.max(0, at) } as CSSProperties}
          data-edge={at < 0 ? "none" : at === 0 ? "first" : undefined}
        >
          <div ref={strip} className={s.list}>
            {at >= 0 && (
              <span className={s.bridge} aria-hidden="true">
                <Corner />
                <Corner />
              </span>
            )}
            {list.map((v) => {
              const p = find(v.id);
              const done = isDone(v);
              const Icon = done ? Check : p.video ? Video : Stethoscope;
              return (
                <button
                  key={v.id}
                  type="button"
                  className={s.row}
                  aria-pressed={v.id === chosen}
                  data-done={done || undefined}
                  onClick={() => setChosen(v.id)}
                >
                  <span className={s.icon}>
                    <Icon aria-hidden="true" strokeWidth={1.75} />
                  </span>
                  <span className={s.who}>
                    {p.name}
                    {done && <span className={s.srOnly}>, finished</span>}
                  </span>
                  <span className={s.time}>{clock(v.from)}</span>
                </button>
              );
            })}
            {!list.length && (
              <p className={s.empty}>
                {visits.length ? "Nobody here yet." : "A day without visits."}
              </p>
            )}
          </div>

          <article className={s.visit} aria-labelledby="clinic-patient">
            <header>
              <h2 id="clinic-patient">{current.name}</h2>
              <p>
                {current.age} years,{" "}
                {current.reason.charAt(0).toLowerCase() + current.reason.slice(1)}
              </p>
            </header>
            <ul className={s.tags} aria-label="Told us about">
              {current.tags.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <p className={s.last}>{current.last}</p>
            <label className={s.note}>
              <span>Notes</span>
              <textarea
                key={keyOf(chosen)}
                value={notes[keyOf(chosen)] ?? current.note}
                placeholder="Write what you see"
                disabled={!visit}
                onChange={(e) => setNotes({ ...notes, [keyOf(chosen)]: e.target.value })}
              />
            </label>
            <button type="button" className={s.finish} onClick={finish} disabled={!visit}>
              {!visit ? "No visit this day" : isDone(visit) ? "Open again" : "Finish visit"}
            </button>
          </article>
        </section>
      </main>

      <aside className={s.side} aria-label="Calendar">
        <Month day={day} onPick={pickDay} />
        <section className={s.day} aria-labelledby="clinic-day">
          <h2 id="clinic-day">{say(day, { weekday: "long", day: "numeric" })}</h2>
          <div className={s.hours}>
            {Array.from({ length: (CLOSE - OPEN) / 60 + 1 }, (_, i) => OPEN + i * 60).map((m) => (
              <span key={m} className={s.hour} style={place(m)}>
                {clock(m)}
              </span>
            ))}
            {visits.map((v) => (
              <button
                key={v.id}
                type="button"
                className={s.block}
                aria-pressed={v.id === chosen}
                data-done={isDone(v) || undefined}
                style={place(v.from, v.to)}
                onClick={() => {
                  setChosen(v.id);
                  if (!passes(v, filter)) setFilter("all");
                }}
              >
                {find(v.id).name}
                <span className={s.srOnly}>
                  , {clock(v.from)} to {clock(v.to)}
                </span>
              </button>
            ))}
            {isToday && (
              <span className={s.now} style={place(now)}>
                <span className={s.srOnly}>It is </span>
                {clock(now)}
              </span>
            )}
          </div>
        </section>
      </aside>
    </>
  );
}

const place = (from: number, to?: number): CSSProperties => ({
  top: `${((from - OPEN) / (CLOSE - OPEN)) * 100}%`,
  ...(to && { height: `calc(${((to - from) / (CLOSE - OPEN)) * 100}% - 2px)` }),
});

/** Fills the inner corner where the chosen row flows into the visit. */
function Corner() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M16 0v16H0C9 16 16 9 16 0Z" />
    </svg>
  );
}

function Month({ day, onPick }: { day: Day; onPick: (d: Day) => void }) {
  const [view, setView] = useState({ year: day.year, month: day.month });
  const start = (new Date(Date.UTC(view.year, view.month, 1)).getUTCDay() + 6) % 7;
  const count = new Date(Date.UTC(view.year, view.month + 1, 0)).getUTCDate();
  const move = (by: number) => {
    const d = new Date(Date.UTC(view.year, view.month + by, 1));
    setView({ year: d.getUTCFullYear(), month: d.getUTCMonth() });
  };
  return (
    <section className={s.month} aria-labelledby="clinic-month">
      <header>
        <button type="button" onClick={() => move(-1)} aria-label="Previous month">
          <ArrowLeft aria-hidden="true" strokeWidth={1.75} />
        </button>
        <h2 id="clinic-month" aria-live="polite">
          {say({ ...view, day: 1 }, { month: "long", year: "numeric" })}
        </h2>
        <button type="button" onClick={() => move(1)} aria-label="Next month">
          <ArrowRight aria-hidden="true" strokeWidth={1.75} />
        </button>
      </header>
      <div className={s.week} aria-hidden="true">
        {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div className={s.days}>
        {Array.from({ length: count }, (_, i) => {
          const d = { ...view, day: i + 1 };
          return (
            <button
              key={d.day}
              type="button"
              style={i === 0 ? { gridColumnStart: start + 1 } : undefined}
              aria-pressed={same(d, day)}
              aria-current={same(d, today) ? "date" : undefined}
              aria-label={say(d, { weekday: "long", day: "numeric", month: "long" })}
              data-free={(start + i) % 7 > 4 || undefined}
              onClick={() => onPick(d)}
            >
              {d.day}
            </button>
          );
        })}
      </div>
    </section>
  );
}
