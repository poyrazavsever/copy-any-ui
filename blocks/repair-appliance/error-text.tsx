"use client";

import { useState } from "react";
import { ERROR_KINDS, type ErrorKind, readDisplay } from "./data";
import s from "./repair-appliance.module.css";

const SIGNS: Record<ErrorKind, string> = {
  in: "M10 20h30a14 14 0 0 1 14 14v6H40v-4H10zM24 20V8M14 8h20M47 48v8",
  out: "M8 12v28a10 10 0 0 0 10 10h28a10 10 0 0 0 10-10V12M8 26h48M32 32v24M24 48l8 8 8-8",
  door: "M12 6h40v52H12zM32 32m-13 0a13 13 0 1 0 26 0a13 13 0 1 0-26 0M12 16h40",
};

const EXAMPLES = ["Check tap", "Drain filter", "Door open", "E 24"];

export function ErrorText() {
  const [text, setText] = useState("");
  const found = readDisplay(text);
  const kind = found === "in" || found === "out" || found === "door" ? found : null;

  let answer = "Type the words or describe the little symbol. The number alone means little.";
  if (kind) answer = `${ERROR_KINDS[kind].title}. ${ERROR_KINDS[kind].first}`;
  if (found === "code")
    answer =
      "Every maker numbers these differently, so we will not guess. Is there a tap, a drain or a door lit up next to it?";
  if (found === "unknown")
    answer = "That one we need to look up. Ring 01632 960671 and read it out to us.";

  return (
    <section className={s.error} aria-labelledby="ra-error">
      <div className={s.errorField}>
        <h2 id="ra-error">
          <label htmlFor="ra-display">What does the display say?</label>
        </h2>
        <input
          id="ra-display"
          type="text"
          value={text}
          data-long={text.length > 13 || undefined}
          maxLength={40}
          placeholder="Check tap"
          autoComplete="off"
          spellCheck={false}
          onChange={(e) => setText(e.target.value)}
          aria-describedby="ra-answer"
        />
        <div className={s.examples}>
          {EXAMPLES.map((x) => (
            <button key={x} type="button" onClick={() => setText(x)} aria-pressed={text === x}>
              {x}
            </button>
          ))}
        </div>
        <p id="ra-answer" className={s.answer} aria-live="polite">
          {answer}
        </p>
      </div>
      <ul className={s.kinds}>
        {(Object.keys(ERROR_KINDS) as ErrorKind[]).map((id) => (
          <li key={id} data-on={kind === id || undefined}>
            <svg viewBox="0 0 64 64" aria-hidden="true">
              <path d={SIGNS[id]} />
            </svg>
            <h3>{ERROR_KINDS[id].title}</h3>
            <p>{ERROR_KINDS[id].text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
