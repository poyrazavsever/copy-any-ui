"use client";

import { Eye, EyeOff, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Bars, Dots, Hours, Steps, Words } from "./charts";
import s from "./dash-survey.module.css";
import {
  fitting,
  type Group,
  groupsOf,
  type Picks,
  percent,
  type Question,
  type QuestionId,
  questions,
} from "./data";
import { guests } from "./guests";
import { Voices } from "./voices";

const charts = { back: Dots, table: Steps, words: Words, hour: Hours, company: Bars };

/** One plain sentence under the question: the answer most people gave. */
const sumUp = (q: Question, groups: Group[]) => {
  const best = (g: Group) => g.counts.indexOf(Math.max(...g.counts));
  const line = (g: Group) => {
    if (!g.size) return "nobody here";
    if (q.id === "back") return `${percent(g.counts[0], g.size)}% say yes`;
    if (q.id === "table")
      return `${percent(g.counts[3] + g.counts[4], g.size)}% say yes or rather yes`;
    if (q.id === "words") return `"${q.answers[best(g)]}" comes first`;
    if (q.id === "hour") return `most came after ${q.answers[best(g)]}`;
    return `${q.answers[best(g)].toLowerCase()}, say ${percent(g.counts[best(g)], g.size)}%`;
  };
  return groups.length > 1
    ? groups.map((g) => `${g.name}: ${line(g)}`)
    : [line(groups[0]).replace(/^./, (c) => c.toUpperCase())];
};

export function Report() {
  const [picks, setPicks] = useState<Picks>({});
  const [split, setSplit] = useState(false);
  const [hidden, setHidden] = useState<QuestionId[]>([]);
  const [menu, setMenu] = useState(false);
  const [at, setAt] = useState<QuestionId>("back");
  const sheet = useRef<HTMLDivElement>(null);

  const left = fitting(guests, picks);
  const picked = questions.filter((q) => picks[q.id] !== undefined);
  const shown = questions.filter((q) => !hidden.includes(q.id));

  const pick = (q: QuestionId, answer: number) =>
    setPicks(({ [q]: old, ...rest }) => (old === answer ? rest : { ...rest, [q]: answer }));
  const drop = (q: QuestionId) => setPicks(({ [q]: _, ...rest }) => rest);

  // The list on the left follows the question you are reading.
  useEffect(() => {
    const box = sheet.current;
    if (!box) return;
    const look = () => {
      const line = innerHeight * 0.42;
      const all = [...box.querySelectorAll<HTMLElement>("[data-question]")];
      const end = box.scrollTop > 0 && box.scrollTop + box.clientHeight >= box.scrollHeight - 4;
      const now = end
        ? all[all.length - 1]
        : (all.filter((e) => e.getBoundingClientRect().top <= line).pop() ?? all[0]);
      if (now) setAt(now.dataset.question as QuestionId);
    };
    look();
    box.addEventListener("scroll", look, { passive: true });
    return () => box.removeEventListener("scroll", look);
  }, []);

  const go = (q: QuestionId) => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setMenu(false);
    sheet.current
      ?.querySelector(`[data-question="${q}"]`)
      ?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
  };
  const toggle = (q: QuestionId) =>
    setHidden((h) => (h.includes(q) ? h.filter((x) => x !== q) : [...h, q]));

  return (
    <div className={s.report}>
      <nav className={s.list} aria-label="Questions" data-open={menu}>
        <h1>The garden café in May</h1>
        <button
          type="button"
          className={s.menu}
          aria-expanded={menu}
          aria-label="Questions"
          onClick={() => setMenu(!menu)}
        >
          {menu ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
        </button>
        <ol>
          {questions.map((q) => {
            const off = hidden.includes(q.id);
            return (
              <li key={q.id} data-off={off}>
                <button
                  type="button"
                  disabled={off}
                  aria-current={!off && at === q.id ? "location" : undefined}
                  onClick={() => go(q.id)}
                >
                  {q.short}
                </button>
                <button
                  type="button"
                  aria-pressed={!off}
                  aria-label={`${q.short} in the report`}
                  onClick={() => toggle(q.id)}
                >
                  {off ? (
                    <EyeOff size={19} aria-hidden="true" />
                  ) : (
                    <Eye size={19} aria-hidden="true" />
                  )}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className={s.sheet} ref={sheet}>
        <header className={s.who} data-picked={picked.length > 0}>
          <p role="status">
            <b>{left.length}</b> {picked.length ? `of ${guests.length} guests` : "guests answered"}
          </p>
          <ul>
            {picked.map((q) => (
              <li key={q.id}>
                <button
                  type="button"
                  aria-label={`Let go: ${q.reads[picks[q.id] ?? 0]}`}
                  onClick={() => drop(q.id)}
                >
                  {q.reads[picks[q.id] ?? 0]}
                  <X size={17} aria-hidden="true" />
                </button>
              </li>
            ))}
            {picked.length > 0 && (
              <li>
                <button type="button" className={s.everyone} onClick={() => setPicks({})}>
                  Back to everyone
                </button>
              </li>
            )}
          </ul>
          <label className={s.split}>
            <input
              type="checkbox"
              role="switch"
              aria-checked={split}
              checked={split}
              onChange={(e) => setSplit(e.target.checked)}
            />
            <i aria-hidden="true" />
            Weekday and weekend
          </label>
        </header>

        {shown.map((q) => {
          // A question does not count its own pick, so its other answers stay to choose from.
          const groups = groupsOf(fitting(guests, picks, q.id), q, split);
          const Chart = q.id === "text" ? null : charts[q.id];
          return (
            <section key={q.id} className={s.question} data-question={q.id} aria-label={q.title}>
              <div>
                <h2>{q.title}</h2>
                {q.id === "text" ? (
                  <p>
                    {left.filter((g) => g.text).length} of {left.length} wrote something
                  </p>
                ) : (
                  sumUp(q, groups).map((line) => <p key={line}>{line}</p>)
                )}
              </div>
              {Chart ? (
                <Chart
                  question={q}
                  groups={groups}
                  picked={picks[q.id]}
                  onPick={(i) => pick(q.id, i)}
                />
              ) : (
                <Voices guests={left} />
              )}
            </section>
          );
        })}
        {shown.length === 0 && (
          <p className={s.nothing}>Every question is hidden. Open an eye in the list to see it.</p>
        )}
      </div>
    </div>
  );
}
