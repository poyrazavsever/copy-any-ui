"use client";

import { useReducer, useRef } from "react";
import s from "./eye-clinic.module.css";

/** Six lines for each eye, the biggest first. Sizes are in CSS pixels. */
const SIZES = [44, 32, 24, 18, 15, 13];
const EYES = [
  {
    cover: "left",
    reads: "right",
    lines: [
      "The ferry leaves at nine",
      "Bring a coat and a flask",
      "Gulls nest above the harbour wall",
      "Take the second path, past the gate",
      "The tide turns a little after four",
      "Keep your ticket for the journey home",
    ],
  },
  {
    cover: "right",
    reads: "left",
    lines: [
      "Soup is on the stove",
      "The blue door sticks in rain",
      "Nine boats came in before noon",
      "Somebody left a red glove on the step",
      "The baker opens early on market days",
      "Turn the lamp down when you go to bed",
    ],
  },
];

interface Check {
  phase: "ready" | "reading" | "done";
  eye: number;
  /** Lines read so far with the eye at work. */
  line: number;
  scores: number[];
}
type Action = "go" | "read" | "small" | "again";

const START: Check = { phase: "ready", eye: 0, line: 0, scores: [] };

function next(state: Check, action: Action): Check {
  if (action === "again") return START;
  if (action === "go") return { ...state, phase: "reading", line: 0 };
  const line = action === "read" ? state.line + 1 : state.line;
  if (action === "read" && line < SIZES.length) return { ...state, line };
  const scores = [...state.scores, line];
  return scores.length < EYES.length
    ? { phase: "ready", eye: state.eye + 1, line: 0, scores }
    : { phase: "done", eye: state.eye, line, scores };
}

function verdict([right, left]: number[]) {
  if (Math.abs(right - left) >= 2)
    return "One eye got further than the other. It may only be the light, but it is worth telling us about.";
  if (Math.min(right, left) <= 3)
    return "The small lines were hard work today. If that is new for you, have your eyes tested.";
  return "The small lines gave you no trouble today. Some eye conditions blur nothing at first, so still come when your test is due.";
}

export function LightCheck() {
  const [check, send] = useReducer(next, START);
  const main = useRef<HTMLButtonElement>(null);
  const eye = EYES[check.eye];
  const reading = check.phase === "reading";

  return (
    <div className={s.check}>
      <div className={s.sheet} aria-live="polite">
        {check.phase === "ready" && (
          <p className={s.cue}>
            {check.eye === 0
              ? "Hold the screen at arm’s length. Wear what you usually read with. Now cover your left eye."
              : "Now swap hands and cover your right eye."}
          </p>
        )}
        {reading && (
          <p className={s.line} style={{ fontSize: `${SIZES[check.line]}px` }}>
            {eye.lines[check.line]}
          </p>
        )}
        {check.phase === "done" && (
          <div className={s.result}>
            <p>{verdict(check.scores)}</p>
            <dl>
              {EYES.map((entry, index) => (
                <div key={entry.reads}>
                  <dt>{entry.reads === "right" ? "Right eye" : "Left eye"}</dt>
                  <dd>
                    {check.scores[index]} of {SIZES.length} lines
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
      <div className={s.checkBar}>
        <button
          ref={main}
          type="button"
          className={s.button}
          onClick={() => send(reading ? "read" : check.phase === "done" ? "again" : "go")}
        >
          {reading
            ? "I can read it"
            : check.phase === "done"
              ? "Start again"
              : "Show the first line"}
        </button>
        {reading && (
          <button
            type="button"
            className={s.plain}
            onClick={() => {
              send("small");
              main.current?.focus({ preventScroll: true });
            }}
          >
            Too small for me
          </button>
        )}
        {reading && (
          <p>
            Line {check.line + 1} of {SIZES.length}, {eye.reads} eye
          </p>
        )}
      </div>
    </div>
  );
}
