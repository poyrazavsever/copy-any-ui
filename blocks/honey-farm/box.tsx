"use client";

import { Check, Plus } from "lucide-react";
import { type CSSProperties, type FormEvent, useState } from "react";
import { HONEYS, POST_FREE_FROM, pounds, SIZES, total } from "./data";
import s from "./honey-farm.module.css";
import { useShelf } from "./shelf";

const SLOTS = ["first", "second", "third", "fourth", "fifth", "sixth"];

export function Box() {
  const { size, setSize, box, add, drop } = useShelf();
  const [post, setPost] = useState(true);
  const [sent, setSent] = useState<string | null>(null);
  const left = size - box.length;
  const sum = total(box, size, post);

  const order = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (left === 0) setSent(String(new FormData(e.currentTarget).get("email")));
  };
  const change = (fn: () => void) => () => {
    setSent(null);
    fn();
  };

  return (
    <section className={s.box} id="box" aria-labelledby="box-title">
      <div className={s.crateSide}>
        <h2 id="box-title">Fill a box of {size === 3 ? "three" : "six"}</h2>
        <ul className={s.crate} data-size={size} aria-label="Your box, seen from above">
          {SLOTS.slice(0, size).map((slot, at) => {
            const h = HONEYS[box[at]];
            return (
              <li key={slot}>
                {h ? (
                  <button
                    type="button"
                    className={s.lid}
                    style={
                      { "--light": h.light, "--base": h.base, "--deep": h.deep } as CSSProperties
                    }
                    onClick={change(() => drop(at))}
                    aria-label={`Take the ${h.name} out`}
                  >
                    <span
                      className={h.id === "september" || h.id === "august" ? s.onDark : undefined}
                    >
                      {h.name}
                    </span>
                  </button>
                ) : (
                  <span className={s.gap}>
                    <span className={s.hide}>Empty place</span>
                  </span>
                )}
              </li>
            );
          })}
        </ul>
        <p className={s.hint} role="status">
          {left === 0
            ? "Full. Press a jar to take it out again."
            : `Room for ${left} more ${left === 1 ? "jar" : "jars"}.`}
        </p>
      </div>

      <form className={s.order} onSubmit={order}>
        <fieldset className={s.pair}>
          <legend>How many jars?</legend>
          {SIZES.map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={size === n}
              onClick={change(() => setSize(n))}
            >
              {n === 3 ? "Three" : "Six, 10% off"}
            </button>
          ))}
        </fieldset>
        <ul className={s.pick}>
          {HONEYS.map((h, i) => (
            <li key={h.id}>
              <i style={{ background: h.base }} />
              <span>{h.name}</span>
              <span className={s.price}>{pounds(h.pence)}</span>
              <button
                type="button"
                disabled={left === 0}
                onClick={change(() => add(i))}
                aria-label={`Add ${h.name}`}
              >
                <Plus aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
        <fieldset className={s.pair}>
          <legend>How does it reach you?</legend>
          <button type="button" aria-pressed={post} onClick={change(() => setPost(true))}>
            By post
          </button>
          <button type="button" aria-pressed={!post} onClick={change(() => setPost(false))}>
            From the farm gate
          </button>
        </fieldset>
        <dl className={s.sums}>
          <div>
            <dt>
              {box.length} {box.length === 1 ? "jar" : "jars"}
            </dt>
            <dd>{pounds(sum.jars)}</dd>
          </div>
          {sum.off > 0 && (
            <div>
              <dt>Box of six, 10% off</dt>
              <dd>−{pounds(sum.off)}</dd>
            </div>
          )}
          <div>
            <dt>{post ? `Post, free from £${POST_FREE_FROM / 100}` : "Farm gate"}</dt>
            <dd>{sum.delivery ? pounds(sum.delivery) : "Free"}</dd>
          </div>
          <div className={s.sum}>
            <dt>Together</dt>
            <dd>{pounds(sum.sum)}</dd>
          </div>
        </dl>
        {sent ? (
          <p className={s.sent} role="status">
            <Check aria-hidden="true" />
            {post
              ? `Packed in straw paper on Monday. We write to ${sent} when it leaves.`
              : `It waits on the shelf from tomorrow, 10.00. We write to ${sent} to say so.`}
          </p>
        ) : (
          <div className={s.send}>
            <label>
              Email
              <input name="email" type="email" required autoComplete="email" />
            </label>
            <button type="submit" className={s.button} disabled={left > 0}>
              {left > 0 ? `${left} more to go` : "Order the box"}
            </button>
          </div>
        )}
      </form>
    </section>
  );
}
