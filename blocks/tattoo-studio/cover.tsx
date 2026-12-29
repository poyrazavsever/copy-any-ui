"use client";

import { type CSSProperties, useState } from "react";
import s from "./tattoo-studio.module.css";

const TIMES = ["17:00", "17:40", "18:20"];

export function Cover() {
  const [covered, setCovered] = useState(true);
  const [time, setTime] = useState(TIMES[0]);
  const [sent, setSent] = useState<string | null>(null);

  return (
    <section className={s.cover} id="cover-ups" aria-labelledby="cover-title">
      <div className={s.patch}>
        <svg
          viewBox="-60 -60 120 120"
          role="img"
          aria-label={
            covered
              ? "A solid black pear tattoo; the old one cannot be seen"
              : "An old faded heart tattoo with the name Sam in it"
          }
          style={{ "--w": 1.6 } as CSSProperties}
        >
          <g className={s.old}>
            <path d="M4,42C-8,32 -14,26 -12,18C-10,11 1,11 4,18C7,11 18,11 20,18C22,26 16,32 4,42Z" />
            <text x="4" y="27.4" textAnchor="middle" fontSize="8">
              SAM
            </text>
          </g>
          <use href="#sennight-pear" className={s.fresh} data-on={covered ? "" : undefined} />
        </svg>
        <fieldset className={s.swap}>
          <legend className={s.hidden}>Show the patch of skin</legend>
          <label>
            <input
              type="radio"
              name="patch"
              checked={!covered}
              onChange={() => setCovered(false)}
            />
            <span>Before</span>
          </label>
          <label>
            <input type="radio" name="patch" checked={covered} onChange={() => setCovered(true)} />
            <span>After</span>
          </label>
        </fieldset>
      </div>

      <div className={s.talk}>
        <h2 id="cover-title">Sam is now a pear</h2>
        <p>
          A cover-up is darker than the old piece and often two or three times its size. Not every
          tattoo can be covered, so Lupe looks at it first. Thirty minutes, free, on Wednesdays.
        </p>
        {sent ? (
          <p className={s.sent} role="status">
            <b>Thank you, {sent}.</b> We have your request for a Wednesday at {time} and write back
            within two working days. Bring the arm, or whatever it is on.
          </p>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const name = String(new FormData(e.currentTarget).get("name") ?? "").trim();
              setSent(name || "friend");
            }}
          >
            <label>
              Name
              <input name="name" required autoComplete="name" />
            </label>
            <label>
              Email
              <input name="email" type="email" required autoComplete="email" />
            </label>
            <label className={s.wideField}>
              What is there now, and how big?
              <input name="old" required placeholder="A heart, about 3 cm, from 2009" />
            </label>
            <fieldset className={s.times}>
              <legend>Next free Wednesday at</legend>
              {TIMES.map((t) => (
                <label key={t}>
                  <input
                    type="radio"
                    name="time"
                    checked={t === time}
                    onChange={() => setTime(t)}
                  />
                  <span>{t}</span>
                </label>
              ))}
            </fieldset>
            <button type="submit">Ask for a look</button>
          </form>
        )}
      </div>
    </section>
  );
}
