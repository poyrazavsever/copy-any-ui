"use client";

import { useEffect, useRef, useState } from "react";
import { useBench } from "./bench";
import { estimate, jobs, kinds } from "./jobs";
import s from "./watch-repair.module.css";

const RETURN_POST = 12;
const hours: [string, string][] = [
  ["Monday", "Closed"],
  ["Tuesday", "9:30 to 17:30"],
  ["Wednesday", "9:30 to 17:30"],
  ["Thursday", "9:30 to 19:00"],
  ["Friday", "9:30 to 17:30"],
  ["Saturday", "10:00 to 14:00"],
  ["Sunday", "Closed"],
];

export function Post() {
  const { kind, picked } = useBench();
  const { lines, total } = estimate(picked, kind);
  const [sent, setSent] = useState("");
  const [today, setToday] = useState(-1);
  const done = useRef<HTMLDivElement>(null);
  const kindName = kinds.find((k) => k.id === kind)?.name;

  useEffect(() => setToday((new Date().getDay() + 6) % 7), []);
  useEffect(() => {
    if (sent) done.current?.focus();
  }, [sent]);

  return (
    <section className={s.post} id="post" aria-labelledby="post-title">
      <div className={s.postHead}>
        <h2 id="post-title">Send it from anywhere in Britain</h2>
        <ol className={s.how}>
          <li>
            <strong>We post you a box.</strong> Padded, prepaid and insured to £2,500.
          </li>
          <li>
            <strong>You drop it at a post office.</strong> It is on the bench two days later.
          </li>
          <li>
            <strong>You say yes to the price.</strong> If you say no, it comes back untouched.
          </li>
        </ol>
      </div>

      <div className={s.order}>
        {sent ? (
          <div className={s.sent} ref={done} tabIndex={-1}>
            <h3>The box is on its way.</h3>
            <p>
              It leaves tomorrow and we sent the details to {sent}. Please do not wind the watch
              until then.
            </p>
            <button type="button" className={s.textLink} onClick={() => setSent("")}>
              Order another box
            </button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSent(String(new FormData(e.currentTarget).get("email")));
            }}
          >
            <h3>Order a box</h3>
            <label>
              Name
              <input name="name" autoComplete="name" required />
            </label>
            <label>
              Email
              <input name="email" type="email" autoComplete="email" required />
            </label>
            <label>
              Address
              <input name="address" autoComplete="street-address" required />
            </label>
            <label>
              Postcode
              <input name="postcode" autoComplete="postal-code" required />
            </label>
            <dl className={s.sum}>
              {lines.length ? (
                lines.map(({ job, price, included }) => (
                  <div key={job}>
                    <dt>
                      {jobs[job].name}, {kindName?.toLowerCase()}
                    </dt>
                    <dd>{included ? "Included" : `£${price}`}</dd>
                  </div>
                ))
              ) : (
                <div>
                  <dt>Looking at your watch</dt>
                  <dd>£0</dd>
                </div>
              )}
              <div>
                <dt>Box and insured return</dt>
                <dd>£{RETURN_POST}</dd>
              </div>
              <div>
                <dt>To pay when it is done</dt>
                <dd>£{total + RETURN_POST}</dd>
              </div>
            </dl>
            <button type="submit" className={s.button}>
              Send me a box
            </button>
          </form>
        )}
      </div>

      <div className={s.visit} id="visit">
        <h3>Or bring it to the bench</h3>
        <address>
          Steady Pin
          <br />4 Lantern Yard, Whitby
          <br />
          <a href="tel:+441632960187">01632 960187</a>
        </address>
        <dl>
          {hours.map(([day, open], i) => (
            <div key={day} data-today={i === today || undefined}>
              <dt>{day}</dt>
              <dd>{open}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
