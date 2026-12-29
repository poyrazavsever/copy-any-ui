"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { useChoice } from "./context";
import { GearboxChoice } from "./crew";
import s from "./driving-school.module.css";
import { BEFORE, CREW, euro, monthsText, planFor } from "./school";

export function SignUp() {
  const { before, perWeek, gearbox, instructor, setInstructor } = useChoice();
  const [sent, setSent] = useState<{ name: string; contact: string } | null>(null);
  const done = useRef<HTMLHeadingElement>(null);
  const plan = planFor(before, perWeek);
  const person = CREW.find((c) => c.id === instructor);

  useEffect(() => {
    if (sent) done.current?.focus();
  }, [sent]);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setSent({
      name: String(data.get("name")).trim().split(" ")[0],
      contact: String(data.get("contact")).trim(),
    });
  };

  if (sent) {
    return (
      <div className={s.sent}>
        <h3 ref={done} tabIndex={-1}>
          Mirror, belt, {sent.name}.
        </h3>
        <p>
          We will write to {sent.contact} within one working day with two times for your first
          lesson{person ? `, both with ${person.name}` : ""}. The car will be {gearbox}. You pay
          after the lesson.
        </p>
        <button type="button" className={s.plain} onClick={() => setSent(null)}>
          Change something
        </button>
      </div>
    );
  }

  return (
    <form className={s.form} onSubmit={submit}>
      <label className={s.field}>
        Your name
        <input name="name" autoComplete="name" required pattern=".*\S.*" />
      </label>
      <label className={s.field}>
        Phone or email
        <input name="contact" required pattern=".*\S.*" />
      </label>
      <fieldset className={s.choice}>
        <legend>Gearbox</legend>
        <GearboxChoice name="form-gearbox" />
      </fieldset>
      <label className={s.field}>
        Instructor
        <select value={instructor} onChange={(e) => setInstructor(e.target.value)}>
          <option value="">Whoever is free first</option>
          {CREW.filter((c) => c.gearbox === gearbox).map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <p className={s.summary}>
        Your plan: {BEFORE.find((b) => b.id === before)?.short}, {perWeek}{" "}
        {perWeek === 1 ? "lesson" : "lessons"} a week. {plan.low} to {plan.high} lessons,{" "}
        {monthsText(plan.monthsLow, plan.monthsHigh)}, {euro(plan.totalLow)} to{" "}
        {euro(plan.totalHigh)}. <a href="#plan">Change it</a>
      </p>
      <button type="submit" className={s.button}>
        Ask for a first lesson
      </button>
    </form>
  );
}
