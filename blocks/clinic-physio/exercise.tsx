"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import s from "./clinic-physio.module.css";
import { outline, sitPose, solve, VIEW } from "./rig";

const smooth = (t: number) => t * t * (3 - 2 * t);

/** One round in seconds: stand, three seconds down, touch the seat, up. */
const STAND = 0.8;
const DOWN = STAND + 3;
const TOUCH = DOWN + 0.4;
const ROUND = TOUCH + 1.6;

function at(time: number): { depth: number; cue: string } {
  if (time < STAND) return { depth: 0, cue: "Stand tall" };
  if (time < DOWN) {
    const t = (time - STAND) / 3;
    return { depth: smooth(t), cue: `Down, ${Math.min(3, Math.floor(t * 3) + 1)}` };
  }
  if (time < TOUCH) return { depth: 1, cue: "Touch the seat" };
  return { depth: 1 - smooth((time - TOUCH) / 1.6), cue: "Up" };
}

/** The still frame: half-way down, where the exercise explains itself. */
const START = STAND + 1.75;
const STILL = outline(solve(sitPose(at(START).depth)).limbs);

export function Exercise() {
  const [playing, setPlaying] = useState(false);
  const [cue, setCue] = useState(at(START).cue);
  const path = useRef<SVGPathElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const clock = useRef(START);

  useEffect(() => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(true);
  }, []);

  useEffect(() => {
    if (!playing || !stage.current) return;
    let frame = 0;
    let last = 0;
    let visible = false;
    const step = (time: number) => {
      if (last) clock.current = (clock.current + Math.min(0.05, (time - last) / 1000)) % ROUND;
      last = time;
      const { depth, cue: words } = at(clock.current);
      path.current?.setAttribute("d", outline(solve(sitPose(depth)).limbs));
      setCue(words);
      frame = requestAnimationFrame(step);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && !document.hidden) frame = requestAnimationFrame(step);
    };
    const watch = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      sync();
    });
    watch.observe(stage.current);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [playing]);

  return (
    <section className={s.exercise} aria-labelledby="exercise-title">
      <div className={s.move} ref={stage}>
        <svg
          viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
          role="img"
          aria-label="A figure slowly sits down until it touches a chair, arms forward, and stands up again"
        >
          <path
            className={s.chair}
            d="M10 368V700M10 550H120V700"
            fill="none"
            strokeWidth="14"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path ref={path} className={s.mover} d={STILL} fillRule="evenodd" />
        </svg>
        <div className={s.moveBar}>
          <button type="button" onClick={() => setPlaying(!playing)}>
            {playing ? (
              <Pause size={18} fill="currentColor" strokeWidth={0} aria-hidden="true" />
            ) : (
              <Play size={18} fill="currentColor" strokeWidth={0} aria-hidden="true" />
            )}
            {playing ? "Pause" : "Play"}
          </button>
          <span aria-hidden="true">{cue}</span>
        </div>
      </div>
      <div className={s.how}>
        <h2 id="exercise-title">This week, sit down slowly</h2>
        <p>
          It trains the thighs and hips you use on every staircase, and a kitchen chair is all you
          need.
        </p>
        <ol>
          <li>Put the chair against a wall. Stand in front of it, feet as wide as your hips.</li>
          <li>Reach forward and lower yourself while you count to three.</li>
          <li>Touch the seat, then push the floor away and stand up.</li>
        </ol>
        <p>
          <b>Eight times, a minute of rest, eight times more.</b> Tired legs are fine. Stop if it
          hurts, and ask us or your doctor first if you have had a recent operation or a fall.
        </p>
      </div>
    </section>
  );
}
