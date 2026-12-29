"use client";

import { clock, hours } from "./load";
import s from "./movers-boxes.module.css";
import { useMove } from "./store";

const START = 8 * 60;
const LUNCH = 30;

export function Day() {
  const { load, quote, wePack, weeks } = useMove();
  const steps = [
    {
      id: "pack",
      minutes: quote.pack,
      name: "We pack, you point",
      text: `${load.boxes} boxes, filled in front of you. Each one gets its room written on two sides.`,
    },
    {
      id: "load",
      minutes: quote.load,
      name: "The van fills up",
      text: `${wePack ? "Heavy" : "Blankets on the floors, then heavy"} pieces first, against the cab. You walk through the empty rooms with us before we shut it.`,
    },
    {
      id: "lunch",
      minutes: LUNCH,
      name: "Lunch",
      text: "Ours to pay for, and never on your bill.",
    },
    {
      id: "drive",
      minutes: quote.drive,
      name: weeks ? "The drive to our store" : "The drive",
      text: weeks
        ? "You are done for the day. We ring when the van is at the store."
        : "Go ahead of us and put the kettle on. We ring when we are ten minutes away.",
    },
    {
      id: "unload",
      minutes: quote.unload,
      name: weeks ? "Into your pods" : "Everything in its room",
      text: weeks
        ? "Wrapped, listed and locked. You get the list the same evening."
        : "Beds are put together first, so tonight is sorted. Boxes go where the label says.",
    },
  ].filter((step) => step.minutes > 0);

  let at = START;
  const rows = steps.map((step) => {
    const from = at;
    at += step.minutes;
    return { ...step, from };
  });
  const longest = Math.max(...steps.map((step) => step.minutes));
  const end = weeks ? `Locked away by ${clock(at)}.` : `You are in by ${clock(at)}.`;

  return (
    <section className={s.day} id="day" aria-labelledby="day-title">
      <h2 id="day-title">We knock at eight. {load.volume > 0 && end}</h2>
      {load.volume ? (
        <ol className={s.hours}>
          {rows.map((row) => (
            <li key={row.id} data-free={row.id === "lunch" || undefined}>
              <time>{clock(row.from)}</time>
              <h3>{row.name}</h3>
              <p>{row.text}</p>
              <span className={s.length}>
                <i style={{ transform: `scaleX(${row.minutes / longest})` }} aria-hidden="true" />
                {hours(row.minutes)}
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className={s.nothing}>
          The rest of the day depends on your list. <a href="#top">Put something in the van</a> and
          the hours appear here.
        </p>
      )}
    </section>
  );
}
