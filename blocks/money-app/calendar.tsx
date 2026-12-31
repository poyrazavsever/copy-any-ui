"use client";

import s from "./money-app.module.css";
import { BILLS, DAYS, evening, pounds } from "./month";
import { useDay } from "./store";

const ALL = Array.from({ length: DAYS }, (_, i) => i + 1);

export function Calendar() {
  const { day, setDay } = useDay();
  const now = evening(day);
  const next = BILLS.find((b) => b.day > day);
  return (
    <section className={s.bills} id="bills" aria-labelledby="bills-title">
      <h2 id="bills-title">Bills, before they come</h2>
      <p className={s.next} aria-live="polite">
        {next ? (
          <>
            On the {day}
            {ending(day)} the next one is <b>{next.name.toLowerCase()}</b>, {pounds(next.amount)},
            in {next.day - day === 1 ? "one day" : `${next.day - day} days`}. It is already taken
            off what you have left.
          </>
        ) : (
          <>
            On the {day}
            {ending(day)} every bill is paid. The {pounds(now.left)} is all yours.
          </>
        )}
      </p>
      <ol className={s.days}>
        {ALL.map((d) => {
          const bill = BILLS.find((b) => b.day === d);
          return (
            <li key={d}>
              <button
                type="button"
                className={s.day}
                data-bill={Boolean(bill)}
                data-paid={d <= day}
                aria-pressed={d === day}
                aria-label={`${d} November${bill ? `, ${bill.name} ${pounds(bill.amount)}` : ""}`}
                onClick={() => setDay(d)}
              >
                <span className={s.dayNumber}>{d}</span>
                {bill && (
                  <span className={s.dayBill}>
                    <span className={s.dayName}>{bill.name}</span>
                    <b>{pounds(bill.amount)}</b>
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function ending(d: number) {
  if (d > 10 && d < 14) return "th";
  return ["th", "st", "nd", "rd"][d % 10] ?? "th";
}
