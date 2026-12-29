"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import s from "./dentist-kids.module.css";
import type { Mouth } from "./geometry";
import { placeBrush, Ring } from "./ring";
import { AGE_STEPS, ALL_TWENTY, ageLabel, monthsAt, stateAt, TEETH } from "./teeth";

const ROUND_TRIP = 5600;
const TICKS = ["0", "1", "2", "3", "6", "9", "12"];
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t));
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Hero({ wide, tall }: { wide: Mouth; tall: Mouth }) {
  const root = useRef<HTMLElement>(null);
  const frame = useRef(0);
  const timer = useRef(0);
  const [step, setStep] = useState(ALL_TWENTY);
  const [picked, setPicked] = useState<number | null>(null);
  const [focus, setFocus] = useState(4);
  const [shone, setShone] = useState<number | null>(null);
  const [counting, setCounting] = useState(false);

  const place = useCallback(
    (part: number) => {
      const brushes = root.current?.querySelectorAll("[data-brush]");
      placeBrush(brushes?.[0], wide, part);
      placeBrush(brushes?.[1], tall, part);
    },
    [wide, tall],
  );

  const stop = useCallback(() => {
    cancelAnimationFrame(frame.current);
    clearTimeout(timer.current);
    place(0);
    setShone(null);
    setCounting(false);
  }, [place]);

  /** The brush goes once around the mouth. `aloud` also counts in the middle. */
  const brush = useCallback(
    (aloud: boolean) => {
      cancelAnimationFrame(frame.current);
      clearTimeout(timer.current);
      setStep(ALL_TWENTY);
      setPicked(null);
      setCounting(aloud);
      if (still()) {
        setShone(20);
        return;
      }
      setShone(0);
      const start = performance.now();
      const tick = (now: number) => {
        const time = Math.min(1, Math.max(0, (now - start) / ROUND_TRIP));
        const part = ease(time);
        const scrub = Math.sin(now / 48) * 0.0032 * Math.min(1, time * 12, (1 - time) * 12);
        place(part + scrub);
        setShone(wide.teeth.filter((t) => t.at <= part).length);
        if (time < 1) frame.current = requestAnimationFrame(tick);
        else if (!aloud) timer.current = window.setTimeout(() => setShone(null), 1200);
      };
      frame.current = requestAnimationFrame(tick);
    },
    [place, wide],
  );

  // One quiet round when the page opens; anything the visitor does ends it.
  useEffect(() => {
    if (!still() && scrollY < 200) timer.current = window.setTimeout(() => brush(false), 1100);
    return () => {
      cancelAnimationFrame(frame.current);
      clearTimeout(timer.current);
    };
  }, [brush]);

  const pick = (i: number) => {
    stop();
    setStep(ALL_TWENTY);
    setFocus(i);
    setPicked(i === picked ? null : i);
  };

  const months = monthsAt(step);
  const states = TEETH.map((tooth) => stateAt(tooth, months));
  const count = (state: (typeof states)[number]) => states.filter((v) => v === state).length;
  const tooth = picked === null ? null : TEETH[picked];
  const summary = [
    [count("here"), "in place"],
    [count("coming"), "coming through"],
    [count("wobbly"), "ready to wobble"],
    [count("hidden"), "still hiding"],
    [count("gone"), "fallen out"],
  ].filter(([n]) => n);

  // Both mouths are in the page, the style sheet shows one of them.
  const middle = (
    <>
      <h1>
        Twenty teeth.
        <br />
        We count them all.
      </h1>
      <div className={s.reading}>
        {tooth ? (
          <>
            <p className={s.nick}>{tooth.nickname}</p>
            <p>
              {tooth.name}, letter {tooth.letter}
            </p>
            <dl>
              <div>
                <dt>Comes at</dt>
                <dd>
                  {tooth.comes[0]} to {tooth.comes[1]} months
                </dd>
              </div>
              <div>
                <dt>Falls at</dt>
                <dd>
                  {tooth.falls[0]} to {tooth.falls[1]} years
                </dd>
              </div>
            </dl>
            <button type="button" className={s.quiet} onClick={() => setPicked(null)}>
              Close
            </button>
          </>
        ) : counting ? (
          <>
            <p className={s.count}>{shone}</p>
            <p>{shone === 20 ? "Twenty shiny teeth. That is all of them." : "Count along."}</p>
            <button type="button" className={s.quiet} onClick={stop}>
              {shone === 20 ? "Done" : "Stop"}
            </button>
          </>
        ) : (
          <>
            <p>
              Children’s dentist in Pepperwell, from the first tooth to age 14. First visit $85.
            </p>
            <div className={s.actions}>
              <a href="#book" className={s.button}>
                Book a visit
              </a>
              <button type="button" className={s.outline} onClick={() => brush(true)}>
                Brush and count
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );

  const shared = { states, shone, picked, focus, onPick: pick };
  return (
    <section className={s.hero} ref={root} aria-label="Twenty milk teeth">
      <Ring mouth={wide} className={s.wide} {...shared}>
        {middle}
      </Ring>
      <Ring mouth={tall} className={s.tall} {...shared}>
        {middle}
      </Ring>
      <p className={s.hidden} role="status">
        {tooth
          ? `${tooth.name}. Comes at ${tooth.comes.join(" to ")} months, falls at ${tooth.falls.join(" to ")} years.`
          : counting && shone === 20
            ? "Twenty shiny teeth."
            : ""}
      </p>

      <div className={s.age}>
        <label htmlFor="age">
          <span>For parents: my child is</span>
          <strong>{ageLabel(months)}</strong>
        </label>
        <div className={s.slide}>
          <input
            id="age"
            type="range"
            min={0}
            max={AGE_STEPS}
            value={step}
            aria-valuetext={`${ageLabel(months)}: usually ${summary.map((v) => v.join(" ")).join(", ")}`}
            style={{ "--at": step / AGE_STEPS } as React.CSSProperties}
            onChange={(event) => {
              stop();
              setPicked(null);
              setStep(+event.target.value);
            }}
          />
          <ol aria-hidden="true">
            {TICKS.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ol>
        </div>
        <p className={s.summary}>
          <span>Usually</span>{" "}
          {summary.map(([n, text]) => (
            <span key={text}>
              <b>{n}</b> {text}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
