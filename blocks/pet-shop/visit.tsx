"use client";

import { type CSSProperties, type FormEvent, useState } from "react";
import { PHONE, pounds } from "./data";
import s from "./pet-shop.module.css";

type Mark = { kind: "advice" | "nails"; from: number; to: number; label: string };

const OPENS = 9;
const CLOSES = 18;

const WEEK: { day: string; from: number; to: number; marks: Mark[] }[] = [
  { day: "Monday", from: 0, to: 0, marks: [] },
  { day: "Tuesday", from: 9, to: 18, marks: [] },
  {
    ...{ day: "Wednesday", from: 9, to: 18 },
    marks: [{ kind: "nails", from: 14, to: 16, label: "Nails" }],
  },
  {
    ...{ day: "Thursday", from: 9, to: 18 },
    marks: [{ kind: "advice", from: 16, to: 17, label: "Advice" }],
  },
  { day: "Friday", from: 9, to: 18, marks: [] },
  {
    ...{ day: "Saturday", from: 9, to: 17 },
    marks: [{ kind: "nails", from: 10, to: 12, label: "Nails" }],
  },
  { day: "Sunday", from: 10, to: 14, marks: [] },
];

const at = (from: number, to: number) =>
  ({
    "--from": (from - OPENS) / (CLOSES - OPENS),
    "--long": (to - from) / (CLOSES - OPENS),
  }) as CSSProperties;

export function Week() {
  return (
    <table className={s.week}>
      <caption className={s.hidden}>Opening hours, advice hour and nail clipping</caption>
      <tbody>
        {WEEK.map(({ day, from, to, marks }) => (
          <tr key={day}>
            <th scope="row">{day}</th>
            <td className={s.hours}>{to ? `${from}:00 to ${to}:00` : "Closed"}</td>
            <td className={s.track}>
              {to > 0 && <i style={at(from, to)} />}
              {marks.map((mark) => (
                <span key={mark.label} data-kind={mark.kind} style={at(mark.from, mark.to)}>
                  {mark.label}
                  <span className={s.hidden}>{` ${mark.from}:00 to ${mark.to}:00`}</span>
                </span>
              ))}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const CLIPS = [
  { who: "Dog", price: 1200 },
  { who: "Cat", price: 1000 },
  { who: "Rabbit", price: 1000 },
  { who: "Budgie", price: 800 },
];

const TIMES = {
  Wednesday: ["14:00", "14:30", "15:00", "15:30"],
  Saturday: ["10:00", "10:30", "11:00", "11:30"],
};
const TAKEN = ["Wednesday 15:00", "Saturday 10:00", "Saturday 10:30"];

export function Clipping() {
  const [who, setWho] = useState(CLIPS[0]);
  const [slot, setSlot] = useState("Wednesday 14:00");
  const [done, setDone] = useState(false);

  const book = (event: FormEvent) => {
    event.preventDefault();
    setDone(true);
  };

  return (
    <form className={s.clipping} onSubmit={book}>
      <h3>Nail clipping</h3>
      <p>Fifteen calm minutes. If your animal has had enough, we stop and you pay nothing.</p>
      <fieldset className={s.choice}>
        <legend>Whose nails?</legend>
        {CLIPS.map((option) => (
          <label key={option.who}>
            <input
              type="radio"
              name="clip"
              checked={option.who === who.who}
              onChange={() => {
                setWho(option);
                setDone(false);
              }}
            />
            <span>
              {option.who} {pounds(option.price)}
            </span>
          </label>
        ))}
      </fieldset>
      {Object.entries(TIMES).map(([day, times]) => (
        <fieldset key={day} className={s.choice}>
          <legend>Next {day}</legend>
          {times.map((time) => {
            const value = `${day} ${time}`;
            return (
              <label key={value}>
                <input
                  type="radio"
                  name="slot"
                  disabled={TAKEN.includes(value)}
                  checked={value === slot}
                  onChange={() => {
                    setSlot(value);
                    setDone(false);
                  }}
                />
                <span>{time}</span>
              </label>
            );
          })}
        </fieldset>
      ))}
      <button type="submit" className={s.button}>
        Book {slot}
      </button>
      <p role="status" className={s.small}>
        {done
          ? `Booked: ${who.who.toLowerCase()}, ${slot}, ${pounds(who.price)}. Pay at the counter.`
          : `Crossed out means taken. To change a time, ring ${PHONE}.`}
      </p>
    </form>
  );
}
