"use client";

import { Bell, BellOff, Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { shapeNames, timers } from "./menu";
import s from "./pasta-bar.module.css";
import type { ShapeId } from "./shapes";

const bites = [
  { id: "firm", name: "Firm", add: -45, core: 0.24 },
  { id: "dente", name: "Al dente", add: 0, core: 0.1 },
  { id: "soft", name: "Soft", add: 60, core: 0 },
];
const RAW = 0.7;

/** The dough cut across, as a line down the middle of its wall. */
const walls: Record<string, { d: string; wide: number }> = {
  rigatoni: { d: "M-68 0A68 68 0 1 0 68 0A68 68 0 1 0-68 0Z", wide: 34 },
  bucatini: { d: "M-46 0A46 46 0 1 0 46 0A46 46 0 1 0-46 0Z", wide: 54 },
  fusilli: {
    d: "M0 0C30-4 62-22 68-62M0 0C-11 28-13 65 20 90M0 0C-19-24-49-43-88-28",
    wide: 32,
  },
  orecchiette: { d: "M-84 26C-70-52 70-52 84 26", wide: 38 },
};

const face = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

function ring(audio: AudioContext) {
  for (const [i, hz] of [784, 988, 1175].entries()) {
    const at = audio.currentTime + i * 0.22;
    const tone = audio.createOscillator();
    const loud = audio.createGain();
    tone.frequency.value = hz;
    loud.gain.setValueAtTime(0, at);
    loud.gain.linearRampToValueAtTime(0.18, at + 0.01);
    loud.gain.exponentialRampToValueAtTime(0.001, at + 0.9);
    tone.connect(loud).connect(audio.destination);
    tone.start(at);
    tone.stop(at + 1);
  }
}

export function Timer() {
  const [shape, setShape] = useState<ShapeId>("fusilli");
  const [bite, setBite] = useState(bites[1]);
  const whole = (timers.find((t) => t.shape === shape)?.seconds ?? 300) + bite.add;
  const [left, setLeft] = useState<number | null>(null);
  const [until, setUntil] = useState<number | null>(null);
  const [bell, setBell] = useState(false);
  const audio = useRef<AudioContext | null>(null);

  const running = until !== null;
  const now = left ?? whole;
  const done = left === 0;

  useEffect(() => {
    if (until === null) return;
    const check = () => {
      const rest = Math.max(0, (until - Date.now()) / 1000);
      setLeft(Math.ceil(rest));
      if (rest > 0) return;
      setUntil(null);
      if (bell && audio.current) ring(audio.current);
    };
    const id = setInterval(check, 200);
    return () => clearInterval(id);
  }, [until, bell]);

  useEffect(
    () => () => {
      audio.current?.close();
    },
    [],
  );

  const reset = () => {
    setUntil(null);
    setLeft(null);
  };
  const wall = walls[shape];
  // The water works its way in from both sides; what is left in the middle is raw.
  const raw = left === null ? bite.core : bite.core + (RAW - bite.core) * (left / whole);

  return (
    <section className={s.timer} id="timer" aria-labelledby="timer-title">
      <div className={s.timerHead}>
        <h2 id="timer-title">Time it at home</h2>
        <p>Take a bag from the counter, £4 for two. Big pot, salted water, rolling boil.</p>
      </div>

      <div className={s.clock}>
        <div role="timer" className={s.digits} aria-label={`${face(now)} left`}>
          {face(now)}
        </div>
        <div className={s.clockButtons}>
          <button
            type="button"
            className={s.button}
            onClick={() => {
              if (running) setUntil(null);
              else {
                const from = done ? whole : now;
                setLeft(from);
                setUntil(Date.now() + from * 1000);
              }
            }}
          >
            {running ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
            {running ? "Pause" : left === null || done ? "Pasta is in" : "Go on"}
          </button>
          <button type="button" className={s.icon} onClick={reset} aria-label="Start over">
            <RotateCcw aria-hidden="true" />
          </button>
          <button
            type="button"
            className={s.icon}
            aria-pressed={bell}
            aria-label="Ring at the end"
            onClick={() => {
              setBell(!bell);
              if (!bell) {
                audio.current ??= new AudioContext();
                ring(audio.current);
              }
            }}
          >
            {bell ? <Bell aria-hidden="true" /> : <BellOff aria-hidden="true" />}
          </button>
        </div>
        <p className={s.ready} aria-live="polite">
          {done && "Drain it now. Keep a cup of the water for the sauce."}
        </p>
      </div>

      <div className={s.section}>
        <svg viewBox="-120 -110 240 220" role="img" aria-label="The dough cut across">
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path className={s.dough} d={wall.d} strokeWidth={wall.wide} />
            <path
              className={s.core}
              d={wall.d}
              strokeWidth={wall.wide}
              style={{ strokeWidth: wall.wide * raw, opacity: raw > 0.01 ? 1 : 0 }}
            />
          </g>
        </svg>
        <p>
          Cut one across and look. The pale line is dough the water has not reached. Al dente keeps
          a thread of it.
        </p>
      </div>

      <div className={s.settings}>
        <fieldset className={s.chips}>
          <legend>In the pot</legend>
          {timers.map((t) => (
            <label key={t.shape}>
              <input
                type="radio"
                name="pot"
                checked={shape === t.shape}
                onChange={() => {
                  setShape(t.shape);
                  reset();
                }}
              />
              {shapeNames[t.shape]}
            </label>
          ))}
        </fieldset>
        <fieldset className={s.chips}>
          <legend>Bite</legend>
          {bites.map((b) => (
            <label key={b.id}>
              <input
                type="radio"
                name="bite"
                checked={bite.id === b.id}
                onChange={() => {
                  setBite(b);
                  reset();
                }}
              />
              {b.name}
            </label>
          ))}
        </fieldset>
      </div>
    </section>
  );
}
