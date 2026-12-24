"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { type CSSProperties, useReducer, useState } from "react";
import {
  dateOf,
  dayOf,
  FIRST,
  growth,
  type Log,
  type Mark,
  milestones,
  monthGrid,
  say,
  startLog,
  streakOf,
  TODAY,
} from "./days";
import { Flame } from "./flame";
import { draw, outer, still, tongue } from "./flame-shape";
import s from "./game-streak.module.css";

type State = { log: Log; today: number; freezes: number; spark: number };
type Action = "play" | "freeze" | "undo" | "next";

const reached = (before: number, after: number) => milestones.some((m) => before < m && after >= m);

function step(state: State, action: Action): State {
  const { log, today, freezes, spark } = state;
  const streak = streakOf(log, today);
  if (action === "next") return log[today] ? { ...state, today: today + 1 } : state;
  if (action === "undo") {
    const { [today]: mark, ...rest } = log;
    if (!mark) return state;
    const gift = mark === "done" && reached(streakOf(rest, today), streak);
    return { ...state, log: rest, freezes: freezes + (mark === "frozen" ? 1 : gift ? -1 : 0) };
  }
  if (log[today]) return state;
  if (action === "freeze") {
    return freezes ? { ...state, log: { ...log, [today]: "frozen" }, freezes: freezes - 1 } : state;
  }
  return {
    log: { ...log, [today]: "done" },
    today,
    freezes: freezes + (reached(streak, streak + 1) ? 1 : 0),
    spark: spark + 1,
  };
}

const flameStill = draw(outer, still);
const tongueStill = draw(tongue, still);

function MiniFlame({ id, fill = 1, tall }: { id: string; fill?: number; tall?: boolean }) {
  return (
    <svg viewBox="30 0 340 445" aria-hidden="true">
      <clipPath id={id}>
        <path d={flameStill} />
        {tall && <path d={tongueStill} />}
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <rect className={s.miniOff} x="0" y="0" width="400" height="450" />
        <rect
          className={s.miniOn}
          x="0"
          y="0"
          width="400"
          height="450"
          style={{ transform: `translateY(${(1 - fill) * 100}%)` }}
        />
      </g>
    </svg>
  );
}

function DayMark({ mark, open }: { mark?: Mark; open?: boolean }) {
  return (
    <svg
      viewBox="0 0 64 74"
      className={s.mark}
      data-mark={mark ?? (open ? "open" : "none")}
      aria-hidden="true"
    >
      {mark === "frozen" && (
        <path className={s.markDrip} d="M12 48h16l-4 20q-4 6-8 0ZM37 54h14l-4 12q-3 5-6 0Z" />
      )}
      <circle className={s.markDisc} cx="32" cy="32" r="30" />
      {mark === "frozen" && <path className={s.markShade} d="M53 12A29 29 0 0 1 12 53Z" />}
      {mark && <path className={s.markTick} pathLength="1" d="M20 33l8.5 8.5L45 25" />}
    </svg>
  );
}

