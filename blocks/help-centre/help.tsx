"use client";

import { Search, X } from "lucide-react";
import { type KeyboardEvent, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnswerView } from "./answer-view";
import { ANSWERS, ASKED_TODAY, answerById, TOPICS, type Way } from "./answers";
import s from "./help-centre.module.css";
import { mark, search } from "./search";
import { Talk } from "./talk";
import { Track } from "./track";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const fromHash = () => answerById(location.hash.replace(/^#help\//, ""))?.id ?? null;
const SLIDE = { duration: 620, easing: "cubic-bezier(0.3, 0.9, 0.25, 1)" };

export function Help() {
  const [open, setOpen] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [way, setWay] = useState<Way>("write");
  const head = useRef<HTMLElement>(null);
  const field = useRef<HTMLFormElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const before = useRef<{ head: DOMRect; field: DOMRect } | null>(null);
  const answer = answerById(open);
  const hits = search(query);
  const searching = query.trim().length > 0;

  // the address of an answer is its hash, so back, forward and shared links work
  useEffect(() => {
    const follow = () => {
      if (!/^#help(\/|$)/.test(location.hash) && location.hash) return;
      const next = fromHash();
      if (head.current && field.current)
        before.current = {
          head: head.current.getBoundingClientRect(),
          field: field.current.getBoundingClientRect(),
        };
      setOpen(next);
      setQuery("");
      scrollTo({ top: 0, behavior: "instant" });
    };
    if (fromHash()) setOpen(fromHash());
    addEventListener("hashchange", follow);
    return () => removeEventListener("hashchange", follow);
  }, []);

  // the field slides up and becomes the page head, the answer unfolds under it
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when another answer is shown
  useLayoutEffect(() => {
    const old = before.current;
    before.current = null;
    if (!old || !head.current || !field.current || !body.current) return;
    document.getElementById("answer-title")?.focus({ preventScroll: true });
    if (calm()) return;
    const now = head.current.getBoundingClientRect();
    const line = field.current.getBoundingClientRect();
    const grow = old.head.height / now.height;
    const drop = old.head.bottom > 0 ? old.head.height - now.height : 0;
    if (drop !== 0) {
      head.current.firstElementChild?.animate(
        [{ transform: `scaleY(${grow})` }, { transform: "none" }],
        SLIDE,
      );
      const scale = old.field.height / line.height;
      field.current.animate(
        [
          {
            transform: `translate(${old.field.left - line.left}px, ${old.field.top - line.top}px) scale(${scale})`,
          },
          { transform: "none" },
        ],
        SLIDE,
      );
    }
    body.current.animate(
      [
        { transform: `translateY(${drop}px)`, clipPath: "inset(0 0 100% 0)", opacity: 0.2 },
        { transform: "none", clipPath: "inset(0 0 0 0)", opacity: 1 },
      ],
      { duration: 760, easing: SLIDE.easing },
    );
  }, [open]);

  const askPerson = () => {
    setWay("write");
    document.getElementById("talk")?.scrollIntoView({ behavior: calm() ? "auto" : "smooth" });
    document.getElementById("talk-message")?.focus({ preventScroll: true });
  };

  const keys = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") setQuery("");
    if (event.key === "ArrowDown" && searching) {
      event.preventDefault();
      body.current?.querySelector<HTMLElement>("a")?.focus();
    }
  };

  const show = (id: string) => {
    if (open === id) setQuery("");
    else location.hash = `help/${id}`;
  };

  return (
    <>
      <header className={s.head} ref={head} data-small={Boolean(answer)}>
        <div className={s.headBack} aria-hidden="true" />
        <a href="#help" className={s.brand}>
          Lanehop
        </a>
        <nav aria-label="On this page">
          <a href="#topics">Topics</a>
          <a href="#talk">Talk to a person</a>
        </nav>
        <h1 className={s.srOnly}>How can we help?</h1>
        <search className={s.searchBox}>
          <form
            ref={field}
            className={s.field}
            onSubmit={(event) => {
              event.preventDefault();
              if (hits[0]) show(hits[0].answer.id);
            }}
          >
            <input
              type="text"
              enterKeyHint="search"
              autoComplete="off"
              value={query}
              data-long={query.length > 15}
              placeholder={answer ? "Ask again" : "How can we help?"}
              aria-label="Type your question"
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={keys}
            />
            {searching && (
              <button type="button" aria-label="Clear the field" onClick={() => setQuery("")}>
                <X />
              </button>
            )}
            <button type="submit" aria-label="Show the best answer">
              <Search />
            </button>
          </form>
        </search>
        {!answer && (
          <p className={s.hint}>Type a few words, like “shop code” or “broken”. Typos are fine.</p>
        )}
      </header>

      <main>
        <div ref={body} className={s.body}>
          {searching ? (
            <div className={s.home}>
              <section className={s.list} aria-label="Answers found">
                <p role="status" className={s.count}>
                  {hits.length === 0
                    ? `Nothing found for “${query.trim()}”`
                    : hits.length === 1
                      ? "One answer"
                      : `${hits.length} answers, best one first`}
                </p>
                <ul>
                  {hits.map(({ answer: hit }) => (
                    <li key={hit.id}>
                      <a
                        href={`#help/${hit.id}`}
                        onClick={() => {
                          if (open === hit.id) setQuery("");
                        }}
                      >
                        <span>
                          {mark(hit.title, query).map((piece) =>
                            piece.marked ? (
                              <mark key={piece.key}>{piece.text}</mark>
                            ) : (
                              <span key={piece.key}>{piece.text}</span>
                            ),
                          )}
                        </span>
                        <small>{hit.lead}</small>
                      </a>
                    </li>
                  ))}
                </ul>
                {hits.length === 0 && (
                  <p className={s.nothing}>
                    Try one plain word, such as “late” or “label”, or{" "}
                    <button type="button" onClick={askPerson}>
                      write to a person
                    </button>
                    .
                  </p>
                )}
              </section>
              <Track />
            </div>
          ) : answer ? (
            <AnswerView key={answer.id} answer={answer} onWrite={askPerson} />
          ) : (
            <div className={s.home}>
              <section className={s.list} aria-labelledby="today-title">
                <h2 id="today-title" className={s.count}>
                  Asked most today
                </h2>
                <ul>
                  {ASKED_TODAY.map((id) => (
                    <li key={id}>
                      <a href={`#help/${id}`}>{answerById(id)?.title}</a>
                    </li>
                  ))}
                </ul>
              </section>
              <Track />
            </div>
          )}
        </div>

        <section className={s.topics} id="topics" aria-labelledby="topics-title">
          <h2 id="topics-title">All sixteen answers</h2>
          {TOPICS.map((topic) => {
            const list = ANSWERS.filter((item) => item.topic === topic.id);
            return (
              <div key={topic.id} className={s.topic}>
                <h3>
                  {topic.name} <span>{list.length}</span>
                </h3>
                <ul>
                  {list.map((item) => (
                    <li key={item.id}>
                      <a
                        href={`#help/${item.id}`}
                        aria-current={item.id === open ? "page" : undefined}
                      >
                        {item.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </section>

        <Talk way={way} onWay={setWay} />
      </main>

      <footer className={s.foot}>
        <span>Lanehop Parcels</span>
        <a href="#help">Back to the start</a>
      </footer>
    </>
  );
}
