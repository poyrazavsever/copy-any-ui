"use client";

import { Plus, Search, Volume2, VolumeX, X } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import s from "./faq-bellows.module.css";
import { type Folds, makeFolds, rowHeight } from "./folds";
import { makeReed, type Reed } from "./reed";

export type Question = { id: string; ask: string; answer: string };

const plain = (v: string) => v.toLowerCase().replace(/[^a-z0-9£ ]/g, " ");
const matches = (q: Question, words: string[]) => {
  const text = plain(`${q.id} ${q.ask} ${q.answer}`);
  return words.every((w) => text.includes(w));
};

export function Bellows({ questions }: { questions: Question[] }) {
  const [open, setOpen] = useState<string | null>(questions[1].id);
  const [query, setQuery] = useState("");
  const [sound, setSound] = useState(false);
  const [stretch, setStretch] = useState(0);
  const list = useRef<HTMLUListElement>(null);
  const folds = useRef<Folds | null>(null);
  const reed = useRef<Reed | null>(null);
  const on = useRef(false);
  const from = useRef(0);
  const grip = useRef<number | null>(null);

  const words = plain(query).split(" ").filter(Boolean);
  const shown = questions.filter((q) => matches(q, words));
  const place = shown.findIndex((q) => q.id === open);

  useEffect(() => {
    if (!list.current) return;
    const made = makeFolds(list.current, (v) => on.current && reed.current?.air(v));
    folds.current = made;
    const hide = () => document.hidden && reed.current?.air(0);
    document.addEventListener("visibilitychange", hide);
    return () => {
      made.stop();
      document.removeEventListener("visibilitychange", hide);
      reed.current?.stop();
      reed.current = null;
    };
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs after every change of the pleats
  useLayoutEffect(() => {
    folds.current?.release(from.current);
  }, [open, query]);

  const toggle = (q: Question, i: number) => {
    from.current = i;
    folds.current?.hold();
    reed.current?.note(i);
    setOpen(open === q.id ? null : q.id);
  };

  /** One answer left: it opens by itself. */
  const search = (v: string) => {
    folds.current?.hold();
    from.current = 0;
    setQuery(v);
    const w = plain(v).split(" ").filter(Boolean);
    const hits = questions.filter((q) => matches(q, w));
    if (w.length && hits.length === 1) setOpen(hits[0].id);
  };

  const onKey = (e: KeyboardEvent<HTMLUListElement>) => {
    const heads = [...e.currentTarget.querySelectorAll<HTMLElement>("li:not([inert]) h3 button")];
    const i = heads.indexOf(e.target as HTMLElement);
    if (i < 0) return;
    const n = heads.length;
    const to = { ArrowDown: (i + 1) % n, ArrowUp: (i + n - 1) % n, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    heads[to].focus();
  };

  const pull = useCallback((px: number) => {
    setStretch(Math.round(px));
    if (px) folds.current?.pull(px);
    else folds.current?.let();
  }, []);

  const switchSound = () => {
    if (!sound) {
      reed.current ??= makeReed();
      reed.current.resume();
      reed.current.note(3);
      reed.current.air(0.5);
      setTimeout(() => reed.current?.air(0), 260);
    } else reed.current?.air(0);
    on.current = !sound;
    setSound(!sound);
  };

  return (
    <div className={s.layout}>
      <header className={s.intro}>
        <h2 id="bellows-title">Pull one open</h2>
        <p>
          Renting, learning and looking after an accordion. For anything else, call Fennimore Music
          on <a href="tel:+441632960214">01632 960214</a>.
        </p>
      </header>

      <div className={s.box}>
        <div className={s.board} data-end="top">
          <label className={s.search}>
            <Search aria-hidden />
            <span className={s.hidden}>Search the questions</span>
            <input
              type="text"
              value={query}
              placeholder="Rent, repair, lessons"
              autoComplete="off"
              enterKeyHint="search"
              onChange={(e) => search(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && search("")}
            />
          </label>
          {query && (
            <button type="button" aria-label="Clear the search" onClick={() => search("")}>
              <X aria-hidden />
            </button>
          )}
          <p role="status" className={s.found}>
            {words.length ? `${shown.length} of ${questions.length}` : ""}
          </p>
        </div>

        <ul ref={list} className={s.pleats} onKeyDown={onKey}>
          {questions.map((q, i) => {
            const at = shown.indexOf(q);
            const isOpen = open === q.id && at >= 0;
            const gap = place < 0 ? null : Math.abs(at - place);
            return (
              <li
                key={q.id}
                data-open={isOpen}
                data-out={at < 0}
                inert={at < 0}
                className={s.pleat}
                style={
                  {
                    "--row": `${rowHeight(gap, false)}px`,
                    "--row-wide": `${rowHeight(gap, true)}px`,
                  } as CSSProperties
                }
              >
                <div className={s.fold}>
                  <i className={s.strip} />
                  <i className={s.strip} />
                  <h3>
                    <button
                      type="button"
                      id={`bellows-${q.id}`}
                      aria-expanded={isOpen}
                      aria-controls={`bellows-${q.id}-answer`}
                      onClick={() => toggle(q, i)}
                    >
                      <span>{q.ask}</span>
                      <i>
                        <Plus aria-hidden />
                      </i>
                    </button>
                  </h3>
                </div>
                <section
                  id={`bellows-${q.id}-answer`}
                  aria-labelledby={`bellows-${q.id}`}
                  className={s.spread}
                >
                  <div>
                    <p>{q.answer}</p>
                  </div>
                  <i className={s.strip} />
                  <i className={s.strip} />
                </section>
              </li>
            );
          })}
        </ul>
        {!shown.length && (
          <p className={s.none}>
            Nothing folded in here about that. <a href="tel:+441632960214">Call us</a> and we will
            know.
          </p>
        )}

        <div className={s.board} data-end="bottom">
          <div
            role="slider"
            tabIndex={0}
            aria-label="Stretch the bellows"
            aria-orientation="vertical"
            aria-valuemin={-60}
            aria-valuemax={200}
            aria-valuenow={Math.min(200, Math.max(-60, stretch))}
            className={s.grip}
            onPointerDown={(e) => {
              if (e.button) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              grip.current = e.clientY;
              reed.current?.note(5);
            }}
            onPointerMove={(e) => grip.current !== null && pull(e.clientY - grip.current)}
            onPointerUp={() => {
              grip.current = null;
              pull(0);
            }}
            onPointerCancel={() => {
              grip.current = null;
              pull(0);
            }}
            onBlur={() => stretch && pull(0)}
            onKeyDown={(e) => {
              const by = { ArrowDown: 40, ArrowRight: 40, ArrowUp: -40, ArrowLeft: -40 }[e.key];
              if (e.key === "Escape" || e.key === "Home") pull(0);
              else if (by) pull(Math.min(200, Math.max(-60, stretch + by)));
              else return;
              e.preventDefault();
            }}
          >
            <i />
          </div>
          <button type="button" aria-pressed={sound} onClick={switchSound}>
            {sound ? <Volume2 aria-hidden /> : <VolumeX aria-hidden />}
            <span>Reeds {sound ? "on" : "off"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
