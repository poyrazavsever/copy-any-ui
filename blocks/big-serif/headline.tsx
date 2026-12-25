"use client";

import { Fragment, type ReactNode, useEffect, useRef } from "react";
import s from "./big-serif.module.css";
import { setType } from "./type";

const words = ["Take", "the", "long", "way", "home."];

export function Headline({ children }: { children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => (stage.current ? setType(stage.current) : undefined), []);
  return (
    <div className={s.stage} ref={stage} id="top">
      <h1 className={s.title}>
        <span className={s.spoken}>{words.join(" ")}</span>
        <span className={s.lines} data-lines aria-hidden="true">
          {words.map((word, w) => (
            <Fragment key={word}>
              {w === 1 ? <br className={s.small} /> : null}
              {w === 2 ? <br className={s.wide} /> : null}
              {w === 3 ? <br className={s.small} /> : null}
              {w === 4 ? <br /> : null}
              <span className={s.word}>
                {[...word].map((letter, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: the letters of a word never change
                  <span key={i} className={letter === "." ? s.stop : undefined} data-letter>
                    {letter}
                  </span>
                ))}
              </span>{" "}
            </Fragment>
          ))}
        </span>
      </h1>
      {children}
    </div>
  );
}
