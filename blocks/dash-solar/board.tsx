"use client";

import { Minus, Pause, Play, Plus } from "lucide-react";
import {
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import s from "./dash-solar.module.css";
import { Dial, knob, unproject, VIEW } from "./dial";
import { Flow, PARTS, partsOf } from "./flow";
import {
  angleOf,
  clock,
  type Day,
  daylight,
  dayOf,
  height,
  hourAngle,
  mod,
  type Plan,
  SLOT,
  SLOTS,
  sunAt,
  theDay,
} from "./sun";

/* What is chosen: the date, the minute, and the starts that were set by hand. The rest follows. */
type State = { date: string; minute: number; plan: Plan };
const first: State = { date: "2027-03-20", minute: 865, plan: { wash: null, car: null } };

const turns = [
  { date: "2027-03-20", name: "20 March", what: "spring equinox" },
  { date: "2027-06-21", name: "21 June", what: "summer solstice" },
  { date: "2027-09-23", name: "23 September", what: "autumn equinox" },
  { date: "2027-12-22", name: "22 December", what: "winter solstice" },
];

/** Everything on the screen that moves, as one row of numbers that glides to its target. */
type Row = { minute: number; rest: number[] };
const HEAD = 3;
function target({ minute }: State, day: Day): Row {
  const slot = day.slots[Math.floor(minute / SLOT) % SLOTS];
  return {
    minute,
    rest: [
      day.decl,
      day.ahead,
      slot.level,
      ...partsOf(slot),
      ...day.slots.map((m) => m.made),
      ...day.slots.map((m) => m.use.home + m.use.water + m.use.wash + m.use.car),
    ],
  };
}

function useGlide(goal: Row) {
  const [row, setRow] = useState(goal);
  const now = useRef(goal);
  const frame = useRef(0);
  useEffect(() => {
    cancelAnimationFrame(frame.current);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      now.current = goal;
      setRow(goal);
      return;
    }
    let last = performance.now();
    const step = (time: number) => {
      const dt = Math.min(50, Math.max(0, time - last));
      last = time;
      const quick = 1 - Math.exp(-dt / 55);
      const slow = 1 - Math.exp(-dt / 170);
      const { minute, rest } = now.current;
      const gap = mod(goal.minute - minute + 720, 1440) - 720;
      let rough = Math.abs(gap) / 20;
      const next = {
        minute: mod(minute + gap * quick, 1440),
        rest: rest.map((v, i) => {
          rough = Math.max(rough, Math.abs(goal.rest[i] - v));
          return v + (goal.rest[i] - v) * slow;
        }),
      };
      const done = rough < 0.004;
      now.current = done ? goal : next;
      setRow(now.current);
      if (!done) frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame.current);
  }, [goal]);
  return row;
}

