"use client";

import { useState } from "react";
import { LEVELS, type Level as LevelId } from "./lessons";
import s from "./riding-school.module.css";
import { showWeek, useSchool } from "./school-context";

const QUESTIONS = [
  {
    id: "sat",
    ask: "How often have you sat on a horse?",
    answers: ["Never", "A few times", "Most weeks"],
  },
  {
    id: "trot",
    ask: "Can you rise to the trot?",
    answers: ["Not yet", "With some help", "On my own"],
  },
  {
    id: "canter",
    ask: "And the canter?",
    answers: ["Not yet", "Once or twice", "In balance, both ways"],
  },
];

/** The lowest honest answer decides. */
export function levelFor([sat, trot, canter]: number[]): LevelId {
  if (sat === 0 || trot === 0) return "first";
  if (trot === 1) return "trot";
  return canter === 2 && sat === 2 ? "hill" : "canter";
}

export function Level() {
  const [answers, setAnswers] = useState([0, 0, 0]);
  const { setFilter } = useSchool();
  const id = levelFor(answers);
  const level = LEVELS[id];
  return (
    <div className={s.level}>
      <div className={s.questions}>
        {QUESTIONS.map((q, row) => (
          <fieldset key={q.id}>
            <legend>{q.ask}</legend>
            <div>
              {q.answers.map((answer, i) => (
                <label key={answer}>
                  <input
                    type="radio"
                    name={q.id}
                    checked={answers[row] === i}
                    onChange={() => setAnswers(answers.map((v, at) => (at === row ? i : v)))}
                  />
                  <span>{answer}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      <div className={s.result} aria-live="polite">
        <p>You start with</p>
        <h3>{level.name}</h3>
        <p>
          {level.line} You would probably ride <b>{level.horse}</b>.
        </p>
        <p>{level.next}</p>
        <button
          type="button"
          className={s.button}
          onClick={() => {
            setFilter(id);
            showWeek();
          }}
        >
          See the times
        </button>
      </div>
    </div>
  );
}
