"use client";

import { type CSSProperties, useState } from "react";
import s from "./curtain-maker.module.css";
import { CLOTHS, clothOf } from "./shop";

const MOST = 3;

export function Samples() {
  const [keep, setKeep] = useState<string[]>(["saffron"]);
  const [sent, setSent] = useState("");
  const full = keep.length >= MOST;
  const names = keep.map((id) => clothOf(id).name.toLowerCase()).join(", ");

  return (
    <section className={s.samples} id="samples" aria-labelledby="cm-samples">
      <div className={s.samplesText}>
        <h2 id="cm-samples">Borrow the book. Look at it at breakfast and at night.</h2>
        <p>
          All eight cloths and both linings, by post, free for 14 days. The return label is inside.
          Pick up to three and we add a piece the size of a tea towel for you to keep.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSent(String(new FormData(e.currentTarget).get("name")).trim() || "neighbour");
        }}
      >
        <fieldset className={s.book}>
          <legend>
            Pieces to keep: {keep.length} of {MOST}
          </legend>
          <div>
            {CLOTHS.map((c) => {
              const on = keep.includes(c.id);
              return (
                <label key={c.id} style={{ "--cloth": c.colour } as CSSProperties}>
                  <input
                    type="checkbox"
                    checked={on}
                    disabled={!on && full}
                    onChange={() => {
                      setSent("");
                      setKeep(on ? keep.filter((id) => id !== c.id) : [...keep, c.id]);
                    }}
                  />
                  <i className={s.page} />
                  <span>{c.name}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
        {sent ? (
          <p className={s.sent} role="status">
            The book is yours next, {sent}. It leaves the next working day
            {names ? ` with a piece of ${names}` : ""}.
          </p>
        ) : (
          <div className={s.post}>
            <label className={s.field}>
              Name
              <input name="name" autoComplete="name" required />
            </label>
            <label className={s.field}>
              Address and postcode
              <input name="address" autoComplete="street-address" required />
            </label>
            <button type="submit" className={s.button}>
              Send me the book
            </button>
          </div>
        )}
      </form>
    </section>
  );
}
