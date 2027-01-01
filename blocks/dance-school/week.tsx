"use client";

import { type FormEvent, useRef, useState } from "react";
import s from "./dance-school.module.css";
import { AGES, DAYS, LESSONS, LEVELS, type Lesson, trialDates } from "./data";

type Pick<T extends readonly string[]> = T[number] | "all";

function Choice<T extends readonly string[]>({
  name,
  all,
  options,
  value,
  onPick,
}: {
  name: string;
  all: string;
  options: T;
  value: Pick<T>;
  onPick: (v: Pick<T>) => void;
}) {
  return (
    <fieldset className={s.choice}>
      <legend>{name}</legend>
      {(["all", ...options] as Pick<T>[]).map((o) => (
        <button key={o} type="button" aria-pressed={value === o} onClick={() => onPick(o)}>
          {o === "all" ? all : o}
        </button>
      ))}
    </fieldset>
  );
}

export function Week() {
  const [day, setDay] = useState<Pick<typeof DAYS>>("all");
  const [level, setLevel] = useState<Pick<typeof LEVELS>>("all");
  const [age, setAge] = useState<Pick<typeof AGES>>("all");
  const [lesson, setLesson] = useState<Lesson>(LESSONS[1]);
  const [date, setDate] = useState(0);
  const [held, setHeld] = useState<string | null>(null);
  const form = useRef<HTMLFormElement>(null);

  const found = LESSONS.filter(
    (l) =>
      (day === "all" || l.day === day) &&
      (level === "all" || l.level === level) &&
      (age === "all" || l.age === age),
  );
  const dates = trialDates(lesson.day);

  const choose = (l: Lesson) => {
    setLesson(l);
    setHeld(null);
    if (matchMedia("(max-width: 1023px)").matches) {
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      form.current?.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
    }
  };

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setHeld(String(new FormData(e.currentTarget).get("first") ?? "").trim());
  };

  return (
    <section className={s.week} id="week" aria-labelledby="week-title">
      <h2 id="week-title">Find your hour</h2>
      <div className={s.filters}>
        <Choice name="Who" all="Everyone" options={AGES} value={age} onPick={setAge} />
        <Choice name="Level" all="Any level" options={LEVELS} value={level} onPick={setLevel} />
        <Choice name="Day" all="All week" options={DAYS} value={day} onPick={setDay} />
      </div>

      <div className={s.hours}>
        <p className={s.found} role="status">
          {found.length === 0
            ? "No class fits all three. Try another day."
            : `${found.length} ${found.length === 1 ? "class" : "classes"} a week, an hour each`}
        </p>
        {DAYS.map((d) => {
          const list = found.filter((l) => l.day === d);
          if (!list.length) return null;
          return (
            <div key={d} className={s.day}>
              <h3>{d}</h3>
              <ul>
                {list.map((l) => (
                  <li key={l.id}>
                    <button
                      type="button"
                      className={s.lesson}
                      aria-pressed={l.id === lesson.id}
                      onClick={() => choose(l)}
                    >
                      <span className={s.time}>{l.time}</span>
                      <span className={s.what}>
                        <b>{l.name}</b> {l.who}
                      </span>
                      <span className={s.level}>{l.level}</span>
                      <span className={s.free}>
                        {l.free} {l.free === 1 ? "place" : "places"}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <form ref={form} className={s.trial} id="trial" onSubmit={send}>
        <h3>A trial hour is £5</h3>
        <p className={s.chosen}>
          <b>
            {lesson.name}, {lesson.day} {lesson.time}
          </b>
          {lesson.who}, {lesson.level.toLowerCase()}, with {lesson.teacher}
        </p>
        {held === null ? (
          <>
            <fieldset className={s.dates}>
              <legend>Which week?</legend>
              {dates.map((d, i) => (
                <label key={d}>
                  <input
                    type="radio"
                    name="date"
                    checked={date === i}
                    onChange={() => setDate(i)}
                  />
                  <span>{d}</span>
                </label>
              ))}
            </fieldset>
            <label className={s.field}>
              Who is dancing?
              <input name="first" type="text" required autoComplete="given-name" />
            </label>
            <label className={s.field}>
              Email
              <input name="email" type="email" required autoComplete="email" />
            </label>
            <button type="submit" className={s.button}>
              Keep me a place
            </button>
            <p className={s.small}>Pay at the door. It comes off your first card or month.</p>
          </>
        ) : (
          <div className={s.held} role="status">
            <p>
              See you on {dates[date]}, {held}.
            </p>
            <p className={s.small}>
              Be at the door by ten to. {lesson.time} is when the music starts. Socks are fine, we
              lend the shoes.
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
