"use client";

import { ChevronDown, Search, X } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Answer, type Vote } from "./answer";
import s from "./faq-split.module.css";
import { Found, hits } from "./found";
import { person, type Question, questions } from "./questions";

/** From this width the answer stands beside the list. Below it, it unfolds under its question. */
const WIDE = "(min-width: 60rem)";
const last = questions.length - 1;

function Row({ question, words, count }: { question: Question; words: string; count: number }) {
  return (
    <>
      <span className={s.ask}>
        <Found text={question.ask} words={words} />
      </span>
      {count > 0 && (
        <span className={s.count}>
          {count}
          <span className={s.hidden}> found</span>
        </span>
      )}
      <ChevronDown className={s.chevron} aria-hidden="true" size={20} />
    </>
  );
}

export function Desk() {
  const [at, setAt] = useState(0);
  const [folded, setFolded] = useState(false);
  const [words, setWords] = useState("");
  const [votes, setVotes] = useState<Record<string, Vote | undefined>>({});
  const stack = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const rows = useRef<(HTMLButtonElement | null)[]>([]);
  /** On a phone: where the pressed question stood, so it stays under the finger. */
  const held = useRef<number | null>(null);

  const counts = questions.map((q) => hits(q, words));
  const total = counts.reduce((a, b) => a + b, 0);
  const under = counts.filter(Boolean).length;
  const searching = words.trim().length > 1;

  useLayoutEffect(() => {
    const row = rows.current[at];
    if (!row) return;
    if (held.current !== null) {
      window.scrollBy({ top: row.getBoundingClientRect().top - held.current, behavior: "instant" });
      held.current = null;
    }
    const place = () => {
      const top = stack.current?.getBoundingClientRect().top ?? 0;
      const box = row.getBoundingClientRect();
      stack.current?.style.setProperty("--y", `${box.top - top + box.height / 2}px`);
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [at]);

  // Beside the list one answer is always open.
  useEffect(() => {
    const wide = window.matchMedia(WIDE);
    const unfold = () => wide.matches && setFolded(false);
    wide.addEventListener("change", unfold);
    return () => wide.removeEventListener("change", unfold);
  }, []);

  const open = (i: number) => {
    setAt(i);
    setFolded(false);
  };

  const press = (i: number) => {
    const wide = window.matchMedia(WIDE).matches;
    if (!wide && i === at) return setFolded(!folded);
    if (!wide) held.current = rows.current[i]?.getBoundingClientRect().top ?? null;
    open(i);
  };

  const walk = (e: KeyboardEvent, i: number) => {
    const to = {
      ArrowDown: i === last ? 0 : i + 1,
      ArrowUp: i === 0 ? last : i - 1,
      Home: 0,
      End: last,
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    rows.current[to]?.focus();
    if (window.matchMedia(WIDE).matches) open(to);
  };

  const search = (next: string) => {
    setWords(next);
    const found = questions.map((q) => hits(q, next));
    if (!found[at] && found.some(Boolean)) open(found.findIndex(Boolean));
  };

  /** Steps to the next or previous question that holds the word. */
  const step = (by: 1 | -1) => {
    for (let n = 1; n <= questions.length; n++) {
      const i = (at + by * n + questions.length * n) % questions.length;
      if (counts[i]) return open(i);
    }
  };

  const searchKeys = (e: KeyboardEvent) => {
    if (e.key === "Escape") search("");
    else if (searching && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      step(e.key === "ArrowDown" ? 1 : -1);
    }
  };

  let note = "We mark your word in every answer.";
  if (searching && !total) note = `Nothing on that word. ${person.name} may know.`;
  if (searching && total) {
    note = `Found ${total === 1 ? "once" : `${total} times`}, under ${under} ${under === 1 ? "question" : "questions"}.`;
  }

  return (
    <>
      <div className={s.head}>
        <h2 id="faq-split-title">Bike cover, in plain words</h2>
        <search>
          <form
            className={s.search}
            onSubmit={(e) => {
              e.preventDefault();
              step(1);
            }}
          >
            <Search aria-hidden="true" size={20} />
            <input
              ref={field}
              type="text"
              enterKeyHint="search"
              autoComplete="off"
              aria-label="Search the answers"
              aria-describedby="faq-split-note"
              placeholder="Try battery or Spain"
              value={words}
              onChange={(e) => search(e.target.value)}
              onKeyDown={searchKeys}
            />
            {words && (
              <button
                type="button"
                aria-label="Clear the search"
                onClick={() => {
                  search("");
                  field.current?.focus();
                }}
              >
                <X aria-hidden="true" size={20} />
              </button>
            )}
          </form>
        </search>
        <p className={s.note} id="faq-split-note" role="status">
          {note}
        </p>
      </div>

      <div className={s.panel} aria-hidden="true" />

      <div
        className={s.stack}
        ref={stack}
        data-folded={folded || undefined}
        data-searching={searching || undefined}
        style={{ "--at": at, "--rows": questions.length } as CSSProperties}
      >
        <div className={s.track} aria-hidden="true">
          <span className={s.marker} />
        </div>
        <ol className={s.list}>
          {questions.map((q, i) => (
            <li
              key={q.id}
              data-open={i === at || undefined}
              data-found={counts[i] > 0 || undefined}
            >
              <h3>
                <button
                  type="button"
                  className={s.row}
                  ref={(el) => {
                    rows.current[i] = el;
                  }}
                  aria-expanded={i === at && !folded}
                  aria-controls={`answer-${q.id}`}
                  onClick={() => press(i)}
                  onKeyDown={(e) => walk(e, i)}
                >
                  <Row question={q} words={words} count={counts[i]} />
                </button>
              </h3>
              <Answer
                question={q}
                words={words}
                vote={votes[q.id]}
                onVote={(vote) =>
                  setVotes((all) => ({ ...all, [q.id]: all[q.id] === vote ? undefined : vote }))
                }
              />
            </li>
          ))}
        </ol>
        {/* The same questions in white, seen only through the marker as it passes. */}
        <div className={`${s.track} ${s.over}`} aria-hidden="true">
          <div className={s.glass}>
            <div className={s.ghost}>
              {questions.map((q, i) => (
                <div className={s.row} key={q.id}>
                  <Row question={q} words={words} count={counts[i]} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className={s.person}>
        <div>
          <h3>Rather ask a person?</h3>
          <p>
            {person.name} picks up
            {person.hours.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </p>
          <a href={person.href}>{person.phone}</a>
        </div>
        {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
        <img
          src="/blocks/faq-split/phone.webp"
          alt={`${person.name}, laughing, with long curly hair and a work jacket`}
          width={900}
          height={845}
        />
      </div>
    </>
  );
}
