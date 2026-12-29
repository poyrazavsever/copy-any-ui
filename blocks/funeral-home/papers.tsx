"use client";

import { useState } from "react";
import { PAPERS } from "./data";
import s from "./funeral-home.module.css";

const ALL = PAPERS.reduce((n, g) => n + g.items.length, 0);

export function Papers() {
  const [done, setDone] = useState<string[]>([]);
  const toggle = (id: string) =>
    setDone((d) => (d.includes(id) ? d.filter((x) => x !== id) : [...d, id]));

  return (
    <>
      <p className={s.tally} role="status">
        {done.length === ALL
          ? "All eight are done."
          : `${done.length} of ${ALL} done. The rest can wait its turn.`}
      </p>
      <div className={s.papers}>
        {PAPERS.map((g) => (
          <fieldset key={g.when}>
            <legend>{g.when}</legend>
            {g.items.map((p) => (
              <label key={p.id}>
                <input
                  checked={done.includes(p.id)}
                  onChange={() => toggle(p.id)}
                  type="checkbox"
                />
                <span>
                  <b>{p.title}</b>
                  {p.text}
                </span>
              </label>
            ))}
          </fieldset>
        ))}
      </div>
    </>
  );
}
