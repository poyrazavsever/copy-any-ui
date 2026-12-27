"use client";

import { useEffect, useRef, useState } from "react";
import s from "./climbing-gym.module.css";
import { HoldPicture } from "./hold-picture";
import type { Shape } from "./routes";

type Course = {
  id: string;
  name: string;
  colour: "blue" | "melon" | "violet";
  shape: Shape;
  text: string;
  when: string;
  first: string;
  price: number;
  left: number;
};

const COURSES: Course[] = [
  {
    id: "six",
    name: "First Six",
    colour: "blue",
    shape: "jug",
    text: "From never to your first blue route. Six people and Marek, who is hard to scare.",
    when: "6 Mondays, 19:00 to 20:30",
    first: "Monday 31 May",
    price: 84,
    left: 4,
  },
  {
    id: "feet",
    name: "Feet First",
    colour: "melon",
    shape: "ripple",
    text: "Four evenings about shoes. Your arms get to rest, which is the point.",
    when: "4 Thursdays, 18:30 to 20:00",
    first: "Thursday 3 June",
    price: 68,
    left: 2,
  },
  {
    id: "round",
    name: "Round Things",
    colour: "violet",
    shape: "sloper",
    text: "For people on 6C who hate slopers. Ines sets a new one for every session.",
    when: "4 Wednesdays, 20:00 to 21:30",
    first: "Wednesday 2 June",
    price: 72,
    left: 5,
  },
];

function Card({ course }: { course: Course }) {
  const [step, setStep] = useState<"card" | "form" | "done">("card");
  const [name, setName] = useState("");
  const field = useRef<HTMLInputElement>(null);
  const thanks = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  useEffect(() => {
    if (!moved.current) return;
    if (step === "form") field.current?.focus({ preventScroll: true });
    if (step === "done") thanks.current?.focus({ preventScroll: true });
  }, [step]);
  const go = (next: "card" | "form" | "done") => {
    moved.current = true;
    setStep(next);
  };
  const left = course.left - (step === "done" ? 1 : 0);
  return (
    <li className={s.course} data-colour={course.colour} data-step={step}>
      <div className={s.courseHold}>
        <HoldPicture shape={course.shape} colour={course.colour} turn={-8} />
      </div>
      {step === "done" ? (
        <div className={s.courseBody}>
          <h3 ref={thanks} tabIndex={-1}>
            You are in, {name.trim().split(" ")[0]}
          </h3>
          <p>
            {course.name} starts on {course.first}. Come ten minutes early for shoes and pay £
            {course.price} at the desk.
          </p>
          <button type="button" onClick={() => go("card")}>
            Change my mind
          </button>
        </div>
      ) : step === "form" ? (
        <form
          className={s.courseBody}
          onSubmit={(e) => {
            e.preventDefault();
            go("done");
          }}
        >
          <h3>{course.name}</h3>
          <label>
            Name
            <input
              ref={field}
              name="name"
              autoComplete="name"
              required
              pattern=".*\S.*"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label>
            Email
            <input name="email" type="email" autoComplete="email" required />
          </label>
          <div className={s.courseActions}>
            <button type="submit">Sign up</button>
            <button type="button" className={s.back} onClick={() => go("card")}>
              Back
            </button>
          </div>
        </form>
      ) : (
        <div className={s.courseBody}>
          <h3>{course.name}</h3>
          <p>{course.text}</p>
          <dl>
            <div>
              <dt>{course.when}</dt>
              <dd>£{course.price}</dd>
            </div>
            <div>
              <dt>From {course.first}</dt>
              <dd>{left} places</dd>
            </div>
          </dl>
          <button type="button" onClick={() => go("form")}>
            Take a place
          </button>
        </div>
      )}
    </li>
  );
}

export function Courses() {
  return (
    <section className={s.courses} id="courses" aria-labelledby="courses-title">
      <h2 id="courses-title">Three ways to get less scared</h2>
      <ul>
        {COURSES.map((course) => (
          <Card key={course.id} course={course} />
        ))}
      </ul>
    </section>
  );
}
