"use client";

import type { CSSProperties } from "react";
import { goTo, useBooking } from "./booking";
import s from "./physio-pilates.module.css";
import { clock, DAYS, HOURS, type Hour, LEVELS, TEACHERS } from "./studio";

const EIGHT = [1, 2, 3, 4, 5, 6, 7, 8];

/** Column of an hour: the day label comes first, a rest sits between noon and five. */
const column = (hour: number) =>
  HOURS.indexOf(hour as (typeof HOURS)[number]) + (hour > 12 ? 3 : 2);

function Choice<T extends string>({
  legend,
  all,
  options,
  value,
  onChange,
}: {
  legend: string;
  all: string;
  options: readonly T[];
  value: T | null;
  onChange: (value: T | null) => void;
}) {
  return (
    <fieldset className={s.choice}>
      <legend className={s.hidden}>{legend}</legend>
      {[null, ...options].map((option) => (
        <label key={option ?? all}>
          <input
            type="radio"
            name={`sc-${legend}`}
            checked={value === option}
            onChange={() => onChange(option)}
          />
          <span>{option ?? all}</span>
        </label>
      ))}
    </fieldset>
  );
}

export function Strokes({ free }: { free: number }) {
  return (
    <span className={s.strokes} aria-hidden="true">
      {EIGHT.map((i) => (
        <i key={i} data-free={i <= free} />
      ))}
    </span>
  );
}

export function Week() {
  const { classes, level, teacher, setLevel, setTeacher, day, setDay, chosen, choose } =
    useBooking();
  const fits = (c: Hour) => (!level || c.level === level) && (!teacher || c.teacher === teacher);
  const shown = classes.filter(fits);
  const places = shown.reduce((sum, c) => sum + 8 - c.taken.length, 0);

  return (
    <section className={s.week} id="week" tabIndex={-1} aria-label="Classes this week">
      <div className={s.filters}>
        <Choice legend="Level" all="All" options={LEVELS} value={level} onChange={setLevel} />
        <Choice
          legend="Teacher"
          all="Anyone"
          options={TEACHERS}
          value={teacher}
          onChange={setTeacher}
        />
        <p aria-live="polite">
          {shown.length
            ? `${shown.length} ${shown.length === 1 ? "class" : "classes"}, ${places} free places`
            : "No such class this week"}
        </p>
      </div>

      <fieldset className={s.dayTabs}>
        <legend className={s.hidden}>Day</legend>
        {DAYS.map((d, i) => (
          <label key={d.name}>
            <input type="radio" name="sc-day" checked={day === i} onChange={() => setDay(i)} />
            <span>
              {d.name.slice(0, 3)}
              <b>{d.date}</b>
            </span>
          </label>
        ))}
      </fieldset>

      <div className={s.hours} aria-hidden="true">
        <span>January</span>
        {HOURS.map((hour) => (
          <span key={hour} style={{ gridColumn: column(hour) }}>
            {clock(hour)}
          </span>
        ))}
      </div>

      {DAYS.map((d, i) => (
        <section key={d.name} className={s.day} data-open={day === i} aria-label={d.name}>
          <h2>
            {d.name.slice(0, 3)} <span>{d.date}</span>
          </h2>
          {classes
            .filter((c) => c.day === i)
            .map((c) => {
              const free = 8 - c.taken.length;
              return (
                <button
                  type="button"
                  key={c.id}
                  className={s.class}
                  style={{ "--col": column(c.hour) } as CSSProperties}
                  disabled={!fits(c)}
                  aria-pressed={c.id === chosen.id}
                  aria-label={`${d.name} ${clock(c.hour)}, ${c.level} with ${c.teacher}, ${free ? `${free} free` : "full, waiting list"}`}
                  onClick={() => choose(c.id)}
                >
                  <span className={s.classTime}>{clock(c.hour)}</span>
                  <Strokes free={free} />
                  <span className={s.classWhat}>
                    {c.level}
                    <small>{c.teacher}</small>
                  </span>
                  <span className={s.classFree}>{free ? `${free} free` : "Full"}</span>
                </button>
              );
            })}
        </section>
      ))}
      <p className={s.key}>
        Every class is eight strokes, one per reformer. A tall stroke is free, a short one is taken.
      </p>
    </section>
  );
}

/** Shows only the hours of one teacher in the week above. */
export function SeeHours({ teacher }: { teacher: (typeof TEACHERS)[number] }) {
  const { classes, setTeacher, setLevel, setDay } = useBooking();
  const own = classes.filter((c) => c.teacher === teacher);
  return (
    <button
      type="button"
      className={s.link}
      onClick={() => {
        setLevel(null);
        setTeacher(teacher);
        setDay(own[0].day);
        goTo("week");
      }}
    >
      {own.length} classes this week<span className={s.hidden}> with {teacher}</span>
    </button>
  );
}
