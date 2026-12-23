"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import s from "./barber.module.css";

/** Window event that preselects a service; the tool cards further down send it. */
export const PICK = "barber:pick";

const services = [
  { id: "cut", name: "Haircut", price: 28, text: "Cut, wash and style", min: 40 },
  { id: "beard", name: "Beard trim", price: 16, text: "Shaped, lined up and oiled", min: 20 },
  { id: "shave", name: "Hot towel shave", price: 32, text: "Two towels, two passes", min: 45 },
  { id: "both", name: "Cut and beard", price: 40, text: "The whole head in one sitting", min: 60 },
  { id: "kids", name: "Under twelves", price: 18, text: "Booster seat and a comic", min: 30 },
];

const MONTHS =
  "January February March April May June July August September October November December".split(
    " ",
  );
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const LONG = "Sunday Monday Tuesday Wednesday Thursday Friday Saturday".split(" ");

/** A fixed diary: the same day always has the same free chairs. */
const diary = (d: Date) => (d.getDate() * 7 + d.getMonth() * 5 + d.getDay() * 3) % 11;

function slots(d: Date) {
  const all =
    d.getDay() === 6
      ? ["8.20", "9.40", "10.20", "11.40", "13.00", "14.20"]
      : ["9.20", "10.40", "11.20", "13.40", "15.00", "16.40"];
  const n = diary(d);
  return all.filter((_, i) => (n + i * 4) % 5 !== 0);
}

const HOLIDAYS = ["25.11", "26.11", "1.0"]; // day.month, counted from 0

const isOpen = (d: Date, today: Date) =>
  d > today &&
  d.getDay() > 1 &&
  diary(d) !== 4 &&
  !HOLIDAYS.includes(`${d.getDate()}.${d.getMonth()}`);

