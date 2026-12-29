"use client";

import { useEffect, useRef, useState } from "react";
import { add, pounds, SLIPS } from "./data";
import s from "./saas-expenses.module.css";

const CARD: Record<string, string> = {
  rail: "HALDEN LINE ORRISBY",
  dinner: "COPPER PERCH BRACKH",
  pens: "FOLD FASTEN LTD",
  g: "TARNLEY FUEL 02",
  taxi: "TARNLEY TAXIS",
};
const LINES = SLIPS.filter((x) => CARD[x.id]);

const TEETH = 5;
const DEPTH = 10;
/** Both halves are cut along the same teeth, so they really fit. */
const cut = Array.from({ length: TEETH * 2 + 1 }, (_, i) => ({
  y: `${(i / (TEETH * 2)) * 100}%`,
  out: i % 2 === 1,
}));
const LEFT = `polygon(0 0, ${cut.map((p) => `${p.out ? "100%" : `calc(100% - ${DEPTH}px)`} ${p.y}`).join(", ")}, 0 100%)`;
const RIGHT = `polygon(100% 0, ${cut.map((p) => `${p.out ? `${DEPTH}px` : "0"} ${p.y}`).join(", ")}, 100% 100%)`;

export function Matching() {
  const [joined, setJoined] = useState(["rail", "dinner"]);
  const [asked, setAsked] = useState(false);
  const wait = useRef(0);
  useEffect(() => () => clearTimeout(wait.current), []);

  const open = LINES.filter((x) => !joined.includes(x.id));
  const easy = open.filter((x) => x.id !== "taxi");
  const sum = add(LINES.filter((x) => joined.includes(x.id)).map((x) => x.pence));
  const whole = add(LINES.map((x) => x.pence));

  const step = () => {
    if (easy.length) return setJoined((j) => [...j, ...easy.map((x) => x.id)]);
    if (open.length) {
      setAsked(true);
      wait.current = window.setTimeout(() => setJoined(LINES.map((x) => x.id)), 1300);
      return;
    }
    clearTimeout(wait.current);
    setAsked(false);
    setJoined(["rail", "dinner"]);
  };

  return (
    <section className={s.matching} id="cards" aria-labelledby="cards-title">
      <div className={s.matchText}>
        <h2 id="cards-title">Card line meets receipt</h2>
        <p>
          Same amount, same day, a name that fits: joined. If a card line has no receipt, the person
          who paid gets one message about it.
        </p>
        <p className={s.matchSum} aria-live="polite">
          <b>{pounds(sum)}</b> of {pounds(whole)} matched
        </p>
        <button
          type="button"
          className={s.solidInk}
          onClick={step}
          disabled={asked && !!open.length}
        >
          {easy.length
            ? "Match the rest"
            : open.length
              ? asked
                ? "Asked Yusra"
                : "Ask for the taxi receipt"
              : "Pull them apart"}
        </button>
      </div>
      <ul className={s.pairs}>
        {LINES.map((x) => {
          const on = joined.includes(x.id);
          const lost = x.id === "taxi" && !on;
          return (
            <li key={x.id} data-on={on || undefined}>
              <div className={s.cardHalf} style={{ clipPath: LEFT }}>
                <span>{CARD[x.id]}</span>
                <b>{pounds(x.pence)}</b>
              </div>
              <div className={s.slipHalf} style={{ clipPath: RIGHT }} data-lost={lost || undefined}>
                <span>{lost ? (asked ? "Asked just now" : "No receipt yet") : x.shop}</span>
                <b>{lost ? "" : pounds(x.pence)}</b>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