export function Board() {
  const [state, setState] = useState(first);
  const [playing, setPlaying] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const grab = useRef<number | null>(null);
  const tap = useRef<{ x: number; y: number } | null>(null);
  const day = useMemo(() => theDay(dayOf(state.date), state.plan), [state.date, state.plan]);
  const goal = useMemo(() => target(state, day), [state, day]);
  const { minute, rest } = useGlide(goal);
  const [decl, ahead, level] = rest;
  const light = useMemo(() => daylight(dayOf(state.date)), [state.date]);
  const alt = Math.round(height(sunAt(day.decl, hourAngle(state.minute, day.ahead)).up));
  const isUp = state.minute > light.rise && state.minute < light.set;

  const setMinute = useCallback(
    (to: number) => setState((old) => ({ ...old, minute: mod(Math.round(to / 5) * 5, 1440) })),
    [],
  );

  /* The whole day in about fourteen seconds. It stops when nobody can see it. */
  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();
    let gone = 0;
    const run = (time: number) => {
      const dt = Math.min(60, time - last);
      last = time;
      gone += dt * 0.1;
      if (gone >= 1440) return setPlaying(false);
      setState((old) => ({ ...old, minute: mod(old.minute + dt * 0.1, 1440) }));
      frame = requestAnimationFrame(run);
    };
    frame = requestAnimationFrame(run);
    const hide = () => document.hidden && setPlaying(false);
    document.addEventListener("visibilitychange", hide);
    const seen = new IntersectionObserver(([e]) => !e.isIntersecting && setPlaying(false));
    if (stage.current) seen.observe(stage.current);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", hide);
      seen.disconnect();
    };
  }, [playing]);

  const minuteAt = (event: PointerEvent) => {
    const box = stage.current?.getBoundingClientRect();
    if (!box) return null;
    const p = unproject(
      ((event.clientX - box.left) / box.width) * VIEW.w,
      ((event.clientY - box.top) / box.height) * VIEW.h,
    );
    const r = Math.hypot(p.x, p.y);
    if (r > 1.02 && grab.current === null) return null;
    if (r < 0.06) return null;
    return angleOf(p.x, p.y) * 4 + 720 + day.ahead;
  };
  const press = (event: PointerEvent<HTMLDivElement>) => {
    const to = minuteAt(event);
    if (to === null || event.button) return;
    setPlaying(false);
    /* A finger that lands beside the knob may be scrolling the page, so it only sets on a tap. */
    const onKnob = (event.target as Element).closest("[role=slider]") !== null;
    if (event.pointerType !== "mouse" && !onKnob) {
      tap.current = { x: event.clientX, y: event.clientY };
      return;
    }
    grab.current = onKnob ? mod(state.minute - to + 720, 1440) - 720 : 0;
    event.currentTarget.setPointerCapture(event.pointerId);
    if (!onKnob) setMinute(to);
  };
  const drag = (event: PointerEvent) => {
    if (grab.current === null) return;
    const to = minuteAt(event);
    if (to !== null) setMinute(to + grab.current);
  };
  const drop = (event: PointerEvent) => {
    const from = tap.current;
    if (from && event.type === "pointerup") {
      const near = Math.hypot(event.clientX - from.x, event.clientY - from.y) < 10;
      const to = minuteAt(event);
      if (near && to !== null) setMinute(to);
    }
    tap.current = null;
    grab.current = null;
  };

  const keys = (event: KeyboardEvent) => {
    const by: Record<string, number> = {
      ArrowRight: 10,
      ArrowUp: 10,
      ArrowLeft: -10,
      ArrowDown: -10,
      PageUp: 60,
      PageDown: -60,
    };
    const to =
      event.key === "Home"
        ? Math.ceil(light.rise / 5) * 5
        : event.key === "End"
          ? Math.floor(light.set / 5) * 5
          : event.key in by
            ? state.minute + by[event.key]
            : null;
    if (to === null) return;
    event.preventDefault();
    setPlaying(false);
    setMinute(to);
  };

  const start = (id: "wash" | "car", to: number | null) =>
    setState((old) => ({
      ...old,
      plan: { ...old.plan, [id]: to === null ? null : mod(to, 1440) },
    }));

  const shown = clock(minute);
  const { made, bought, used, sold } = day.sums;
  const sum = made + bought;

  return (
    <div className={s.board}>
      <header className={s.top}>
        <h1>Quince House</h1>
        <fieldset className={s.dates}>
          <legend className={s.hidden}>Day of the year</legend>
          {turns.map(({ date, name, what }) => (
            <label key={date} title={what}>
              <input
                type="radio"
                name="solar-date"
                checked={state.date === date}
                onChange={() => setState((old) => ({ ...old, date }))}
              />
              <span>
                {name}
                <span className={s.hidden}>, {what}</span>
              </span>
            </label>
          ))}
          <input
            type="date"
            aria-label="Any day of 2027"
            min="2027-01-01"
            max="2027-12-31"
            value={state.date}
            onChange={(event) => {
              const date = event.target.value;
              if (/^2027-/.test(date)) setState((old) => ({ ...old, date }));
            }}
          />
        </fieldset>
      </header>

      <div className={s.sun}>
        <div className={s.time}>
          <p className={s.clock}>
            <span className={s.hidden}>{clock(state.minute)}</span>
            <span aria-hidden="true">
              {[...shown].map((c, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: five fixed places
                <i key={i}>{c}</i>
              ))}
            </span>
          </p>
          <p className={s.sky}>{isUp ? `Sun ${Math.max(0, alt)}° high` : "Sun is down"}</p>
        </div>
        <div
          ref={stage}
          className={s.dial}
          onPointerDown={press}
          onPointerMove={drag}
          onPointerUp={drop}
          onPointerCancel={drop}
        >
          <Dial
            decl={decl}
            ahead={ahead}
            minute={minute}
            made={rest.slice(HEAD + PARTS, HEAD + PARTS + SLOTS)}
            used={rest.slice(HEAD + PARTS + SLOTS)}
          />
          <div
            role="slider"
            tabIndex={0}
            className={s.knob}
            style={knob(minute, ahead)}
            aria-label="Time of day"
            aria-valuemin={0}
            aria-valuemax={1435}
            aria-valuenow={Math.round(state.minute)}
            aria-valuetext={`${clock(state.minute)}, ${isUp ? `sun ${Math.max(0, alt)} degrees high` : "sun is down"}`}
            onKeyDown={keys}
          />
        </div>
        <button type="button" className={s.play} onClick={() => setPlaying(!playing)}>
          {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
          {playing ? "Stop" : "Play the day"}
        </button>
      </div>

      <Flow parts={rest.slice(HEAD, HEAD + PARTS)} level={level} />

      <section className={s.sums} aria-label="The whole day">
        {[
          {
            key: "in",
            parts: [
              ["Made", made, "sun"],
              ["Bought", bought, "grid"],
            ] as const,
          },
          {
            key: "out",
            parts: [
              ["Used", used, "home"],
              ["Sold", sold, "sold"],
            ] as const,
          },
        ].map(({ key, parts }) => (
          <dl key={key}>
            {parts.map(([name, value, kind]) => (
              <div key={name} data-kind={kind} style={{ flexGrow: value / sum }}>
                <dt>{name}</dt>
                <dd>
                  {value.toFixed(1)} <small>kWh</small>
                </dd>
              </div>
            ))}
          </dl>
        ))}
      </section>

      <div className={s.plan}>
        {(["wash", "car"] as const).map((id) => {
          const at = day[id];
          const isBest = at === day.best[id];
          const { bought: paid, drawn } = day.share[id];
          const title = id === "wash" ? "Washing" : "Car";
          return (
            <section key={id} aria-label={title}>
              <h2>{title}</h2>
              <p className={s.start}>{clock(at)}</p>
              <div className={s.steps}>
                <button
                  type="button"
                  aria-label={`${title}: 15 minutes earlier`}
                  onClick={() => start(id, at - 15)}
                >
                  <Minus aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={`${title}: 15 minutes later`}
                  onClick={() => start(id, at + 15)}
                >
                  <Plus aria-hidden="true" />
                </button>
              </div>
              <p className={s.from} aria-live="polite">
                {paid >= 0.05
                  ? `${paid.toFixed(1)} kWh from the grid`
                  : drawn >= 0.05
                    ? "Roof and battery"
                    : "All from the roof"}
              </p>
              <button
                type="button"
                className={s.best}
                aria-pressed={isBest}
                onClick={() => start(id, null)}
              >
                Best hour
              </button>
            </section>
          );
        })}
      </div>
    </div>
  );
}
