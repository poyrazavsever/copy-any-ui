"use client";

import { type CSSProperties, type KeyboardEvent, useState } from "react";
import {
  clock,
  DAYS,
  type DayId,
  dayOf,
  GROUPS,
  groupLevel,
  isAdult,
  LANES,
  levelName,
  places,
} from "./school";
import { Jump, useSchool } from "./state";
import s from "./swim-school.module.css";

export function Timetable() {
  const { who, level, setChoice } = useSchool();
  const [day, setDay] = useState<DayId>("mon");
  const groups = GROUPS.filter((g) => g.day === day);
  const from = Math.min(...groups.map((g) => g.start));
  const to = Math.ceil(Math.max(...groups.map((g) => g.start + g.length)) / 30) * 30;
  const hours = Array.from({ length: (to - from) / 30 }, (_, i) => from + i * 30);
  const mine = level ? groupLevel(who, level) : null;

  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const now = DAYS.findIndex((d) => d.id === day);
    const next = { ArrowRight: now + 1, ArrowLeft: now - 1, Home: 0, End: DAYS.length - 1 }[
      event.key
    ];
    if (next === undefined) return;
    event.preventDefault();
    const target = DAYS[(next + DAYS.length) % DAYS.length];
    setDay(target.id);
    document.getElementById(`swim-tab-${target.id}`)?.focus();
  };

  return (
    <section className={s.timetable} id="timetable" aria-labelledby="timetable-title">
      <div className={s.timetableHead}>
        <h2 id="timetable-title">Who swims when</h2>
        <p>
          Ten lessons, the same time each week, from 11 January to 27 March. No lessons in half
          term.
        </p>
      </div>
      <div className={s.days} role="tablist" aria-label="Day" onKeyDown={onKey}>
        {DAYS.map((d) => (
          <button
            key={d.id}
            id={`swim-tab-${d.id}`}
            type="button"
            role="tab"
            aria-selected={day === d.id}
            aria-controls="swim-day"
            tabIndex={day === d.id ? 0 : -1}
            onClick={() => setDay(d.id)}
          >
            <span className={s.long}>{d.name}</span>
            <span className={s.brief}>{d.short}</span>
          </button>
        ))}
      </div>
      <div
        className={s.pool}
        id="swim-day"
        role="tabpanel"
        aria-labelledby={`swim-tab-${day}`}
        style={{ "--steps": (to - from) / 15 } as CSSProperties}
      >
        <div className={s.hours} aria-hidden="true">
          {hours.map((h) => (
            <span key={h}>{clock(h)}</span>
          ))}
        </div>
        {LANES.map((lane, i) => (
          <div className={s.laneRow} key={lane}>
            <h3>{lane}</h3>
            <ul>
              {groups
                .filter((g) => g.lane === i)
                .map((g) => (
                  <li
                    key={g.id}
                    style={
                      {
                        "--when": `${(g.start - from) / 15 + 1} / span ${g.length / 15}`,
                      } as CSSProperties
                    }
                  >
                    <Jump
                      to="#book"
                      className={s.slot}
                      data-full={g.free === 0}
                      data-mine={mine === g.level}
                      onJump={() => setChoice(g.id)}
                    >
                      <time>{clock(g.start)}</time>
                      <b>
                        {isAdult(g.level) ? "" : `${g.level} `}
                        {levelName(g.level)}
                      </b>
                      <span>{places(g.free)}</span>
                    </Jump>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
      <p className={s.note} aria-live="polite">
        {mine
          ? `${levelName(mine)} is marked in orange. ${dayOf(day).name} starts on ${dayOf(day).first}.`
          : `${dayOf(day).name} starts on ${dayOf(day).first}. Pick a full group to join its waiting list.`}
      </p>
    </section>
  );
}
