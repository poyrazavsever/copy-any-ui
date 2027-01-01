"use client";

import { ChevronLeft, ChevronRight, Minus, Plus } from "lucide-react";
import { type KeyboardEvent, useRef, useState } from "react";
import { type Day, dayKind, dayName, type End, MONTHS } from "./model";
import s from "./moving-quote.module.css";

export function Counter({
  name,
  value,
  min = 0,
  max,
  shown,
  onChange,
}: {
  name: string;
  value: number;
  min?: number;
  max: number;
  shown?: string;
  onChange: (next: number) => void;
}) {
  return (
    <span className={s.counter}>
      <button
        type="button"
        aria-label={`Less: ${name}`}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        <Minus size={18} strokeWidth={2.5} />
      </button>
      <output aria-label={name}>{shown ?? value}</output>
      <button
        type="button"
        aria-label={`More: ${name}`}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <Plus size={18} strokeWidth={2.5} />
      </button>
    </span>
  );
}

/** One end of the move: where, which floor, a lift or not. */
export function EndFields({
  id,
  title,
  value,
  error,
  onChange,
}: {
  id: string;
  title: string;
  value: End;
  error?: string;
  onChange: (next: End) => void;
}) {
  return (
    <fieldset className={s.end}>
      <legend>{title}</legend>
      <label className={s.field} htmlFor={`${id}-place`}>
        Town or postcode
        <input
          id={`${id}-place`}
          value={value.place}
          autoComplete="off"
          aria-invalid={Boolean(error)}
          aria-describedby={`${id}-error`}
          onChange={(event) => onChange({ ...value, place: event.target.value })}
        />
      </label>
      <p className={s.error} id={`${id}-error`}>
        {error}
      </p>
      <div className={s.line}>
        <span>Floor</span>
        <Counter
          name={`Floor, ${title.toLowerCase()}`}
          value={value.floor}
          max={8}
          shown={value.floor === 0 ? "Ground" : String(value.floor)}
          onChange={(floor) => onChange({ ...value, floor, lift: floor > 0 && value.lift })}
        />
      </div>
      <label className={s.lift} data-off={value.floor === 0}>
        <input
          type="checkbox"
          checked={value.lift}
          disabled={value.floor === 0}
          onChange={(event) => onChange({ ...value, lift: event.target.checked })}
        />
        <span aria-hidden="true" />
        There is a lift
      </label>
    </fieldset>
  );
}

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const SAYS = {
  closed: "closed",
  full: "fully booked",
  quiet: "costs less",
  plain: "",
  busy: "costs more",
};

/** Three months. Arrow keys walk over the days, one tab stop for all of them. */
export function Calendar({ value, onChange }: { value: Day | null; onChange: (day: Day) => void }) {
  const [month, setMonth] = useState(value?.month ?? 0);
  const [focus, setFocus] = useState(value?.day ?? 6);
  const grid = useRef<HTMLDivElement>(null);
  const shown = MONTHS[month];

  const turn = (by: number) => {
    setMonth(month + by);
    setFocus(6);
  };

  const keys = (event: KeyboardEvent) => {
    const by = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[event.key];
    if (!by) return;
    event.preventDefault();
    const next = Math.min(shown.days, Math.max(1, focus + by));
    setFocus(next);
    grid.current?.querySelector<HTMLElement>(`[data-day="${next}"]`)?.focus();
  };

  return (
    <div className={s.calendar}>
      <div className={s.month}>
        <button
          type="button"
          aria-label="Month before"
          disabled={month === 0}
          onClick={() => turn(-1)}
        >
          <ChevronLeft size={22} />
        </button>
        <b aria-live="polite">{shown.name}</b>
        <button
          type="button"
          aria-label="Next month"
          disabled={month === MONTHS.length - 1}
          onClick={() => turn(1)}
        >
          <ChevronRight size={22} />
        </button>
      </div>
      <div className={s.week} aria-hidden="true">
        {WEEK.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>
      {/* biome-ignore lint/a11y/useSemanticElements: a fieldset cannot be a grid everywhere */}
      <div className={s.days} ref={grid} role="group" aria-label={shown.name} onKeyDown={keys}>
        {Array.from({ length: shown.days }, (_, index) => {
          const date = { month, day: index + 1 };
          const kind = dayKind(date);
          const off = kind === "closed" || kind === "full";
          const chosen = value?.month === month && value.day === date.day;
          return (
            <button
              key={date.day}
              type="button"
              data-day={date.day}
              data-kind={kind}
              aria-pressed={chosen}
              aria-disabled={off}
              aria-label={`${dayName(date)}${SAYS[kind] ? `, ${SAYS[kind]}` : ""}`}
              tabIndex={date.day === focus ? 0 : -1}
              style={date.day === 1 ? { gridColumnStart: shown.starts + 1 } : undefined}
              onFocus={() => setFocus(date.day)}
              onClick={() => !off && onChange(date)}
            >
              {date.day}
            </button>
          );
        })}
      </div>
    </div>
  );
}
