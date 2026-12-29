"use client";

import { useState } from "react";
import s from "./opening-hours.module.css";
import type { Answer } from "./time";

/** Two big lines. They roll over when the shop opens or closes; a passing minute only swaps the number. */
export function Sentence({ answer, time }: { answer: Answer; time: number }) {
  const { open, first, second } = answer;
  const [shown, setShown] = useState({
    open,
    first,
    second,
    time,
    turns: 0,
    back: false,
    old: ["", ""],
  });

  if (shown.first !== first || shown.second !== second || shown.time !== time) {
    const turned = shown.open !== open;
    setShown({
      open,
      first,
      second,
      time,
      turns: shown.turns + (turned ? 1 : 0),
      back: turned ? time < shown.time : shown.back,
      old: turned ? [shown.first, shown.second] : shown.old,
    });
  }

  return (
    <h2
      className={s.sentence}
      data-back={shown.back || undefined}
      data-turned={shown.turns > 0 || undefined}
    >
      {[first, second].map((text, i) => (
        <span className={s.line} key={i === 0 ? "first" : "second"}>
          <span className={s.face} key={`in-${shown.turns}`}>
            {text}
            {i === 0 ? " " : ""}
          </span>
          {shown.turns > 0 && (
            <span aria-hidden="true" className={s.old} key={`out-${shown.turns}`}>
              {shown.old[i]}
            </span>
          )}
        </span>
      ))}
    </h2>
  );
}
