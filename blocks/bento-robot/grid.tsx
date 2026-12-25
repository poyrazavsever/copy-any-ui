"use client";

import { type CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import s from "./bento-robot.module.css";
import { Face } from "./face";
import { Figure } from "./figure";
import { type Mood, moods, round } from "./moods";
import { Robot } from "./robot";
import type { Shot } from "./robot-gl";

const front: Shot = {
  around: 0,
  above: 0.12,
  far: 4.75,
  at: [0, 0.72, 0],
  room: "#e6ebe2",
  night: "#1c2822",
};
const close: Shot = {
  around: -0.42,
  above: 0.1,
  far: 4.25,
  at: [0, 0.74, 0],
  room: "#ffc46b",
  night: "#1c2822",
};
const night: Shot = {
  around: 0.1,
  above: 0.13,
  far: 4.3,
  at: [0, 0.62, 0],
  room: "#e6ebe2",
  night: "#101a15",
};

const asks = [
  { q: "What are you for?", a: "Timers, lists and a bit of light. I am small on purpose." },
  { q: "Do you record me?", a: "No. While my handle is down, the microphone has no power." },
  { q: "What if I am away?", a: "I sleep. One charge lasts five weeks that way." },
];

const clock = (h: number) => `${Math.floor(h)}:${h % 1 ? "30" : "00"}`;
/** Full light until five, none after half past nine. */
const light = (h: number) => {
  const t = Math.max(0, Math.min(1, (21.5 - h) / 4.5));
  return t * t * (3 - 2 * t);
};

export function Grid() {
  const [mood, setMood] = useState<Mood>("calm");
  const [hour, setHour] = useState(14);
  const [ask, setAsk] = useState<number | null>(null);
  const [said, setSaid] = useState(0);
  const [talk, setTalk] = useState<"" | "listens" | "speaks">("");
  const [bag, setBag] = useState(0);
  const [awake, setAwake] = useState(false);
  const timers = useRef<number[]>([]);

  const day = light(hour);
  const words = ask === null ? [] : asks[ask].a.split(" ");

  const eye = moods[mood];
  const main = useMemo(
    () => ({
      ...{ wide: eye.wide, tall: eye.tall, bend: eye.bend, slant: eye.slant },
      pitch: mood === "sleepy" ? 0.2 : mood === "cross" ? 0.08 : -0.02,
      roll: mood === "happy" ? 0.1 : mood === "sleepy" ? -0.08 : 0,
      day,
      handle: 1,
      glow: 0.3 + (1 - day) * 0.75,
    }),
    [eye, mood, day],
  );
  const ear = useMemo(
    () => ({
      ...(talk === "listens" ? round : { wide: 0.04, tall: 0.082, bend: 0, slant: 0 }),
      yaw: talk ? -0.3 : 0,
      roll: talk === "listens" ? 0.2 : 0,
      lean: talk === "listens" ? 1 : 0,
      voice: talk === "speaks" ? 1 : 0,
      handle: talk ? 1 : 0,
      glow: 0.5,
    }),
    [talk],
  );
  const bed = useMemo(
    () => ({
      ...(awake
        ? { wide: 0.04, tall: 0.076, bend: 0, slant: 0 }
        : { wide: 0.074, tall: 0.013, bend: -4.5, slant: 0 }),
      yaw: awake ? 0 : -0.24,
      pitch: awake ? -0.04 : 0.2,
      roll: awake ? 0 : -0.1,
      day: 0,
      glow: awake ? 1.15 : 0.6,
    }),
    [awake],
  );

  const clear = () => {
    for (const t of timers.current) clearTimeout(t);
    timers.current = [];
  };
  useEffect(
    () => () => {
      for (const t of timers.current) clearTimeout(t);
    },
    [],
  );

  const question = (i: number) => {
    clear();
    setAsk(i);
    const all = asks[i].a.split(" ");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setSaid(all.length);
      return;
    }
    setSaid(0);
    setTalk("listens");
    const later = (ms: number, f: () => void) => timers.current.push(window.setTimeout(f, ms));
    later(1150, () => setTalk("speaks"));
    all.forEach((_, k) => {
      later(1300 + k * 190, () => setSaid(k + 1));
    });
    later(1500 + all.length * 190, () => setTalk(""));
  };

  return (
    <div className={s.grid}>
      <header className={s.title}>
        <h1>Nub sits on your desk and pays attention.</h1>
        <p>A lamp, a timer and a good listener.</p>
      </header>

      <div className={s.stage}>
        <Robot
          shot={front}
          fit={{ size: 1, down: 0, pool: "#fff8e6" }}
          pose={main}
          follow="page"
          label={`Nub, a round green desk robot with a brass handle. Two amber eyes, ${moods[mood].name.toLowerCase()}.`}
        />
      </div>

      <section className={s.figure} aria-label="Battery">
        <p>
          <Figure to={31} unit="h" />
        </p>
        <h2>awake on one charge</h2>
      </section>

      <section className={s.face} aria-label="Moods">
        <Face mood={mood} onMood={setMood} />
      </section>

      <section className={s.figure} aria-label="Size">
        <p>
          <Figure to={14} unit="cm" />
        </p>
        <h2>tall, with the handle up</h2>
      </section>

      <section className={s.ask} aria-labelledby="nub-ask">
        <div>
          <h2 id="nub-ask">Lift the handle and it listens</h2>
          <p className={s.answer} aria-live="polite">
            {ask === null ? (
              "Put it down and it is deaf. Ask it something:"
            ) : (
              <>
                <span className={s.hidden}>{said === words.length ? asks[ask].a : ""}</span>
                <span aria-hidden="true">
                  {words.map((w, i) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: the words of one sentence never move
                    <span key={`${ask}-${i}`} data-said={i < said ? "" : undefined}>
                      {w}{" "}
                    </span>
                  ))}
                </span>
              </>
            )}
          </p>
          <ul>
            {asks.map((a, i) => (
              <li key={a.q}>
                <button type="button" aria-pressed={ask === i} onClick={() => question(i)}>
                  {a.q}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <Robot
          shot={close}
          fit={{ size: 1.11, down: 3, pool: "#ffdc72" }}
          pose={ear}
          follow="tile"
          middle={0.76}
          label="Nub from the side, turning towards you"
        />
      </section>

      <section
        className={s.dim}
        style={{ "--day": day } as CSSProperties}
        aria-labelledby="nub-dim"
      >
        <h2 id="nub-dim">It dims as the day does</h2>
        <p>{clock(hour)}</p>
        <input
          type="range"
          min={8}
          max={23}
          step={0.5}
          value={hour}
          aria-label="Time of day"
          aria-valuetext={clock(hour)}
          style={{ "--at": (hour - 8) / 15 } as CSSProperties}
          onChange={(e) => setHour(+e.target.value)}
        />
      </section>

      <section
        className={s.night}
        aria-labelledby="nub-night"
        onPointerEnter={() => setAwake(true)}
        onPointerLeave={() => setAwake(false)}
        onFocus={() => setAwake(true)}
        onBlur={() => setAwake(false)}
      >
        <Robot
          shot={night}
          fit={{ size: 1.1, down: -8.5, pool: "#fff8e6" }}
          pose={bed}
          follow="tile"
          middle={0.76}
          label={awake ? "Nub in the dark, awake and looking at you" : "Nub asleep in the dark"}
        />
        <div>
          <h2 id="nub-night">Good night, Nub</h2>
          <p>When the lights go out it closes its eyes. Come near and it checks on you.</p>
          <div className={s.bag}>
            <button type="button" onClick={() => setBag(bag + 1)}>
              {bag ? "Add another" : "Add to bag, €149"}
            </button>
            <p aria-live="polite">{bag > 0 && `${bag} in your bag, €${bag * 149}`}</p>
            {bag > 0 && (
              <button
                type="button"
                onClick={(e) => {
                  // This button goes away, so the keyboard moves to the one that stays.
                  e.currentTarget.parentElement?.querySelector("button")?.focus();
                  setBag(0);
                }}
              >
                Empty it
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
