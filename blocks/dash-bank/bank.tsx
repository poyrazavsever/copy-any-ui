"use client";

import { type ReactNode, useState } from "react";
import s from "./dash-bank.module.css";
import {
  type Balances,
  billsTotal,
  nameOf,
  PAYDAY,
  type Payment,
  payments,
  pounds,
  start,
  TODAY,
} from "./data";
import { MoveForm } from "./move-form";
import { Payments } from "./payments";
import { type Flight, type Move, Strips } from "./strips";
import { useTween } from "./use-tween";

const DAYS = PAYDAY - TODAY;
const words = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
type Question = "left" | "days" | "each" | "bills";

export function Bank() {
  const [balances, setBalances] = useState<Balances>(start);
  const [moved, setMoved] = useState<(Move & { id: number })[]>([]);
  const [move, setMove] = useState<Move>({ from: "rainy", to: "everyday", amount: 30000 });
  const [flight, setFlight] = useState<Flight | null>(null);
  const [question, setQuestion] = useState<Question>("left");
  const [view, setView] = useState<"all" | "bills">("all");

  const left = balances.everyday - billsTotal;
  const shown = useTween(left);
  const each = Math.max(0, Math.floor(shown / DAYS));

  const send = ({ from, to, amount }: Move, land?: Flight["land"]) => {
    if (amount <= 0 || amount > balances[from] || from === to) return false;
    const id = (moved[0]?.id ?? 0) + 1;
    setBalances({
      ...balances,
      [from]: balances[from] - amount,
      [to]: balances[to] + amount,
    });
    setFlight({ id: `${id}`, from, to, amount, land });
    setMoved([{ id, from, to, amount }, ...moved]);
    setMove({ from, to, amount: Math.min(amount, balances[from] - amount) });
    return true;
  };
  const undo = () => {
    const [last, ...rest] = moved;
    if (!last) return;
    setBalances({
      ...balances,
      [last.from]: balances[last.from] + last.amount,
      [last.to]: balances[last.to] - last.amount,
    });
    setFlight({ id: `${last.id} back`, from: last.to, to: last.from, amount: last.amount });
    setMoved(rest);
    setMove({ from: last.from, to: last.to, amount: last.amount });
  };

  // Only what touches the everyday account belongs on its statement.
  const statement: Payment[] = [
    ...moved
      .filter((m) => m.from === "everyday" || m.to === "everyday")
      .map((m) => ({
        id: `m${m.id}`,
        day: TODAY,
        time: "13:05",
        name: m.from === "everyday" ? `To ${nameOf(m.to)}` : `From ${nameOf(m.from)}`,
        kind: "Between accounts",
        amount: m.from === "everyday" ? -m.amount : m.amount,
        about: "Moved by you",
      })),
    ...payments,
  ];

  const answers: Record<Question, string> = {
    left: `${pounds(balances.everyday)} in Everyday, less ${pounds(billsTotal)} of bills still to come.`,
    days: `Pay usually arrives on the ${PAYDAY}th. This month that is a Friday.`,
    each: `${pounds(Math.max(0, left))} shared over ${words[DAYS]} days.`,
    bills: `Five direct debits before the ${PAYDAY}th. They are listed on this page.`,
  };
  const ask = (q: Question, children: ReactNode) => (
    <button
      type="button"
      aria-pressed={question === q}
      onClick={() => {
        setQuestion(q);
        setView(q === "bills" ? "bills" : "all");
      }}
    >
      {children}
    </button>
  );

  return (
    <>
      <div className={s.left}>
        <header className={s.bar}>
          <p className={s.brand}>Osier</p>
          <p>Nadia Ferreira, Tuesday 18 May</p>
        </header>

        <section className={s.say} aria-label="Until payday">
          <h1>
            {left >= 0 ? "You have " : "You are "}
            {ask("left", pounds(shown))}
            {left >= 0 ? " to spend until payday in " : " short until payday in "}
            {ask("days", `${words[DAYS]} days`)}. That is {ask("each", `${pounds(each)} a day`)}{" "}
            after {ask("bills", `${pounds(billsTotal)} of bills`)}.
          </h1>
          <p>{answers[question]}</p>
        </section>

        <Strips
          balances={balances}
          move={move}
          flight={flight}
          onMove={setMove}
          onSend={send}
          onLanded={() => setFlight(null)}
        />
        <MoveForm
          balances={balances}
          move={move}
          last={moved[0]}
          onMove={setMove}
          onSend={() => send(move)}
          onUndo={undo}
        />
      </div>

      <Payments list={statement} view={view} onView={setView} />
    </>
  );
}
