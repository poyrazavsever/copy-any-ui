"use client";

import { Delete } from "lucide-react";
import { type KeyboardEvent, useState } from "react";
import { Ink } from "./ink";
import s from "./saas-loyalty.module.css";
import { CODES } from "./sums";

const TEN = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];
const START = 3;

export function Till() {
  const [stamps, setStamps] = useState(START);
  const [typed, setTyped] = useState("");
  const [note, setNote] = useState<"" | "good" | "bad">("");
  const full = stamps === 10;
  const code = CODES[(stamps - START) % CODES.length];
  const next = typed.length;

  const type = (digit: string) => {
    if (full) return;
    const now = typed + digit;
    if (now.length < 4) {
      setTyped(now);
      setNote("");
      return;
    }
    setTyped("");
    setNote(now === code ? "good" : "bad");
    if (now === code) setStamps(stamps + 1);
  };
  const back = () => {
    setTyped(typed.slice(0, -1));
    setNote("");
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^\d$/.test(e.key)) type(e.key);
    else if (e.key === "Backspace") back();
    else return;
    e.preventDefault();
  };

  let message = "Type the code from the phone.";
  if (typed) message = `${4 - next} more to go.`;
  if (note === "good") message = `Stamped, ${stamps} of 10. The phone has a new code already.`;
  if (note === "bad") message = "That is not the code. Nothing was stamped.";
  if (full) message = "Ten of ten. This one is free.";

  return (
    <section className={s.till} id="till" aria-labelledby="till-title">
      <h2 id="till-title">At the till it takes four digits</h2>

      <div className={s.phoneSide}>
        <h3>Your customer’s phone says</h3>
        <p className={s.code}>
          <span className={s.hidden}>{full ? "Card full" : `Code ${code}`}</span>
          <span aria-hidden="true" data-full={full || undefined}>
            {(full ? "free" : code).split("").map((digit, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: four fixed places, never reordered
              <b key={i} data-done={i < next || undefined}>
                {digit}
              </b>
            ))}
          </span>
        </p>
        <ol className={s.row} aria-label={`${stamps} of 10 stamped`}>
          {TEN.map((n) => (
            <li key={n}>{n <= stamps && <Ink n={n} trade="coffee" fresh={n > START} />}</li>
          ))}
        </ol>
        <p className={s.rule}>
          They read it out, you type it in, the stamp lands. A code works once and runs out after
          two minutes, so a screenshot is worth nothing.
        </p>
      </div>

      <div className={s.tillSide}>
        <h3 id="keys-title">You type</h3>
        {/* biome-ignore lint/a11y/useSemanticElements: a keypad, not a set of form fields */}
        <div className={s.keys} role="group" aria-labelledby="keys-title" onKeyDown={onKeyDown}>
          {KEYS.map((k) => (
            <button key={k} type="button" disabled={full} onClick={() => type(k)}>
              {k}
            </button>
          ))}
          <button type="button" aria-label="Delete last digit" disabled={!next} onClick={back}>
            <Delete size={26} aria-hidden="true" />
          </button>
          <button type="button" disabled={full} onClick={() => type("0")}>
            0
          </button>
          <button
            type="button"
            className={s.again}
            onClick={() => {
              setStamps(START);
              setTyped("");
              setNote("");
            }}
          >
            Reset
          </button>
        </div>
        <p className={s.message} role="status">
          {message}
        </p>
      </div>
    </section>
  );
}
