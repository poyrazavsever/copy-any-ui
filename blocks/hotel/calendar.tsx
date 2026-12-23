"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useRef, useState } from "react";
import { DAYS, label, MONTHS } from "./data";
import s from "./hotel.module.css";
import { useStay } from "./stay";

export function Calendar({ onDone }: { onDone?: () => void }) {
  const { from, to, pick } = useStay();
  const [month, setMonth] = useState(0);
  const [over, setOver] = useState<number | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const m = MONTHS[month];
  const end = to ?? (over !== null && over > from ? over : null);

  function onKey(e: React.KeyboardEvent, day: number) {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = Math.min(DAYS - 1, Math.max(0, day + step));
    setMonth(MONTHS.findLastIndex((x) => next >= x.start));
    requestAnimationFrame(() =>
      grid.current?.querySelector<HTMLButtonElement>(`[data-day="${next}"]`)?.focus(),
    );
  }

  return (
    <div className={s.calendar}>
      <div className={s.calHead}>
        <button
          type="button"
          aria-label="Previous month"
          disabled={month === 0}
          onClick={() => setMonth((v) => v - 1)}
        >
          <ArrowLeft size={20} strokeWidth={1.25} aria-hidden />
        </button>
        <p aria-live="polite">{m.name} 2027</p>
        <button
          type="button"
          aria-label="Next month"
          disabled={month === MONTHS.length - 1}
          onClick={() => setMonth((v) => v + 1)}
        >
          <ArrowRight size={20} strokeWidth={1.25} aria-hidden />
        </button>
      </div>
      <div className={s.weekdays} aria-hidden>
        {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div ref={grid} className={s.grid} onPointerLeave={() => setOver(null)}>
        {Array.from({ length: m.days }, (_, i) => m.start + i).map((day, i) => (
          <button
            key={day}
            type="button"
            data-day={day}
            data-edge={day === from || day === to}
            data-in={end !== null && day > from && day < end}
            aria-pressed={day === from || day === to}
            aria-label={label(day)}
            style={i === 0 ? { gridColumnStart: (day % 7) + 1 } : undefined}
            onPointerEnter={() => setOver(day)}
            onKeyDown={(e) => onKey(e, day)}
            onClick={() => {
              const closes = to === null && day > from;
              pick(day);
              if (closes) onDone?.();
            }}
          >
            {i + 1}
          </button>
        ))}
      </div>
    </div>
  );
}
