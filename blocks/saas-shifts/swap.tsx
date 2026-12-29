"use client";

import { ArrowLeft, Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  DAYS,
  FIRST_DATE,
  KINDS,
  nameOf,
  PEOPLE,
  place,
  problems,
  type Shift,
  START,
} from "./rota";
import s from "./saas-shifts.module.css";

type Step = "week" | "pick" | "asked" | "done";

const ME = "wren";

function Week({ list, who, fresh }: { list: Shift[]; who: string; fresh?: string }) {
  return (
    <ul className={s.week}>
      {list
        .filter((x) => x.who === who)
        .map((x) => (
          <li key={x.id}>
            <span className={s.date}>
              {DAYS[x.day].slice(0, 3)} <b>{FIRST_DATE + x.day}</b>
            </span>
            <span className={s.slip} data-kind={x.kind} data-fresh={x.id === fresh || undefined}>
              <b>{KINDS[x.kind].name}</b>
              <span>
                {KINDS[x.kind].from}:00–{KINDS[x.kind].to}:00
              </span>
            </span>
          </li>
        ))}
    </ul>
  );
}

export function Swap() {
  const [list, setList] = useState(START);
  const [step, setStep] = useState<Step>("week");
  const [id, setId] = useState("close-3");
  const [to, setTo] = useState("dev");
  const [no, setNo] = useState<string[]>([]);
  const mine = useRef<HTMLHeadingElement>(null);
  const theirs = useRef<HTMLHeadingElement>(null);
  const started = useRef(false);

  // The screen that has something new to say takes the focus.
  useEffect(() => {
    if (!started.current) return;
    (step === "asked" ? theirs : mine).current?.focus({ preventScroll: true });
  }, [step]);

  const go = (next: Step) => {
    started.current = true;
    setStep(next);
  };
  const shift = list.find((x) => x.id === id) as Shift;
  const when = DAYS[shift.day];
  const others = PEOPLE.filter((p) => p.id !== ME)
    .map((p) => ({ ...p, why: problems(list, id, p.id, shift.day)[0]?.short }))
    .sort((a, b) => Number(Boolean(a.why)) - Number(Boolean(b.why)));

  return (
    <section className={s.swap} id="swaps" aria-labelledby="swap-title">
      <div className={s.swapText}>
        <h2 id="swap-title">Wren can’t do Thursday. You don’t have to know.</h2>
        <p>
          Your team swaps between themselves. Oddhour only offers people who are free and rested, so
          whatever they agree on still works.
        </p>
        <p>Would you rather say yes to each swap yourself? That is one switch.</p>
      </div>

      <div className={s.phones} data-turn={step === "asked" ? "theirs" : "mine"}>
        <div className={s.phone} data-side="mine">
          <div className={s.screen}>
            {step === "pick" ? (
              <>
                <button type="button" className={s.back} onClick={() => go("week")}>
                  <ArrowLeft size={20} aria-hidden="true" />
                  My week
                </button>
                <h3 ref={mine} tabIndex={-1}>
                  Who could take {when}?
                </h3>
                <ul className={s.others}>
                  {others.map((p) => {
                    const why = no.includes(p.id) ? "Said no" : p.why;
                    return (
                      <li key={p.id} data-no={why ? "" : undefined}>
                        <span>
                          <b>{p.name}</b>
                          {why ?? "Free and rested"}
                        </span>
                        {!why && (
                          <button
                            type="button"
                            className={s.small}
                            aria-label={`Ask ${p.name}`}
                            onClick={() => {
                              setTo(p.id);
                              go("asked");
                            }}
                          >
                            Ask
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </>
            ) : (
              <>
                <h3 ref={mine} tabIndex={-1}>
                  {step === "done" ? `${nameOf(to)} took it` : "Wren’s week"}
                </h3>
                {step === "week" ? (
                  <ul className={s.week}>
                    {list
                      .filter((x) => x.who === ME)
                      .map((x) => (
                        <li key={x.id}>
                          <span className={s.date}>
                            {DAYS[x.day].slice(0, 3)} <b>{FIRST_DATE + x.day}</b>
                          </span>
                          <button
                            type="button"
                            className={s.slip}
                            data-kind={x.kind}
                            aria-label={`Give away ${KINDS[x.kind].name}, ${DAYS[x.day]}`}
                            onClick={() => {
                              setId(x.id);
                              setNo([]);
                              go("pick");
                            }}
                          >
                            <b>{KINDS[x.kind].name}</b>
                            <span>
                              {KINDS[x.kind].from}:00–{KINDS[x.kind].to}:00
                            </span>
                            <u>Give away</u>
                          </button>
                        </li>
                      ))}
                  </ul>
                ) : (
                  <Week list={list} who={ME} />
                )}
                {step === "asked" && (
                  <p className={s.say}>
                    {nameOf(to)} has been asked. {when} stays yours until they say yes.
                  </p>
                )}
                {step === "done" && (
                  <>
                    <p className={s.say}>
                      <Check size={18} aria-hidden="true" />
                      The rota is up to date for everybody.
                    </p>
                    <button
                      type="button"
                      className={s.small}
                      onClick={() => {
                        setList(START);
                        setNo([]);
                        go("week");
                      }}
                    >
                      Try another day
                    </button>
                  </>
                )}
              </>
            )}
          </div>
        </div>

        <div className={s.phone} data-side="theirs">
          <div className={s.screen}>
            {step === "asked" ? (
              <>
                <h3 ref={theirs} tabIndex={-1}>
                  Wren asks: can you take {when}?
                </h3>
                <div className={s.ask}>
                  <span className={s.slip} data-kind={shift.kind}>
                    <b>{KINDS[shift.kind].name}</b>
                    <span>
                      {KINDS[shift.kind].from}:00–{KINDS[shift.kind].to}:00
                    </span>
                  </span>
                  <p>
                    7 more hours, £{7 * (PEOPLE.find((p) => p.id === to)?.wage ?? 0)} before tax.
                  </p>
                  <button
                    type="button"
                    className={s.small}
                    onClick={() => {
                      setList(place(list, id, to, shift.day));
                      go("done");
                    }}
                  >
                    Yes, I’ll do it
                  </button>
                  <button
                    type="button"
                    className={s.plain}
                    onClick={() => {
                      setNo([...no, to]);
                      go("pick");
                    }}
                  >
                    Sorry, I can’t
                  </button>
                </div>
              </>
            ) : (
              <>
                <h3>{nameOf(to)}’s week</h3>
                <Week list={list} who={to} fresh={step === "done" ? id : undefined} />
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
