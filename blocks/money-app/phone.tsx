"use client";

import { Check } from "lucide-react";
import { type CSSProperties, Fragment } from "react";
import s from "./money-app.module.css";
import { BILLS, evening, pounds } from "./month";
import { useDay } from "./store";

const PLACES = [1000, 100, 10, 1];

/** Every digit is a strip of ten that rolls to its place. */
function Rolling({ value }: { value: number }) {
  return (
    <span className={s.rolling} aria-hidden="true">
      <span>£</span>
      {PLACES.map((place) => (
        <Fragment key={place}>
          <span className={s.slot} data-off={value < place && place > 1}>
            <span
              className={s.strip}
              style={{ "--digit": Math.floor(value / place) % 10 } as CSSProperties}
            >
              {"0123456789".split("").map((d) => (
                <span key={d}>{d}</span>
              ))}
            </span>
          </span>
          {place === 1000 && (
            <span className={s.comma} data-off={value < 1000}>
              ,
            </span>
          )}
        </Fragment>
      ))}
    </span>
  );
}

export function Phone() {
  const { day } = useDay();
  const now = evening(day);
  const first = Math.min(BILLS.length - 4, Math.max(0, now.paid - 2));
  return (
    <div className={s.phone}>
      <div className={s.screen}>
        <p className={s.status}>
          <span>{day} November</span>
          <span>{pounds(now.balance)} in the account</span>
        </p>
        <div className={s.left}>
          <p>Left to spend</p>
          <Rolling value={now.left} />
          <p className={s.perDay}>
            {now.days > 0 ? (
              <>
                <b>{pounds(now.perDay)}</b> a day for {now.days}{" "}
                {now.days === 1 ? "more day" : "more days"}
              </>
            ) : (
              "goes over into December"
            )}
          </p>
        </div>
        <p className={s.coming}>
          <span>Bills</span>
          <span>{now.promised ? `${pounds(now.promised)} still to come` : "All paid"}</span>
        </p>
        <div className={s.window}>
          <ul style={{ "--first": first } as CSSProperties}>
            {BILLS.map((bill) => {
              const paid = bill.day <= day;
              return (
                <li key={bill.name} data-paid={paid}>
                  <span className={s.tick}>
                    <Check size={16} strokeWidth={3.5} aria-hidden="true" />
                  </span>
                  <span className={s.bill}>
                    {bill.name}
                    <span className={s.hidden}>{paid ? ", paid" : ", to come"}</span>
                  </span>
                  <span className={s.date}>{bill.day} Nov</span>
                  <span className={s.amount}>{pounds(bill.amount)}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
