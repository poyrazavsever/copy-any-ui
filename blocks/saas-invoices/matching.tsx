"use client";

import { useEffect, useRef, useState } from "react";
import { invoiceNo, LATE, PAYMENTS, type Payment, pounds } from "./data";
import s from "./saas-invoices.module.css";

const HINT = "Pick a payment, then the invoice it belongs to.";
/** Rows are the same height on both sides, so a line only needs the two row numbers. */
const middle = (row: number) => (row * 2 + 1) * 50;

function reason(p: Payment) {
  const invoice = LATE.find((l) => l.no === p.no);
  const short = (invoice?.total ?? 0) - p.amount;
  if (short > 0) return `Name fits, but it is ${pounds(short)} short. The rest stays open.`;
  return p.note.includes(invoiceNo(p.no))
    ? "The invoice number is in the reference."
    : "Same amount, and the name fits.";
}

export function Matching() {
  const [held, setHeld] = useState<string | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [said, setSaid] = useState(HINT);
  const timers = useRef<number[]>([]);

  const halt = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    },
    [],
  );

  const all = done.length === PAYMENTS.length;
  const received = PAYMENTS.filter((p) => done.includes(p.id)).reduce((n, p) => n + p.amount, 0);
  const open = LATE.reduce((n, l) => n + l.total, 0) - received;

  const join = (p: Payment) => {
    setDone((d) => (d.includes(p.id) ? d : [...d, p.id]));
    setHeld(null);
    setSaid(reason(p));
  };

  const offer = (no: number) => {
    halt();
    const p = PAYMENTS.find((x) => x.id === held);
    const invoice = LATE.find((l) => l.no === no);
    if (!p || !invoice) setSaid("Pick a payment on the left first.");
    else if (p.no === no) join(p);
    else
      setSaid(
        `${pounds(p.amount)} from ${p.line} does not fit ${invoice.client}, ${pounds(invoice.total)}.`,
      );
  };

  const solve = () => {
    halt();
    setHeld(null);
    if (all) {
      setDone([]);
      setSaid(HINT);
      return;
    }
    PAYMENTS.filter((p) => !done.includes(p.id)).forEach((p, i) => {
      timers.current.push(window.setTimeout(() => join(p), i * 1100));
    });
  };

  return (
    <section className={s.matching} id="matching" aria-labelledby="matching-title">
      <div className={s.matchText}>
        <h2 id="matching-title">Three payments came in. Whose are they?</h2>
        <p>
          Foldwell reads the reference, the amount and the name on each bank line. When they point
          to one invoice, it turns to paid. When something is off, it asks you.
        </p>
        <button type="button" className={s.solid} onClick={solve}>
          {all ? "Start again" : "Match them for me"}
        </button>
      </div>

      <div className={s.matchDemo}>
        <div className={s.sides}>
          <h3>Bank, Tue 2 March</h3>
          <h3>Open invoices</h3>
        </div>
        <div className={s.board}>
          <ul>
            {PAYMENTS.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  aria-pressed={held === p.id}
                  disabled={done.includes(p.id)}
                  className={s.slip}
                  data-done={done.includes(p.id) || undefined}
                  onClick={() => {
                    halt();
                    setHeld(held === p.id ? null : p.id);
                    setSaid(
                      held === p.id ? HINT : `${p.line}, ${pounds(p.amount)}. Which invoice?`,
                    );
                  }}
                >
                  <b>{p.line}</b>
                  <span className={s.slipNote}>{p.note}</span>
                  <span className={s.slipSum}>{pounds(p.amount)}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className={s.threads} aria-hidden="true">
            {PAYMENTS.map((p, i) => {
              const to = LATE.findIndex((l) => l.no === p.no);
              return (
                <svg
                  key={p.id}
                  viewBox="0 0 100 300"
                  preserveAspectRatio="none"
                  data-on={done.includes(p.id) || undefined}
                >
                  <title>{p.line}</title>
                  <path d={`M0 ${middle(i)}C55 ${middle(i)} 45 ${middle(to)} 100 ${middle(to)}`} />
                </svg>
              );
            })}
          </div>
          <ul>
            {LATE.map((l) => {
              const p = PAYMENTS.find((x) => x.no === l.no && done.includes(x.id));
              const rest = p ? l.total - p.amount : 0;
              return (
                <li key={l.no}>
                  <button
                    type="button"
                    disabled={Boolean(p)}
                    className={s.slip}
                    data-done={p ? (rest ? "part" : "paid") : undefined}
                    onClick={() => offer(l.no)}
                  >
                    <b>{l.client}</b>
                    <span className={s.slipNote}>
                      {p ? (rest ? `${pounds(rest)} open` : "Paid") : invoiceNo(l.no)}
                    </span>
                    <span className={s.slipSum}>{pounds(l.total)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <p className={s.said} aria-live="polite">
          {said}
          {all && (
            <b>
              {" "}
              {pounds(received)} received, {pounds(open)} still open.
            </b>
          )}
        </p>
      </div>
    </section>
  );
}
