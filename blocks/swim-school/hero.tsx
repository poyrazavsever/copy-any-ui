"use client";

import { ArrowRight, Pause, Play, RotateCcw } from "lucide-react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import {
  clock,
  dayOf,
  freeGroups,
  groupLevel,
  LEVELS,
  type LevelId,
  levelName,
  places,
  QUESTIONS,
} from "./school";
import { Jump, useAwake, useSchool } from "./state";
import s from "./swim-school.module.css";
import { Swimmer, Wave } from "./swimmers";

const STATION = 240;
const SURFACE = 92;
/** Pool floor under each swimmer, as a share of the drawing's height. */
const FLOOR = [0.617, 0.675, 0.765, 0.85, 0.935, 0.985];

export function Lane() {
  const { level, setLevel, step } = useSchool();
  const scroller = useRef<HTMLDivElement>(null);
  const awake = useAwake(scroller);
  const [stopped, setStopped] = useState(false);
  const asked = level ?? (step > 0 ? ((step + 1) as LevelId) : null);

  // On a phone the lane is wider than the screen: keep the swimmer in question in view.
  useEffect(() => {
    const box = scroller.current;
    if (!box || box.scrollWidth <= box.clientWidth) return;
    const middle = ((asked ?? 1) - 0.5) * (box.scrollWidth / LEVELS.length);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.scrollTo({ left: middle - box.clientWidth / 2, behavior: calm ? "auto" : "smooth" });
  }, [asked]);

  return (
    <div className={s.lane} data-run={awake && !stopped} data-chosen={asked !== null}>
      <div className={s.laneScroll} ref={scroller}>
        <div className={s.laneInner}>
          <svg viewBox="0 0 1440 362" aria-hidden="true">
            <defs>
              <linearGradient id="swim-water" x1="0" y1="0" x2="1" y2="0.35">
                <stop offset="0" stopColor="#5fdbe6" />
                <stop offset="1" stopColor="#12a9c4" />
              </linearGradient>
              <clipPath id="swim-basin">
                <path d="M0 0H1440V356H1270C1170 356 420 222 230 222H0Z" />
              </clipPath>
            </defs>
            <g clipPath="url(#swim-basin)">
              <g transform={`translate(0 ${SURFACE - 5})`} fill="#a9eaf0">
                <g className={s.waveBack}>
                  <Wave width={1440} depth={300} high={9} />
                </g>
              </g>
              <g transform={`translate(0 ${SURFACE})`} fill="url(#swim-water)">
                <g className={s.waveFront}>
                  <Wave width={1440} depth={300} />
                </g>
              </g>
            </g>
            {LEVELS.map(({ id }) => (
              <g
                key={id}
                className={s.station}
                data-on={asked === id}
                transform={`translate(${(id - 0.5) * STATION} ${SURFACE + 3})`}
              >
                <g transform={id === 1 || id === 6 ? undefined : "scale(0.86)"}>
                  <Swimmer level={id} />
                </g>
              </g>
            ))}
            <g clipPath="url(#swim-basin)" opacity="0.2">
              <g transform={`translate(0 ${SURFACE})`} fill="#3ccbdc">
                <g className={s.waveFront}>
                  <Wave width={1440} depth={300} />
                </g>
              </g>
            </g>
            <path
              d="M0 222H230C420 222 1170 356 1270 356H1440"
              fill="none"
              stroke="#0b2550"
              strokeWidth="5"
            />
          </svg>
          <ol className={s.stations}>
            {LEVELS.map((item, i) => (
              <li key={item.id}>
                <button
                  type="button"
                  aria-pressed={level === item.id}
                  data-on={asked === item.id}
                  onClick={() => setLevel(item.id)}
                  style={{ "--floor": FLOOR[i] } as CSSProperties}
                >
                  <span className={s.stationText}>
                    <b>{item.id}</b>
                    <span>
                      <strong>{item.name}</strong>
                      <small>{item.does}</small>
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <button
        type="button"
        className={s.pause}
        aria-label={stopped ? "Let them swim" : "Pause the swimmers"}
        onClick={() => setStopped(!stopped)}
      >
        {stopped ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}
      </button>
    </div>
  );
}

export function Finder() {
  const { who, setWho, step, setStep, level, setLevel, setChoice } = useSchool();
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const question = QUESTIONS[step];
  const fit = level ? groupLevel(who, level) : null;
  const groups = fit ? freeGroups(fit) : [];

  // biome-ignore lint/correctness/useExhaustiveDependencies: focus follows each new question or result
  useEffect(() => {
    if (moved.current) heading.current?.focus({ preventScroll: true });
    moved.current = false;
  }, [step, level]);

  const answer = (to: LevelId | "next") => {
    moved.current = true;
    if (to === "next") setStep(step + 1);
    else setLevel(to);
  };
  const restart = () => {
    moved.current = true;
    setLevel(null);
    setStep(0);
  };

  return (
    <section className={s.finder} id="find" aria-labelledby="find-title">
      <fieldset className={s.who}>
        <legend className={s.hidden}>Who is learning?</legend>
        {(["child", "me"] as const).map((id) => (
          <label key={id}>
            <input type="radio" name="swim-who" checked={who === id} onChange={() => setWho(id)} />
            <span>{id === "child" ? "My child" : "Me"}</span>
          </label>
        ))}
      </fieldset>

      {level && fit ? (
        <div className={s.result} key={`level-${level}`}>
          <h2 id="find-title" ref={heading} tabIndex={-1}>
            Level {level}, {LEVELS[level - 1].name}
          </h2>
          <p>{LEVELS[level - 1][who]}</p>
          <ul aria-label={`Next free groups, ${levelName(fit)}`}>
            {groups.map((g) => (
              <li key={g.id}>
                <Jump to="#book" onJump={() => setChoice(g.id)}>
                  <b>
                    {dayOf(g.day).short} {clock(g.start)}
                  </b>
                  <span>
                    {places(g.free)}
                    <span className={s.from}> from {dayOf(g.day).first}</span>
                  </span>
                  <ArrowRight size={18} aria-hidden="true" />
                  <span className={s.hidden}>Book this group</span>
                </Jump>
              </li>
            ))}
          </ul>
          <button type="button" className={s.quiet} onClick={restart}>
            <RotateCcw size={16} aria-hidden="true" />
            Ask me again
          </button>
        </div>
      ) : (
        <div className={s.question} key={`step-${step}`}>
          <h2 id="find-title" ref={heading} tabIndex={-1}>
            {question[who]}
          </h2>
          <div className={s.answers} data-many={question.answers.length > 2}>
            {question.answers.map((a) => (
              <button key={a.label} type="button" onClick={() => answer(a.to)}>
                {a.label}
              </button>
            ))}
          </div>
          <div className={s.progress}>
            <span>Question {step + 1} of 4</span>
            {step > 0 && (
              <button
                type="button"
                className={s.quiet}
                onClick={() => {
                  moved.current = true;
                  setStep(step - 1);
                }}
              >
                Back
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
