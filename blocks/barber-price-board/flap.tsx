"use client";

import { type CSSProperties, useEffect, useState } from "react";
import s from "./barber-price-board.module.css";

type Face = { text: string; unit?: string; note?: string; turn: number };

function Side({ face, className = "" }: { face: Face; className?: string }) {
  return (
    <span className={`${s.side} ${className}`}>
      <span className={s.word}>{face.text}</span>
      {face.unit && <small className={s.unit}>{face.unit}</small>}
      {face.note && <span className={s.note}>{face.note}</span>}
    </span>
  );
}

/**
 * One tile of the letter board. When its text or `turn` changes, the old upper half falls and the
 * new lower half lands. A change during a fall waits for the landing, then turns once to the newest.
 */
export function Flap({
  text,
  unit,
  note,
  turn = 0,
  delay = 0,
  className = "",
}: Omit<Face, "turn"> & { turn?: number; delay?: number; className?: string }) {
  const [shown, setShown] = useState<Face>({ text, unit, note, turn });
  const [next, setNext] = useState<Face | null>(null);

  useEffect(() => {
    if (next || (shown.text === text && shown.turn === turn)) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches || document.hidden;
    (still ? setShown : setNext)({ text, unit, note, turn });
  }, [text, unit, note, turn, shown, next]);

  return (
    <span
      aria-hidden="true"
      className={`${s.flap} ${className}`}
      style={{ "--wait": `${delay}ms` } as CSSProperties}
    >
      {next ? (
        <>
          <Side face={next} className={s.upper} />
          <Side face={shown} className={s.lower} />
          <Side face={shown} className={`${s.upper} ${s.falling}`} />
          <span
            className={s.landing}
            onAnimationEnd={(e) => {
              if (e.target !== e.currentTarget) return;
              setShown(next);
              setNext(null);
            }}
          >
            <Side face={next} className={s.lower} />
          </span>
        </>
      ) : (
        <Side face={shown} />
      )}
    </span>
  );
}
