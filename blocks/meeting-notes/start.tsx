"use client";

import { type FormEvent, useState } from "react";
import s from "./meeting-notes.module.css";

export function Start() {
  const [sent, setSent] = useState("");
  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSent(String(new FormData(e.currentTarget).get("email")));
  };
  return (
    <div className={s.startForm} aria-live="polite">
      {sent ? (
        <p className={s.done}>
          <b>Look in your inbox.</b> We sent a link to {sent}. Open it and add your next meeting.{" "}
          <button type="button" onClick={() => setSent("")}>
            Use another address
          </button>
        </p>
      ) : (
        <form onSubmit={send}>
          <label htmlFor="mn-email">Your work email</label>
          <div>
            <input
              id="mn-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@shop.example"
            />
            <button type="submit">Start free</button>
          </div>
          <p>Five meetings a month cost nothing, for as long as you like.</p>
        </form>
      )}
    </div>
  );
}
