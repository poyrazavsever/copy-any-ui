"use client";

import { useEffect, useState } from "react";
import s from "./baker-simit.module.css";
import { BAKES, minutes } from "./data";

export function Trays() {
  const [next, setNext] = useState<string | null>(null);

  // The clock is read after the page has loaded, so the server and the browser agree.
  useEffect(() => {
    const read = () => {
      const now = new Date();
      const time = now.getHours() * 60 + now.getMinutes();
      const sunday = now.getDay() === 0;
      const today = BAKES.filter(
        (b) => !sunday || (minutes(b.at) >= 420 && minutes(b.at) <= minutes("12:00")),
      );
      setNext(today.find((b) => minutes(b.at) > time)?.at ?? "");
    };
    read();
    const timer = setInterval(read, 60000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className={s.trays} id="trays" aria-labelledby="trays-title">
      <div className={s.traysHead}>
        <h2 id="trays-title">A new tray, all day</h2>
        <p>A ring is at its best in the first hour. On Sundays we bake from 7:00 to 12:00 only.</p>
      </div>
      <ol>
        {BAKES.map((b) => (
          <li key={b.at} data-next={b.at === next}>
            <time dateTime={b.at.padStart(5, "0")}>{b.at}</time>
            <span>{b.what}</span>
          </li>
        ))}
        <li className={s.next}>
          {next && `The next tray comes out at ${next}.`}
          {next === "" && "That was the last tray for today. See you in the morning."}
          {next === null && "Seven trays a day, and the oven never quite cools down."}
        </li>
      </ol>
    </section>
  );
}