export function Booking() {
  const [service, setService] = useState("cut");
  // Rendered as a fixed month first; the visitor's own date arrives in the effect.
  const [today, setToday] = useState(() => new Date(2027, 0, 4));
  const [shift, setShift] = useState(0);
  const [day, setDay] = useState<Date | null>(null);
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [ticket, setTicket] = useState(false);
  const [hint, setHint] = useState("");
  const panel = useRef<HTMLElement>(null);
  const ticketRef = useRef<HTMLDivElement>(null);
  const dayRefs = useRef<HTMLTableElement>(null);

  useEffect(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    setToday(start);
    // Start on the first free day, so there are times to see.
    const d = new Date(start);
    while (!isOpen(d, start)) d.setDate(d.getDate() + 1);
    setDay(d);
    setShift((d.getFullYear() - start.getFullYear()) * 12 + d.getMonth() - start.getMonth());

    const pick = (e: Event) => {
      setService((e as CustomEvent<string>).detail);
      setTicket(false);
    };
    addEventListener(PICK, pick);
    return () => removeEventListener(PICK, pick);
  }, []);

  useEffect(() => {
    if (!ticket) return;
    ticketRef.current?.focus({ preventScroll: true });
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // The table takes the knock when the stamp lands.
    panel.current?.animate(
      [
        { transform: "none" },
        { transform: "translate(1px, 5px) rotate(0.25deg)", offset: 0.25 },
        { transform: "translate(-1px, -2px) rotate(-0.1deg)", offset: 0.6 },
        { transform: "none" },
      ],
      { duration: 260, delay: 830, easing: "ease-out" },
    );
  }, [ticket]);

  const first = new Date(today.getFullYear(), today.getMonth() + shift, 1);
  const lead = (first.getDay() + 6) % 7;
  const count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const weeks = Array.from({ length: Math.ceil((lead + count) / 7) }, (_, w) =>
    Array.from({ length: 7 }, (_, i) => {
      const n = w * 7 + i - lead + 1;
      return n < 1 || n > count ? null : new Date(first.getFullYear(), first.getMonth(), n);
    }),
  );
  const chosen = services.find((x) => x.id === service) ?? services[0];
  const inMonth = day && day.getMonth() === first.getMonth() && isOpen(day, today);
  const firstOpen = weeks.flat().find((d) => d && isOpen(d, today));

  function choose(d: Date) {
    setDay(d);
    setTime("");
    setHint("");
  }

  function move(e: React.KeyboardEvent, from: Date) {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!step) return;
    e.preventDefault();
    const d = new Date(from);
    do d.setDate(d.getDate() + step);
    while (d.getMonth() === first.getMonth() && !isOpen(d, today));
    if (d.getMonth() !== first.getMonth()) return;
    choose(d);
    dayRefs.current?.querySelector<HTMLElement>(`[data-day="${d.getDate()}"]`)?.focus();
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!day || !time) return setHint("Pick a day and a time first.");
    if (!name.trim()) return setHint("Add a name for the ticket.");
    setHint("");
    setTicket(true);
  }

  return (
    <div className={s.desk}>
      <fieldset className={`${s.notched} ${s.list}`}>
        <legend className={s.srOnly}>Choose a service</legend>
        {services.map((x) => (
          <label key={x.id}>
            <input
              type="radio"
              name="service"
              value={x.id}
              checked={service === x.id}
              onChange={() => {
                setService(x.id);
                setTicket(false);
              }}
            />
            <span className={s.dot} />
            <span className={s.rowName}>{x.name}</span>
            <span className={s.price}>£{x.price}</span>
            <span className={s.rowText}>
              {x.text}, {x.min} min
            </span>
          </label>
        ))}
      </fieldset>

      <section
        ref={panel}
        id="booking"
        className={`${s.notched} ${s.book}`}
        aria-label="Book a chair"
      >
        <form onSubmit={submit} noValidate inert={ticket}>
          <h3 className={s.ribbon}>Pick a day and a time</h3>
          <div className={s.month}>
            <button
              type="button"
              aria-label="Previous month"
              disabled={shift === 0}
              onClick={() => setShift(shift - 1)}
            >
              <ArrowLeft aria-hidden />
            </button>
            <p aria-live="polite">
              {MONTHS[first.getMonth()]} {first.getFullYear()}
            </p>
            <button
              type="button"
              aria-label="Next month"
              disabled={shift === 3}
              onClick={() => setShift(shift + 1)}
            >
              <ArrowRight aria-hidden />
            </button>
          </div>
          <table ref={dayRefs} className={s.calendar}>
            <thead>
              <tr>
                {DAYS.map((d) => (
                  <th key={d} scope="col">
                    {d}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {weeks.map((w, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: weeks never reorder
                <tr key={i}>
                  {w.map((d, j) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: weekdays never reorder
                    <td key={j}>
                      {d && (
                        <button
                          type="button"
                          data-day={d.getDate()}
                          disabled={!isOpen(d, today)}
                          aria-pressed={d.getTime() === day?.getTime()}
                          aria-label={`${LONG[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`}
                          tabIndex={(inMonth ? day : firstOpen)?.getTime() === d.getTime() ? 0 : -1}
                          onKeyDown={(e) => move(e, d)}
                          onClick={() => choose(d)}
                        >
                          {d.getDate()}
                        </button>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <fieldset className={s.times}>
            <legend>
              {day
                ? `Free on ${LONG[day.getDay()]} ${day.getDate()} ${MONTHS[day.getMonth()]}`
                : "Free times"}
            </legend>
            {day &&
              slots(day).map((t) => (
                <label key={t}>
                  <input
                    type="radio"
                    name="time"
                    value={t}
                    checked={time === t}
                    onChange={() => {
                      setTime(t);
                      setHint("");
                    }}
                  />
                  <span>{t}</span>
                </label>
              ))}
          </fieldset>
          <div className={s.sign}>
            <label htmlFor="ticket-name">Name on the ticket</label>
            <input
              id="ticket-name"
              value={name}
              autoComplete="name"
              maxLength={28}
              onChange={(e) => {
                setName(e.target.value);
                setHint("");
              }}
            />
            <button type="submit" className={s.button}>
              Stamp my ticket
            </button>
          </div>
          <p className={s.hint} role="alert">
            {hint}
          </p>
        </form>

        {ticket && day && (
          <div className={s.over}>
            <div
              ref={ticketRef}
              tabIndex={-1}
              role="status"
              className={s.ticket}
              aria-label="Your chair is reserved"
            >
              <p className={s.ticketTop}>Pike & Son, 9 Tanner Street</p>
              <p className={`${s.tuscan} ${s.ticketName}`}>{chosen.name}</p>
              <dl>
                <div>
                  <dt>Name</dt>
                  <dd>{name}</dd>
                </div>
                <div>
                  <dt>Day</dt>
                  <dd>
                    {LONG[day.getDay()].slice(0, 3)} {day.getDate()}{" "}
                    {MONTHS[day.getMonth()].slice(0, 3)}
                  </dd>
                </div>
                <div>
                  <dt>Time</dt>
                  <dd>{time}</dd>
                </div>
              </dl>
              <p className={s.stub}>
                <span>Pay at the chair</span>
                <b>£{chosen.price}</b>
              </p>
              <svg className={s.stamp} viewBox="0 0 200 200" aria-hidden="true">
                <defs>
                  <path id="stamp-top" d="M34 100A66 66 0 0 1 166 100" />
                  <path id="stamp-bottom" d="M21 100A79 79 0 0 0 179 100" />
                  <filter id="stamp-ink">
                    <feTurbulence
                      type="fractalNoise"
                      baseFrequency="0.09 0.12"
                      numOctaves="3"
                      seed="4"
                    />
                    <feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -9 6.1" />
                    <feComposite in="SourceGraphic" operator="in" />
                  </filter>
                </defs>
                <g filter="url(#stamp-ink)">
                  <circle cx="100" cy="100" r="92" fill="none" strokeWidth="6" />
                  <circle cx="100" cy="100" r="56" fill="none" strokeWidth="2.5" />
                  <text>
                    <textPath href="#stamp-top" startOffset="50%" textAnchor="middle">
                      PIKE & SON
                    </textPath>
                  </text>
                  <text>
                    <textPath href="#stamp-bottom" startOffset="50%" textAnchor="middle">
                      BRISTOL
                    </textPath>
                  </text>
                  <path d="M6 78H194V122H6Z" />
                  <text className={s.stampWord} x="100" y="112" textAnchor="middle">
                    RESERVED
                  </text>
                </g>
              </svg>
            </div>
            <button type="button" className={s.textLink} onClick={() => setTicket(false)}>
              Change the booking
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
