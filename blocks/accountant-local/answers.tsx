"use client";

import { createContext, type ReactNode, useContext, useState } from "react";
import s from "./accountant-local.module.css";
import { type Answers, fee, START } from "./books";

const Context = createContext<{ answers: Answers; answer: (next: Partial<Answers>) => void }>({
  answers: START,
  answer: () => {},
});

export const useAnswers = () => useContext(Context);

/** The three answers from the top of the page; the fee, the year and the booking all read them. */
export function AnswersProvider({ children }: { children: ReactNode }) {
  const [answers, setAnswers] = useState(START);
  return (
    <Context.Provider
      value={{ answers, answer: (next) => setAnswers((old) => ({ ...old, ...next })) }}
    >
      {children}
    </Context.Provider>
  );
}

export function Header() {
  const { answers } = useAnswers();
  return (
    <header className={s.header}>
      <a className={s.brand} href="#top">
        Quist &amp; Naidoo
      </a>
      <nav className={s.nav} aria-label="Main">
        <a href="#year">Your year</a>
        <a href="#extras">Extras</a>
        <a href="#partners">Who we are</a>
      </nav>
      <p className={s.headFee}>
        <b>£{fee(answers).total}</b>
        <span> a month</span>
      </p>
      <a className={s.headBook} href="#talk">
        Book a talk
      </a>
    </header>
  );
}
