"use client";

import { DAYS } from "./data";
import s from "./language-school.module.css";
import { LanguageTabs, useSchool } from "./school";
import { SignUp } from "./sign-up";

/** The full stop of the page: a red-orange dot with the date of the chosen language in it. */
export function FreeClass() {
  const { lang } = useSchool();
  const { day, date, time, room } = lang.free;
  return (
    <section className={s.free} id="free" aria-labelledby="free-title">
      <div className={s.stop} aria-live="polite">
        <p>
          <span>{DAYS[day]}</span>
          <b>{date}</b>
          <span>
            {time}, room {room}
          </span>
        </p>
      </div>
      <div className={s.freeText}>
        <h2 id="free-title">Come and say five more, free</h2>
        <p>
          One hour of {lang.name} with {lang.first} in the week before term. No card, no phone call
          afterwards. If you like it, your course starts the week after.
        </p>
        <LanguageTabs label="Language of the free class" />
        <SignUp
          key={lang.id}
          action="Save me a seat"
          done={(name) => (
            <>
              <b>
                See you on {DAYS[day]}, {name}.
              </b>{" "}
              {date}, {time}, room {room}. Bring nothing but a pen.
            </>
          )}
        />
      </div>
    </section>
  );
}
