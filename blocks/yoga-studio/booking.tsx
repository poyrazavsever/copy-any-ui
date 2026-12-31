"use client";

import { type FormEvent, useRef, useState } from "react";
import {
  type Day,
  days,
  free,
  freeText,
  kinds,
  type Lesson,
  type Level,
  lessons,
  levels,
  MATS,
  type Teacher,
  teachers,
} from "./week";
import s from "./yoga-studio.module.css";

const mats = Array.from({ length: MATS }, (_, i) => i + 1);

export function Booking() {
  const [level, setLevel] = useState<Level | "">("");
  const [by, setBy] = useState<Teacher | "">("");
  const [day, setDay] = useState<Day>("Monday");
  const [id, setId] = useState("mo7");
  const [mat, setMat] = useState<number | null>(7);
  const [booked, setBooked] = useState<Record<string, number>>({});
  const [name, setName] = useState("");
  const room = useRef<HTMLDivElement>(null);

  const lesson = lessons.find((l) => l.id === id) as Lesson;
  const mine = booked[id];
  const left = (l: Lesson) => free(l) - (booked[l.id] ? 1 : 0);
  const fits = (l: Lesson) => (!level || kinds[l.kind].level === level) && (!by || l.by === by);
  const count = lessons.filter(fits).length;

  const choose = (l: Lesson) => {
    setId(l.id);
    setMat(booked[l.id] ?? null);
    const box = room.current?.getBoundingClientRect();
    if (box && (box.top > innerHeight * 0.45 || box.top < 0)) {
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      room.current?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    }
  };
  const keep = (e: FormEvent) => {
    e.preventDefault();
    if (mat) setBooked({ ...booked, [id]: mat });
  };
  const giveBack = () => {
    const rest = { ...booked };
    delete rest[id];
    setBooked(rest);
  };

  return (
    <section className={s.booking} id="week" aria-labelledby="week-title">
      <div className={s.week}>
        <h2 id="week-title">The week</h2>
        <div className={s.filters}>
          <fieldset aria-label="Level">
            {["" as const, ...levels].map((l) => (
              <label key={l || "all"}>
                <input
                  type="radio"
                  name="level"
                  checked={level === l}
                  onChange={() => setLevel(l)}
                />
                <span>{l || "All levels"}</span>
              </label>
            ))}
          </fieldset>
          <fieldset aria-label="Teacher">
            {["" as const, ...teachers].map((t) => (
              <label key={t || "all"}>
                <input type="radio" name="teacher" checked={by === t} onChange={() => setBy(t)} />
                <span>{t || "Everyone"}</span>
              </label>
            ))}
          </fieldset>
          <p role="status">{count === 1 ? "1 class" : `${count} classes`}</p>
        </div>
        <fieldset className={s.dayTabs} aria-label="Day">
          {days.map((d) => (
            <button key={d} type="button" aria-pressed={d === day} onClick={() => setDay(d)}>
              {d.slice(0, 3)}
            </button>
          ))}
        </fieldset>
        <div className={s.table}>
          {days.map((d) => (
            <div key={d} data-today={d === day || undefined}>
              <h3>{d}</h3>
              {lessons
                .filter((l) => l.day === d)
                .map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    data-out={!fits(l) || undefined}
                    data-full={left(l) === 0 || undefined}
                    disabled={!fits(l)}
                    aria-pressed={l.id === id}
                    onClick={() => choose(l)}
                  >
                    <strong>{l.time}</strong>
                    <span>{l.kind}</span>
                    <span>{l.by}</span>
                    <em>{freeText(left(l))}</em>
                  </button>
                ))}
            </div>
          ))}
        </div>
      </div>

      <div className={s.room} ref={room}>
        <div className={s.floor}>
          <p className={s.windows}>Windows</p>
          <p className={s.front} key={lesson.by}>
            {lesson.by}
          </p>
          <fieldset aria-label="Mats, seen from above">
            {mats.map((m) => {
              const gone = lesson.taken.includes(m);
              return (
                <label
                  key={`${id}${m}`}
                  className={s.mat}
                  data-gone={gone || undefined}
                  data-mine={m === mat || undefined}
                >
                  <input
                    type="radio"
                    name="mat"
                    disabled={gone || Boolean(mine)}
                    checked={m === mat}
                    aria-label={`Mat ${m}${gone ? ", taken" : ""}`}
                    onChange={() => setMat(m)}
                  />
                  <span className={s.cloth} aria-hidden="true">
                    <b>{gone ? "" : m}</b>
                  </span>
                  <span className={s.roll} aria-hidden="true">
                    <b>{m}</b>
                  </span>
                </label>
              );
            })}
          </fieldset>
          <p className={s.door}>Door</p>
        </div>

        <form className={s.chosen} onSubmit={keep}>
          <h2>
            {lesson.day}, {lesson.time}
          </h2>
          <p>
            {lesson.kind} with {lesson.by}, {kinds[lesson.kind].minutes} minutes, about{" "}
            {kinds[lesson.kind].warm}&nbsp;°C.
          </p>
          <p className={s.which} role="status">
            {mine
              ? `Mat ${mine} is yours, ${name}. We unroll it before you come.`
              : left(lesson) === 0
                ? "All twelve mats are taken. Try another class, this one opens again if someone cancels."
                : mat
                  ? `Mat ${mat}${mat <= 4 ? ", front row" : mat > 8 ? ", by the door" : ", in the middle"}`
                  : `${freeText(left(lesson))}. Take one from the floor.`}
          </p>
          {mine ? (
            <button type="button" className={s.quiet} onClick={giveBack}>
              Give the mat back
            </button>
          ) : (
            left(lesson) > 0 && (
              <>
                <label>
                  Your first name
                  <input
                    type="text"
                    required
                    maxLength={24}
                    autoComplete="given-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </label>
                <button type="submit" className={s.solid} disabled={!mat}>
                  {mat ? `Keep mat ${mat} for £12` : "Pick a mat first"}
                </button>
                <p className={s.small}>
                  You pay at the door. Cancel free of charge until two hours before.
                </p>
              </>
            )
          )}
        </form>
      </div>
    </section>
  );
}
