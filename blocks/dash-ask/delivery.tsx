import { useState } from "react";
import s from "./dash-ask.module.css";

const DAYS = [
  { day: "Thursday", date: 11, full: [] },
  { day: "Friday", date: 12, full: ["Morning"] },
  { day: "Saturday", date: 13, full: ["Morning", "Afternoon"] },
  { day: "Tuesday", date: 16, full: [] },
  { day: "Wednesday", date: 17, full: ["Afternoon"] },
  { day: "Thursday", date: 18, full: [] },
];
const TIMES = [
  { name: "Morning", hours: "8 to 12" },
  { name: "Afternoon", hours: "13 to 17" },
];

/** Six days in March, two times a day. */
export function Delivery() {
  const [held, setHeld] = useState("");
  return (
    <div>
      <div className={s.days}>
        {DAYS.map((d) => (
          <div className={`${s.rise} ${s.dayColumn}`} key={d.date}>
            <strong>{d.date}</strong>
            <h3>{d.day}</h3>
            {TIMES.map((t) => {
              const key = `${d.day} ${d.date} March, ${t.name.toLowerCase()}`;
              const full = d.full.includes(t.name);
              return (
                <button
                  aria-label={full ? `${key}, full` : key}
                  aria-pressed={held === key}
                  disabled={full}
                  key={t.name}
                  onClick={() => setHeld(held === key ? "" : key)}
                  type="button"
                >
                  {full ? "Full" : t.name}
                  {!full && <span>{t.hours}</span>}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <p className={`${s.rise} ${s.verdict}`} role="status">
        {held ? `Held for you: ${held}.` : "Pick a time and I hold it for you."}
      </p>
    </div>
  );
}
