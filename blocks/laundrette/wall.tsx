"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useReducer, useRef, useState } from "react";
import { Drum } from "./drum";
import s from "./laundrette.module.css";
import {
  clock,
  countdown,
  MACHINES,
  type Machine,
  machine,
  PROGRAMMES,
  pounds,
  programme,
  reducer,
  START,
  type State,
  status,
} from "./machines";

const COUNT = { 8: 5, 12: 6, 14: 6, 18: 8 };
const WORDS = "No One Two Three Four Five Six Seven Eight Nine Ten".split(" ");
/** Nobody has touched the page for this long: the drums rest until somebody does. */
const IDLE = 120_000;

function headline(state: State) {
  if (state.hold) return `Machine ${state.hold.id} is yours`;
  const run = state.selected ? state.runs[state.selected] : undefined;
  if (run?.mine)
    return state.now < run.ends
      ? `Come back at ${clock(run.ends, true)}`
      : `Machine ${state.selected} is done`;
  const free = MACHINES.filter((m) => status(state, m.id) === "free").length;
  return `${WORDS[free]} ${free < 2 ? "machine is" : "machines are"} free`;
}

function Door({
  m,
  state,
  live,
  onTap,
}: {
  m: Machine;
  state: State;
  live: boolean;
  onTap: (id: number) => void;
}) {
  const now = status(state, m.id);
  const run = state.runs[m.id];
  const left = run ? Math.ceil((run.ends - state.now) / 60) : 0;
  const what = `Machine ${m.id}, ${m.kind === "wash" ? "washer" : "dryer"}, ${m.kilos} kilos`;
  const spoken = {
    free: "free. Hold it for ten minutes",
    held: "held for you",
    busy: `${run?.mine ? "yours, " : ""}${left} minutes left`,
    done: run?.mine ? "yours, done" : "done, being emptied",
  }[now];
  const shown = { free: "Free", held: "Yours", busy: `${left} min`, done: "Done" }[now];
  return (
    <li className={s.machine}>
      <button
        type="button"
        data-status={now}
        data-size={m.kilos}
        data-machine={m.id}
        aria-label={`${what}, ${spoken}`}
        aria-pressed={state.selected === m.id}
        onClick={() => onTap(m.id)}
      >
        <span className={s.doorBox}>
          <Drum
            id={m.id}
            kind={m.kind}
            count={COUNT[m.kilos]}
            loaded={now === "busy" || now === "done"}
            running={now === "busy"}
            live={live}
            sign={
              now === "held" && state.hold ? countdown(state.hold.until - state.now) : undefined
            }
          />
        </span>
        <span className={s.plate}>
          <b>{m.id}</b>
          <span className={s.kilos}>{m.kilos} kg</span>
          <span className={s.state}>{shown}</span>
        </span>
      </button>
    </li>
  );
}

