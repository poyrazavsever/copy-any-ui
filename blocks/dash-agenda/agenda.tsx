"use client";

import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import s from "./dash-agenda.module.css";
import { Day } from "./day";
import { Helper } from "./helper";
import {
  type Book,
  clock,
  close,
  type Entry,
  fit,
  gaps,
  lastDay,
  longest,
  open,
  shortest,
  sorted,
  span,
  start,
  type Task,
  today,
  weekday,
  weeks,
} from "./month";

const two = (n: number) => String(n).padStart(2, "0");
const letters = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function summary(list: Entry[]) {
  const free = gaps(list);
  const best = longest(free);
  if (!best) return "Not a minute left. Move something and I will find you a break.";
  if (!list.length) return "Nothing planned. The whole day is yours.";
  const sum = free.reduce((a, g) => a + g.to - g.from, 0);
  return free.length === 1
    ? `${span(sum)} free, all in one piece from ${clock(best.from)}.`
    : `${span(sum)} free. The longest piece runs from ${clock(best.from)} to ${clock(best.to)}.`;
}

export function Agenda() {
  const [book, setBook] = useState<Book>(start);
  const [past, setPast] = useState<Book[]>([]);
  const [day, setDay] = useState(today);
  const [editing, setEditing] = useState<string>();
  const [focus, setFocus] = useState<string>();
  const [target, setTarget] = useState<number>();
  const [live, setLive] = useState<Entry[]>();
  const [said, setSaid] = useState<string>();
  const [talking, setTalking] = useState(false);
  const quiet = useRef<ReturnType<typeof setTimeout>>(undefined);

  const entries = useMemo(() => sorted(book.days[day] ?? []), [book, day]);
  const free = useMemo(() => gaps(live ?? entries), [live, entries]);
  useEffect(() => () => clearTimeout(quiet.current), []);

  function say(text: string) {
    setSaid(text);
    setTalking(true);
    clearTimeout(quiet.current);
    quiet.current = setTimeout(() => setTalking(false), 2600);
  }

  function commit(next: Book, text?: string) {
    setPast([...past.slice(-20), book]);
    setBook(next);
    if (text) say(text);
    else setSaid(undefined);
  }

  const withDay = (list: Entry[], from = book, d = day): Book => ({
    ...from,
    days: { ...from.days, [d]: list },
  });
  const without = (id: string) => entries.filter((e) => e.id !== id);

  function go(next: number) {
    if (next < 1 || next > lastDay) return;
    setDay(next);
    setEditing(undefined);
    setFocus(undefined);
    setSaid(undefined);
  }

  function change(entry: Entry, kind: "new" | "move" | "name") {
    const next = withDay([...without(entry.id), entry]);
    if (kind === "name") {
      setBook(next);
      setEditing(undefined);
      setFocus(entry.id);
      return;
    }
    commit(next);
    setFocus(undefined);
    setEditing(kind === "new" ? entry.id : undefined);
  }

  function remove(entry: Entry) {
    const next = withDay(without(entry.id));
    if (entry.task)
      next.tasks = [
        ...book.tasks,
        { id: entry.task, title: entry.title, length: entry.to - entry.from },
      ];
    commit(next);
    setEditing(undefined);
  }

  function toDay(entry: Entry, to: number) {
    if (to < 1 || to > lastDay) return;
    const there = book.days[to] ?? [];
    const length = entry.to - entry.from;
    const from = fit(there, length, entry.from);
    if (from === undefined) {
      say(`${weekday(to)} has no room for ${span(length)}. I left it where it was.`);
      return;
    }
    const moved = { ...entry, from, to: from + length };
    commit(
      withDay([...there, moved], withDay(without(entry.id)), to),
      `${entry.title} is now on ${weekday(to)} at ${clock(from)}.`,
    );
    setDay(to);
    setFocus(entry.id);
  }

  function plan(task: Task) {
    const gap = free.find((g) => g.to - g.from >= task.length);
    if (!gap) {
      const later = Array.from({ length: lastDay - day }, (_, i) => day + 1 + i).find((d) =>
        gaps(book.days[d] ?? []).some((g) => g.to - g.from >= task.length),
      );
      say(
        `No ${span(task.length)} left here.${later ? ` ${weekday(later)} ${later} has the room.` : ""}`,
      );
      return;
    }
    const entry: Entry = {
      id: task.id,
      task: task.id,
      title: task.title,
      from: gap.from,
      to: gap.from + task.length,
      tone: "plum",
    };
    const next = withDay([...entries, entry]);
    next.tasks = book.tasks.filter((t) => t.id !== task.id);
    commit(next, `Done. ${task.title}, ${clock(entry.from)} to ${clock(entry.to)}.`);
  }

  function holdHour() {
    const best = longest(free);
    if (!best || best.to - best.from < 60) {
      say("There is no free hour in one piece. Gather your free time first.");
      return;
    }
    const entry: Entry = {
      id: `h${day}-${best.from}-${past.length}`,
      title: "Just for you",
      from: best.from,
      to: best.from + 60,
      tone: "moss",
    };
    commit(
      withDay([...entries, entry]),
      `Held. ${clock(best.from)} to ${clock(entry.to)} is yours.`,
    );
  }

  function gather() {
    if (free.length < 2) {
      say(free.length ? "It is already in one piece." : "There is nothing to gather here.");
      return;
    }
    let at = open;
    let moved = 0;
    const next = entries.map((entry) => {
      const from = at;
      at += entry.to - entry.from;
      if (from !== entry.from) moved += 1;
      return { ...entry, from, to: at };
    });
    commit(
      withDay(next),
      `I moved ${moved === 1 ? "one thing" : `${moved} things`}. From ${clock(at)} on, ${span(close - at)} in one piece.`,
    );
  }

  function undo() {
    const last = past.at(-1);
    if (!last) return;
    setBook(last);
    setPast(past.slice(0, -1));
    setEditing(undefined);
    setSaid("Put back the way it was.");
  }

  function add() {
    const best = longest(free);
    if (!best || best.to - best.from < shortest) {
      say("This day is full.");
      return;
    }
    change(
      {
        id: `p${day}-${best.from}-${past.length}`,
        title: "",
        from: best.from,
        to: Math.min(best.to, best.from + 60),
        tone: "lake",
      },
      "new",
    );
  }

  const next = [day + 1, day + 2].filter((d) => d <= lastDay);

  return (
    <div className={s.shell}>
      <div className={s.side}>
        <section className={s.month} aria-label="Choose a day">
          <table>
            <thead>
              <tr>
                {letters.map((l) => (
                  <th key={l} scope="col" abbr={l}>
                    {l.slice(0, 2)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {weeks.map((week) => (
                <tr key={week[0]} data-current={week.includes(day) || undefined}>
                  {week.map((d) => (
                    <td key={d}>
                      {d > 0 && (
                        <button
                          type="button"
                          data-day={d}
                          data-target={target === d || undefined}
                          data-today={d === today || undefined}
                          aria-current={d === day ? "date" : undefined}
                          aria-label={`${weekday(d)} ${d} January, ${(book.days[d] ?? []).length} planned`}
                          onClick={() => go(d)}
                        >
                          {d}
                          <span className={s.dots}>
                            {(book.days[d] ?? []).slice(0, 3).map((e) => (
                              <i key={e.id} data-tone={e.tone} />
                            ))}
                          </span>
                        </button>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section className={s.tasks} aria-labelledby="agenda-tasks">
          <h2 id="agenda-tasks" className={s.sideTitle}>
            Still to place
          </h2>
          {book.tasks.length ? (
            <ul>
              {book.tasks.map((task) => (
                <li key={task.id}>
                  <button type="button" onClick={() => plan(task)}>
                    <span>
                      {task.title}
                      <small>{span(task.length)}</small>
                    </span>
                    <Plus aria-hidden="true" />
                    <span className={s.srOnly}>, put it in the first gap</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p>Everything has a place.</p>
          )}
        </section>
      </div>

      <main className={s.main}>
        <header className={s.top}>
          <h1>
            January <span>2027</span>
          </h1>
          <div className={s.tools}>
            <button
              type="button"
              className={s.round}
              onClick={() => go(day - 1)}
              disabled={day === 1}
              aria-label="Day before"
            >
              <ChevronLeft aria-hidden="true" />
            </button>
            <button
              type="button"
              className={s.round}
              onClick={() => go(day + 1)}
              disabled={day === lastDay}
              aria-label="Day after"
            >
              <ChevronRight aria-hidden="true" />
            </button>
            <button type="button" className={s.new} onClick={add}>
              New entry
            </button>
          </div>
        </header>

        <section className={s.day} aria-label={`${weekday(day)} ${day} January`}>
          <h2 className={s.date}>
            <span className={s.numeral}>
              <span key={day}>{two(day)}</span>
            </span>
            <span className={s.weekday}>{weekday(day).slice(0, 3)}</span>
          </h2>
          <Day
            key={day}
            day={day}
            entries={entries}
            editing={editing}
            focus={focus}
            onEdit={setEditing}
            onChange={change}
            onDay={toDay}
            onTarget={setTarget}
            onLive={setLive}
            onRemove={remove}
          />
        </section>

        {next.map((d) => (
          <section
            key={d}
            className={s.later}
            data-day={d}
            data-target={target === d || undefined}
            aria-label={`${weekday(d)} ${d} January`}
          >
            <h2 className={s.date}>
              <button type="button" onClick={() => go(d)} aria-label={`Open ${weekday(d)} ${d}`}>
                <span className={s.numeral}>
                  <span key={d}>{two(d)}</span>
                </span>
              </button>
              <span className={s.weekday}>{weekday(d).slice(0, 3)}</span>
            </h2>
            {(book.days[d] ?? []).length ? (
              <ul className={s.list}>
                {sorted(book.days[d] ?? []).map((entry) => (
                  <li key={entry.id} data-tone={entry.tone}>
                    <span className={s.when}>
                      {clock(entry.from)} to {clock(entry.to)}
                    </span>
                    <span className={s.name}>{entry.title}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={s.nothing}>Nothing planned</p>
            )}
          </section>
        ))}
        <p id="agenda-keys" className={s.srOnly}>
          Up and down move it by 15 minutes, with shift they change the length. Left and right move
          it to another day. Enter renames, delete removes.
        </p>
      </main>

      <Helper
        free={free}
        text={live ? summary(live) : (said ?? summary(entries))}
        talking={talking && !live}
        canUndo={past.length > 0}
        onHold={holdHour}
        onGather={gather}
        onUndo={undo}
      />
    </div>
  );
}
