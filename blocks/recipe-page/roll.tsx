"use client";

import { useState } from "react";
import s from "./recipe-page.module.css";

/** Text that rolls to its new value, sign by sign. */
export function Roll({ text }: { text: string }) {
  const [pair, setPair] = useState<{ now: string; was: string | null }>({ now: text, was: null });
  if (pair.now !== text) setPair({ now: text, was: pair.now });

  const signs = (value: string) =>
    [...value].map((sign, place) => ({ sign: sign === " " ? "\u00a0" : sign, place }));

  return (
    <span className={s.roll}>
      <span className={s.srOnly}>{text}</span>
      <span aria-hidden="true" className={s.rollNow} key={text}>
        {signs(text).map(({ sign, place }) => (
          <span
            key={place}
            className={pair.was !== null && pair.was[place] !== text[place] ? s.rollIn : undefined}
            style={{ animationDelay: `${place * 28}ms` }}
          >
            {sign}
          </span>
        ))}
      </span>
      {pair.was !== null && (
        <span aria-hidden="true" className={s.rollWas} key={`${pair.was}>${text}`}>
          {signs(pair.was).map(({ sign, place }) => (
            <span
              key={place}
              className={pair.was?.[place] !== text[place] ? s.rollOut : s.rollGone}
              style={{ animationDelay: `${place * 28}ms` }}
            >
              {sign}
            </span>
          ))}
        </span>
      )}
    </span>
  );
}
