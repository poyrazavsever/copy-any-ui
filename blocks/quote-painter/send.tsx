"use client";

import { ArrowRight } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import s from "./quote-painter.module.css";

/** Connect `send` to your own inbox or form service. Here it only shows the thank-you. */
export function Send({ range, rooms, ready }: { range: string; rooms: string; ready: boolean }) {
  const [sent, setSent] = useState<{ name: string; reach: string; range: string; rooms: string }>();
  const [error, setError] = useState("");
  const done = useRef<HTMLHeadingElement>(null);
  const reachField = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (sent) done.current?.focus();
  }, [sent]);

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const reach = String(data.get("reach")).trim();
    const digits = reach.replace(/\D/g, "").length;
    if (!/^\S+@\S+\.\S+$/.test(reach) && !(digits >= 10 && /^[\d\s+()-]+$/.test(reach))) {
      setError("We need a full phone number or an email address.");
      reachField.current?.focus();
      return;
    }
    setError("");
    setSent({ name: String(data.get("name")).trim(), reach, range, rooms });
  };

  if (sent)
    return (
      <div className={s.send}>
        <h3 ref={done} tabIndex={-1}>
          Thank you, {sent.name}.
        </h3>
        <p>
          {sent.rooms}, {sent.range}. Hollis will be in touch at <b>{sent.reach}</b> to find a time
          to look at the walls. The fixed price comes after that visit.
        </p>
        <button type="button" className={s.again} onClick={() => setSent(undefined)}>
          Change something and send again
        </button>
      </div>
    );

  return (
    <form className={s.send} onSubmit={send}>
      <h3>Send it to Hollis</h3>
      <p>
        Hollis Nakamura paints houses in and around Sallowfield, and looks at every room before
        fixing a price.
      </p>
      <label>
        Your name
        <input name="name" required autoComplete="name" />
      </label>
      <label>
        Phone or email
        <input
          ref={reachField}
          name="reach"
          required
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "quote-painter-error" : undefined}
        />
      </label>
      <label>
        Anything we should know?
        <textarea name="note" placeholder="Parking, pets, a date you have in mind" />
      </label>
      {error && (
        <p id="quote-painter-error" className={s.error} role="alert">
          {error}
        </p>
      )}
      <button type="submit" disabled={!ready}>
        <span>{ready ? `Send ${range}` : "Pick something to paint"}</span>
        <ArrowRight size={20} aria-hidden="true" />
      </button>
      <p className={s.call}>
        Or ring <a href="tel:+441632960543">01632 960543</a>, weekdays from 8:00 to 17:00.
      </p>
    </form>
  );
}
