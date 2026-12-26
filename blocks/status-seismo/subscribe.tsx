"use client";

import { useId, useState } from "react";
import { type Service, services } from "./data";
import s from "./status-seismo.module.css";

const list = (names: Service[]) =>
  names.length === services.length
    ? "all five services"
    : names.length < 2
      ? names.join()
      : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;

export function Subscribe() {
  const [picked, setPicked] = useState<Service[]>([...services]);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const id = useId();
  return (
    <div className={s.updates} id="updates">
      <h3>Feel it when we do</h3>
      {sent ? (
        <div className={s.done} role="status">
          <p>
            We write to {email} within five minutes when the needle moves on {list(picked)}.
          </p>
          <button type="button" onClick={() => setSent(false)}>
            Change this
          </button>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (picked.length) setSent(true);
          }}
        >
          <fieldset>
            <legend>Write to me about</legend>
            {services.map((name) => (
              <label key={name}>
                <input
                  type="checkbox"
                  checked={picked.includes(name)}
                  onChange={(e) =>
                    setPicked(
                      services.filter((x) => (x === name ? e.target.checked : picked.includes(x))),
                    )
                  }
                />
                <span>{name}</span>
              </label>
            ))}
          </fieldset>
          <label htmlFor={id}>Your email</label>
          <div className={s.send}>
            <input
              id={id}
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button type="submit" disabled={!picked.length}>
              {picked.length ? "Send me updates" : "Pick a service"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
