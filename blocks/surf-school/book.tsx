"use client";

import { Minus, Plus } from "lucide-react";
import { type FormEvent, useState } from "react";
import { useChoice } from "./choice";
import { COURSES, GROUP } from "./data";
import s from "./surf-school.module.css";

const RACK = Array.from({ length: GROUP }, (_, i) => i);

export function Book() {
  const { course, choose } = useChoice();
  const [day, setDay] = useState("");
  const [people, setPeople] = useState(2);
  const [name, setName] = useState<string | null>(null);

  const start = course.starts.find((d) => d.day === day) ?? course.starts[0];
  const free = GROUP - start.taken;
  const count = Math.min(people, free);

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setName(String(new FormData(e.currentTarget).get("name") ?? "").trim());
  };

  return (
    <section className={s.book} id="book" aria-labelledby="book-title">
      <h2 id="book-title">Take a board off the rack</h2>
      <div className={s.picks}>
        <fieldset>
          <legend>Course</legend>
          {COURSES.map((c) => (
            <label key={c.id}>
              <input
                type="radio"
                name="course"
                checked={c.id === course.id}
                onChange={() => {
                  choose(c.id);
                  setName(null);
                }}
              />
              <b>{c.name}</b>
              <span>£{c.pounds}</span>
            </label>
          ))}
        </fieldset>
        <fieldset>
          <legend>Day</legend>
          {course.starts.map((d) => (
            <label key={d.day}>
              <input
                type="radio"
                name="day"
                checked={d.day === start.day}
                onChange={() => {
                  setDay(d.day);
                  setName(null);
                }}
              />
              <b>{d.day}</b>
              <span>{d.time}</span>
            </label>
          ))}
        </fieldset>
      </div>

      <div className={s.seats}>
        <svg viewBox="0 0 400 190" aria-hidden="true">
          {RACK.map((i) => (
            <path
              key={i}
              data-seat={i < start.taken ? "taken" : i < start.taken + count ? "mine" : "free"}
              transform={`translate(${4 + i * 50} 4)`}
              d="M12 180H30C41 140 44 78 35 34C31 12 25 2 21 2C17 2 11 12 7 34C-2 78 1 140 12 180Z"
            />
          ))}
        </svg>
        <p>
          {start.taken} of {GROUP} gone, {free} {free === 1 ? "place" : "places"} left
        </p>
        <div className={s.stepper}>
          <button
            type="button"
            aria-label="One person fewer"
            disabled={count <= 1}
            onClick={() => {
              setPeople(count - 1);
              setName(null);
            }}
          >
            <Minus aria-hidden="true" />
          </button>
          <output aria-live="polite">{count === 1 ? "1 person" : `${count} people`}</output>
          <button
            type="button"
            aria-label="One person more"
            disabled={count >= free}
            onClick={() => {
              setPeople(count + 1);
              setName(null);
            }}
          >
            <Plus aria-hidden="true" />
          </button>
        </div>
      </div>

      {name === null ? (
        <form className={s.form} onSubmit={send}>
          <label>
            Name
            <input name="name" required autoComplete="name" />
          </label>
          <label>
            Email
            <input name="email" type="email" required autoComplete="email" />
          </label>
          <button type="submit" className={s.button}>
            Book {count} for £{count * course.pounds}
          </button>
          <p>
            Board, wetsuit, boots and hot tea are in the price. Free to cancel until the evening
            before. If we call it off, you choose another day or get your money back.
          </p>
        </form>
      ) : (
        <div className={s.done} role="status">
          <p className={s.doneBig}>See you on the sand, {name}.</p>
          <p>
            {course.name}, {start.day}, {start.time}, {count === 1 ? "1 person" : `${count} people`}
            , £{count * course.pounds}. Be at the hut half an hour before, with a towel.
          </p>
          <button type="button" onClick={() => setName(null)}>
            Change something
          </button>
        </div>
      )}
    </section>
  );
}
