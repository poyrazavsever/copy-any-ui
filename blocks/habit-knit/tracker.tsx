"use client";

import { Check, Undo2 } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useReducer,
  useRef,
  useState,
} from "react";
import {
  dateOf,
  firstState,
  HABITS,
  kept,
  list,
  RANGES,
  type Range,
  reduce,
  rowsIn,
  runs,
} from "./data";
import s from "./habit-knit.module.css";
import { Knitting } from "./knitting";
import { PATTERNS, type Pattern } from "./pattern";
import { Ball, Still, Weave } from "./still";

export function Tracker() {
  const [year, act] = useReducer(reduce, firstState);
  const [pattern, setPattern] = useState<Pattern>("Zigzag");
  const [range, setRange] = useState<Range>("Week");
  /** A finished day somebody went back to, or null for today. */
  const [back, setBack] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const [said, setSaid] = useState("");
  const [drawn, setDrawn] = useState(false);

  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const hang = useRef<HTMLDivElement>(null);
  const balls = useRef<(HTMLElement | null)[]>([]);
  const knitting = useRef<Knitting | null>(null);
  const pointer = useRef({ x: 0, t: 0 });

  const { days } = year;
  const today = days.length - 1;
  const day = Math.min(back ?? today, today);
  const date = dateOf(day);
  const marks = days[day].marks;
  const rows = rowsIn(range, today);
  const run = runs(days);
  const shown = over ?? back;

  useEffect(() => {
    if (!canvas.current || !stage.current || !hang.current) return;
    let engine: Knitting;
    try {
      engine = new Knitting(
        canvas.current,
        stage.current,
        hang.current,
        () => balls.current,
        () => setDrawn(true),
      );
    } catch {
      return; // The drawn scarf stays.
    }
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const follow = () => {
      engine.still = calm.matches;
    };
    follow();
    calm.addEventListener("change", follow);
    knitting.current = engine;
    return () => {
      calm.removeEventListener("change", follow);
      engine.destroy();
      knitting.current = null;
    };
  }, []);

  useEffect(() => knitting.current?.show(days, pattern), [days, pattern]);

  const mark = (habit: number) => {
    act({ type: "mark", day, habit });
    const count = marks.filter(Boolean).length + (marks[habit] ? -1 : 1);
    setSaid(
      `${HABITS[habit]} ${marks[habit] ? "taken out of" : "knitted into"} row ${day + 1}. ${count} of 4.`,
    );
  };

  const finish = () => {
    act({ type: "finish" });
    const next = dateOf(today + 1);
    setSaid(
      `Row ${today + 1} is done: ${list(days[today].marks)}. Now ${next.weekday}, row ${today + 2}.`,
    );
  };

  const undo = () => {
    act({ type: "undo" });
    setBack(null);
    setSaid("Unravelled the last thing you did.");
  };

  const dayAt = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return Math.max(
      0,
      Math.min(today, today - Math.floor(((e.clientY - r.top) / r.height) * days.length)),
    );
  };

  const go = (to: number) => {
    const next = Math.max(0, Math.min(today, to));
    setBack(next === today ? null : next);
  };

  const onKey = (e: KeyboardEvent) => {
    const step = {
      ArrowUp: 1,
      ArrowRight: 1,
      ArrowDown: -1,
      ArrowLeft: -1,
      PageUp: 7,
      PageDown: -7,
    }[e.key];
    if (step) go(day + step);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(today);
    else return;
    e.preventDefault();
  };

  const onMove = (e: PointerEvent<HTMLElement>) => {
    const p = pointer.current;
    const dt = e.timeStamp - p.t;
    const r = e.currentTarget.getBoundingClientRect();
    if (dt > 0 && dt < 80)
      knitting.current?.push((e.clientX - p.x) / dt / 6, (e.clientY - r.top) / r.height);
    pointer.current = { x: e.clientX, t: e.timeStamp };
    if (e.pointerType === "mouse") setOver(dayAt(e));
  };

  const label = (d: number) => {
    const { weekday, date: n, month } = dateOf(d);
    return `${weekday} ${n} ${month}`;
  };

  return (
    <>
      <div className={s.lead}>
        <p className={s.brand}>Plainrow</p>
        <h1 id="knit-row">Row {day + 1}</h1>
        <p className={s.date}>
          {date.weekday}, {date.date} {date.month}
        </p>
        <div className={s.actions}>
          {day === today ? (
            <button type="button" className={s.primary} onClick={finish}>
              Finish {date.weekday}
            </button>
          ) : (
            <button type="button" className={s.primary} onClick={() => setBack(null)}>
              Back to today
            </button>
          )}
          <button
            type="button"
            className={s.round}
            onClick={undo}
            disabled={!year.past.length}
            aria-label="Undo"
          >
            <Undo2 aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        className={s.stage}
        ref={stage}
        data-drawn={drawn || undefined}
        style={{ "--rows": today } as CSSProperties}
      >
        <fieldset className={s.heads}>
          <legend className={s.hidden}>What did you keep on {label(day)}?</legend>
          {HABITS.map((name, h) => (
            <button
              key={name}
              type="button"
              className={s.habit}
              aria-pressed={marks[h]}
              aria-label={name}
              aria-describedby={`knit-count-${h}`}
              onClick={() => mark(h)}
            >
              <span className={s.name}>{name}</span>
              <span className={s.count} id={`knit-count-${h}`}>
                {kept(days, h, rows)} of {rows}
              </span>
              <span
                className={s.ball}
                ref={(node) => {
                  balls.current[h] = node;
                }}
              >
                <span className={s.wound}>
                  <Ball habit={h} />
                </span>
                <span className={s.tick}>
                  <Check aria-hidden="true" />
                </span>
              </span>
            </button>
          ))}
        </fieldset>

        <div className={s.hang} ref={hang}>
          <div className={s.still} aria-hidden="true">
            <Still days={days} pattern={pattern} />
          </div>
          {days.map((_, d) => {
            const { date: n, month } = dateOf(d);
            return n === 1 ? (
              <span key={month} className={s.month} style={{ "--row": today - d } as CSSProperties}>
                {month.slice(0, 3)}
              </span>
            ) : null;
          })}
          <span
            className={s.span}
            style={{ "--count": rows } as CSSProperties}
            aria-hidden="true"
          />
          {shown !== null && (
            <span
              className={s.band}
              style={{ "--row": today - shown } as CSSProperties}
              aria-hidden="true"
            >
              <span className={s.chip}>
                <b>{label(shown)}</b>
                {shown === today && !days[shown].marks.some(Boolean)
                  ? "still open"
                  : list(days[shown].marks)}
              </span>
            </span>
          )}
          <div
            className={s.pick}
            role="slider"
            tabIndex={0}
            aria-label="Day in the scarf"
            aria-orientation="vertical"
            aria-valuemin={1}
            aria-valuemax={today + 1}
            aria-valuenow={day + 1}
            aria-valuetext={`${label(day)}, ${list(marks)}`}
            onKeyDown={onKey}
            onPointerMove={onMove}
            onPointerLeave={() => setOver(null)}
            onClick={(e) => go(dayAt(e as unknown as PointerEvent<HTMLElement>))}
          />
        </div>
        <div className={s.canvas} aria-hidden="true">
          <canvas ref={canvas} />
        </div>
      </div>

      <div className={s.numbers}>
        <fieldset className={s.ranges}>
          <legend className={s.hidden}>Count over</legend>
          {RANGES.map((r) => (
            <label key={r}>
              <input
                type="radio"
                name="knit-range"
                checked={r === range}
                onChange={() => setRange(r)}
              />
              <span>{r}</span>
            </label>
          ))}
        </fieldset>
        <p className={s.run}>
          <b>{run.now}</b> {run.now === 1 ? "day" : "days"} running with something kept
          {run.now === run.best ? ", the longest so far." : `. The longest was ${run.best}.`}
        </p>
        <p className={s.kind}>A day off is a plain row. The scarf holds.</p>
      </div>

      <div className={s.side}>
        <fieldset className={s.patterns}>
          <legend>Pattern</legend>
          {PATTERNS.map((p) => (
            <label key={p}>
              <input
                type="radio"
                name="knit-pattern"
                checked={p === pattern}
                onChange={() => setPattern(p)}
              />
              <span className={s.swatch}>
                <Weave id={`knit-${p}`} rows={10} habits={1} kept={() => true} pattern={p} />
              </span>
              <span>{p}</span>
            </label>
          ))}
        </fieldset>
        <div className={s.note}>
          <label htmlFor="knit-note">Note for {date.weekday}</label>
          <textarea
            id="knit-note"
            rows={4}
            maxLength={160}
            placeholder="What helped, what got in the way"
            value={days[day].note}
            onChange={(e) => act({ type: "note", day, note: e.target.value })}
          />
        </div>
      </div>
      <p className={s.hidden} role="status">
        {said}
      </p>
    </>
  );
}
