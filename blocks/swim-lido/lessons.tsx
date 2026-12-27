"use client";

import { type CSSProperties, useState } from "react";
import { LENGTH, lessons, pounds } from "./lido";
import s from "./swim-lido.module.css";

export function Lessons() {
  const [id, setId] = useState(lessons[1].id);
  const [start, setStart] = useState(0);
  const [name, setName] = useState("");
  const [booked, setBooked] = useState<Record<string, string>>({});
  const lesson = lessons.find((l) => l.id === id) ?? lessons[0];
  const key = `${lesson.id} ${start}`;
  const placesIn = (n: number) => lesson.starts[n].left - (booked[`${lesson.id} ${n}`] ? 1 : 0);

  return (
    <section id="lessons" className={s.deck} data-deck aria-labelledby="lessons-title">
      <h2 id="lessons-title">Six lessons get you this far</h2>
      <fieldset className={s.reach}>
        <legend className={s.hidden}>Course</legend>
        {lessons.map((l) => (
          <label key={l.id} style={{ "--to": l.reach / LENGTH } as CSSProperties}>
            <input
              type="radio"
              name="course"
              checked={l.id === id}
              onChange={() => {
                setId(l.id);
                setStart(l.starts[0].left ? 0 : 1);
              }}
            />
            <span className={s.course}>
              <b>{l.name}</b>
              <span>{l.who}</span>
            </span>
            <span className={s.strip}>
              <i className={s.swum} aria-hidden="true" />
              <i className={s.cap} aria-hidden="true" />
              <em>{l.reach} m</em>
            </span>
          </label>
        ))}
      </fieldset>
      <form
        className={s.enrol}
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) setBooked((b) => ({ ...b, [key]: name.trim() }));
        }}
      >
        <fieldset className={s.starts}>
          <legend>{lesson.name} starts</legend>
          {lesson.starts.map((o, n) => (
            <label key={o.when}>
              <input
                type="radio"
                name="start"
                disabled={!o.left}
                checked={start === n}
                onChange={() => setStart(n)}
              />
              <span>
                <b>{o.when}</b>
                <span>{placesIn(n) > 0 ? `${placesIn(n)} left` : "Full"}</span>
              </span>
            </label>
          ))}
        </fieldset>
        {booked[key] ? (
          <p className={s.done} role="status">
            See you on {lesson.starts[start].when.split(",")[0]}, {booked[key]}. Bring a towel, we
            have the floats.
          </p>
        ) : (
          <div className={s.nameRow}>
            <label>
              <span>Who is learning</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="First name"
                autoComplete="given-name"
                required
              />
            </label>
            <button type="submit" className={s.button}>
              Book six for {pounds(lesson.price)}
            </button>
          </div>
        )}
      </form>
    </section>
  );
}
