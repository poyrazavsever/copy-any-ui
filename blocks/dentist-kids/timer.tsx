"use client";

import { useEffect, useRef, useState } from "react";
import s from "./dentist-kids.module.css";
import type { Mouth } from "./geometry";
import { placeBrush, Ring } from "./ring";

const TOTAL = 120;
const QUARTERS = ["Top right", "Top left", "Bottom left", "Bottom right"];

export function Timer({ mouth }: { mouth: Mouth }) {
  const root = useRef<HTMLDivElement>(null);
  const spent = useRef(0);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const brush = root.current?.querySelector("[data-brush]");
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const begin = performance.now() - spent.current * 1000;
    let frame = 0;
    const tick = (now: number) => {
      const time = Math.min(TOTAL, Math.max(0, (now - begin) / 1000));
      spent.current = time;
      setSeconds(Math.floor(time));
      // Six seconds a tooth: the brush scrubs on one, then hops to the next.
      const i = Math.min(19, Math.floor(time / 6));
      const into = time - i * 6;
      const hop = i === 0 ? 1 : Math.min(1, into / 0.5);
      const from = mouth.teeth[Math.max(0, i - 1)].at;
      const scrub = calm ? 0 : Math.sin(now / 110) * 0.006;
      placeBrush(
        brush,
        mouth,
        time === TOTAL ? 1 : from + (mouth.teeth[i].at - from) * hop * hop * (3 - 2 * hop) + scrub,
      );
      if (time < TOTAL) frame = requestAnimationFrame(tick);
      else setRunning(false);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, mouth]);

  const reset = () => {
    spent.current = 0;
    setSeconds(0);
    setRunning(false);
    placeBrush(root.current?.querySelector("[data-brush]"), mouth, 0);
  };

  const done = seconds >= TOTAL;
  const left = TOTAL - seconds;
  const quarter = Math.min(3, Math.floor(seconds / 30));
  const started = seconds > 0 || running;

  return (
    <div className={s.timer} ref={root}>
      <Ring mouth={mouth} className={s.round} shone={started ? Math.floor(seconds / 6) : 0}>
        <p className={s.clock} role="timer" aria-label={`${left} seconds left`}>
          {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
        </p>
        <button
          type="button"
          className={s.button}
          onClick={() => {
            if (done) reset();
            setRunning(!running);
          }}
        >
          {running ? "Pause" : done ? "Once more" : started ? "Go on" : "Start brushing"}
        </button>
      </Ring>

      <div className={s.timerText}>
        <h2>Two minutes is four corners</h2>
        <ol className={s.quarters}>
          {QUARTERS.map((name, i) => {
            const part = Math.max(0, Math.min(1, (seconds - i * 30) / 30));
            return (
              <li key={name} aria-current={started && !done && i === quarter ? "step" : undefined}>
                <span>{name}</span>
                <span>{part === 1 ? "Done" : `${30 - Math.floor(part * 30)} s`}</span>
                <i style={{ transform: `scaleX(${part})` }} />
              </li>
            );
          })}
        </ol>
        <p className={s.hidden} role="status">
          {done ? "Two minutes. All done, spit." : running ? QUARTERS[quarter] : ""}
        </p>
        <button type="button" className={s.quiet} onClick={reset} disabled={!started}>
          Start over
        </button>
        <p>
          Twice a day, with fluoride toothpaste: a smear the size of a grain of rice until three, a
          pea from three to six. Most children need a grown-up’s hand on the brush until seven or
          eight.
        </p>
      </div>
    </div>
  );
}
