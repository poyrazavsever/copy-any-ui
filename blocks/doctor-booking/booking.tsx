"use client";

import { type FormEvent, useEffect, useRef } from "react";
import { Card } from "./card";
import { PRACTICE } from "./data";
import s from "./doctor-booking.module.css";
import { About, Done, Mine, When, Who } from "./steps";
import { type Step, useBooking } from "./use-booking";

const STEPS = ["What", "Who", "When", "You"];

export function Booking() {
  const b = useBooking();
  const heading = useRef<HTMLHeadingElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const before = useRef<number>(b.step);

  // Each new question starts at its heading, for eyes and for screen readers.
  useEffect(() => {
    if (before.current === b.step) return;
    before.current = b.step;
    heading.current?.focus({ preventScroll: true });
    if (window.innerWidth < 1000) window.scrollTo({ top: 0, behavior: "instant" });
  }, [b.step]);

  const send = (e: FormEvent) => {
    e.preventDefault();
    const wrong = Object.keys(b.next());
    if (wrong.length) {
      requestAnimationFrame(() =>
        form.current?.querySelector<HTMLElement>("[aria-invalid=true], [data-first]")?.focus(),
      );
    }
  };

  const title = [
    "What is it about?",
    "Who would you like to see?",
    b.booked ? "Which hour instead?" : "When suits you?",
    b.person === "child" ? "And your child is?" : "And you are?",
    b.cancelled ? "It is cancelled." : "See you then.",
  ][b.step];

  return (
    <main className={s.split}>
      <div className={s.ask}>
        <header className={s.top}>
          <p className={s.brand}>{PRACTICE.name}</p>
          <a href={`tel:+44${PRACTICE.phone.slice(1).replace(" ", "")}`}>{PRACTICE.phone}</a>
        </header>

        <form ref={form} onSubmit={send} noValidate className={s.form}>
          <h1 ref={heading} tabIndex={-1}>
            {title}
          </h1>
          {b.step === 0 && <About b={b} />}
          {b.step === 1 && <Who b={b} />}
          {b.step === 2 && <When b={b} />}
          {b.step === 3 && <Mine b={b} />}
          {b.step === 4 && <Done b={b} />}

          {b.step < 4 && (
            <div className={s.move}>
              <button type="submit" className={s.next}>
                {b.step === 3 ? "Book this hour" : b.booked ? "Move it here" : "Next"}
              </button>
              {b.booked ? (
                <button type="button" className={s.back} onClick={() => b.go(4)}>
                  Keep the old hour
                </button>
              ) : (
                <ol className={s.steps}>
                  {STEPS.map((name, i) => (
                    <li key={name} data-done={i < b.step || undefined}>
                      <button
                        type="button"
                        disabled={i >= b.step}
                        aria-current={i === b.step ? "step" : undefined}
                        onClick={() => b.go(i as Step)}
                      >
                        {name}
                      </button>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          )}
        </form>

        <p className={s.urgent}>
          <b>Is it an emergency?</b> Do not book here. Call 999 now, or the emergency number where
          you are.
        </p>
      </div>
      <Card b={b} />
    </main>
  );
}
