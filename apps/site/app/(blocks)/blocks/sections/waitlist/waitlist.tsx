"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { createRibbon, type Ribbon } from "./ribbon";
import s from "./waitlist.module.css";

/** A demo place in line: the same address always gets the same number. */
function placeFor(email: string) {
  let h = 7;
  for (const c of email.toLowerCase()) h = (h * 31 + c.charCodeAt(0)) % 9973;
  return 212 + (h % 640);
}

export function Waitlist() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const ribbon = useRef<Ribbon | null>(null);
  const returning = useRef(false);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [place, setPlace] = useState<number | null>(null);
  const joined = place !== null;

  useEffect(() => {
    if (!canvas.current || !ring.current) return;
    const r = createRibbon(canvas.current, ring.current);
    ribbon.current = r;
    return () => r?.stop();
  }, []);

  useEffect(() => {
    ribbon.current?.curl(joined);
    if (joined) title.current?.focus({ preventScroll: true });
    else if (returning.current) field.current?.focus({ preventScroll: true });
    returning.current = joined;
  }, [joined]);

  function join(e: FormEvent) {
    e.preventDefault(); // Demo form: nothing is sent.
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setError("That address looks unfinished. Try name@example.com.");
      field.current?.focus();
      return;
    }
    setError("");
    setPlace(placeFor(value));
  }

  return (
    <div className={s.stage} data-joined={joined || undefined}>
      <div className={s.layer} aria-hidden="true">
        <canvas ref={canvas} className={s.ribbon} />
      </div>
      <p className={s.word} aria-hidden="true">
        Morrow
      </p>

      <div className={s.ask} inert={joined}>
        <h2 id="waitlist-title" className={s.title}>
          Almost morning
        </h2>
        <form className={s.panel} onSubmit={join} noValidate>
          <p className={s.lead}>Be there at first light</p>
          <p className={s.note}>
            Morrow is a bedside lamp that rises with the sun. The first 900 ship in March.
          </p>
          <div className={s.row}>
            <input
              ref={field}
              className={s.field}
              type="email"
              name="email"
              autoComplete="email"
              placeholder="Your email"
              aria-label="Your email"
              aria-invalid={error ? true : undefined}
              aria-describedby="waitlist-error"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
                ribbon.current?.pulse();
              }}
            />
            <button className={s.button} type="submit">
              Save my place
            </button>
          </div>
          <p id="waitlist-error" className={s.error} role="alert">
            {error}
          </p>
        </form>
      </div>

      <div ref={ring} className={s.ring} inert={!joined}>
        <h3 ref={title} className={s.place} tabIndex={-1}>
          <span>You are number</span> <strong>{place ?? 212}</strong> <span>in line</span>
        </h3>
        <button className={s.again} type="button" onClick={() => setPlace(null)}>
          Change email
        </button>
      </div>
    </div>
  );
}