export function Wall() {
  const [state, dispatch] = useReducer(reducer, START);
  const [playing, setPlaying] = useState(true);
  const [near, setNear] = useState(true);
  const [awake, setAwake] = useState(true);
  const wall = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const primary = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  useEffect(() => {
    if (!playing) return;
    let then = performance.now();
    const timer = setInterval(() => {
      if (document.hidden) return;
      const seconds = Math.floor((performance.now() - then) / 1000);
      if (seconds < 1) return;
      then += seconds * 1000;
      dispatch({ type: "tick", seconds });
    }, 500);
    return () => clearInterval(timer);
  }, [playing]);

  useEffect(() => {
    const el = wall.current;
    if (!el) return;
    const seen = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting));
    seen.observe(el);
    let timer = 0;
    const wake = () => {
      clearTimeout(timer);
      setAwake(true);
      timer = window.setTimeout(() => setAwake(false), IDLE);
    };
    const events = ["pointermove", "pointerdown", "keydown", "scroll"];
    for (const e of events) addEventListener(e, wake, { passive: true });
    wake();
    return () => {
      seen.disconnect();
      clearTimeout(timer);
      for (const e of events) removeEventListener(e, wake);
    };
  }, []);

  const tap = (id: number) => {
    dispatch({ type: "tap", id });
    // on a phone the picker sits below the doors, so bring it to the finger
    if (matchMedia("(max-width: 1099px)").matches)
      requestAnimationFrame(() =>
        panel.current?.scrollIntoView({
          block: "nearest",
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        }),
      );
  };

  const live = playing && near && awake;
  const door = (m: Machine) => <Door key={m.id} m={m} state={state} live={live} onTap={tap} />;

  const free = MACHINES.filter((m) => status(state, m.id) === "free");
  const chosen = state.selected;
  const run = chosen ? state.runs[chosen] : undefined;
  const held = chosen !== null && state.hold?.id === chosen;
  const next = free.find((m) => m.id === 4) ?? free[0];
  const target = machine(chosen ?? next?.id ?? 1);
  const p = programme(state, target.kind);
  const targetKind = target.kind === "wash" ? "washer" : "dryer";
  const freeDryer = free.find((m) => m.kind === "dry");
  const watched = chosen !== null && state.watching.includes(chosen);
  const over = run ? state.now >= run.ends : false;

  let title = "Tap a red door";
  let action = next ? `Hold machine ${next.id}` : "All ten are busy";
  let act = () => {
    if (next) dispatch({ type: "tap", id: next.id });
  };
  let back = false;
  const showAll = () => {
    action = "Show all doors";
    act = () => dispatch({ type: "close" });
  };
  if (held) {
    title = `Machine ${chosen} is yours`;
    action = "I am here, start it";
    act = () => dispatch({ type: "start" });
  } else if (run && chosen && run.mine) {
    title = over ? `Machine ${chosen} is done` : `Machine ${chosen} is on`;
    if (over) {
      action = "I have emptied it";
      act = () => dispatch({ type: "emptied", id: chosen });
    } else if (target.kind === "wash" && freeDryer && !state.hold) {
      action = `Hold dryer ${freeDryer.id}`;
      act = () => dispatch({ type: "tap", id: freeDryer.id });
      back = true;
    } else showAll();
  } else if (run && chosen) {
    title = `Machine ${chosen} is ${over ? "done" : "busy"}`;
    if (over) showAll();
    else {
      action = watched ? "We will tell you" : "Tell me when it stops";
      act = () => dispatch({ type: "watch", id: chosen });
      back = true;
    }
  }

  let aside = "That is when it stops. Red doors are free now.";
  if (run?.mine) aside = run.label ?? "";
  else if (over) aside = "Somebody is taking their laundry out.";

  return (
    <section className={s.first} aria-labelledby="free-title">
      <div className={s.top}>
        <h1 id="free-title">{headline(state)}</h1>
        <div className={s.now}>
          <p>
            <span className={s.time}>Tuesday, {clock(state.now)}</span>
            <span aria-live="polite">
              {state.note || "Open until 22:00. The last wash goes in at 21:00."}
            </span>
          </p>
          <button
            type="button"
            className={s.pause}
            aria-label={playing ? "Pause the machines" : "Let the machines run"}
            onClick={() => setPlaying(!playing)}
          >
            {playing ? (
              <Pause size={18} fill="currentColor" strokeWidth={0} />
            ) : (
              <Play size={18} fill="currentColor" strokeWidth={0} />
            )}
          </button>
        </div>
      </div>

      <div className={s.wall} ref={wall}>
        <ul className={s.washers} aria-label="Washers">
          {MACHINES.filter((m) => m.kind === "wash").map(door)}
        </ul>
        <ul className={s.dryers} aria-label="Dryers">
          {MACHINES.filter((m) => m.kind === "dry").map(door)}
        </ul>

        <div className={s.panel} ref={panel} data-panel>
          <div className={s.panelHead}>
            <h2>{title}</h2>
            {held && state.hold && (
              <span className={s.count}>{countdown(state.hold.until - state.now)}</span>
            )}
          </div>

          {run && chosen ? (
            <div>
              <p className={s.big}>
                {over ? (run.mine ? "Ready" : "Emptying") : clock(run.ends, true)}
              </p>
              <p>{aside}</p>
            </div>
          ) : (
            <>
              <fieldset className={s.degrees}>
                <legend className={s.hidden}>
                  Programme for a {target.kilos} kilo {targetKind}
                </legend>
                {PROGRAMMES[target.kind].map((q) => (
                  <label key={`${target.kind}${q.degrees}`}>
                    <input
                      type="radio"
                      name="programme"
                      checked={q.degrees === p.degrees}
                      onChange={() =>
                        dispatch({ type: "degrees", kind: target.kind, value: q.degrees })
                      }
                    />
                    <span>
                      {q.degrees}°<span className={s.hidden}> {q.name}</span>
                    </span>
                  </label>
                ))}
              </fieldset>
              <p className={s.sum}>
                <span>
                  {p.name}, {p.minutes} min
                  <small>
                    {held && state.hold
                      ? `Be here by ${clock(state.hold.until)}, done by ${clock(state.hold.until + p.minutes * 60)}`
                      : `in a ${target.kilos} kilo ${targetKind}`}
                  </small>
                </span>
                <b>{pounds(p.price[target.kilos] ?? 0)}</b>
              </p>
            </>
          )}

          <div className={s.actions}>
            <button
              type="button"
              ref={primary}
              className={s.go}
              disabled={chosen === null && !next}
              onClick={act}
            >
              {action}
            </button>
            {(held || back) && (
              <button
                type="button"
                className={s.quietly}
                onClick={() => {
                  dispatch({ type: held ? "release" : "close" });
                  primary.current?.focus();
                }}
              >
                {held ? "Let it go" : "Back"}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
