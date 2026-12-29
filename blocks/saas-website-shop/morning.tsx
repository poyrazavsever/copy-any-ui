"use client";

import { type CSSProperties, useState } from "react";
import s from "./saas-website-shop.module.css";
import { useShop } from "./store";

/** Minutes after nine; together they fill nine to twelve. */
const STEPS = [
  { at: 0, long: 15, text: "Name, trade, colour" },
  { at: 15, long: 45, text: "Your price list" },
  { at: 60, long: 50, text: "Ten photos from your phone" },
  { at: 110, long: 20, text: "Hours, address, phone" },
  { at: 130, long: 30, text: "Read it through over tea" },
  { at: 160, long: 20, text: "Online" },
];
const WHOLE = 180;
const clock = (m: number) => `${9 + Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
const share = (m: number) => `${((m / WHOLE) * 100).toFixed(3)}cqw`;

export function Morning() {
  const { name, lines } = useShop();
  const [mail, setMail] = useState("");
  const [state, setState] = useState<"open" | "wrong" | "done">("open");

  return (
    <section className={s.morning} id="start" aria-labelledby="morning-title">
      <h2 id="morning-title">Open the laptop at nine, be online by twelve</h2>
      <ol className={s.steps}>
        {STEPS.map((x) => (
          <li
            key={x.at}
            data-late={x.at >= 110 || undefined}
            style={{ "--at": share(x.at), "--long": share(x.long) } as CSSProperties}
          >
            <i aria-hidden="true" />
            <p>
              <time>{clock(x.at)}</time> {x.text}
            </p>
          </li>
        ))}
      </ol>
      {state === "done" ? (
        <div className={s.kept} role="status">
          <h3>{name} is saved for you</h3>
          <p>The link to carry on goes to {mail}.</p>
        </div>
      ) : (
        <form
          className={s.keep}
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            setState(/^\S+@\S+\.\S+$/.test(mail.trim()) ? "done" : "wrong");
          }}
        >
          <p>
            Keep what you made here: {name}, your colour and {lines.length}{" "}
            {lines.length === 1 ? "line" : "lines"} of prices. Free for 14 days, no card.
          </p>
          <div className={s.ask}>
            <label htmlFor="tw-mail">Your email</label>
            <input
              id="tw-mail"
              type="email"
              autoComplete="email"
              value={mail}
              aria-invalid={state === "wrong" || undefined}
              aria-describedby="tw-mail-help"
              onChange={(e) => {
                setMail(e.target.value);
                setState("open");
              }}
            />
            <button type="submit" className={s.solid}>
              Start free
            </button>
            <p id="tw-mail-help" role="status">
              {state === "wrong" ? "Please check the email address." : ""}
            </p>
          </div>
        </form>
      )}
    </section>
  );
}