const words: Record<Mark | "none", string> = {
  done: "played",
  frozen: "frozen",
  none: "not played",
};
const week = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export function Streak() {
  const [state, act] = useReducer(step, { log: startLog, today: TODAY, freezes: 2, spark: 0 });
  const { log, today, freezes, spark } = state;
  const now = log[today];
  const streak = streakOf(log, today);
  const next = milestones.find((m) => m > streak);
  const big = now === "done" && milestones.includes(streak);
  const tomorrow = say(today + 1, { weekday: "long" });

  const line = big
    ? `That is ${streak}. Your flame grew, and you get a spare freeze.`
    : now === "done"
      ? "Played today. Close the lid, see you tomorrow."
      : now === "frozen"
        ? "Frozen for today. It thaws the next time you play."
        : "Fifteen minutes at the piano keeps it lit.";

  return (
    <>
      <header className={s.top}>
        <p className={s.brand}>Wick</p>
        <p className={s.count} data-kind="ice">
          <svg viewBox="0 0 24 28" aria-hidden="true">
            <path d="M12 1.5C16 7 21.5 11.5 21.5 17a9.5 9.5 0 0 1-19 0C2.5 11.5 8 7 12 1.5Z" />
          </svg>
          {freezes}
          <span className={s.srOnly}> freezes left</span>
        </p>
        <p className={s.count}>
          <MiniFlame id="streak-top" />
          {streak}
          <span className={s.srOnly}> days in a row</span>
        </p>
      </header>

      <section className={s.stage} aria-labelledby="streak-title">
        <Flame streak={streak} frozen={now === "frozen"} spark={spark} />

        <div className={s.strip}>
          <ol key={today} className={s.days} data-moved={today !== TODAY || undefined}>
            {Array.from({ length: 11 }, (_, i) => today - 8 + i).map((d) => {
              const mark = log[d];
              return (
                <li
                  key={d}
                  data-today={d === today || undefined}
                  data-far={d < today - 6 || d > today || undefined}
                >
                  <span aria-hidden="true">{say(d, { weekday: "narrow" })}</span>
                  <DayMark mark={mark} open={d === today} />
                  <span className={s.srOnly}>
                    {say(d, { weekday: "long" })},{" "}
                    {d > today ? "still to come" : words[mark ?? "none"]}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>

        <div className={s.say} aria-live="polite">
          <h1 id="streak-title">{streak} day streak</h1>
          <p>{line}</p>
        </div>

        <div className={s.actions}>
          {now ? (
            <>
              <button type="button" className={s.main} data-tone={now} onClick={() => act("next")}>
                On to {tomorrow}
              </button>
              <button type="button" className={s.second} onClick={() => act("undo")}>
                Undo
              </button>
            </>
          ) : (
            <>
              <button type="button" className={s.main} onClick={() => act("play")}>
                I played today
              </button>
              <button
                type="button"
                className={s.second}
                disabled={!freezes}
                onClick={() => act("freeze")}
              >
                {freezes ? "Freeze today instead" : "No freezes left"}
              </button>
            </>
          )}
        </div>
      </section>

      <aside className={s.side}>
        <Month key={`${dateOf(today).getUTCMonth()}`} log={log} today={today} />
        <section className={s.next} aria-labelledby="next-title">
          <h2 id="next-title">
            {next
              ? `${next - streak} ${next - streak === 1 ? "day" : "days"} to ${next}`
              : "Every flame lit"}
          </h2>
          <ol>
            {milestones.map((m, i) => {
              const from = milestones[i - 1] ?? 0;
              const fill = Math.max(0, Math.min(1, (streak - from) / (m - from)));
              return (
                <li
                  key={m}
                  data-lit={fill === 1 || undefined}
                  style={{ "--size": growth(m).size } as CSSProperties}
                >
                  <MiniFlame id={`streak-m${m}`} fill={fill} tall={growth(m).tongue > 0} />
                  <span>
                    {m}
                    <span className={s.srOnly}> days{fill === 1 ? ", reached" : ""}</span>
                  </span>
                </li>
              );
            })}
          </ol>
        </section>
      </aside>
    </>
  );
}

function Month({ log, today }: { log: Log; today: number }) {
  const start = dateOf(today);
  const [shift, setShift] = useState(0);
  const first = dateOf(dayOf(start.getUTCFullYear(), start.getUTCMonth() + shift, 1));
  const year = first.getUTCFullYear();
  const month = first.getUTCMonth();
  const firstDay = dayOf(year, month, 1);
  const played = Object.entries(log).filter(
    ([d, m]) => m === "done" && +d >= firstDay && +d < dayOf(year, month + 1, 1),
  ).length;

  return (
    <section className={s.month} aria-labelledby="month-title">
      <div className={s.monthHead}>
        <h2 id="month-title" aria-live="polite">
          {say(firstDay, { month: "long" })}
        </h2>
        <p>{played} played</p>
        <button
          type="button"
          aria-label="Earlier month"
          disabled={firstDay <= FIRST}
          onClick={() => setShift(shift - 1)}
        >
          <ChevronLeft aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Later month"
          disabled={shift >= 0}
          onClick={() => setShift(shift + 1)}
        >
          <ChevronRight aria-hidden="true" />
        </button>
      </div>
      <table>
        <thead>
          <tr>
            {week.map((w) => (
              <th key={w} scope="col" abbr={w}>
                {w[0]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {monthGrid(year, month).map((row) => (
            <tr key={row.find(Boolean)}>
              {row.map((d, i) => {
                if (!d) return <td key={week[i]} />;
                const mark = log[d];
                return (
                  <td
                    key={week[i]}
                    data-mark={mark}
                    data-today={d === today || undefined}
                    data-later={d > today || undefined}
                    data-left={(mark && i > 0 && row[i - 1] && log[d - 1] && true) || undefined}
                    data-right={(mark && i < 6 && row[i + 1] && log[d + 1] && true) || undefined}
                  >
                    <span>{dateOf(d).getUTCDate()}</span>
                    {mark && <span className={s.srOnly}> {words[mark]}</span>}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
