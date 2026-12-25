"use client";

import { useEffect, useState } from "react";
import s from "./contact-map.module.css";

/** Opening and closing hour for every day, Sunday first. */
const week: ([number, number] | null)[] = [
  null,
  null,
  [9, 18],
  [9, 18],
  [9, 18],
  [9, 18],
  [10, 15],
];
const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function state(now: Date) {
  const [day, hour] = [now.getDay(), now.getHours() + now.getMinutes() / 60];
  const today = week[day];
  if (today && hour >= today[0] && hour < today[1])
    return { open: true, text: `Open now, until ${today[1]}:00` };
  if (today && hour < today[0])
    return { open: false, text: `Closed, opens today at ${today[0]}:00` };
  for (let i = 1; i < 8; i++) {
    const next = week[(day + i) % 7];
    if (next) {
      const name = i === 1 ? "tomorrow" : days[(day + i) % 7];
      return { open: false, text: `Closed, opens ${name} at ${next[0]}:00` };
    }
  }
  return { open: false, text: "Closed" };
}

export function Hours() {
  const [now, setNow] = useState<ReturnType<typeof state> | null>(null);
  useEffect(() => {
    const look = () => setNow(state(new Date()));
    let every = 0;
    // Nobody reads the clock in a hidden tab.
    const wake = () => {
      clearInterval(every);
      if (document.hidden) return;
      look();
      every = window.setInterval(look, 30000);
    };
    wake();
    document.addEventListener("visibilitychange", wake);
    return () => {
      clearInterval(every);
      document.removeEventListener("visibilitychange", wake);
    };
  }, []);

  return (
    <div className={s.hours}>
      <p data-open={now?.open || undefined}>{now ? now.text : "Open Tuesday to Saturday"}</p>
      <dl>
        <div>
          <dt>Tue to Fri</dt>
          <dd>9:00 to 18:00</dd>
        </div>
        <div>
          <dt>Saturday</dt>
          <dd>10:00 to 15:00</dd>
        </div>
      </dl>
    </div>
  );
}
