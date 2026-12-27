"use client";

import { Bell, BellOff } from "lucide-react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { useElapsed, useHouse } from "./store";
import s from "./tea-house.module.css";
import { bitterAt, clock, teaColour, teas } from "./teas";
import { useBrew } from "./use-brew";

const bodies = [
  ["Light", 0.75],
  ["Round", 1],
  ["Strong", 1.25],
] as const;
const RING = 2 * Math.PI * 214;

/** Three soft strikes on a small bowl. */
function strike(audio: AudioContext) {
  for (const [wait, pitch] of [
    [0, 523],
    [0.9, 659],
    [1.8, 523],
  ]) {
    for (const [part, loud] of [
      [1, 0.16],
      [2.76, 0.05],
    ]) {
      const tone = audio.createOscillator();
      const gain = audio.createGain();
      const at = audio.currentTime + wait;
      tone.frequency.value = pitch * part;
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(loud, at + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 2.4);
      tone.connect(gain).connect(audio.destination);
      tone.start(at);
      tone.stop(at + 2.5);
    }
  }
}

export function SteepTimer() {
  const house = useHouse();
  const { tea, water, body, need, timer } = house;
  const elapsed = useElapsed();
  const canvas = useRef<HTMLCanvasElement>(null);
  const bowl = useRef<HTMLDivElement>(null);
  const audio = useRef<AudioContext | null>(null);
  const [bell, setBell] = useState(false);
  const right = need / 60;
  const { brew, live, spoon } = useBrew({
    canvas,
    shape: "bowl",
    tea,
    right,
    minutes: right,
    pace: 0,
  });
  const left = need - elapsed;
  const idle = timer.phase === "set";
  const done = !idle && left <= 0;
  const over = Math.max(0, -left);

  // Before the start the bowl shows what is coming.
  useEffect(() => {
    if (idle && live) brew.current?.show(tea, right * body, right);
  }, [idle, live, tea, right, body, brew]);
  useEffect(() => {
    if (!idle) brew.current?.to(elapsed / 60, timer.phase === "run");
  }, [idle, elapsed, timer.phase, brew]);
  useEffect(() => {
    if (done && bell && audio.current) strike(audio.current);
  }, [done, bell]);
  useEffect(() => () => void audio.current?.close(), []);

  const bitter = bitterAt(tea, elapsed / 60, right, water);
  const note =
    water > tea.water + 4 && tea.bite
      ? "Hotter than this leaf likes. It will bite."
      : water < tea.water - 4
        ? "Cooler water, so it needs longer."
        : `${tea.grams} g of leaf in a 200 ml cup.`;
  let says = note;
  if (!idle) {
    says = "Leave it alone, or give it a stir.";
    if (done) {
      if (over < 45) says = "Take the leaves out now.";
      else if (!tea.bite) says = "Still in there. It does not mind.";
      else says = bitter < 0.35 ? "It is getting strong." : "That one is bitter. Start again?";
    }
  }

  return (
    <section className={s.timer} id="timer" aria-labelledby="timer-title">
      <div className={s.timerWords}>
        <h2 id="timer-title">Put the kettle on, we keep the time</h2>
        <p className={s.time} role="timer" aria-label="Time left">
          {done && over >= 1 ? `+${clock(over)}` : clock(Math.max(0, left))}
        </p>
        <p className={s.timerSays} role="status">
          {says}
        </p>
        <div className={s.timerGo}>
          {timer.phase === "run" && !done ? (
            <button type="button" className={s.button} onClick={house.pause}>
              Pause
            </button>
          ) : (
            <button
              type="button"
              className={s.button}
              onClick={() => {
                if (done) return house.reset();
                if (idle) brew.current?.serve(tea, right, true);
                house.start();
                if (innerWidth < 700)
                  bowl.current?.scrollIntoView({
                    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                      ? "auto"
                      : "smooth",
                  });
              }}
            >
              {done ? "Another cup" : idle ? "Leaves are in" : "Go on"}
            </button>
          )}
          {!idle && !done && (
            <button type="button" className={s.plain} onClick={house.reset}>
              Start over
            </button>
          )}
          <button
            type="button"
            className={s.bell}
            aria-pressed={bell}
            onClick={() => {
              audio.current ??= new AudioContext();
              void audio.current.resume();
              setBell(!bell);
            }}
          >
            {bell ? <Bell aria-hidden="true" /> : <BellOff aria-hidden="true" />}
            Bell {bell ? "on" : "off"}
          </button>
        </div>
      </div>

      <div ref={bowl} className={s.bowl} style={{ "--tea": teaColour(tea, body) } as CSSProperties}>
        <svg viewBox="0 0 440 440" aria-hidden="true">
          <circle cx="220" cy="220" r="214" className={s.ring} />
          <circle
            cx="220"
            cy="220"
            r="214"
            className={s.ringOn}
            strokeDasharray={RING}
            strokeDashoffset={RING * (1 - Math.min(1, elapsed / need))}
          />
        </svg>
        <div className={s.china}>
          <canvas ref={canvas} data-live={live || undefined} />
          <button
            type="button"
            className={s.stir}
            aria-label={`A bowl of ${tea.name}, seen from above. Press to stir it.`}
            onClick={(e) => e.detail === 0 && brew.current?.swirl()}
            {...spoon}
          />
        </div>
      </div>

      <fieldset className={s.dials} disabled={!idle}>
        <legend className={s.hidden}>Your cup</legend>
        <label className={s.dial}>
          <span>Tea</span>
          <select value={tea.id} onChange={(e) => house.pick(e.target.value)}>
            {teas.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
        <label className={s.dial}>
          <span>
            Water <b>{water} °C</b>
          </span>
          <input
            type="range"
            min={60}
            max={100}
            step={5}
            value={water}
            style={{ "--at": (water - 60) / 40 } as CSSProperties}
            aria-valuetext={`${water} degrees`}
            onChange={(e) => house.setWater(Number(e.target.value))}
          />
        </label>
        <fieldset className={s.dial}>
          <legend>Taste</legend>
          <div className={s.bodies}>
            {bodies.map(([name, value]) => (
              <label key={name}>
                <input
                  type="radio"
                  name="body"
                  checked={value === body}
                  onChange={() => house.setBody(value)}
                />
                <span>{name}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </fieldset>
    </section>
  );
}
