"use client";

import { Check, Minus, Plus } from "lucide-react";
import { createContext, type ReactNode, useContext, useId, useState } from "react";
import s from "./museum.module.css";

/*
 * March 2027 starts on a Monday. Mote is closed on Mondays and stays open until nine on Thursdays.
 */
const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const nameOf = (day: number) => weekdays[(day - 1) % 7];
const closed = (day: number) => day % 7 === 1;
const late = (day: number) => day % 7 === 4;
const hoursOf = (day: number) =>
  late(day) ? [10, 11, 12, 13, 14, 15, 16, 17, 18, 19] : [10, 11, 12, 13, 14, 15];
/** Places left out of 24, made up but always the same for a day and an hour. */
const left = (day: number, hour: number) => {
  const mix = (day * 37 + hour * 53 + day * hour * 7) % 29;
  return mix > 24 ? 0 : mix;
};
const clock = (hour: number) => `${hour}:00`;

type Visit = {
  day: number;
  hour?: number;
  pickDay: (day: number, hour?: number) => void;
  pickHour: (hour: number) => void;
};
const VisitContext = createContext<Visit | null>(null);
const useVisit = () => {
  const visit = useContext(VisitContext);
  if (!visit) throw new Error("VisitProvider is missing");
  return visit;
};

export function VisitProvider({ children }: { children: ReactNode }) {
  const [day, setDay] = useState(6);
  const [hour, setHour] = useState<number | undefined>(11);
  const value: Visit = {
    day,
    hour,
    pickDay(next, at) {
      setDay(next);
      const want = at ?? hour;
      const free = want && hoursOf(next).includes(want) && left(next, want) > 0;
      setHour(free ? want : undefined);
    },
    pickHour: setHour,
  };
  return <VisitContext value={value}>{children}</VisitContext>;
}

const events = [
  {
    when: "Until 30 May",
    title: "Twenty Spines",
    text: "Why acantharia always count to twenty. With a model you can turn by hand.",
    note: "In your ticket",
    day: 9,
    hour: 10,
  },
  {
    when: "Every Saturday, 11:00",
    title: "Bring your own water",
    text: "Fill a jar in the harbour. We put it under the microscope and name what swims past.",
    note: "In your ticket",
    day: 6,
    hour: 11,
  },
  {
    when: "Sunday 14 March, 14:00",
    title: "Draw it with a compass",
    text: "Two hours, one sheet of paper and the six-fold symmetry of a lattice shell.",
    note: "In your ticket, paper included",
    day: 14,
    hour: 14,
  },
  {
    when: "Thursday 18 March, 19:00",
    title: "Lights out",
    text: "Some plankton glow when you stir them. We switch everything off and hand you a spoon.",
    note: "In your ticket",
    day: 18,
    hour: 19,
  },
];

