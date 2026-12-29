"use client";

import { useState } from "react";
import s from "./saas-loyalty.module.css";

/** February 2027 starts on a Monday and fills exactly four weeks. */
const DAYS = Array.from({ length: 28 }, (_, i) => i + 1);
const WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export function Messages() {
  const [picked, setPicked] = useState([9]);
  const [refused, setRefused] = useState(false);

  const toggle = (day: number) => {
    const has = picked.includes(day);
    setRefused(!has && picked.length === 2);
    if (has) setPicked(picked.filter((d) => d !== day));
    else if (picked.length < 2) setPicked([...picked, day].sort((a, b) => a - b));
  };

  let note = "Pick two days in February.";
  if (picked.length === 1) note = `The ${nth(picked[0])} is set. One message left.`;
  if (picked.length === 2) note = `The ${nth(picked[0])} and the ${nth(picked[1])}. That is all.`;
  if (refused) note = "No third one. Take a day back first.";

  return (
    <section className={s.messages} id="messages" aria-labelledby="messages-title">
      <h2 id="messages-title">Two messages a month. Not three.</h2>
      <p className={s.why}>
        Tell your regulars about the new roast or the free chair on Tuesday. Only people who said
        yes get it, and every message has a link to stop them.
      </p>
      <p className={s.note} role="status" data-refused={refused || undefined}>
        {note}
      </p>
      <div className={s.month}>
        <div className={s.week} aria-hidden="true">
          {WEEK.map((d) => (
            <span key={d}>{d.slice(0, 3)}</span>
          ))}
        </div>
        {/* biome-ignore lint/a11y/useSemanticElements: a grid of day buttons */}
        <div className={s.days} role="group" aria-label="February 2027">
          {DAYS.map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={picked.includes(d)}
              aria-label={`${WEEK[(d - 1) % 7]} ${d} February`}
              onClick={() => toggle(d)}
            >
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <use href="#thump-spread" transform={`rotate(${(d * 67) % 360} 50 50)`} />
              </svg>
              <span>{d}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function nth(n: number) {
  const teen = n > 10 && n < 14;
  return `${n}${(!teen && ["th", "st", "nd", "rd"][n % 10]) || "th"}`;
}
