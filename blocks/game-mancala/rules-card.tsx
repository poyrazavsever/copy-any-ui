"use client";

import { X } from "lucide-react";
import type { RefObject } from "react";
import s from "./game-mancala.module.css";

const Cup = ({ x, y, on }: { x: number; y: number; on?: boolean }) => (
  <circle className={on ? s.cupOn : s.cupOff} cx={x} cy={y} r="25" />
);
const Dot = ({ x, y, c }: { x: number; y: number; c: 1 | 2 | 3 | 4 }) => (
  <circle className={s[`glass${c}`]} cx={x} cy={y} r="8" />
);

const pictures = [
  {
    title: "Sow",
    text: "Empty one of your cups. Drop a stone in each cup that follows, against the clock. Your store counts too, the other one is left out.",
    art: (
      <>
        {[45, 107, 169, 231].map((x, i) => (
          <Cup key={x} x={x} y={105} on={!i} />
        ))}
        <path className={s.arc} d="M45 70Q76 26 107 66M107 66Q138 26 169 66M169 66Q200 26 231 66" />
        <Dot x={107} y={105} c={1} />
        <Dot x={169} y={105} c={3} />
        <Dot x={231} y={105} c={4} />
      </>
    ),
  },
  {
    title: "Go again",
    text: "Did the last stone fall into your own store? Then you play once more.",
    art: (
      <>
        <Cup x={58} y={105} />
        <Cup x={124} y={105} />
        <rect className={s.cupOn} x="180" y="22" width="58" height="112" rx="29" />
        <path className={s.arc} d="M124 70Q152 20 196 52" />
        <Dot x={124} y={105} c={2} />
        <Dot x={209} y={64} c={1} />
        <Dot x={201} y={96} c={4} />
        <Dot x={219} y={92} c={3} />
      </>
    ),
  },
  {
    title: "Capture",
    text: "Did it fall into an empty cup of yours? Take it, and everything in the cup across.",
    art: (
      <>
        <Cup x={76} y={105} />
        <Cup x={142} y={105} on />
        <Cup x={76} y={43} />
        <Cup x={142} y={43} on />
        <path className={s.arc} d="M166 105Q196 104 208 82M166 43Q196 44 208 66" />
        <Dot x={142} y={105} c={1} />
        <Dot x={132} y={38} c={3} />
        <Dot x={151} y={36} c={4} />
        <Dot x={143} y={54} c={2} />
        <path className={s.plus} d="M226 65v18M217 74h18" />
      </>
    ),
  },
];

export function RulesCard({ card }: { card: RefObject<HTMLDialogElement | null> }) {
  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: a click beside the card closes it, Escape does it on a keyboard
    <dialog
      ref={card}
      className={s.card}
      aria-labelledby="rules-title"
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
    >
      <div>
        <button
          type="button"
          className={s.close}
          aria-label="Close the rules"
          onClick={() => card.current?.close()}
        >
          <X aria-hidden />
        </button>
        <h2 id="rules-title">More than 24 wins</h2>
        <ol>
          {pictures.map((p) => (
            <li key={p.title}>
              <svg viewBox="0 0 276 148" aria-hidden="true">
                {p.art}
              </svg>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </li>
          ))}
        </ol>
        <p>When one side is empty, the stones left on the other go to their owner and we count.</p>
      </div>
    </dialog>
  );
}
