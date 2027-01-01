"use client";

import { Pause, Play, RotateCcw, SkipForward } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { PHASES } from "./data";
import s from "./lake-sauna.module.css";
import { useWater } from "./water";

const WHOLE = PHASES.reduce((n, p) => n + p.minutes, 0) * 60;
const STARTS = PHASES.map((_, i) => PHASES.slice(0, i).reduce((n, p) => n + p.minutes, 0) * 60);
const R = 232;
const AROUND = 2 * Math.PI * R;
const GAP = 7;
const ROUNDS = 3;

const clock = (left: number) => {
  const n = Math.ceil(left);
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;
};

/** One round on a clock: twelve minutes, one, fifteen. It counts real seconds. */
export function Round() {
  const { lake } = useWater();
  const [gone, setGone] = useState(0);
  const [round, setRound] = useState(1);
  const [running, setRunning] = useState(false);
  const from = useRef({ at: 0, gone: 0 });

  const index = STARTS.findLastIndex((start) => gone >= start);
  const phase = PHASES[index];
  const left = STARTS[index] + phase.minutes * 60 - gone;

  useEffect(() => {
    if (!running) return;
    // Counted from the clock, so a sleeping phone does not lose time
    const tick = setInterval(() => {
      const now = from.current.gone + (performance.now() - from.current.at) / 1000;
      if (now < WHOLE) {
        setGone(now);
        return;
      }
      setGone(0);
      setRunning(false);
      setRound((r) => (r % ROUNDS) + 1);
    }, 250);
    return () => clearInterval(tick);
  }, [running]);

  const jump = (to: number) => {
    from.current = { at: performance.now(), gone: to };
    setGone(to);
  };
  const next = () => {
    if (index < PHASES.length - 1) jump(STARTS[index + 1]);
    else {
      jump(0);
      setRunning(false);
      setRound((r) => (r % ROUNDS) + 1);
    }
  };

  return (
    <section className={s.round} id="round" aria-labelledby="round-title">
      <div className={s.dial}>
        <svg viewBox="0 0 500 500" aria-hidden="true">
          {PHASES.map((p, i) => {
            const long = (p.minutes * 60 * AROUND) / WHOLE - GAP;
            const done = Math.min(1, Math.max(0, (gone - STARTS[i]) / (p.minutes * 60)));
            const turn = (STARTS[i] / WHOLE) * 360 - 90 + 0.9;
            return (
              <g key={p.id} transform={`rotate(${turn} 250 250)`} data-phase={p.id}>
                <circle cx="250" cy="250" r={R} strokeDasharray={`${long} ${AROUND}`} />
                <circle
                  cx="250"
                  cy="250"
                  r={R}
                  className={s.spent}
                  strokeDasharray={`${long * done} ${AROUND}`}
                  opacity={done ? 1 : 0}
                />
              </g>
            );
          })}
        </svg>
        <p>
          <span className={s.phase} aria-live="polite">
            {phase.name}
          </span>
          <span className={s.left} role="timer">
            {clock(left)}
          </span>
          <span>
            Round {round} of {ROUNDS}
          </span>
        </p>
      </div>

      <div className={s.follow}>
        <h2 id="round-title">One round takes twenty-eight minutes</h2>
        <ol>
          {PHASES.map((p, i) => (
            <li key={p.id} data-on={i === index}>
              <button type="button" onClick={() => jump(STARTS[i])} aria-pressed={i === index}>
                <b>{p.name}</b>
                <span>{p.minutes === 1 ? "1 minute" : `${p.minutes} minutes`}</span>
                <span>{p.id === "water" ? `${lake}°` : p.degrees}</span>
              </button>
              <p>{p.text}</p>
            </li>
          ))}
        </ol>
        <div className={s.controls}>
          <button
            type="button"
            className={s.button}
            onClick={() => {
              jump(gone);
              setRunning((r) => !r);
            }}
          >
            {running ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
            {running ? "Pause" : gone ? "Go on" : "Start the clock"}
          </button>
          <button type="button" className={s.icon} onClick={next} aria-label="Next part">
            <SkipForward aria-hidden="true" />
          </button>
          <button
            type="button"
            className={s.icon}
            aria-label="Start again from round one"
            onClick={() => {
              jump(0);
              setRound(1);
              setRunning(false);
            }}
          >
            <RotateCcw aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
