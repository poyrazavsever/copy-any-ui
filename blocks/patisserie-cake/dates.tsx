"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import {
  addDays,
  isOpen,
  longDate,
  mondayOf,
  noticeFor,
  type Plan,
  planFor,
  stackFor,
  tiersInWords,
} from "./cakes";
import s from "./patisserie-cake.module.css";
import { useShop } from "./shop";

const STEPS: { id: keyof Plan; tag: string; text: string }[] = [
  { id: "order", tag: "Order", text: "Order by the end of this day" },
  { id: "change", tag: "Edit", text: "Last day to change words, colour or filling" },
  { id: "bake", tag: "Bake", text: "Sponges baked, filled and left to settle" },
  { id: "ice", tag: "Ice", text: "Iced, smoothed and decorated" },
  { id: "yours", tag: "Yours", text: "Ready from 10:00" },
];
const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const month = new Intl.DateTimeFormat("en-GB", { month: "short" });

export function Dates() {
  const { cake, today, earliest, day, setDay, setOrdering } = useShop();
  const [page, setPage] = useState(0);
  const notice = noticeFor(cake);
  // Before the browser knows the date the grid keeps its place and stays empty.
  const plan = day && planFor(day, notice);
  const start = today && addDays(mondayOf(today), page * 28);
  const cells = Array.from({ length: 35 }, (_, i) => ({ i, date: start && addDays(start, i) }));
  const same = (a: Date, b: Date) => a.toDateString() === b.toDateString();

  return (
    <section className={s.dates} id="dates" aria-labelledby="dates-title">
      <div className={s.plan}>
        <h2 id="dates-title">Pick the day, we count back</h2>
        <p>
          Your cake has {tiersInWords(stackFor(cake.people).length)}, so we need {notice} baking
          days. We bake Tuesday to Saturday. Party on a Sunday or Monday? Take Saturday, it keeps.
        </p>
        <ol>
          {STEPS.map((step) => (
            <li key={step.id} data-step={step.id}>
              <b>{plan ? longDate(plan[step.id]) : "Counting"}</b>
              <span>{step.text}</span>
            </li>
          ))}
        </ol>
        <button type="button" className={s.button} onClick={() => setOrdering(true)}>
          Order for this day
        </button>
      </div>

      <div className={s.calendar}>
        <div className={s.months}>
          <p aria-live="polite">
            {start ? `${longDate(start)} to ${longDate(addDays(start, 34))}` : "Five weeks"}
          </p>
          <button
            type="button"
            aria-label="Earlier weeks"
            disabled={page === 0}
            onClick={() => setPage(page - 1)}
          >
            <ChevronLeft aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Later weeks"
            disabled={page === 5}
            onClick={() => setPage(page + 1)}
          >
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
        <div className={s.week} aria-hidden="true">
          {WEEK.map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>
        <div className={s.grid}>
          {cells.map(({ i, date }) => {
            if (!date || !earliest || !plan) return <span key={i} />;
            const step = STEPS.find((x) => same(plan[x.id], date));
            const free = isOpen(date) && date >= earliest;
            return (
              <button
                key={i}
                type="button"
                data-step={step?.id}
                disabled={!free}
                aria-pressed={same(plan.yours, date)}
                aria-label={`${longDate(date)}${step ? `, ${step.text}` : ""}`}
                onClick={() => setDay(date)}
              >
                <span>
                  {date.getDate()}
                  {(i === 0 || date.getDate() === 1) && <i> {month.format(date)}</i>}
                </span>
                {step && <b>{step.tag}</b>}
              </button>
            );
          })}
        </div>
        <p className={s.note}>
          Green days are closed or too soon for this size. Closed 25 and 26 December and 1 January.
        </p>
      </div>
    </section>
  );
}
