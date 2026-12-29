"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { FLOAT, OPENING, PIECES, pieceName, pounds, worth } from "./data";
import s from "./saas-pos.module.css";
import { sumsOf, useDay } from "./store";
import { useRolling } from "./till";

export function Closing() {
  const [day] = useDay();
  const sums = sumsOf(day);
  const big = useRolling(sums.total);
  const [off, setOff] = useState<Record<number, number>>({});
  const [closedAt, setClosedAt] = useState(-1);

  const count = day.drawer.map((n, i) => Math.max(0, n + (off[PIECES[i]] ?? 0)));
  const should = FLOAT + sums.cash;
  const counted = worth(count);
  const gap = counted - should;
  const closed = closedAt === day.sales.length;
  const verdict = gap
    ? `${pounds(Math.abs(gap))} ${gap < 0 ? "short" : "over"}`
    : "Nothing missing";

  const change = (i: number, by: number) => {
    if (count[i] + by < 0) return;
    setOff((o) => ({ ...o, [PIECES[i]]: count[i] + by - day.drawer[i] }));
  };

  return (
    <section className={s.closing} id="closing" aria-labelledby="closing-title">
      <h2 id="closing-title">Close the day in one minute</h2>
      <p className={s.bigSum}>{pounds(big)}</p>
      <div className={s.closingGrid}>
        <div>
          <h3>Count the drawer</h3>
          <p>
            It already holds what you took above. Change a number and see how a mistake shows up.
          </p>
          <ul className={s.pieces}>
            {PIECES.map((p, i) => (
              <li key={p}>
                <span>{pieceName(p)}</span>
                <div className={s.step}>
                  <button
                    type="button"
                    aria-label={`One ${pieceName(p)} less`}
                    disabled={closed || !count[i]}
                    onClick={() => change(i, -1)}
                  >
                    <Minus size={16} aria-hidden="true" />
                  </button>
                  <b>{count[i]}</b>
                  <button
                    type="button"
                    aria-label={`One ${pieceName(p)} more`}
                    disabled={closed}
                    onClick={() => change(i, 1)}
                  >
                    <Plus size={16} aria-hidden="true" />
                  </button>
                </div>
                <span>{pounds(count[i] * p)}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className={s.sheet}>
          <dl>
            <div>
              <dt>{OPENING.receipts} receipts before you came</dt>
              <dd>{pounds(OPENING.cash + OPENING.card)}</dd>
            </div>
            <div>
              <dt>{day.sales.length} rung up by you</dt>
              <dd>{pounds(sums.mine)}</dd>
            </div>
            <div data-sum="">
              <dt>Sales today</dt>
              <dd>{pounds(sums.total)}</dd>
            </div>
            <div>
              <dt>Paid by card</dt>
              <dd>{pounds(sums.card)}</dd>
            </div>
            <div>
              <dt>Paid in cash</dt>
              <dd>{pounds(sums.cash)}</dd>
            </div>
            <div>
              <dt>Change you started with</dt>
              <dd>{pounds(FLOAT)}</dd>
            </div>
            <div data-sum="">
              <dt>Should be in the drawer</dt>
              <dd>{pounds(should)}</dd>
            </div>
            <div>
              <dt>You counted</dt>
              <dd>{pounds(counted)}</dd>
            </div>
          </dl>
          <p className={s.verdict} data-off={gap ? "" : undefined} aria-live="polite">
            {closed ? `Closed. ${verdict}.` : verdict}
          </p>
          <button
            type="button"
            className={s.solid}
            onClick={() => setClosedAt(closed ? -1 : day.sales.length)}
          >
            {closed ? "Open it again" : "Close the day"}
          </button>
          <p className={s.after}>
            {closed
              ? "The report is in your inbox and your bookkeeper’s. Lights off."
              : "The report goes to you and your bookkeeper by email."}
          </p>
        </div>
      </div>
    </section>
  );
}
