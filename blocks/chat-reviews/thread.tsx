"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import s from "./chat-reviews.module.css";
import { opening, type PersonId, people, type Question, questions } from "./talk";

type Message = { id: number; from: PersonId | "you"; text: string; typing?: boolean };

const start: Message[] = [
  { id: 1, from: opening.first.from, text: opening.first.text },
  { id: 2, from: "you", text: opening.next.ask },
];

/** How many messages stay in view. Older ones leave through the top. */
const KEEP = 3;

/** A damped spring written out as a CSS linear() easing, so it runs on the browser's own clock. */
function spring(damping: number, turns: number) {
  const points = Array.from({ length: 49 }, (_, i) => {
    const t = i / 48;
    const w = turns * Math.PI * 2;
    const x = 1 - Math.exp(-damping * t) * (Math.cos(w * t) + (damping / w) * Math.sin(w * t));
    return i === 48 ? 1 : Number(x.toFixed(4));
  });
  return `linear(${points.join(", ")})`;
}
const pop = { duration: 900, easing: spring(7.5, 1.35), fill: "backwards" } as const;
const push = { duration: 900, easing: spring(7.5, 0.95) } as const;

/** Wrapped text leaves its box too wide. This pulls the bubble in to the longest line. */
function hug(words: HTMLElement) {
  words.style.width = "";
  const range = document.createRange();
  range.selectNodeContents(words.querySelector("[data-line]") ?? words);
  const lines = [...range.getClientRects()];
  // Read with offset sizes in mind: a running pop scales the client rects.
  const scale = words.getBoundingClientRect().width / words.offsetWidth || 1;
  const wide = Math.max(...lines.map((r) => r.right)) - Math.min(...lines.map((r) => r.left));
  const { paddingLeft, paddingRight } = getComputedStyle(words);
  const full = wide / scale + Number.parseFloat(paddingLeft) + Number.parseFloat(paddingRight);
  words.style.width = `${Math.ceil(full) + 1}px`;
}

const Tail = () => (
  <svg className={s.tail} viewBox="0 0 44 26" aria-hidden="true" focusable="false">
    <path d="M10 0C11 10 8 17 1 22C-1 24 0 26 3 26C18 26 33 16 44 0Z" />
  </svg>
);

