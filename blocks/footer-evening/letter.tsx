"use client";

import { ArrowRight, Check } from "lucide-react";
import { useState } from "react";
import s from "./footer-evening.module.css";

/** The newsletter field. Connect your own list where the form is submitted. */
export function Letter() {
  const [sent, setSent] = useState(false);

  return (
    <form
      className={s.letter}
      onSubmit={(event) => {
        event.preventDefault();
        setSent(true);
      }}
    >
      <label htmlFor="evening-email">
        One letter a month: what we made, what it cost and what we build next.
      </label>
      <div className={s.field}>
        <input
          id="evening-email"
          type="email"
          name="email"
          required
          autoComplete="email"
          placeholder="Your email"
          onChange={() => setSent(false)}
        />
        <button type="submit" aria-label="Get the letter">
          {sent ? <Check aria-hidden="true" /> : <ArrowRight aria-hidden="true" />}
        </button>
      </div>
      <p className={s.sent} role="status">
        {sent ? "Thank you. You will get the next one." : ""}
      </p>
    </form>
  );
}
