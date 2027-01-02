"use client";

import { ChevronDown, Pause, Play, RotateCcw } from "lucide-react";
import { type CSSProperties, type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import s from "./first-call.module.css";
import { HouseView, type Painter } from "./house-view";
import {
  day,
  dayAndYear,
  ENDS,
  FIRST_CHOICE,
  firstMonday,
  fridayOf,
  MONTHS,
  mondayAfter,
  monthMarks,
  monthName,
  STEPS,
  TOTAL,
} from "./plan";
import { useBuild } from "./use-build";

/** The page opens on the raised frame and finishes the house once it is seen. */
const OPENING = ENDS[2];

export function Build() {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const picture = useRef<HTMLDivElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const house = useRef<Painter>(null);
  const touched = useRef(false);
  const [choice, setChoice] = useState(FIRST_CHOICE);
  const start = firstMonday(MONTHS[choice]);

  const build = useBuild(OPENING, (week, mode) => {
    house.current?.paint(week);
    // While the thumb is held it stays under the finger and the house follows it.
    if (slider.current && mode !== "scrub") slider.current.value = String(week);
    root.current?.style.setProperty("--week", week.toFixed(3));
  });
  const { week, step, playing, still } = build;

  const finish = useRef(build.finish);
  useEffect(() => {
    finish.current = build.finish;
  });
  useEffect(() => {
    const el = picture.current;
    if (!el) return;
    let wait = 0;
    const seen = new IntersectionObserver(
      ([entry]) => {
        clearTimeout(wait);
        if (!entry.isIntersecting) return;
        wait = window.setTimeout(() => {
          seen.disconnect();
          if (!touched.current) finish.current();
        }, 900);
      },
      { threshold: 0.55 },
    );
    seen.observe(el);
    return () => {
      clearTimeout(wait);
      seen.disconnect();
    };
  }, []);

  const byHand = (action: () => void) => {
    touched.current = true;
    action();
  };

  const onKey = (event: KeyboardEvent) => {
    const to = {
      ArrowRight: week + 1,
      ArrowUp: week + 1,
      ArrowLeft: week - 1,
      ArrowDown: week - 1,
      PageUp: ENDS.find((end) => end > week) ?? TOTAL,
      PageDown: [...ENDS].reverse().find((end) => end < week) ?? 0,
      Home: 0,
      End: TOTAL,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    const goal = Math.min(TOTAL, Math.max(0, to));
    if (slider.current) slider.current.value = String(goal);
    byHand(() => build.scrub(goal));
  };

  const done = week === TOTAL && !playing;
  const Icon = playing ? Pause : done ? RotateCcw : Play;

  return (
    <div ref={root} className={s.build} style={{ "--week": OPENING } as CSSProperties}>
      <div className={s.stage}>
        <div ref={picture} className={s.picture}>
          <HouseView ref={house} week={OPENING} />
        </div>
        <div className={s.line}>
          <button
            type="button"
            className={s.play}
            onClick={() => byHand(build.toggle)}
            aria-label={
              still
                ? "Show the next step"
                : playing
                  ? "Pause"
                  : done
                    ? "Build it again from the start"
                    : "Play from here"
            }
          >
            <Icon aria-hidden="true" size={20} strokeWidth={2.25} />
          </button>
          <div className={s.track}>
            <div className={s.bars} aria-hidden="true">
              {STEPS.map((item, i) => (
                <i
                  key={item.id}
                  style={{ "--from": ENDS[i] - item.weeks, "--weeks": item.weeks } as CSSProperties}
                />
              ))}
            </div>
            <input
              ref={slider}
              type="range"
              min={0}
              max={TOTAL}
              step={0.01}
              defaultValue={OPENING}
              aria-label="Week of the build"
              aria-valuetext={`Week ${week} of ${TOTAL}, ${STEPS[step].name}`}
              onKeyDown={onKey}
              onChange={(event) => {
                const to = Number(event.currentTarget.value);
                byHand(() => build.scrub(to));
              }}
            />
            <div className={s.months} aria-hidden="true">
              {monthMarks(start).map((mark) => (
                <span key={mark.name} style={{ left: `${mark.at * 100}%` }}>
                  {mark.name}
                </span>
              ))}
            </div>
          </div>
          <p className={s.week} aria-hidden="true">
            Week <b>{week}</b>
          </p>
        </div>
      </div>

      <div className={s.plan}>
        <ol className={s.steps}>
          {STEPS.map((item, i) => {
            const from = ENDS[i] - item.weeks;
            return (
              <li
                key={item.id}
                className={s.step}
                data-open={step === i || undefined}
                style={{ "--from": from, "--weeks": item.weeks } as CSSProperties}
              >
                <h3>
                  <button
                    type="button"
                    aria-expanded={step === i}
                    aria-controls={`${id}-${item.id}`}
                    onClick={() => byHand(() => build.pick(i))}
                  >
                    <span>{item.name}</span>
                    <span className={s.weeks}>{item.weeks} weeks</span>
                  </button>
                </h3>
                <div className={s.more} id={`${id}-${item.id}`}>
                  <div>
                    <p>{item.text}</p>
                    <p className={s.dates}>
                      {day(mondayAfter(start, from))} to {day(fridayOf(start, ENDS[i]))}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        <div className={s.when}>
          <p>
            <label htmlFor={`${id}-month`}>If we start in</label>
            <span className={s.select}>
              <select
                id={`${id}-month`}
                value={choice}
                onChange={(event) => setChoice(Number(event.target.value))}
              >
                {MONTHS.map((month, i) => (
                  <option key={monthName(month)} value={i}>
                    {monthName(month)}
                  </option>
                ))}
              </select>
              <ChevronDown aria-hidden="true" size={18} strokeWidth={2.25} />
            </span>
          </p>
          <p>
            <span>the keys are yours on</span>
            <output htmlFor={`${id}-month`}>Friday {dayAndYear(fridayOf(start, TOTAL))}</output>
          </p>
        </div>
        <p className={s.note}>
          Counted for a plot that already has planning permission. Hard frost or the Christmas break
          can add a week or two.
        </p>
      </div>
    </div>
  );
}