export function Thread() {
  const list = useRef<HTMLOListElement>(null);
  const [messages, setMessages] = useState(start);
  const [left, setLeft] = useState(questions);
  const nextId = useRef(3);
  const timers = useRef<number[]>([]);
  const waiting = useRef<{ id: number; answer: string } | null>(null);
  /** Asked, but nobody has started typing yet. */
  const due = useRef<Question | null>(null);
  const chip = useRef<DOMRect | null>(null);
  const places = useRef(new Map<string, { top: number; w: number; h: number; typing: boolean }>());

  const answer = useCallback(() => {
    const late = due.current;
    if (late) {
      due.current = null;
      const id = nextId.current++;
      setMessages((all) => [...all, { id, from: late.from, text: late.answer }]);
    }
    const now = waiting.current;
    if (!now) return;
    waiting.current = null;
    setMessages((all) =>
      all.map((m) => (m.id === now.id ? { ...m, text: now.answer, typing: false } : m)),
    );
  }, []);

  const type = useCallback(
    (q: Question, wait: number) => {
      const quick = matchMedia("(prefers-reduced-motion: reduce)").matches;
      due.current = q;
      timers.current.push(
        window.setTimeout(
          () => {
            const id = nextId.current++;
            due.current = null;
            waiting.current = { id, answer: q.answer };
            setMessages((all) => [...all, { id, from: q.from, text: "", typing: true }]);
            timers.current.push(window.setTimeout(answer, quick ? 0 : 1250));
          },
          quick ? 0 : wait,
        ),
      );
    },
    [answer],
  );

  // The opening question gets its answer as soon as the thread is on screen.
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        type(opening.next, 500);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      for (const t of timers.current) clearTimeout(t);
      timers.current = [];
    };
  }, [type]);

  // After every change: old rows are pushed up, new bubbles pop, dots swell into the answer.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs once per change of the messages
  useLayoutEffect(() => {
    const el = list.current;
    if (!el) return;
    const quiet = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = places.current;
    const first = seen.size === 0;

    for (const row of el.querySelectorAll<HTMLElement>("[data-row]")) {
      const id = row.dataset.row ?? "";
      const bubble = row.querySelector<HTMLElement>("[data-bubble]");
      const skin = row.querySelector<HTMLElement>("[data-skin]");
      const words = row.querySelector<HTMLElement>("[data-words]");
      const face = row.querySelector<HTMLElement>("[data-face]");
      if (!bubble || !skin) continue;
      if (words) hug(words);
      const old = seen.get(id);
      const top = row.offsetTop + row.offsetHeight;
      const typing = row.dataset.typing === "true";
      const place = { top, w: bubble.offsetWidth, h: bubble.offsetHeight, typing };
      seen.set(id, place);
      if (quiet || first) continue;

      if (!old) {
        const mine = row.dataset.from === "you";
        const from = chip.current;
        if (mine && from) {
          // The pressed chip itself becomes the bubble.
          const box = bubble.getBoundingClientRect();
          const x = from.left + from.width / 2 - (box.left + box.width / 2);
          const y = from.top + from.height / 2 - (box.top + box.height / 2);
          bubble.animate(
            [
              { transform: `translate(${x}px, ${y}px) scale(${from.height / box.height})` },
              { transform: "none" },
            ],
            { ...pop, duration: 800 },
          );
          chip.current = null;
        } else {
          bubble.animate(
            [{ transform: "scale(0.2)", opacity: 0 }, { opacity: 1, offset: 0.12 }, {}],
            pop,
          );
          face?.animate([{ transform: "scale(0)" }, {}], pop);
        }
        continue;
      }

      const lift = old.top - top;
      if (Math.abs(lift) > 0.5) {
        // Added on top of a push that is still running, so quick presses add up smoothly.
        row.animate([{ transform: `translateY(${lift}px)` }, { transform: "translateY(0)" }], {
          ...push,
          composite: "add",
        });
      }
      if (old.typing && !typing) {
        skin.animate(
          [
            { width: `${old.w}px`, height: `${old.h}px` },
            { width: `${place.w}px`, height: `${place.h}px` },
          ],
          pop,
        );
        words?.animate(
          [
            { opacity: 0, transform: "translateY(10px) scale(0.96)" },
            { opacity: 1, transform: "none" },
          ],
          {
            duration: 420,
            delay: 190,
            easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
            fill: "backwards",
          },
        );
      }
    }
  }, [messages]);

  // New width, new line breaks: fit again and forget the old places so nothing jumps.
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const refit = () => {
      for (const words of el.querySelectorAll<HTMLElement>("[data-words]")) hug(words);
      for (const row of el.querySelectorAll<HTMLElement>("[data-row]")) {
        const bubble = row.querySelector<HTMLElement>("[data-bubble]");
        if (!bubble) continue;
        places.current.set(row.dataset.row ?? "", {
          top: row.offsetTop + row.offsetHeight,
          w: bubble.offsetWidth,
          h: bubble.offsetHeight,
          typing: row.dataset.typing === "true",
        });
      }
    };
    document.fonts.ready.then(refit);
    addEventListener("resize", refit);
    // The next faces are ready before they are needed.
    for (const p of Object.values(people)) new Image().src = p.photo;
    return () => removeEventListener("resize", refit);
  }, []);

  const ask = (q: Question, button: HTMLElement, byKey: boolean) => {
    // A question during the typing gets the running answer first.
    for (const t of timers.current) clearTimeout(t);
    timers.current = [];
    answer();
    chip.current = button.getBoundingClientRect();
    const id = nextId.current++;
    setMessages((all) => [...all, { id, from: "you", text: q.ask }]);
    setLeft((all) => all.filter((x) => x !== q));
    type(q, 650);
    // The pressed chip is gone, so keyboard focus moves to the next one.
    const group = button.parentElement;
    if (byKey) requestAnimationFrame(() => group?.querySelector("button")?.focus());
  };

  const again = () => {
    for (const t of timers.current) clearTimeout(t);
    timers.current = [];
    waiting.current = null;
    due.current = null;
    places.current.clear();
    setMessages(start);
    setLeft(questions);
    type(opening.next, 700);
  };

  return (
    <div className={s.talk}>
      <ol ref={list} className={s.list} aria-live="polite" aria-label="Messages from owners">
        {messages.map((m, i) => {
          const person = m.from === "you" ? null : people[m.from];
          return (
            <li
              key={m.id}
              className={s.row}
              data-row={m.id}
              data-from={person ? "owner" : "you"}
              data-typing={m.typing ? "true" : "false"}
              data-gone={i < messages.length - KEEP || undefined}
            >
              {person && (
                // biome-ignore lint/performance/noImgElement: small local portrait, block stays portable
                <img
                  className={s.face}
                  data-face=""
                  src={person.photo}
                  alt=""
                  width={96}
                  height={96}
                />
              )}
              <div className={s.said}>
                <div className={s.bubble} data-bubble="">
                  <span className={s.skin} data-skin="">
                    <Tail />
                  </span>
                  {m.typing ? (
                    <span className={s.dots}>
                      <span className={s.srOnly}>{person?.name} is typing</span>
                      <i />
                      <i />
                      <i />
                    </span>
                  ) : (
                    <p className={s.words} data-words="">
                      {!person && <span className={s.srOnly}>You asked: </span>}
                      <span data-line="">{m.text}</span>
                    </p>
                  )}
                </div>
                {person && (
                  <p className={s.who} data-hide={m.typing || undefined}>
                    <b>{person.name}</b> {person.owns}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      <fieldset className={s.ask}>
        <legend className={s.srOnly}>Ask the owners</legend>
        {left.map((q) => (
          <button
            key={q.ask}
            type="button"
            onClick={(e) => ask(q, e.currentTarget, e.detail === 0)}
          >
            {q.ask}
          </button>
        ))}
        {left.length === 0 && (
          <button type="button" onClick={again}>
            Start over
          </button>
        )}
      </fieldset>
    </div>
  );
}
