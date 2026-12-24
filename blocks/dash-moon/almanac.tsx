"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import type { Clock } from "./clock";
import s from "./dash-moon.module.css";
import { Flap } from "./flap";
import { Moon, Planets, Sky, Sun, Tides } from "./instruments";
import { DAYS, nextPhase, sun } from "./sky";

/** 14 March 2027. */
const FIRST = 72;
/** Pixels of drag for one leaf. */
const LEAF = 84;
const LAST = DAYS - 1;

const WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const LENGTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const STARTS = LENGTHS.map((_, i) => LENGTHS.slice(0, i).reduce((a, b) => a + b, 0));

const clamp = (v: number, lo = 0, hi = LAST) => Math.max(lo, Math.min(hi, v));
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function read(day: number) {
  const n = clamp(day);
  const month = STARTS.findLastIndex((start) => start <= n);
  // The year begins on a Friday.
  return { month, date: n - STARTS[month] + 1, weekday: (n + 4) % 7 };
}

const digits = (day: number) => String(read(day).date).padStart(2, "0");
const tens = (day: number) => digits(day)[0];
const ones = (day: number) => digits(day)[1];
const month = (day: number) => MONTHS[read(day).month];

const BARS = Array.from({ length: 52 }, (_, i) => sun(i * 7 + 3).length);

