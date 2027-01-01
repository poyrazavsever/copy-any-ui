"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useRef, useState } from "react";
import { Ask } from "./ask";
import { Balance } from "./balance";
import s from "./dash-leave.module.css";
import {
  at,
  type Kind,
  kinds,
  LEAD,
  type Leave,
  leaves,
  ME,
  monthNames,
  people,
  rangeText,
  split,
  type Team,
  TODAY,
  teams,
  weekday,
  YEAR,
} from "./data";
import { Requests } from "./requests";
import { Ribbon } from "./ribbon";

const monday = (d: number) => d - weekday(d);
const FIRST = monday(0);
const LAST = monday(YEAR - 1) - 35;
const inYear = (d: number) => Math.max(FIRST, Math.min(LAST, d));
const words = ["Nobody", "One person", "Two people", "Three people", "Four people", "Five people"];

export type Span = { from: number; to: number };

export function Planner() {
  const [all, setAll] = useState<Leave[]>(leaves);
  const [start, setStart] = useState(monday(TODAY) - 7);
  const [team, setTeam] = useState<Team | null>(null);
  const [chosen, setChosen] = useState("soledad");
  /** The days drawn in your own row, not sent yet. */
  const [draft, setDraft] = useState<Span | null>(null);
  const [said, setSaid] = useState<{ text: string; before: Leave[] } | null>(null);

  const shown = people.filter((p) => !team || p.team === team);
  const away = new Set(
    all.filter((l) => l.state === "approved" && l.from <= TODAY && l.to >= TODAY).map((l) => l.who),
  ).size;
  const middle = split(Math.max(0, Math.min(YEAR - 1, start + 20))).month;

  const side = useRef<HTMLElement>(null);
  const onPhone = () => matchMedia("(max-width: 699px)").matches;

  const show = (d: number) => {
    const seen = onPhone() ? 7 : 34;
    if (d < start || d > start + seen) setStart(inYear(monday(d) - (onPhone() ? 0 : 7)));
  };
  const answer = (leave: Leave, yes: boolean) => {
    setSaid({
      text: `${people.find((p) => p.id === leave.who)?.name}, ${rangeText(leave.from, leave.to)}: ${yes ? "approved" : "refused"}.`,
      before: all,
    });
    setChosen(leave.who);
    show(leave.from);
    // On a phone the day dots may be above the screen: bring them back before they leave.
    if (onPhone()) side.current?.scrollIntoView({ block: "start" });
    setAll(
      yes
        ? all.map((l) => (l.id === leave.id ? { ...l, state: "approved" } : l))
        : all.filter((l) => l.id !== leave.id),
    );
  };
  const send = (kind: Kind) => {
    if (!draft) return;
    setSaid({ text: `Sent to ${LEAD}, who answers for you.`, before: all });
    setAll([...all, { id: `own${all.length}`, who: ME, kind, ...draft, state: "asked" }]);
    setDraft(null);
    setChosen(ME);
  };
  const cancel = (leave: Leave) => {
    setSaid({ text: `${rangeText(leave.from, leave.to)} taken back.`, before: all });
    setAll(all.filter((l) => l.id !== leave.id));
  };

  return (
    <div className={s.desk}>
      <section className={s.board} aria-label="Leave planner">
        <header className={s.top}>
          <div>
            <h1>Who is away</h1>
            <p>{words[away] ?? `${away} people`} today, Tuesday 4 May</p>
          </div>
          <fieldset className={s.teams}>
            <legend className={s.hidden}>Team</legend>
            {[null, ...teams].map((t) => (
              <button
                key={t ?? "all"}
                type="button"
                aria-pressed={team === t}
                onClick={() => setTeam(t)}
              >
                {t ?? "Everyone"}
              </button>
            ))}
          </fieldset>
        </header>

        <nav className={s.year} aria-label="Move through the year">
          <button
            type="button"
            aria-label="One week back"
            disabled={start <= FIRST}
            onClick={() => setStart(inYear(start - 7))}
          >
            <ArrowLeft aria-hidden />
          </button>
          <div className={s.months}>
            <span
              className={s.window}
              aria-hidden="true"
              style={{ left: `${(Math.max(0, start) / YEAR) * 100}%` }}
            />
            {monthNames.map((m, i) => (
              <button
                key={m}
                type="button"
                aria-label={m}
                aria-current={i === middle ? "date" : undefined}
                onClick={() => setStart(inYear(monday(at(1, i + 1))))}
              >
                {m.slice(0, 3)}
              </button>
            ))}
          </div>
          <select
            className={s.pick}
            aria-label="Month"
            value={split(Math.max(0, start + 6)).month}
            onChange={(e) => setStart(inYear(monday(at(1, Number(e.target.value) + 1))))}
          >
            {monthNames.map((m, i) => (
              <option key={m} value={i}>
                {m} 2027
              </option>
            ))}
          </select>
          <button
            type="button"
            aria-label="One week on"
            disabled={start >= LAST}
            onClick={() => setStart(inYear(start + 7))}
          >
            <ArrowRight aria-hidden />
          </button>
        </nav>

        <Ribbon
          people={shown}
          leaves={all}
          start={start}
          chosen={chosen}
          draft={draft}
          onChoose={setChosen}
          onDraft={(d) => {
            setDraft(d);
            setSaid(null);
          }}
        />

        <ul className={s.key} aria-label="Colours">
          {Object.entries(kinds).map(([id, name]) => (
            <li key={id} data-kind={id}>
              <i aria-hidden="true" />
              {name}
            </li>
          ))}
          <li data-asked>
            <i aria-hidden="true" />
            Waiting for an answer
          </li>
        </ul>
      </section>

      <aside ref={side} className={s.side}>
        {draft ? (
          <Ask
            draft={draft}
            leaves={all}
            onDraft={setDraft}
            onSend={send}
            onClose={() => setDraft(null)}
          />
        ) : (
          <Balance key={chosen} who={chosen} leaves={all} onShow={show} onCancel={cancel} />
        )}
        <Requests
          leaves={all}
          said={said?.text}
          onAnswer={answer}
          onPick={(l) => {
            setChosen(l.who);
            setDraft(null);
            show(l.from);
          }}
          onUndo={() => {
            if (said) setAll(said.before);
            setSaid(null);
          }}
        />
      </aside>
    </div>
  );
}
