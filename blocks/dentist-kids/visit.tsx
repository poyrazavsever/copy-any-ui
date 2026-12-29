"use client";

import { Check } from "lucide-react";
import { createContext, type ReactNode, useContext, useRef, useState } from "react";
import s from "./dentist-kids.module.css";

/** What a family asks for in "Before you come" travels along into the booking form. */
const AsksContext = createContext<{ asks: string[]; toggle: (ask: string) => void } | null>(null);

function useAsks() {
  const value = useContext(AsksContext);
  if (!value) throw new Error("Wrap the page in AsksProvider");
  return value;
}

export function AsksProvider({ children }: { children: ReactNode }) {
  const [asks, setAsks] = useState<string[]>([]);
  const toggle = (ask: string) =>
    setAsks((all) => (all.includes(ask) ? all.filter((a) => a !== ask) : [...all, ask]));
  return <AsksContext.Provider value={{ asks, toggle }}>{children}</AsksContext.Provider>;
}

const ASKS = [
  ["Just looking first", "A ten-minute hello. Nobody opens their mouth, and it is free."],
  ["A stop signal", "One raised hand and we stop. We practice it before we begin."],
  ["Low light, less noise", "Lamps down, music off, hand tools instead of the humming ones."],
  ["Stay in your own chair", "We can look from a wheelchair, a stroller or a parent’s lap."],
  ["Pictures of each step", "The visit as picture cards, sent to you a week before."],
  ["The same person every time", "One dentist, one assistant, the same room."],
];

export function Asks() {
  const { asks, toggle } = useAsks();
  return (
    <>
      <ul className={s.asks}>
        {ASKS.map(([name, text]) => (
          <li key={name}>
            <label>
              <input type="checkbox" checked={asks.includes(name)} onChange={() => toggle(name)} />
              <span className={s.box} aria-hidden="true">
                <Check size={22} strokeWidth={3} />
              </span>
              <span>
                <b>{name}</b>
                {text}
              </span>
            </label>
          </li>
        ))}
      </ul>
      <p className={s.asksNote} role="status">
        {asks.length
          ? `${asks.length} added to your booking.`
          : "Tick what helps. It goes into your booking."}
      </p>
    </>
  );
}

const TIMES = ["3:10", "3:50", "4:30", "5:10", "5:50"];
const DAYS: [string, string[]][] = [
  ["Monday", ["3:10", "3:50", "5:10"]],
  ["Tuesday", ["4:30"]],
  ["Wednesday", ["3:10", "3:50", "4:30", "5:10"]],
  ["Thursday", ["3:50", "5:50"]],
  ["Friday", ["3:10", "4:30"]],
];

export function Booking() {
  const { asks, toggle } = useAsks();
  const [slot, setSlot] = useState("");
  const [sent, setSent] = useState("");
  const form = useRef<HTMLDivElement>(null);

  if (sent) {
    return (
      <div className={s.sent} ref={form} role="status">
        <h3>
          See you {slot}, {sent}.
        </h3>
        <p>
          We hold the time and call to confirm it. Bring your toothbrush if you like
          {asks.length ? `. We have noted: ${asks.join(", ").toLowerCase()}.` : "."}
        </p>
        <button type="button" className={s.quiet} onClick={() => setSent("")}>
          Change something
        </button>
      </div>
    );
  }

  return (
    <form
      className={s.form}
      onSubmit={(event) => {
        event.preventDefault();
        setSent(String(new FormData(event.currentTarget).get("child")).trim());
        requestAnimationFrame(() => form.current?.scrollIntoView({ block: "center" }));
      }}
    >
      <fieldset>
        <legend>After school, next week</legend>
        <div className={s.week}>
          {DAYS.map(([day, taken]) => (
            <div key={day}>
              <p aria-hidden="true">
                {day.slice(0, 3)}
                <span>{day.slice(3)}</span>
              </p>
              {TIMES.map((time) => (
                <label key={time}>
                  <input
                    type="radio"
                    name="slot"
                    required
                    aria-label={`${day} ${time} pm${taken.includes(time) ? ", taken" : ""}`}
                    disabled={taken.includes(time)}
                    checked={slot === `${day} at ${time}`}
                    onChange={() => setSlot(`${day} at ${time}`)}
                  />
                  <span>{time}</span>
                </label>
              ))}
            </div>
          ))}
        </div>
      </fieldset>
      <div className={s.fields}>
        <label>
          Child’s first name
          <input name="child" required autoComplete="off" pattern=".*\S.*" />
        </label>
        <label>
          Your phone number
          <input name="phone" type="tel" required autoComplete="tel" />
        </label>
        <button type="submit" className={s.button}>
          {slot ? `Ask for ${slot}` : "Pick a time above"}
        </button>
      </div>
      {asks.length > 0 && (
        <ul className={s.chosen} aria-label="Added to this booking">
          {asks.map((ask) => (
            <li key={ask}>
              {ask}
              <button type="button" onClick={() => toggle(ask)} aria-label={`Remove ${ask}`}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
