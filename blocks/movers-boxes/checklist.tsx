"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import s from "./movers-boxes.module.css";
import { useMove } from "./store";

const WEEKS: { weeks: number; tasks: string[] }[] = [
  {
    weeks: 8,
    tasks: [
      "Tell your landlord, or fix the date with your buyer",
      "Book the van",
      "Measure the new front door",
    ],
  },
  {
    weeks: 6,
    tasks: ["Give away what you will not carry twice", "Ask the new school for a place"],
  },
  { weeks: 4, tasks: ["Move broadband, power and water", "Send the post on", "Order your boxes"] },
  {
    weeks: 2,
    tasks: ["Pack books and winter clothes", "Ask the council about a parking space for the van"],
  },
  {
    weeks: 1,
    tasks: [
      "Eat the freezer empty",
      "Pack one bag as if for a weekend away",
      "Take a photo of the cables behind the TV",
    ],
  },
  { weeks: 0, tasks: ["Read the meters", "Leave the keys and look in the oven"] },
];
const ALL = WEEKS.flatMap((w) => w.tasks).length;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2027-05-14" and 2 weeks give "30 Apr". */
function before(date: string, weeks: number) {
  const day = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(day.getTime())) return "";
  day.setUTCDate(day.getUTCDate() - weeks * 7);
  return `${day.getUTCDate()} ${MONTHS[day.getUTCMonth()]}`;
}

export function Checklist() {
  const { date, setDate } = useMove();
  const [done, setDone] = useState<string[]>([WEEKS[0].tasks[0]]);
  const toggle = (task: string) =>
    setDone(done.includes(task) ? done.filter((t) => t !== task) : [...done, task]);

  return (
    <section className={s.checklist} id="checklist" aria-labelledby="check-title">
      <div className={s.checkHead}>
        <h2 id="check-title">Eight weeks to go</h2>
        <label className={s.date}>
          Moving day
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <p aria-live="polite">
          <b>{done.length}</b> of {ALL} done
        </p>
        <span className={s.bar} aria-hidden="true">
          <i style={{ transform: `scaleX(${done.length / ALL})` }} />
        </span>
      </div>
      <ol className={s.weeks}>
        {WEEKS.map(({ weeks, tasks }) => (
          <li key={weeks}>
            <h3>
              {weeks === 0 ? "The day" : weeks === 1 ? "1 week" : `${weeks} weeks`}
              {date && <small>{before(date, weeks)}</small>}
            </h3>
            <ul>
              {tasks.map((task) => (
                <li key={task}>
                  <label className={s.task}>
                    <input
                      type="checkbox"
                      checked={done.includes(task)}
                      onChange={() => toggle(task)}
                    />
                    <span className={s.tick} aria-hidden="true">
                      <Check size={18} strokeWidth={3} />
                    </span>
                    <span>{task}</span>
                  </label>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
}
