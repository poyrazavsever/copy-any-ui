"use client";

import { useEffect, useRef, useState } from "react";
import { GUESTS, type Line, ME, pounds, settle } from "./order";
import s from "./order-restaurant-qr.module.css";

const WAYS = [
  { id: "mine", name: "My part" },
  { id: "equal", name: "Equal split" },
  { id: "all", name: "All of it" },
] as const;
type Way = (typeof WAYS)[number]["id"];

export function Pay({ lines }: { lines: Line[] }) {
  const [open, setOpen] = useState(false);
  const [way, setWay] = useState<Way>("mine");
  const [paid, setPaid] = useState(0);
  const form = useRef<HTMLFormElement>(null);

  // On a phone the form opens under the thumb bar: bring it up.
  useEffect(() => {
    if (open) form.current?.scrollIntoView({ block: "nearest" });
  }, [open]);

  const { bill, own, ofShared, parts, equal } = settle(lines);
  const left = bill - paid;
  const each =
    way === "mine" ? parts : way === "equal" ? equal : GUESTS.map((_, i) => (i === ME ? bill : 0));
  const due = paid ? left : each[ME];
  const uneven = bill % GUESTS.length;

  const why =
    way === "mine"
      ? `Your own dishes ${pounds(own[ME])}, and ${pounds(ofShared[ME])} for what you share.`
      : way === "equal"
        ? uneven
          ? `The last ${uneven === 1 ? "penny goes" : "two pence go"} to ${GUESTS.slice(0, uneven).join(" and ")}.`
          : "It divides by three to the penny."
        : "You treat the table. Bashir and Linnea pay nothing.";

  return (
    <div className={s.pay}>
      <div className={s.bill}>
        <p>
          {paid ? (left ? "Still to pay" : "All paid, thank you") : "Bill so far"}
          <strong>{pounds(paid && !left ? paid : left)}</strong>
        </p>
        {left > 0 && (
          <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? "Not yet" : "Pay"}
          </button>
        )}
      </div>
      {paid > 0 && left > 0 && (
        <p className={s.why} role="status">
          Your {pounds(paid)} arrived, thank you. The rest can be paid from any phone at the table.
        </p>
      )}
      {open && left > 0 && (
        <form
          ref={form}
          onSubmit={(e) => {
            e.preventDefault();
            setPaid(paid + due);
            setOpen(false);
          }}
        >
          {!paid && (
            <>
              <fieldset className={s.ways}>
                <legend className={s.quietly}>How to pay</legend>
                {WAYS.map((w) => (
                  <label key={w.id} className={s.option}>
                    <input
                      type="radio"
                      name="way"
                      checked={way === w.id}
                      onChange={() => setWay(w.id)}
                    />
                    <span>{w.name}</span>
                  </label>
                ))}
              </fieldset>
              <dl>
                {GUESTS.map((g, i) => (
                  <div key={g} data-me={i === ME}>
                    <dt>{i === ME ? "You" : g}</dt>
                    <dd>{pounds(each[i])}</dd>
                  </div>
                ))}
              </dl>
              <p className={s.why}>{why}</p>
            </>
          )}
          <button type="submit" className={s.submit} aria-disabled={!due}>
            <span>{paid ? "Pay the rest" : "Pay now"}</span>
            <span>{pounds(due)}</span>
          </button>
        </form>
      )}
    </div>
  );
}
