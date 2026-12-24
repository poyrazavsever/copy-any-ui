"use client";

import { ArrowUp, ChevronsRight, Plus } from "lucide-react";
import { type CSSProperties, type FormEvent, useEffect, useRef, useState } from "react";
import { type Answer, answers, byId, listenFor } from "./answers";
import s from "./chat-orb.module.css";
import { FigureView } from "./figures";
import { createOrb, type Orb } from "./orb";

const WORD = 52;
const THINK = 1700;
const LOST = "That one is not in my notebook yet. These six I know by heart, so pick any of them.";

type Turn = { key: number; ask: string; answer: Answer | null };

const count = (text: string) => text.split(" ").length;
/** The drawing in the middle takes its turn like a word does. */
const length = ({ answer }: Turn) =>
  answer ? count(answer.first) + 1 + count(answer.last) : count(LOST);
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Every word has its place from the start, so nothing jumps while the answer comes in. */
function Words({ text, upTo }: { text: string; upTo: number }) {
  return (
    <p className={s.words}>
      {text.split(" ").map((word, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: the words never change order
        <span key={i} data-on={i < upTo || undefined}>
          {word}{" "}
        </span>
      ))}
    </p>
  );
}

export function Chat() {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [said, setSaid] = useState(0);
  const [thinking, setThinking] = useState(false);
  const [text, setText] = useState("");
  const canvas = useRef<HTMLCanvasElement>(null);
  const orb = useRef<Orb | null>(null);
  const pane = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const wave = useRef<HTMLSpanElement>(null);

  const last = turns[turns.length - 1];
  const total = last ? length(last) : 0;
  const done = !last || (!thinking && said >= total);
  const chatting = turns.length > 0;

  useEffect(() => {
    if (!canvas.current) return;
    orb.current = createOrb(canvas.current);
    if (!orb.current) canvas.current.dataset.flat = "";
    return () => orb.current?.stop();
  }, []);

  useEffect(() => {
    orb.current?.mode(thinking ? "think" : !done ? "answer" : text ? "listen" : "rest");
  }, [thinking, done, text]);

  // Think first, then speak a word at a time and rest a little at the end of a sentence.
  useEffect(() => {
    if (!thinking) return;
    const id = setTimeout(() => setThinking(false), calm() ? 200 : THINK);
    return () => clearTimeout(id);
  }, [thinking]);
  useEffect(() => {
    if (!last || thinking || said >= total) return;
    if (calm()) {
      setSaid(total);
      return;
    }
    const words = last.answer ? `${last.answer.first} # ${last.answer.last}` : LOST;
    const before = words.split(" ")[said - 1] ?? "";
    const rest = before === "#" ? 620 : /[.]$/.test(before) ? 300 : /,$/.test(before) ? 150 : 0;
    const id = setTimeout(() => {
      setSaid(said + 1);
      orb.current?.beat();
    }, WORD + rest);
    return () => clearTimeout(id);
  }, [last, thinking, said, total]);

  // A new question goes to the top of the pane and its answer grows underneath.
  const newest = last?.key;
  useEffect(() => {
    if (newest === undefined || !pane.current) return;
    const turn = pane.current.querySelector<HTMLElement>("article:last-of-type");
    if (!turn) return;
    pane.current.scrollTo({ top: turn.offsetTop, behavior: calm() ? "auto" : "smooth" });
    if (document.activeElement !== field.current)
      turn.querySelector("h2")?.focus({ preventScroll: true });
  }, [newest]);

  const ask = (question: string) => {
    const clean = question.trim();
    if (!clean) return;
    setTurns((all) => [...all, { key: all.length, ask: clean, answer: listenFor(clean) }]);
    setSaid(0);
    setThinking(true);
    setText("");
    orb.current?.look(null);
    orb.current?.tap(1.5);
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (text.trim()) ask(text);
    else if (!done) {
      setThinking(false);
      setSaid(total);
    } else field.current?.focus();
  };
  const restart = () => {
    setTurns([]);
    setSaid(0);
    setThinking(false);
    setText("");
    field.current?.focus({ preventScroll: true });
  };
  const type = (value: string) => {
    setText(value);
    // Each letter lands a little further along the glass, like fingers on a table.
    orb.current?.tap(0.8, -Math.PI / 2 + Math.sin(value.length * 1.7) * 0.7);
    if (!calm())
      wave.current?.animate([{ transform: "scaleY(1.7)" }, { transform: "scaleY(1)" }], {
        duration: 320,
        easing: "cubic-bezier(0.2, 0.8, 0.3, 1)",
      });
  };

  const button = text.trim() ? "send" : done ? "wave" : "skip";
  const name = {
    send: "Send",
    wave: "Write a question",
    skip: "Show the whole answer",
  }[button];

  return (
    <div className={s.stage} data-chat={chatting || undefined}>
      <header className={s.head}>
        <span className={s.brand}>Sorrel</span>
        {chatting && (
          <button type="button" className={s.fresh} onClick={restart}>
            <Plus aria-hidden="true" />
            <span>New chat</span>
          </button>
        )}
      </header>

      <div className={s.orb} aria-hidden="true">
        <canvas ref={canvas} />
      </div>

      <section className={s.start} inert={chatting}>
        <div className={s.hello}>
          <h1>
            What shall we <br />
            plant this year?
          </h1>
          <p>Tell me about your plot, your soil or your slugs.</p>
        </div>
        <ul className={s.asks}>
          {answers.map((a, i) => {
            const left = i < 3;
            const row = (i % 3) - 1;
            const angle = Math.atan2(-row * 0.8, left ? -1 : 1);
            return (
              <li
                key={a.id}
                data-left={left || undefined}
                style={{ "--row": row, "--in": Math.abs(row) } as CSSProperties}
              >
                <button
                  type="button"
                  onClick={() => ask(a.ask)}
                  onPointerEnter={() => orb.current?.look(angle)}
                  onPointerLeave={() => orb.current?.look(null)}
                  onFocus={() => orb.current?.look(angle)}
                  onBlur={() => orb.current?.look(null)}
                >
                  {a.ask}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {chatting && (
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling pane has to be reachable by keyboard
        <section className={s.pane} ref={pane} aria-label="Conversation" tabIndex={0}>
          <h1 className={s.srOnly}>Sorrel, a garden planner</h1>
          {turns.map((turn) => {
            const live = turn === last;
            const upTo = live ? said : length(turn);
            const { answer } = turn;
            const lead = answer ? count(answer.first) : 0;
            const more = answer ? answer.next.map(byId) : answers;
            return (
              <article key={turn.key} className={s.turn}>
                <h2 tabIndex={-1}>{turn.ask}</h2>
                {live && thinking && <p className={s.thinking}>Thinking it over</p>}
                {(!live || !thinking) && (
                  <div aria-hidden={live && !done ? true : undefined}>
                    <Words text={answer ? answer.first : LOST} upTo={upTo} />
                    {answer && (
                      <>
                        <div className={s.figure} data-on={upTo > lead || undefined}>
                          <FigureView figure={answer.figure} title={answer.ask} />
                        </div>
                        <Words text={answer.last} upTo={upTo - lead - 1} />
                      </>
                    )}
                  </div>
                )}
                {live && done && (
                  <ul className={s.more} aria-label="Ask next">
                    {more.map((a) => (
                      <li key={a.id}>
                        <button type="button" onClick={() => ask(a.ask)}>
                          {a.ask}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            );
          })}
        </section>
      )}
      <p className={s.srOnly} role="status">
        {thinking
          ? "Sorrel is thinking"
          : last && done
            ? last.answer
              ? `${last.answer.first} ${last.answer.last}`
              : LOST
            : ""}
      </p>

      <form className={s.form} onSubmit={submit}>
        <input
          ref={field}
          value={text}
          onChange={(e) => type(e.target.value)}
          onFocus={() => orb.current?.tap(0.6)}
          placeholder={chatting ? "Ask another question" : "Ask about your garden"}
          aria-label="Your question"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="send"
          maxLength={120}
        />
        <button type="submit" aria-label={name} data-is={button}>
          <span className={s.wave} ref={wave}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <i key={i} />
            ))}
          </span>
          <ArrowUp aria-hidden="true" />
          <ChevronsRight aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}
