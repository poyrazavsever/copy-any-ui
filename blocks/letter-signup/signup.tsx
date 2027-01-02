"use client";

import { ArrowRight } from "lucide-react";
import { useRef, useState } from "react";
import { Envelope } from "./envelope";
import { Form, type Reader } from "./form";
import s from "./letter-signup.module.css";
import { LETTERS } from "./letters";
import { INSIDE, OPEN, SEALED } from "./pose";
import { useStory } from "./use-story";

const isStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Signup() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const play = useStory(stage);
  const [picked, setPicked] = useState<number | null>(0);
  const [shown, setShown] = useState(0);
  const [reader, setReader] = useState<Reader | null>(null);
  const [name, setName] = useState("");

  const bringIntoView = () => {
    stage.current?.scrollIntoView({ block: "nearest", behavior: isStill() ? "auto" : "smooth" });
  };

  /** In one column the words and the envelope have to share the screen. */
  const showResult = () => {
    const words = section.current?.querySelector("[role=status]");
    const stacked =
      words &&
      stage.current &&
      stage.current.getBoundingClientRect().top > words.getBoundingClientRect().bottom;
    if (!stacked) return bringIntoView();
    words.scrollIntoView({ block: "start", behavior: isStill() ? "auto" : "smooth" });
  };

  const pick = (index: number) => {
    bringIntoView();
    if (index === picked) return;
    setPicked(index);
    play([
      { to: INSIDE, speed: 1.9, after: () => setShown(index) },
      { to: OPEN, speed: 1.25 },
    ]);
  };

  const seal = (next: Reader) => {
    setReader(next);
    setName(next.name);
    setPicked(null);
    play([{ to: SEALED, speed: 1.15 }]);
    // The form has just become shorter, so look for the envelope after the page has settled.
    requestAnimationFrame(showResult);
  };

  const reopen = () => {
    setReader(null);
    setPicked(shown);
    play([{ to: OPEN, speed: 1.4 }]);
  };

  return (
    <section ref={section} className={s.section} aria-labelledby="letter-signup-title">
      <div className={s.words}>
        <h2 id="letter-signup-title">A slow letter, every Sunday</h2>
        <p className={s.intro}>
          One dish that mostly cooks itself, from Nadira’s kitchen to yours. Read one before you
          give your address.
        </p>
        <Form reader={reader} onSign={seal} onChange={reopen} />
      </div>

      <ul className={s.picks} aria-label="Letters to read">
        {LETTERS.map((letter, index) => (
          <li key={letter.id}>
            <button
              type="button"
              aria-pressed={picked === index}
              aria-controls="letter-signup-letter"
              onClick={() => pick(index)}
            >
              <span>{letter.when}</span>
              <b>{letter.title}</b>
              <ArrowRight size={20} strokeWidth={2} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>

      <Envelope stage={stage} letter={LETTERS[shown]} name={name} />
    </section>
  );
}
