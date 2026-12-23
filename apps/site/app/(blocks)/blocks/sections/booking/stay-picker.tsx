"use client";

import { ArrowRight, Check, ChevronLeft, ChevronRight, Minus, Plus } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import s from "./booking.module.css";
import { label, longLabel, monthOf, months, starts, stays, total, WEEKS, year } from "./data";
import { Rolling } from "./rolling";

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const weeks = Array.from({ length: WEEKS }, (_, i) => i);

export function StayPicker({ children }: { children: ReactNode }) {
  // While `end` is null the range is being drawn and follows `hover`.
  const [range, setRange] = useState<{ start: number; end: number | null }>({ start: 15, end: 20 });
  const [hover, setHover] = useState(15);
  const [view, setView] = useState({ month: 0, way: 1 });
  const [cursor, setCursor] = useState(15);
  const [guests, setGuests] = useState(2);
  const [picked, setPicked] = useState<string | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(false);

  const drawing = range.end === null;
  const from = range.start;
  const to = range.end ?? Math.max(range.start, hover);
  const nights = to - from;
  const month = months[view.month];
  const first = starts[view.month];

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    grid.current?.querySelector<HTMLButtonElement>(`[data-day="${cursor}"]`)?.focus();
  }, [cursor]);

  const show = (next: number) => {
    if (next < 0 || next >= months.length || next === view.month) return;
    setView({ month: next, way: next > view.month ? 1 : -1 });
    setCursor(starts[next]);
  };

  const choose = (day: number) => {
    setCursor(day);
    setHover(day);
    if (drawing && day > range.start) setRange({ start: range.start, end: day });
    else setRange({ start: day, end: null });
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const steps: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
    };
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    const next = Math.max(0, Math.min(total - 1, cursor + step));
    if (next === cursor) return;
    moveFocus.current = true;
    const m = monthOf(next);
    if (m !== view.month) setView({ month: m, way: m > view.month ? 1 : -1 });
    setCursor(next);
    setHover(next);
  };

  // Where the band starts and stops in each week, in sevenths of the row.
  const band = (week: number): CSSProperties => {
    const monday = first - month.lead + week * 7;
    const low = Math.max(from, monday, first);
    const high = Math.min(to, monday + 6, first + month.days - 1);
    const filled = low <= high && nights > 0;
    // An empty row waits where its paint will start: under the check in day, or at the near side.
    const seed = from >= monday && from <= monday + 6 ? from - monday + 0.5 : to < monday ? 0 : 7;
    const left = filled ? low - monday : seed;
    const right = filled ? high - monday + 1 : left;
    const a = filled && low === from ? "var(--round)" : "0px";
    const b = filled && high === to ? "var(--round)" : "0px";
    // Round ends hug the day circle instead of the wider cell around it.
    const cap = "(100% / 7 - var(--day)) / 2";
    const padA = filled && low === from ? cap : "0px";
    const padB = filled && high === to ? cap : "0px";
    const lastWeek = Math.floor((to - first + month.lead) / 7);
    return {
      clipPath: `inset(0 calc(${(100 * (7 - right)) / 7}% + ${padB}) 0 calc(${(100 * left) / 7}% + ${padA}) round ${a} ${b} ${b} ${a})`,
      // Rows fill one after another, so a jump of two weeks still reads as one stroke.
      transitionDelay: `${filled ? Math.max(0, Math.min(3, week - Math.floor((from - first + month.lead) / 7))) * 45 : Math.max(0, Math.min(3, WEEKS - 1 - week - Math.max(0, lastWeek))) * 25}ms`,
    };
  };

  return (
    <div className={s.frame}>
      <div className={s.side}>
        {children}

        <div className={s.dates}>
          <p data-on={drawing ? undefined : true}>
            <span>Check in</span>
            {label(from)}
          </p>
          <ArrowRight aria-hidden="true" />
          <p data-on={drawing ? true : undefined}>
            <span>Check out</span>
            {nights > 0 ? label(to) : "Pick a day"}
          </p>
        </div>

        <div className={s.calendar}>
          <div className={s.month}>
            <h3 aria-live="polite">
              {month.name} {year}
            </h3>
            <button
              type="button"
              aria-label="Previous month"
              disabled={view.month === 0}
              onClick={() => show(view.month - 1)}
            >
              <ChevronLeft aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Next month"
              disabled={view.month === months.length - 1}
              onClick={() => show(view.month + 1)}
            >
              <ChevronRight aria-hidden="true" />
            </button>
          </div>

          <div className={s.weekdays} aria-hidden="true">
            {weekdays.map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>

          {/* biome-ignore lint/a11y/useSemanticElements: the days are a labelled set of buttons, not form fields */}
          <div
            key={month.name}
            ref={grid}
            role="group"
            aria-label={`${month.name} ${year}, choose check in and check out`}
            className={s.weeks}
            data-way={view.way > 0 ? "next" : "back"}
            onKeyDown={onKeyDown}
          >
            {weeks.map((week) => (
              <div key={week} className={s.week}>
                <span className={s.band} style={band(week)} aria-hidden="true" />
                {weekdays.map((name, column) => {
                  const inMonth = week * 7 + column - month.lead;
                  if (inMonth < 0 || inMonth >= month.days) return <span key={name} />;
                  const day = first + inMonth;
                  const edge =
                    day === from ? "start" : day === to && nights > 0 ? "end" : undefined;
                  return (
                    <button
                      key={name}
                      type="button"
                      data-day={day}
                      data-edge={edge}
                      data-soft={edge === "end" && drawing ? true : undefined}
                      aria-label={longLabel(day)}
                      aria-pressed={day >= from && day <= to}
                      tabIndex={day === cursor ? 0 : -1}
                      onClick={() => choose(day)}
                      onPointerEnter={() => setHover(day)}
                    >
                      <span>{inMonth + 1}</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* biome-ignore lint/a11y/useSemanticElements: a two button stepper, a fieldset would add nothing */}
        <div className={s.guests} role="group" aria-label="Guests">
          <button
            type="button"
            aria-label="One guest fewer"
            disabled={guests === 1}
            onClick={() => setGuests(guests - 1)}
          >
            <Minus aria-hidden="true" />
          </button>
          <p aria-live="polite">
            {guests} {guests === 1 ? "guest" : "guests"}
          </p>
          <button
            type="button"
            aria-label="One guest more"
            disabled={guests === 6}
            onClick={() => setGuests(guests + 1)}
          >
            <Plus aria-hidden="true" />
          </button>
        </div>
      </div>

      <ul className={s.stays}>
        {stays.map((stay) => {
          const small = guests > stay.sleeps;
          const short = nights < stay.min;
          const open = !small && !short && !drawing;
          const chosen = picked === stay.id && !small && !short;
          return (
            <li key={stay.id} className={s.stay} data-chosen={chosen} data-dim={small}>
              <div className={s.photo}>
                {/* biome-ignore lint/performance/noImgElement: fixed size local photo */}
                <img
                  src={`/sections/booking/${stay.id}.jpg`}
                  alt={stay.alt}
                  width={800}
                  height={640}
                />
              </div>
              <div className={s.about}>
                <h3>{stay.name}</h3>
                <p>
                  {stay.kind}, {stay.beds} {stay.beds === 1 ? "bedroom" : "bedrooms"}, sleeps{" "}
                  {stay.sleeps}
                </p>
                <p>{stay.about}</p>
              </div>
              <div className={s.cost}>
                <p className={s.sum}>
                  <Rolling value={stay.nightly * Math.max(1, nights)} />
                </p>
                <p>{nights > 1 ? `for ${nights} nights` : "per night"}</p>
                <button
                  type="button"
                  aria-pressed={chosen}
                  aria-label={`${chosen ? "Selected" : "Select"} ${stay.name}`}
                  disabled={!open}
                  onClick={() => setPicked(chosen ? null : stay.id)}
                >
                  {small ? (
                    `Sleeps ${stay.sleeps}`
                  ) : short ? (
                    `${stay.min} nights or more`
                  ) : chosen ? (
                    <>
                      <Check aria-hidden="true" /> Selected
                    </>
                  ) : (
                    "Select"
                  )}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
