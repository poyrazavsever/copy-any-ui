import { ChevronLeft, ChevronRight } from "lucide-react";
import { type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from "react";
import {
  addDays,
  CABINS,
  EXTRAS,
  type Extra,
  type Filter,
  nightsOf,
  PRICES,
  pounds,
  shortDay,
  tell,
} from "./data";
import s from "./stay-search.module.css";

const MONTHS = ["2027-06-01", "2027-07-01", "2027-08-01"];
const nights = (n: number) => `${n} ${n === 1 ? "night" : "nights"}`;

/** A button of the bar with its panel underneath. */
function Drop({
  label,
  children,
}: {
  label: ReactNode;
  children: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => !root.current?.contains(e.target as Node) && setOpen(false);
    addEventListener("pointerdown", away);
    addEventListener("focusin", away);
    return () => {
      removeEventListener("pointerdown", away);
      removeEventListener("focusin", away);
    };
  }, [open]);
  const close = () => {
    setOpen(false);
    root.current?.querySelector("button")?.focus();
  };
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: Escape closes the panel from anywhere inside
    <div
      className={s.drop}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.stopPropagation();
          close();
        }
      }}
      ref={root}
    >
      <button
        aria-expanded={open}
        className={s.opener}
        onClick={() => setOpen(!open)}
        type="button"
      >
        {label}
      </button>
      {open && <div className={s.panel}>{children(close)}</div>}
    </div>
  );
}

function Calendar({
  filter,
  onChange,
  onReady,
}: {
  filter: Filter;
  onChange: (f: Partial<Filter>) => void;
  onReady: () => void;
}) {
  const [month, setMonth] = useState(0);
  /** First day picked, waiting for the day you leave. */
  const [first, setFirst] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const grid = useRef<HTMLDivElement>(null);

  const start = MONTHS[month];
  const count = nightsOf(start, addDays(start, 31).slice(0, 8).concat("01"));
  const blank = (new Date(start).getUTCDay() + 6) % 7;
  const days = Array.from({ length: count }, (_, i) => addDays(start, i));
  const from = first ?? filter.from;
  const to = first ? (over && over > first ? over : first) : filter.to;

  const pick = (day: string) => {
    if (!first || day <= first) {
      setFirst(day);
      setOver(null);
      return;
    }
    onChange({ from: first, to: day });
    setFirst(null);
    onReady();
  };
  const keys = (e: KeyboardEvent, day: string) => {
    const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!by) return;
    e.preventDefault();
    grid.current?.querySelector<HTMLElement>(`[data-day="${addDays(day, by)}"]`)?.focus();
  };

  return (
    <div className={s.calendar}>
      <div className={s.month}>
        <button
          aria-label="Month before"
          disabled={!month}
          onClick={() => setMonth(month - 1)}
          type="button"
        >
          <ChevronLeft aria-hidden="true" size={20} />
        </button>
        <strong aria-live="polite">{tell(start, { month: "long", year: "numeric" })}</strong>
        <button
          aria-label="Next month"
          disabled={month === MONTHS.length - 1}
          onClick={() => setMonth(month + 1)}
          type="button"
        >
          <ChevronRight aria-hidden="true" size={20} />
        </button>
      </div>
      <div className={s.days} ref={grid}>
        {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
          <span aria-hidden="true" key={d}>
            {d}
          </span>
        ))}
        {days.map((day, i) => (
          <button
            aria-label={tell(day, {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
            aria-pressed={day === from || day === to}
            data-between={(day > from && day < to) || undefined}
            data-day={day}
            data-end={(day === to && to !== from) || undefined}
            data-start={(day === from && to !== from) || undefined}
            key={day}
            onClick={() => pick(day)}
            onFocus={() => setOver(day)}
            onKeyDown={(e) => keys(e, day)}
            onPointerEnter={() => setOver(day)}
            style={i ? undefined : { gridColumnStart: blank + 1 }}
            type="button"
          >
            {i + 1}
          </button>
        ))}
      </div>
      <p>{first ? "Now the day you leave." : "Pick the day you arrive."}</p>
    </div>
  );
}

const BINS = Array.from(
  { length: (PRICES.max - PRICES.min) / 20 },
  (_, i) => PRICES.min + i * 20,
).map((low) => ({
  low,
  count: CABINS.filter((c) => c.price >= low && c.price < low + 20).length,
}));

function PriceRange({
  filter,
  onChange,
}: {
  filter: Filter;
  onChange: (f: Partial<Filter>) => void;
}) {
  const share = (n: number) => `${((n - PRICES.min) / (PRICES.max - PRICES.min)) * 100}%`;
  return (
    <div className={s.prices}>
      <div aria-hidden="true" className={s.bins}>
        {BINS.map((b) => (
          <i
            data-in={(b.low < filter.high && b.low + 20 > filter.low) || undefined}
            key={b.low}
            style={{ height: `${b.count * 44 + 4}%` }}
          />
        ))}
      </div>
      <div className={s.range}>
        <i style={{ left: share(filter.low), right: `calc(100% - ${share(filter.high)})` }} />
        <input
          aria-label="Lowest price a night"
          aria-valuetext={pounds(filter.low)}
          max={PRICES.max}
          min={PRICES.min}
          onChange={(e) =>
            onChange({
              low: Math.min(Number(e.target.value), filter.high - 20),
            })
          }
          step={PRICES.step}
          type="range"
          value={filter.low}
        />
        <input
          aria-label="Highest price a night"
          aria-valuetext={pounds(filter.high)}
          max={PRICES.max}
          min={PRICES.min}
          onChange={(e) =>
            onChange({
              high: Math.max(Number(e.target.value), filter.low + 20),
            })
          }
          step={PRICES.step}
          type="range"
          value={filter.high}
        />
      </div>
      <p>
        <strong>{pounds(filter.low)}</strong>
        <strong>{pounds(filter.high)}</strong>
      </p>
    </div>
  );
}

export function Filters({
  filter,
  onChange,
}: {
  filter: Filter;
  onChange: (f: Partial<Filter>) => void;
}) {
  const all = filter.low === PRICES.min && filter.high === PRICES.max;
  return (
    <div className={s.filters}>
      <Drop
        label={
          <>
            {shortDay(filter.from)} to {shortDay(filter.to)}
            <span>{nights(nightsOf(filter.from, filter.to))}</span>
          </>
        }
      >
        {(close) => <Calendar filter={filter} onChange={onChange} onReady={close} />}
      </Drop>
      <Drop
        label={
          all ? (
            "Any price"
          ) : (
            <>
              {pounds(filter.low)} to {pounds(filter.high)}
            </>
          )
        }
      >
        {() => <PriceRange filter={filter} onChange={onChange} />}
      </Drop>
      {(Object.keys(EXTRAS) as Extra[]).map((e) => (
        <button
          aria-pressed={filter.extras.includes(e)}
          className={s.extra}
          key={e}
          onClick={() =>
            onChange({
              extras: filter.extras.includes(e)
                ? filter.extras.filter((x) => x !== e)
                : [...filter.extras, e],
            })
          }
          type="button"
        >
          {EXTRAS[e]}
        </button>
      ))}
    </div>
  );
}
