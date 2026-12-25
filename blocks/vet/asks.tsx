"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useRef, useState } from "react";
import s from "./vet.module.css";

const ASKS = [
  [
    "Can I stay with him?",
    "Yes, for everything except an operation. There is a stool, and the kettle is usually on.",
  ],
  [
    "She bites. Is that a problem?",
    "Not for us. Tell us when you book and we leave more time, so nobody feels rushed into it.",
  ],
  [
    "What if I cannot pay it all today?",
    "Split anything over £150 into three months, no interest. Say so at the desk, quietly if you like.",
  ],
  ["Do you see chickens?", "We do. Also ferrets, tortoises and one very old parrot called Kevin."],
  [
    "How do I know it is urgent?",
    "Ring and describe it. If it can wait until morning we will say so, and it costs nothing to ask.",
  ],
];

export function Asks() {
  const track = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const go = (next: number) => {
    const el = track.current;
    const card = el?.children[next] as HTMLElement | undefined;
    if (!el || !card) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({
      left: card.offsetLeft - (el.clientWidth - card.offsetWidth) / 2,
      behavior: still ? "auto" : "smooth",
    });
  };
  const follow = () => {
    const el = track.current;
    if (!el) return;
    const middle = el.scrollLeft + el.clientWidth / 2;
    const gaps = [...el.children].map((card) => {
      const { offsetLeft, offsetWidth } = card as HTMLElement;
      return Math.abs(offsetLeft + offsetWidth / 2 - middle);
    });
    setAt(gaps.indexOf(Math.min(...gaps)));
  };
  return (
    <>
      <ul
        className={s.track}
        ref={track}
        onScroll={follow}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling row needs focus to be scrolled with the arrow keys
        tabIndex={0}
        aria-label="Questions and answers"
      >
        {ASKS.map(([question, answer]) => (
          <li key={question}>
            <h3>{question}</h3>
            <p>{answer}</p>
          </li>
        ))}
      </ul>
      <div className={s.turn}>
        <button
          type="button"
          aria-label="Previous question"
          disabled={at === 0}
          onClick={() => go(at - 1)}
        >
          <ArrowLeft aria-hidden="true" />
        </button>
        <span>
          {at + 1} of {ASKS.length}
        </span>
        <button
          type="button"
          aria-label="Next question"
          disabled={at === ASKS.length - 1}
          onClick={() => go(at + 1)}
        >
          <ArrowRight aria-hidden="true" />
        </button>
      </div>
    </>
  );
}
