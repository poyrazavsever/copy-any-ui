"use client";

import { type CSSProperties, useState } from "react";
import s from "./optician-frames.module.css";

/** How far off sharp the row is, and how far each lens moves it. Always picking the clearer one ends at 0. */
const START = 6;
const ROUNDS = [
  { word: "KAZOO", one: -3, two: 3 },
  { word: "MANGO", one: 2, two: -2 },
  { word: "PLUMS", one: 1, two: -1 },
  { word: "ZEBRA", one: -0.5, two: 0.5 },
];
type Side = "one" | "two";

export function OneOrTwo() {
  const [round, setRound] = useState(0);
  const [off, setOff] = useState(START);
  const [side, setSide] = useState<Side>("one");
  const done = round === ROUNDS.length;
  const now = ROUNDS[round];
  const through = (x: Side) => Math.abs(off + (now?.[x] ?? 0));
  const blur = done ? off : through(side);
  const sharp = done && off === 0;

  function answer(pick: Side | "same") {
    const next = pick === "same" ? off : through(pick);
    // In the last round both lenses are equally close, so any answer is as good as sharp.
    setOff(round === ROUNDS.length - 1 && next <= 0.5 ? 0 : next);
    setRound(round + 1);
    setSide("one");
  }
  function restart() {
    setRound(0);
    setOff(START);
    setSide("one");
  }

  const other = through(side === "one" ? "two" : "one");
  const compared =
    blur === other ? "about as clear as the other" : blur < other ? "clearer" : "more blurred";

  return (
    <section className={s.sharp} aria-labelledby="sharp-title">
      <h2 id="sharp-title">Better one, or two?</h2>
      <p className={s.sharpWord} style={{ "--blur": blur } as CSSProperties} aria-hidden="true">
        {done ? (sharp ? "HELLO" : "NEARLY") : now.word}
      </p>
      {done ? (
        <div className={s.sharpEnd} role="status">
          <p>
            {sharp
              ? "There you are. The real one works the same way, with a person and proper lenses."
              : "Still soft. Nobody is marking you, so have another go."}
          </p>
          <button type="button" className={s.buttonLight} onClick={restart}>
            Start again
          </button>
        </div>
      ) : (
        <div className={s.sharpAsk}>
          <fieldset className={s.flip}>
            <legend className={s.hidden}>Look through lens</legend>
            {(["one", "two"] as const).map((x) => (
              <label key={x}>
                <input
                  type="radio"
                  name="lens-flip"
                  checked={side === x}
                  onChange={() => setSide(x)}
                />
                <span>{x === "one" ? "1" : "2"}</span>
              </label>
            ))}
          </fieldset>
          <div className={s.answers}>
            <p>
              Look through both, then say which is clearer. Round {round + 1} of {ROUNDS.length}.
            </p>
            <p className={s.hidden} aria-live="polite">
              Through lens {side} the row is {compared}.
            </p>
            <div>
              <button type="button" className={s.buttonLight} onClick={() => answer("one")}>
                One
              </button>
              <button type="button" className={s.buttonLight} onClick={() => answer("two")}>
                Two
              </button>
              <button type="button" className={s.buttonLight} onClick={() => answer("same")}>
                About the same
              </button>
            </div>
          </div>
        </div>
      )}
      <p className={s.sharpNote}>
        This is a game with a blur filter, not an eye test. It says nothing about your eyes.
      </p>
    </section>
  );
}
