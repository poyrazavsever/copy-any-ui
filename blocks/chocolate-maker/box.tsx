"use client";

import { Plus } from "lucide-react";
import { type FormEvent, useState } from "react";
import s from "./chocolate-maker.module.css";
import { useChoice } from "./choice";
import { BAR_GRAMS, BARS, BOX, pounds } from "./data";
import { Closed } from "./drawing";

const SLOTS = [0, 1, 2, 3];
const find = (id: string) => BARS.find((b) => b.id === id) ?? BARS[0];

export function Box() {
  const { box, add, take } = useChoice();
  const [post, setPost] = useState(false);
  const [name, setName] = useState<string | null>(null);

  const bars = box.map(find);
  const sum = bars.reduce((n, b) => n + b.pence, 0);
  const total = sum + BOX.pence + (post ? BOX.post : 0);
  const missing = BOX.holds - box.length;

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!missing) setName(String(new FormData(e.currentTarget).get("name") ?? "").trim());
  };

  return (
    <section className={s.box} id="box" aria-labelledby="box-title">
      <h2 id="box-title">A box of four, your four</h2>

      <div className={s.tray}>
        {SLOTS.map((i) => (
          <div key={i} className={s.slot}>
            {bars[i] ? (
              <button
                type="button"
                key={`${i}-${bars[i].id}`}
                disabled={name !== null}
                aria-label={`Take out ${bars[i].cocoa} percent, ${bars[i].from}`}
                onClick={() => take(i)}
              >
                <Closed bar={bars[i]} />
              </button>
            ) : (
              <span>{i + 1}</span>
            )}
          </div>
        ))}
      </div>

      {name === null ? (
        <form className={s.order} onSubmit={send}>
          <ul className={s.add} aria-label="Add a bar">
            {BARS.map((b) => (
              <li key={b.id}>
                <button
                  type="button"
                  disabled={!missing}
                  onClick={() => add(b.id)}
                  aria-label={`Add ${b.cocoa} percent, ${b.from}, ${pounds(b.pence)}`}
                >
                  <i style={{ background: b.paper, color: b.ink }}>
                    <Plus aria-hidden="true" />
                  </i>
                  <span>
                    {b.cocoa}% {b.from}
                  </span>
                  <span>{pounds(b.pence)}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className={s.sum}>
            <fieldset>
              <legend className={s.hide}>How you get it</legend>
              <label>
                <input type="radio" name="way" checked={!post} onChange={() => setPost(false)} />
                <span>I pick it up</span>
              </label>
              <label>
                <input type="radio" name="way" checked={post} onChange={() => setPost(true)} />
                <span>Post it, {pounds(BOX.post)}</span>
              </label>
            </fieldset>
            <dl aria-live="polite">
              <div>
                <dt>
                  {box.length} {box.length === 1 ? "bar" : "bars"}, {box.length * BAR_GRAMS} g
                </dt>
                <dd>{pounds(sum)}</dd>
              </div>
              <div>
                <dt>The box</dt>
                <dd>{pounds(BOX.pence)}</dd>
              </div>
              {post && (
                <div>
                  <dt>Post, two days</dt>
                  <dd>{pounds(BOX.post)}</dd>
                </div>
              )}
              <div data-total>
                <dt>Total</dt>
                <dd>{pounds(total)}</dd>
              </div>
            </dl>
            <label className={s.name}>
              Name for the lid
              <input name="name" required maxLength={24} autoComplete="given-name" />
            </label>
            <button type="submit" className={s.button} disabled={missing > 0}>
              {missing ? `${missing} more to choose` : `Order for ${pounds(total)}`}
            </button>
          </div>
        </form>
      ) : (
        <div className={s.done} role="status">
          <h3>We write “{name}” on the lid.</h3>
          <p>
            {bars.map((b) => b.cocoa).join(", ")} percent, {BOX.holds * BAR_GRAMS} g,{" "}
            {pounds(total)}.{" "}
            {post ? "It leaves tomorrow and takes two days." : "Ready tomorrow from ten."} You pay{" "}
            {post ? "when we send the link." : "at the counter."}
          </p>
          <button type="button" className={s.plain} onClick={() => setName(null)}>
            Change the box
          </button>
        </div>
      )}
    </section>
  );
}
