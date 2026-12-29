"use client";

import { useState } from "react";
import {
  COURSES,
  type Course,
  DAYS,
  type Day,
  dayOf,
  ENDS,
  LEVELS,
  type Level,
  PRICE,
  TABLE_SLOT,
  TIMES,
} from "./data";
import s from "./language-school.module.css";
import { LanguageTabs, useSchool } from "./school";
import { SignUp } from "./sign-up";

const when = (slots: number[]) =>
  `${slots.map((x) => DAYS[dayOf(x)]).join(" and ")}, ${TIMES[slots[0] % 2]} to ${ENDS[slots[0] % 2]}`;

export function Finder() {
  const { lang } = useSchool();
  const [level, setLevel] = useState<Level>("A1");
  const [free, setFree] = useState<Day[]>([0, 1, 2, 3]);
  const [open, setOpen] = useState("");

  const all = COURSES.filter((c) => c.lang === lang.id);
  const fits = (c: Course) => c.slots.every((x) => free.includes(dayOf(x)));
  const wanted = all.filter((c) => c.level === level);
  const hits = wanted.filter(fits);
  const missing = [...new Set(wanted.flatMap((c) => c.slots.map(dayOf)))].filter(
    (d) => !free.includes(d),
  );
  const flip = (d: Day) =>
    setFree(free.includes(d) ? free.filter((x) => x !== d) : [...free, d].sort());

  return (
    <section className={s.finder} id="courses" aria-labelledby="courses-title">
      <h2 id="courses-title">What can you say already?</h2>
      <LanguageTabs label="Language of the course" />

      <div className={s.search}>
        <fieldset className={s.levels}>
          <legend className={s.hidden}>Your level</legend>
          {LEVELS.map((l) => (
            <label key={l.id}>
              <input
                type="radio"
                name="level"
                checked={l.id === level}
                onChange={() => setLevel(l.id)}
              />
              <b>{l.id}</b>
              <span>{l.can}</span>
            </label>
          ))}
        </fieldset>

        <div className={s.week}>
          <table>
            <caption>Tap a day you can't make.</caption>
            <thead>
              <tr>
                <td />
                {DAYS.map((d, i) => (
                  <th key={d} scope="col">
                    <button
                      type="button"
                      aria-pressed={free.includes(i as Day)}
                      aria-label={`I am free on ${d}`}
                      onClick={() => flip(i as Day)}
                    >
                      {d.slice(0, 3)}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TIMES.map((time, half) => (
                <tr key={time}>
                  <th scope="row">{time}</th>
                  {DAYS.map((d, i) => {
                    const slot = i * 2 + half;
                    const off = !free.includes(i as Day) || undefined;
                    if (slot === TABLE_SLOT) {
                      return (
                        <td key={d} data-off={off}>
                          <a href="#thursday" aria-label="Conversation table">
                            Table
                          </a>
                        </td>
                      );
                    }
                    const course = all.find((c) => c.slots.includes(slot));
                    if (!course) return <td key={d} />;
                    const on = course.level === level;
                    return (
                      <td key={d} data-off={off} data-hit={(on && fits(course)) || undefined}>
                        <button
                          type="button"
                          aria-pressed={on}
                          aria-label={`${course.level}, ${when(course.slots)}`}
                          onClick={() => setLevel(course.level)}
                        >
                          {course.level}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className={s.results}>
        <p className={s.promise} aria-live="polite">
          {hits.length ? (
            <>
              <b>
                {hits.length === 1 ? "One" : "Two"} {lang.name} {level}{" "}
                {hits.length === 1 ? "course fits" : "courses fit"}.
              </b>{" "}
              {LEVELS.find((l) => l.id === level)?.next}
            </>
          ) : (
            <>
              <b>
                {lang.name} {level} needs your {missing.map((d) => DAYS[d]).join(" or ")}.
              </b>{" "}
              Give us that evening back and it shows up here.
            </>
          )}
        </p>
        {hits.map((c) => {
          const price = PRICE[c.slots.length as 1 | 2];
          return (
            <article key={c.id} className={s.course}>
              <h3>{c.slots.length === 2 ? "Twice a week" : "Once a week"}</h3>
              <p>
                {when(c.slots)}
                <br />
                with {lang.first}, from {DAYS[dayOf(c.slots[0])]} {11 + dayOf(c.slots[0])} January
              </p>
              <p className={s.price}>
                <b>£{price.total}</b>
                <span>
                  {price.evenings} evenings, £{price.each} each
                </span>
              </p>
              <button
                type="button"
                className={s.button}
                aria-expanded={open === c.id}
                aria-label={`Keep a place, ${when(c.slots)}`}
                onClick={() => setOpen(open === c.id ? "" : c.id)}
              >
                {open === c.id ? "Close" : "Keep a place"}
              </button>
              {open === c.id && (
                <SignUp
                  focus
                  action="Keep my place"
                  done={(name) => (
                    <>
                      <b>Your chair is kept, {name}.</b> {lang.name} {level}, {when(c.slots)}. Pay £
                      {price.total} at the first class, or change your mind before it.
                    </>
                  )}
                />
              )}
            </article>
          );
        })}
        <p className={s.small}>
          Eight people to a class at most. The book is included. If the level is wrong we move you
          in the first two weeks.
        </p>
      </div>
    </section>
  );
}
