"use client";

import { type CSSProperties, type FormEvent, useState } from "react";
import type { Tone } from "./books";
import s from "./bookshop.module.css";

const COLOURS: { tone: Tone; type: Tone; name: string }[] = [
  { tone: "tomato", type: "white", name: "Red" },
  { tone: "marigold", type: "ink", name: "Yellow" },
  { tone: "bottle", type: "mint", name: "Green" },
  { tone: "sky", type: "ink", name: "Blue" },
  { tone: "pink", type: "wine", name: "Pink" },
  { tone: "white", type: "ink", name: "White" },
];

export function Order() {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [colour, setColour] = useState(COLOURS[3]);
  const [done, setDone] = useState("");
  const shown = title.trim() || "The one about the lighthouse";
  const longest = Math.max(...shown.split(/\s+/).map((w) => w.length), 5);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setDone(title.trim());
    setTitle("");
    setAuthor("");
  };

  return (
    <section className={s.order} id="order" aria-labelledby="order-title">
      <div
        className={s.blank}
        aria-hidden="true"
        style={
          {
            "--cloth": `var(--${colour.tone})`,
            "--type": `var(--${colour.type})`,
            "--title": Math.min(17, 150 / longest, shown.length > 34 ? 12 : 17).toFixed(1),
          } as CSSProperties
        }
      >
        <div className={s.blankSpine}>
          <b>{shown}</b>
        </div>
        <div className={s.blankCover}>
          <b>{shown}</b>
          <span>{author.trim() || "by somebody Scottish"}</span>
        </div>
      </div>
      <div className={s.orderForm}>
        <h2 id="order-title">Not on the shelf? Order it</h2>
        <p>
          Most books in print are here in two working days, and there is nothing to pay until you
          have it in your hand. Half a title will do.
        </p>
        <form onSubmit={submit}>
          <label>
            Title, or what is left of it
            <input
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setDone("");
              }}
              maxLength={60}
              required
              placeholder="The one about the lighthouse"
            />
          </label>
          <label>
            Author, if you know
            <input
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              maxLength={40}
              placeholder="Somebody Scottish"
            />
          </label>
          <fieldset className={s.colours}>
            <legend>The cover was</legend>
            {COLOURS.map((c) => (
              <label key={c.tone} style={{ "--cloth": `var(--${c.tone})` } as CSSProperties}>
                <input
                  type="radio"
                  name="colour"
                  checked={c === colour}
                  onChange={() => setColour(c)}
                  aria-label={c.name}
                />
                <span />
              </label>
            ))}
          </fieldset>
          <label>
            Email
            <input type="email" required autoComplete="email" />
          </label>
          <button type="submit" className={s.button}>
            Find it for me
          </button>
          <p role="status" className={s.status}>
            {done ? `On it. We will write when "${done}" is behind the till.` : ""}
          </p>
        </form>
      </div>
    </section>
  );
}
