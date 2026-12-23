"use client";

import { useRef, useState } from "react";
import s from "./garage.module.css";
import { Bite } from "./shapes";

export function CallForm() {
  const [sent, setSent] = useState<{ name: string; phone: string } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  return (
    <div className={s.call}>
      <Bite />
      {sent ? (
        <div ref={box} tabIndex={-1} role="status" className={s.sent}>
          <h3>Got it, {sent.name}</h3>
          <p>
            We will ring {sent.phone} within the hour, as long as the lights are on. Keep the car
            off the kerb until then.
          </p>
          <button type="button" onClick={() => setSent(null)}>
            Send another
          </button>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            setSent({
              name: `${data.get("name")}`.trim().split(" ")[0],
              phone: `${data.get("phone")}`,
            });
            requestAnimationFrame(() => box.current?.focus());
          }}
        >
          <h3>We will ring you</h3>
          <label>
            Your name
            <input name="name" required autoComplete="name" />
          </label>
          <label>
            Phone
            <input
              name="phone"
              type="tel"
              required
              autoComplete="tel"
              pattern="[0-9 +\-]{7,}"
              title="A phone number, seven digits or more"
            />
          </label>
          <label>
            What is it doing?
            <textarea name="what" rows={3} placeholder="Pulls to the left over 50" />
          </label>
          <button type="submit">Call me back</button>
        </form>
      )}
    </div>
  );
}
