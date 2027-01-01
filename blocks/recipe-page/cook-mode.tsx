"use client";

import { ArrowLeft, ArrowRight, Timer as TimerIcon, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { useFlip } from "./flip";
import { INGREDIENTS, ingredient, STEPS, stepAmount, usedUp } from "./recipe";
import s from "./recipe-page.module.css";
import { StepText } from "./step-text";
import { TimerBar, type Timers } from "./timers";

type CookModeProps = {
  at: number;
  people: number;
  done: ReadonlySet<string>;
  timers: Timers;
  onGo: (next: number) => void;
  onClose: () => void;
};

/** One step per screen, large enough to read from the other side of the kitchen. */
export function CookMode({ at, people, done, timers, onGo, onClose }: CookModeProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const remember = useFlip(dialog, at);
  const step = STEPS[at];
  const last = at === STEPS.length - 1;

  useEffect(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
    // keeps the screen awake where the browser allows it
    let lock: WakeLockSentinel | undefined;
    let over = false;
    navigator.wakeLock
      ?.request("screen")
      .then((got) => {
        if (over) got.release();
        else lock = got;
      })
      .catch(() => {});
    return () => {
      over = true;
      lock?.release();
    };
  }, []);

  const go = (next: number) => {
    remember();
    onGo(next);
  };

  return (
    <dialog
      ref={dialog}
      className={s.cook}
      aria-label="Cook mode"
      onClose={onClose}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") go(at + 1);
        if (event.key === "ArrowLeft" && at > 0) go(at - 1);
      }}
    >
      <header className={s.cookHead}>
        <ol aria-label={`Step ${at + 1} of ${STEPS.length}`}>
          {STEPS.map((item, index) => (
            <li key={item.id} data-state={index < at ? "done" : index === at ? "now" : "next"} />
          ))}
        </ol>
        <button type="button" aria-label="Close cook mode" onClick={() => dialog.current?.close()}>
          <X size={26} />
        </button>
      </header>

      <div className={s.cookStep} key={step.id}>
        <h2>{step.title}</h2>
        <p aria-live="polite">
          <StepText step={step} people={people} />
        </p>
        {step.timer && !timers.list.some((timer) => timer.id === step.id) && (
          <button type="button" className={s.cookTimer} onClick={() => timers.start(step.id)}>
            <TimerIcon size={26} /> Start {step.timer.minutes} minutes
          </button>
        )}
      </div>

      <aside className={s.cookSide}>
        <h3>You need now</h3>
        <ul className={s.cookNeed}>
          {step.uses.map((id) => (
            <li key={id} data-flip={id} data-place="board">
              <span>{ingredient(id).name}</span>
              <b>{stepAmount(step, id, people)}</b>
            </li>
          ))}
        </ul>
        <div className={s.cookPan}>
          <h3>In the pan</h3>
          <ul>
            {INGREDIENTS.filter(
              (item) => usedUp(item.id, done) && !step.uses.includes(item.id),
            ).map((item) => (
              <li key={item.id} data-flip={item.id} data-place="pan">
                {item.name}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <footer className={s.cookFoot}>
        <TimerBar timers={timers} />
        <div className={s.cookNav}>
          <button
            type="button"
            aria-label="Step back"
            disabled={at === 0}
            onClick={() => go(at - 1)}
          >
            <ArrowLeft size={26} />
          </button>
          <button type="button" className={s.cookNext} onClick={() => go(at + 1)}>
            {last ? "Dinner is ready" : "Done, next"} {!last && <ArrowRight size={26} />}
          </button>
        </div>
      </footer>
    </dialog>
  );
}
