"use client";

import { ArrowUp, RotateCcw, Sprout } from "lucide-react";
import {
  type CSSProperties,
  type FormEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import s from "./ai-prompt.module.css";
import { type Answer, answers, fallback } from "./answers";

type Phase = "idle" | "thinking" | "reply" | "card";
const KEY_MS = 24;
const THINK_MS = 2300;
const WORD_MS = 42;
const UNFOLD_MS = 420;

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Prompt() {
  const [text, setText] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [result, setResult] = useState<Answer | null>(null);
  const [size, setSize] = useState({ reply: 0, card: 0 });
  const input = useRef<HTMLTextAreaElement>(null);
  const again = useRef<HTMLButtonElement>(null);
  const replyRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const typing = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const stop = useCallback(() => {
    cancelAnimationFrame(typing.current);
    for (const t of timers.current) clearTimeout(t);
    timers.current = [];
  }, []);
  useEffect(() => stop, [stop]);

  // The answer is laid out before it is shown, so the box knows how far to unfold.
  useLayoutEffect(() => {
    const content = contentRef.current;
    const reply = replyRef.current;
    if (!result || !content || !reply) return;
    const measure = () => setSize({ reply: reply.offsetHeight, card: content.offsetHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(content);
    return () => ro.disconnect();
  }, [result]);

  /** Clears whatever differs from the suggestion, then types the rest. */
  const suggest = (value: string) => {
    stop();
    input.current?.focus({ preventScroll: true });
    if (calm()) return setText(value);
    const from = text;
    let shared = 0;
    while (shared < from.length && from[shared] === value[shared]) shared++;
    const back = Math.min(260, (from.length - shared) * 9);
    let start = 0;
    const tick = (now: number) => {
      start ||= now;
      const t = now - start;
      if (t < back) {
        setText(from.slice(0, shared + Math.round((from.length - shared) * (1 - t / back))));
      } else {
        const n = shared + Math.floor((t - back) / KEY_MS);
        setText(value.slice(0, n));
        if (n >= value.length) return;
      }
      typing.current = requestAnimationFrame(tick);
    };
    typing.current = requestAnimationFrame(tick);
  };

  const send = (e?: FormEvent) => {
    e?.preventDefault();
    const ask = text.trim();
    if (!ask || phase !== "idle") return;
    stop();
    const found = answers.find((a) => a.ask === ask) ?? { ...fallback, ask };
    setResult(found);
    setPhase("thinking");
    const fast = calm();
    const words = found.reply.split(" ").length;
    const think = fast ? 500 : THINK_MS;
    const read = fast ? 0 : UNFOLD_MS + words * WORD_MS + 150;
    timers.current = [
      setTimeout(() => setPhase("reply"), think),
      setTimeout(() => setPhase("card"), think + read),
      setTimeout(() => again.current?.focus({ preventScroll: true }), think + read + 60),
    ];
  };

  const reset = () => {
    stop();
    setText("");
    setPhase("idle");
    timers.current = [
      setTimeout(() => input.current?.focus({ preventScroll: true }), 60),
      setTimeout(() => setResult(null), 600),
    ];
  };

  const open = phase === "reply" || phase === "card";
  const height = phase === "card" ? size.card : size.reply;
  const words = result?.reply.split(" ") ?? [];

  return (
    <div className={s.stack} data-phase={phase}>
      <div className={s.box} style={open ? { height } : undefined}>
        {[s.halo, s.edge].map((layer) => (
          <span key={layer} className={`${s.lights} ${layer}`} aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
        ))}
        <span className={s.surface} aria-hidden="true" />

        <form className={s.form} onSubmit={send} inert={phase !== "idle"}>
          <label htmlFor="garden-question" className={s.srOnly}>
            Your question
          </label>
          <textarea
            ref={input}
            id="garden-question"
            className={s.input}
            rows={2}
            maxLength={160}
            placeholder="Ask about any plant"
            value={text}
            onChange={(e) => {
              stop();
              setText(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) send(e);
            }}
          />
          <button type="submit" className={s.send} disabled={!text.trim()} aria-label="Send">
            <ArrowUp aria-hidden="true" />
          </button>
        </form>

        {result && (
          <div className={s.answer} inert={!open}>
            <div ref={contentRef}>
              <div ref={replyRef} className={s.reply}>
                <p className={s.asked}>{result.ask}</p>
                <p className={s.srOnly} role="status">
                  {open ? result.reply : ""}
                </p>
                <p className={s.words} aria-hidden="true">
                  {words.map((w, i) => (
                    <span
                      // biome-ignore lint/suspicious/noArrayIndexKey: words repeat, their order is fixed
                      key={i}
                      style={{ animationDelay: `${UNFOLD_MS + i * WORD_MS}ms` }}
                    >
                      {w}{" "}
                    </span>
                  ))}
                </p>
              </div>
              <div className={s.after} inert={phase !== "card"}>
                <div className={s.card}>
                  <p className={s.cardTitle}>{result.card}</p>
                  <ul className={s.rows}>
                    {result.rows.map(([name, from, to], i) => (
                      <li key={name}>
                        <span>{name}</span>
                        <span className={s.track} aria-hidden="true">
                          <i
                            style={
                              {
                                left: `${from * 100}%`,
                                width: `${(to - from) * 100}%`,
                                "--i": i,
                              } as CSSProperties
                            }
                          />
                        </span>
                      </li>
                    ))}
                  </ul>
                  <p className={s.scale} aria-hidden="true">
                    <span>{result.scale[0]}</span>
                    <span>{result.scale[1]}</span>
                  </p>
                </div>
                <button ref={again} type="button" className={s.again} onClick={reset}>
                  <RotateCcw aria-hidden="true" />
                  Ask something else
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <p className={s.thinking} aria-live="polite">
        {phase === "thinking" ? "Checking light, soil and season" : ""}
      </p>

      <ul className={s.suggestions} aria-label="Suggestions" inert={phase !== "idle"}>
        {answers.map((a) => (
          <li key={a.ask}>
            <button type="button" onClick={() => suggest(a.ask)}>
              <Sprout aria-hidden="true" />
              {a.ask}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
