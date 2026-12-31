"use client";

import { Fragment, useState } from "react";
import { topics } from "./people";
import s from "./talk-therapy.module.css";

export function Topics() {
  const [open, setOpen] = useState<string | null>("Grief");
  return (
    <div className={s.words}>
      {topics.map((t) => {
        const on = open === t.word;
        const id = `tt-${t.word.replaceAll(" ", "-").toLowerCase()}`;
        return (
          <Fragment key={t.word}>
            <button
              type="button"
              aria-expanded={on}
              aria-controls={id}
              onClick={() => setOpen(on ? null : t.word)}
            >
              {t.word}
            </button>
            <p id={id} hidden={!on}>
              {t.text}
            </p>
          </Fragment>
        );
      })}
    </div>
  );
}
