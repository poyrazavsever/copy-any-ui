"use client";

import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import { type Choice, type Line, lineAt, lineText, PUZZLES, pounds, SINGLE } from "./maths";
import { Seesaw } from "./seesaw";
import { writeLine } from "./strokes";
import s from "./tutor-maths.module.css";
import { Written } from "./written";

const PLACES = ["first", "second", "third"];

export function Hero() {
  const [which, setWhich] = useState(0);
  const [count, setCount] = useState(0); // right choices so far
  const [writing, setWriting] = useState(false);
  const [missed, setMissed] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [pans, setPans] = useState<Line>(PUZZLES[0].first);
  const timers = useRef<number[]>([]);
  const paper = useRef<HTMLDivElement>(null);
  const again = useRef<HTMLButtonElement>(null);
  const picked = useRef(false);

  const puzzle = PUZZLES[which];
  const solved = count === puzzle.steps.length && !writing;
  // The old choices stay in place until the pen has finished.
  const step = puzzle.steps[writing ? count - 1 : Math.min(count, puzzle.steps.length - 1)];

  const stop = useCallback(() => {
    for (const t of timers.current) clearTimeout(t);
    timers.current = [];
  }, []);
  useEffect(() => stop, [stop]);

  useEffect(() => {
    // Keep keyboard users where they were when the choices make way for the result.
    if (solved && picked.current) again.current?.focus({ preventScroll: true });
  }, [solved]);

  const settle = () => {
    stop();
    setPans(lineAt(puzzle, count));
    setWriting(false);
  };

  const showPaper = () => {
    const box = paper.current?.getBoundingClientRect();
    if (!box || box.top >= 64) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    scrollBy({ top: box.top - 76, behavior: still ? "auto" : "smooth" });
  };

  const pick = ({ line, hint }: Choice) => {
    if (writing) {
      settle();
      return;
    }
    showPaper();
    if (hint) {
      setMissed((m) => (m.includes(lineText(line)) ? m : [...m, lineText(line)]));
      setMessage(hint);
      setPans(line);
      return;
    }
    picked.current = true;
    const before = lineAt(puzzle, count);
    setCount(count + 1);
    setMissed([]);
    setMessage(step.did);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPans(line);
      return;
    }
    // The left side is written and changes first, so the balance tips; the right side levels it.
    const { equalsAt, total } = writeLine(lineText(line));
    setWriting(true);
    setPans({ left: line.left, right: before.right });
    timers.current = [
      window.setTimeout(() => setPans(line), equalsAt + 160),
      window.setTimeout(() => setWriting(false), total + 80),
    ];
  };

  const start = (index: number) => {
    stop();
    picked.current = false;
    setWhich(index);
    setCount(0);
    setWriting(false);
    setMissed([]);
    setMessage("");
    setPans(PUZZLES[index].first);
    showPaper();
  };

  const lines = PLACES.slice(0, count).map((place, i) => ({
    place,
    text: lineText(lineAt(puzzle, i + 1)),
  }));
  const marked = Math.min(writing ? count : count + 1, puzzle.steps.length);

  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <h1 id="hero-title">Show your working</h1>
      <p className={s.intro}>
        Private maths lessons for ages 11 to 18, at your home in Upper Fenby or online.{" "}
        {pounds(SINGLE)} an hour. <a href="#slots">See the free hours</a>
      </p>

      <div className={s.paper} ref={paper}>
        <div className={s.lines}>
          <span
            aria-hidden="true"
            className={s.marker}
            style={{ "--row": marked } as CSSProperties}
          />
          <ol key={which} aria-label="The working so far">
            <li>
              <Written text={lineText(puzzle.first)} writing={false} />
            </li>
            {lines.map(({ place, text }, i) => (
              <li key={place}>
                <Written text={text} writing={writing && i === count - 1} />
              </li>
            ))}
          </ol>
        </div>
        <Seesaw line={pans} x={puzzle.x} />
      </div>

      <div className={s.choose}>
        <div className={s.say}>
          <h2>{solved ? `x is ${puzzle.x}` : "Which line comes next?"}</h2>
          <p role="status">
            {solved
              ? puzzle.check
              : message || "Pick one. A wrong pick costs nothing, you get a hint."}
          </p>
        </div>
        {solved ? (
          <div className={s.next}>
            <button
              ref={again}
              type="button"
              className={s.button}
              onClick={() => start((which + 1) % PUZZLES.length)}
            >
              {which === 0 ? "Try one with brackets" : "Back to the first one"}
            </button>
            <button type="button" className={s.quiet} onClick={() => start(which)}>
              Do it again
            </button>
          </div>
        ) : (
          <ul className={s.choices} data-busy={writing || undefined}>
            {step.choices.map((choice, i) => {
              const text = lineText(choice.line);
              const wrong = missed.includes(text);
              return (
                <li key={PLACES[i]}>
                  <button
                    type="button"
                    data-wrong={wrong || undefined}
                    data-right={(writing && !choice.hint) || undefined}
                    onClick={() => pick(choice)}
                  >
                    {text}
                    {wrong && <span className={s.hidden}>, not this one</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
