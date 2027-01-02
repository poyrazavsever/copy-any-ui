"use client";

import { RotateCcw, Undo2 } from "lucide-react";
import { useState } from "react";
import s from "./bowling-alley.module.css";
import { type Frame, nextBall, readGame } from "./scoring";

const START = [7, 3, 10, 4, 5];
const PINS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

function explain(frame: Frame, number: number) {
  if (frame.rolls.length === 0) return `Frame ${number} has not been bowled yet.`;
  if (number === 10) {
    if (frame.points === null)
      return "The last frame. A strike or a spare here earns a third ball.";
    return `The last frame simply adds up: ${frame.rolls.join(" + ")} = ${frame.points}.`;
  }
  if (frame.kind === "unfinished") return `${frame.rolls[0]} down with the first ball, one to go.`;
  if (frame.kind === "open") {
    return `Two balls and pins left over: ${frame.rolls.join(" + ")} = ${frame.points}. No bonus.`;
  }
  const name = frame.kind === "strike" ? "A strike" : "A spare";
  const rule =
    frame.kind === "strike"
      ? "is ten plus whatever your next two balls knock down"
      : "is ten plus whatever your next ball knocks down";
  if (frame.points === null) return `${name} ${rule}. So it waits.`;
  return `${name} ${rule}: 10 + ${frame.bonus.join(" + ")} = ${frame.points}.`;
}

export function ScoreCard() {
  const [rolls, setRolls] = useState<number[]>(START);
  const [chosen, setChosen] = useState<number | null>(1);
  const frames = readGame(rolls);
  const next = nextBall(rolls);
  const played = frames.reduce((last, frame, i) => (frame.rolls.length > 0 ? i + 1 : last), 1);
  const open = chosen ?? played;
  const score = frames.reduce((best, frame) => frame.total ?? best, 0);

  const add = (pins: number) => {
    if (!next || pins > next.up) return;
    setRolls([...rolls, pins]);
    setChosen(null);
  };
  const isSpare = (pins: number) =>
    next !== null && pins === next.up && (next.up < 10 || (next.ball === 2 && next.frame < 10));
  const startsFresh = next !== null && next.up === 10 && !isSpare(10);

  return (
    <section className={s.scoring} id="scoring" aria-labelledby="scoring-title">
      <div className={s.scoringHead}>
        <h2 id="scoring-title">Ten frames, and why a strike is worth the wait</h2>
        <p className={s.lead}>
          Two balls a frame, a point a pin. The screens do the sums for you, but try it here once
          and you will know who is really winning.
        </p>
      </div>

      <ol className={s.card}>
        {frames.map((frame, i) => {
          const number = i + 1;
          return (
            <li key={number} data-last={number === 10}>
              <button
                type="button"
                aria-pressed={open === number}
                data-next={next?.frame === number}
                aria-label={`Frame ${number}: ${frame.rolls.length ? frame.rolls.join(", ") : "empty"}${frame.total === null ? "" : `, total ${frame.total}`}`}
                onClick={() => setChosen(number)}
              >
                <span className={s.frameNo}>{number}</span>
                <span className={s.marks}>
                  {(number === 10 ? [0, 1, 2] : [0, 1]).map((ball) => (
                    <b key={ball}>{frame.marks[ball] ?? ""}</b>
                  ))}
                </span>
                <span className={s.frameTotal}>{frame.total ?? ""}</span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className={s.pad}>
        <p className={s.why} role="status">
          {explain(frames[open - 1], open)}
        </p>
        <div>
          <p className={s.padTitle}>
            {next
              ? `Frame ${next.frame}, ball ${next.ball}. How many fell?`
              : `Game over: ${score} points${score === 300 ? ", a perfect game" : ""}.`}
          </p>
          <div className={s.keys}>
            {PINS.map((pins) => (
              <button
                key={pins}
                type="button"
                aria-disabled={!next || pins > next.up}
                onClick={() => add(pins)}
              >
                {pins}
              </button>
            ))}
          </div>
          <div className={s.padTools}>
            <button
              type="button"
              className={s.button}
              aria-disabled={!next}
              onClick={() => next && add(next.up)}
            >
              {next ? (startsFresh ? "Strike" : "Spare") : "Done"}
            </button>
            <button
              type="button"
              className={s.plain}
              aria-disabled={rolls.length === 0}
              onClick={() => {
                setRolls(rolls.slice(0, -1));
                setChosen(null);
              }}
            >
              <Undo2 size={18} aria-hidden="true" /> Take back
            </button>
            <button
              type="button"
              className={s.plain}
              onClick={() => {
                setRolls([]);
                setChosen(null);
              }}
            >
              <RotateCcw size={18} aria-hidden="true" /> New game
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