export function WhatsOn() {
  const { pickDay } = useVisit();
  return (
    <section className={s.on} id="whats-on" aria-labelledby="on-title">
      <h2 id="on-title">On this March</h2>
      <ul>
        {events.map((e) => (
          <li key={e.title}>
            <p className={s.when}>{e.when}</p>
            <h3>{e.title}</h3>
            <p>{e.text}</p>
            <button
              type="button"
              aria-label={`Book ${e.title}, ${nameOf(e.day)} ${e.day} March`}
              onClick={() => {
                pickDay(e.day, e.hour);
                document.getElementById("visit")?.scrollIntoView();
              }}
            >
              Book {nameOf(e.day)} {e.day}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

const kinds = [
  { id: "adult", name: "Adult", price: 12, one: "adult", many: "adults" },
  { id: "less", name: "Student or over 65", price: 8, one: "reduced", many: "reduced" },
  { id: "child", name: "Under 16", price: 0, one: "child", many: "children" },
  { id: "member", name: "Member", price: 0, one: "member", many: "members" },
] as const;
type Counts = Record<(typeof kinds)[number]["id"], number>;

export function Tickets() {
  const { day, hour, pickDay, pickHour } = useVisit();
  const [counts, setCounts] = useState<Counts>({ adult: 2, less: 0, child: 1, member: 0 });
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const mail = useId();

  const people = kinds.reduce((sum, k) => sum + counts[k.id], 0);
  const total = kinds.reduce((sum, k) => sum + counts[k.id] * k.price, 0);
  const places = hour === undefined ? 24 : left(day, hour);
  const full = people > places;
  const party = kinds
    .filter((k) => counts[k.id])
    .map((k) => `${counts[k.id]} ${counts[k.id] === 1 ? k.one : k.many}`)
    .join(", ");
  const change = (id: keyof Counts, by: number) =>
    setCounts((c) => ({ ...c, [id]: Math.min(9, Math.max(0, c[id] + by)) }));

  return (
    <section className={s.visit} id="visit" aria-labelledby="visit-title">
      <div className={s.visitHead}>
        <h2 id="visit-title">Pick a day, then an hour</h2>
        <p>
          Twenty-four people an hour, so nobody queues for a microscope. Stay until we close: five,
          or nine on Thursdays.
        </p>
      </div>

      {sent ? (
        <div className={s.sent} role="status">
          <Check aria-hidden="true" />
          <p className={s.sentWhen}>
            {nameOf(day)} {day} March, {hour !== undefined && clock(hour)}
          </p>
          <p>
            {party}. The tickets are on their way to {email}.
          </p>
          <button type="button" className={s.quiet} onClick={() => setSent(false)}>
            Change the booking
          </button>
        </div>
      ) : (
        <form
          className={s.booking}
          onSubmit={(e) => {
            e.preventDefault();
            if (hour !== undefined && people && !full) setSent(true);
          }}
        >
          <fieldset className={s.days}>
            <legend>March 2027</legend>
            <div className={s.week} aria-hidden="true">
              {weekdays.map((d) => (
                <span key={d}>{d.slice(0, 2)}</span>
              ))}
            </div>
            <div className={s.month}>
              {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                <label key={d} data-closed={closed(d) || undefined}>
                  <input
                    type="radio"
                    name="day"
                    checked={d === day}
                    disabled={closed(d)}
                    aria-label={`${nameOf(d)} ${d} March${closed(d) ? ", closed" : ""}`}
                    onChange={() => pickDay(d)}
                  />
                  <span>{d}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className={s.hours}>
            <legend>
              {nameOf(day)} {day}
            </legend>
            <div>
              {hoursOf(day).map((h) => {
                const n = left(day, h);
                return (
                  <label key={h} data-full={!n || undefined}>
                    <input
                      type="radio"
                      name="hour"
                      checked={h === hour}
                      disabled={!n}
                      onChange={() => pickHour(h)}
                    />
                    <span>{clock(h)}</span>
                    <span>{n ? `${n} left` : "Full"}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className={s.party}>
            <ul>
              {kinds.map((k) => (
                <li key={k.id}>
                  <span>{k.name}</span>
                  <span className={s.price}>{k.price ? `£${k.price}` : "Free"}</span>
                  <span className={s.stepper}>
                    <button
                      type="button"
                      aria-label={`One ticket less: ${k.name}`}
                      disabled={!counts[k.id]}
                      onClick={() => change(k.id, -1)}
                    >
                      <Minus aria-hidden="true" />
                    </button>
                    <output aria-label={`${k.name} tickets`}>{counts[k.id]}</output>
                    <button
                      type="button"
                      aria-label={`One ticket more: ${k.name}`}
                      disabled={counts[k.id] === 9}
                      onClick={() => change(k.id, 1)}
                    >
                      <Plus aria-hidden="true" />
                    </button>
                  </span>
                </li>
              ))}
            </ul>
            <label className={s.field} htmlFor={mail}>
              Email for the tickets
              <input
                id={mail}
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <div className={s.pay}>
              <p className={s.total} aria-live="polite">
                <span>£{total}</span>
                {hour === undefined
                  ? "Pick an hour first"
                  : !people
                    ? "Add a ticket"
                    : full
                      ? `Only ${places} left at ${clock(hour)}`
                      : `${nameOf(day)} ${day} March, ${clock(hour)}`}
              </p>
              <button
                type="submit"
                className={s.button}
                disabled={hour === undefined || !people || full}
              >
                Book {people || "no"} {people === 1 ? "ticket" : "tickets"}
              </button>
            </div>
          </div>
        </form>
      )}
    </section>
  );
}