export function Almanac() {
  const [day, setDay] = useState(FIRST);
  const [clock] = useState<Clock>(() => ({ day: FIRST, speed: 0, ears: new Set() }));
  const run = useRef({ to: FIRST, held: false, frame: 0, last: 0 });
  const drag = useRef({ x: 0, y: 0, from: 0, axis: "", id: -1, at: 0, was: 0, speed: 0 });
  const grid = useRef<HTMLTableElement>(null);
  /** The keyboard moved the date, so the focus goes with it. */
  const focus = useRef(false);

  const show = useCallback(() => {
    for (const ear of clock.ears) ear(clock.day, clock.speed);
    setDay(clamp(Math.round(clock.day)));
  }, [clock]);

  const wake = useCallback(() => {
    const k = run.current;
    if (k.frame) return;
    k.last = 0;
    const step = (now: number) => {
      const dt = k.last ? Math.min(0.034, (now - k.last) / 1000) : 1 / 60;
      k.last = now;
      if (k.held) clock.speed *= Math.exp(-dt * 9);
      else
        for (let i = 0; i < 4; i++) {
          clock.speed += ((k.to - clock.day) * 96 - clock.speed * 14.5) * (dt / 4);
          clock.day += clock.speed * (dt / 4);
        }
      const still = Math.abs(clock.speed) < 0.02 && (k.held || Math.abs(k.to - clock.day) < 0.002);
      if (still) {
        clock.speed = 0;
        if (!k.held) clock.day = k.to;
      }
      show();
      k.frame = still ? 0 : requestAnimationFrame(step);
    };
    k.frame = requestAnimationFrame(step);
  }, [clock, show]);

  const go = useCallback(
    (to: number) => {
      run.current.to = clamp(to);
      if (calm()) {
        clock.day = run.current.to;
        clock.speed = 0;
        show();
      } else wake();
    },
    [clock, show, wake],
  );

  // The leaf lifts once by itself, so the hand knows what it can do.
  useEffect(() => {
    const k = run.current;
    const hint = setTimeout(() => {
      if (calm() || k.held || k.frame || clock.day !== FIRST) return;
      clock.speed = 7.5;
      wake();
    }, 1100);
    return () => {
      clearTimeout(hint);
      cancelAnimationFrame(k.frame);
      k.frame = 0;
    };
  }, [clock, wake]);

  const down = (e: ReactPointerEvent) => {
    if (e.button || (e.target as Element).closest("button, input")) return;
    Object.assign(drag.current, {
      x: e.clientX,
      y: e.clientY,
      axis: "",
      id: e.pointerId,
      speed: 0,
    });
  };

  const move = (e: ReactPointerEvent<HTMLElement>) => {
    const g = drag.current;
    if (g.id !== e.pointerId) return;
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    if (!g.axis) {
      if (Math.hypot(dx, dy) < 5) return;
      g.axis = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
      // Picks the leaf up where it is, even half-way through a turn.
      Object.assign(g, {
        x: e.clientX,
        y: e.clientY,
        from: clock.day,
        was: clock.day,
        at: e.timeStamp,
      });
      run.current.held = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }
    const want = g.from + (g.axis === "x" ? -dx : dy) / LEAF;
    const kept = clamp(want);
    clock.day = kept + (want - kept) * 0.12;
    const dt = Math.max(1, e.timeStamp - g.at) / 1000;
    g.speed += ((clock.day - g.was) / dt - g.speed) * Math.min(1, dt * 26);
    clock.speed = g.speed;
    g.was = clock.day;
    g.at = e.timeStamp;
    if (calm()) show();
    else wake();
  };

  const up = (e: ReactPointerEvent) => {
    const g = drag.current;
    if (g.id !== e.pointerId) return;
    g.id = -1;
    if (!run.current.held) return;
    run.current.held = false;
    const speed = e.timeStamp - g.at > 90 ? 0 : g.speed;
    clock.speed = speed;
    go(Math.round(clock.day + speed * 0.22));
  };

  const at = read(day);
  const { length } = sun(day);
  const minutes = Math.round(length * 60);
  const lead = (STARTS[at.month] + 4) % 7;
  const cells = Array.from({ length: 42 }, (_, i) => i - lead + 1);
  const rows = [0, 1, 2, 3, 4, 5].map((i) => cells.slice(i * 7, i * 7 + 7));

  const keys = (e: KeyboardEvent) => {
    const from = run.current.to;
    const { month: m } = read(from);
    const to = {
      ArrowLeft: from - 1,
      ArrowRight: from + 1,
      ArrowUp: from - 7,
      ArrowDown: from + 7,
      Home: STARTS[m],
      End: STARTS[m] + LENGTHS[m] - 1,
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    focus.current = true;
    go(to);
  };
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the chosen day changes
  useEffect(() => {
    if (focus.current)
      grid.current?.querySelector<HTMLElement>("[aria-current]")?.focus({ preventScroll: true });
    if (day === run.current.to) focus.current = false;
  }, [day]);

  const phase = (age: number) => go(nextPhase(run.current.to, age) ?? nextPhase(-1, age) ?? day);
  const props = { clock, day, first: FIRST };

  return (
    <main className={s.page}>
      <header className={s.head}>
        <svg className={s.logo} viewBox="-30 -30 60 60" aria-hidden="true">
          <path d="M0-27V27M-27 0H27M-19-19 19 19M19-19-19 19" />
          <circle r="11" />
        </svg>
        <h1>Skarholm sky almanac 2027</h1>
        <div className={s.phases}>
          <button
            type="button"
            aria-label="Next new moon"
            title="Next new moon"
            onClick={() => phase(0)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="9" fill="currentColor" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Next half moon"
            title="Next half moon"
            onClick={() => phase(90)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 3a9 9 0 0 0 0 18Z" fill="currentColor" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Next full moon"
            title="Next full moon"
            onClick={() => phase(180)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
            </svg>
          </button>
        </div>
      </header>

      <div className={s.sheet}>
        <section
          className={s.date}
          aria-label="Date"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
        >
          <p className={s.srOnly} aria-live="polite">
            {`${WEEK[at.weekday]} ${at.date} ${MONTHS[at.month]} 2027`}
          </p>
          <div className={s.weekday} aria-hidden="true">
            <strong>{WEEK[at.weekday]}</strong>
            <span>Day {day + 1} of 365</span>
            <span>Week {String(Math.floor((day + 4) / 7) || 53).padStart(2, "0")}</span>
          </div>

          <div
            className={s.number}
            data-left={digits(day)[0] === "1" || undefined}
            data-right={digits(day)[1] === "1" || undefined}
            aria-hidden="true"
          >
            <Flap clock={clock} first={tens(FIRST)} read={tens} />
            <Flap clock={clock} first={ones(FIRST)} read={ones} />
          </div>
          <div className={s.month} aria-hidden="true">
            <Flap clock={clock} first={month(FIRST)} read={month} />
          </div>

          <div className={s.light}>
            <div className={s.bars}>
              {BARS.map((hours, i) => (
                <i
                  // biome-ignore lint/suspicious/noArrayIndexKey: the weeks of the year
                  key={i}
                  data-now={Math.min(51, Math.floor(day / 7)) === i || undefined}
                  style={{ "--long": (hours / 18).toFixed(3) } as CSSProperties}
                />
              ))}
              <input
                type="range"
                min={0}
                max={LAST}
                value={day}
                aria-label="Day of the year"
                aria-valuetext={`${at.date} ${MONTHS[at.month]}`}
                onChange={(e) => go(e.target.valueAsNumber)}
              />
            </div>
            <p>
              Daylight{" "}
              <strong>
                {Math.floor(minutes / 60)} h {String(minutes % 60).padStart(2, "0")} min
              </strong>
            </p>
          </div>

          <table ref={grid} className={s.grid} onKeyDown={keys}>
            <caption className={s.srOnly}>{MONTHS[at.month]} 2027</caption>
            <thead>
              <tr>
                {WEEK.map((name) => (
                  <th key={name} scope="col" abbr={name}>
                    {name.slice(0, 2)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row[0]}>
                  {row.map((n) => (
                    <td key={n}>
                      {n > 0 && n <= LENGTHS[at.month] && (
                        <button
                          type="button"
                          aria-current={n === at.date ? "date" : undefined}
                          aria-label={`${n} ${MONTHS[at.month]}`}
                          tabIndex={n === at.date ? 0 : -1}
                          onClick={() => go(STARTS[at.month] + n - 1)}
                        >
                          {n}
                        </button>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>

          <div className={s.steps}>
            <button type="button" aria-label="Day before" onClick={() => go(run.current.to - 1)}>
              <ArrowLeft aria-hidden="true" />
            </button>
            <button type="button" aria-label="Day after" onClick={() => go(run.current.to + 1)}>
              <ArrowRight aria-hidden="true" />
            </button>
          </div>
        </section>

        <Moon {...props} />
        <Planets {...props} />
        <Sky {...props} />
        <Sun {...props} />
        <Tides {...props} />
      </div>

      <footer className={s.foot}>
        <p>58° north, all times GMT</p>
        <p>Drag the date to turn the days</p>
      </footer>
    </main>
  );
}
