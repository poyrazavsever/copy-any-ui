"use client";

import { Check, X } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import s from "./driving-school.module.css";

function Car({ x, y, turn, className }: { x: number; y: number; turn: number; className: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={className}>
        <use href="#ds-car" x={-26} y={-52} width={52} height={104} transform={`rotate(${turn})`} />
      </g>
    </g>
  );
}

const QUESTIONS: {
  id: string;
  ask: string;
  options: string[];
  right: number;
  why: string;
  alt: string;
  scene: ReactNode;
}[] = [
  {
    id: "junction",
    ask: "No signs, no lights, no road markings. You drive straight on, and a white car comes from your right. Who goes first?",
    options: ["You, because you go straight on", "The white car", "Whoever gets there first"],
    right: 1,
    why: "Here we drive on the right. At a junction where nothing else decides, you give way to traffic from your right.",
    alt: "A crossroads from above. Your blue car waits below, a white car comes from the right.",
    scene: (
      <>
        <path d="M240 0H400V120H640V280H400V400H240V280H0V120H240Z" fill="var(--sec-road)" />
        <Car x={360} y={336} turn={0} className={s.youCross} />
        <Car x={510} y={160} turn={-90} className={s.otherCross} />
        <text x="424" y="352">
          You
        </text>
      </>
    ),
  },
  {
    id: "rain",
    ask: "It starts to rain and the road is wet. What do you do with the gap to the car ahead?",
    options: ["Keep it as it was", "Close up, so nobody cuts in", "At least double it"],
    right: 2,
    why: "Tyres grip less on a wet road, so stopping takes much longer. Two seconds in the dry becomes at least four in the wet.",
    alt: "A wet road from above. Your blue car follows a white car closely.",
    scene: (
      <>
        <path d="M0 90H640V310H0Z" fill="var(--sec-road)" />
        <path d="M0 200H640" className={s.sceneDash} />
        <Car x={570} y={255} turn={90} className={s.other} />
        <Car x={320} y={255} turn={90} className={s.youRain} />
        <path
          className={s.rain}
          d="M40 30l-14 34M130 120l-14 34M210 20l-14 34M300 130l-14 34M390 40l-14 34M470 110l-14 34M560 30l-14 34M620 140l-14 34M90 330l-14 34M250 320l-14 34M430 334l-14 34M590 326l-14 34"
        />
        <text x="296" y="348">
          You
        </text>
      </>
    ),
  },
  {
    id: "beam",
    ask: "A dark country road, your high beam is on. Another car comes towards you. What now?",
    options: [
      "Dip your lights in good time",
      "Leave them, you see better",
      "Switch your lights off",
    ],
    right: 0,
    why: "High beam dazzles people coming towards you. Go down to dipped beam early, and back up once they have passed.",
    alt: "A road at night from above. The beam of your blue car reaches a white car coming the other way.",
    scene: (
      <>
        <path d="M0 0H640V400H0Z" fill="var(--sec-night)" />
        <path d="M0 90H640V310H0Z" fill="var(--sec-road)" />
        <path d="M0 200H640" className={s.sceneDash} />
        <path d="M150 236L560 100V330L150 274Z" className={s.highBeam} />
        <path d="M150 238L300 218V292L150 272Z" className={s.dipped} />
        <path d="M500 128L370 112V178L500 162Z" className={s.dipped} />
        <Car x={550} y={145} turn={-90} className={s.other} />
        <Car x={102} y={255} turn={90} className={s.you} />
        <text x="80" y="348" className={s.lightText}>
          You
        </text>
      </>
    ),
  },
];

export function Quiz() {
  const [step, setStep] = useState(0);
  const [picks, setPicks] = useState<(number | undefined)[]>([undefined, undefined, undefined]);
  const title = useRef<HTMLParagraphElement>(null);
  const scene = useRef<SVGSVGElement>(null);
  const moved = useRef(false);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new step moves the reading position
  useEffect(() => {
    if (moved.current) title.current?.focus({ preventScroll: true });
  }, [step]);

  const answer = (i: number) => {
    setPicks(picks.map((p, n) => (n === step ? i : p)));
    // On a phone the drawing may have scrolled away above the answers.
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    scene.current?.scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" });
  };
  const go = (n: number) => {
    moved.current = true;
    setStep(n);
  };
  const right = picks.filter((p, i) => p === QUESTIONS[i].right).length;

  if (step === QUESTIONS.length) {
    return (
      <div className={s.quizEnd}>
        <p className={s.score} ref={title} tabIndex={-1}>
          {right} of {QUESTIONS.length} right.
        </p>
        <p>
          {right === QUESTIONS.length
            ? "You already think like a driver. The course will fill in the rest."
            : "That is what the eight evenings are for. Nobody walks in knowing it all."}
        </p>
        <button
          type="button"
          className={s.plain}
          onClick={() => {
            setPicks([undefined, undefined, undefined]);
            go(0);
          }}
        >
          Try them again
        </button>
      </div>
    );
  }

  const q = QUESTIONS[step];
  const pick = picks[step];
  const answered = pick !== undefined;

  return (
    <div className={s.quiz}>
      <svg
        key={q.id}
        ref={scene}
        className={s.scene}
        viewBox="0 0 640 400"
        role="img"
        aria-label={q.alt}
        data-done={answered}
      >
        {q.scene}
      </svg>
      <div className={s.question}>
        <p className={s.ask3} ref={title} tabIndex={-1} id="quiz-question">
          {q.ask}
        </p>
        <fieldset className={s.options} aria-labelledby="quiz-question">
          {q.options.map((option, i) => {
            const state = !answered
              ? "open"
              : i === q.right
                ? "right"
                : i === pick
                  ? "wrong"
                  : "rest";
            return (
              <button
                key={option}
                type="button"
                data-state={state}
                aria-disabled={answered}
                aria-pressed={i === pick}
                onClick={() => {
                  if (!answered) answer(i);
                }}
              >
                {option}
                {state === "right" ? <Check aria-label="Right answer" size={20} /> : null}
                {state === "wrong" ? <X aria-label="Not this one" size={20} /> : null}
              </button>
            );
          })}
        </fieldset>
        <div className={s.why} aria-live="polite">
          {answered ? (
            <p>
              <strong>{pick === q.right ? "Right." : "Not quite."}</strong> {q.why}
            </p>
          ) : (
            <p>
              Question {step + 1} of {QUESTIONS.length}. Pick one, the cars will show you.
            </p>
          )}
        </div>
        {answered ? (
          <button type="button" className={s.button} onClick={() => go(step + 1)}>
            {step + 1 === QUESTIONS.length ? "See how you did" : "Next question"}
          </button>
        ) : null}
      </div>
    </div>
  );
}
