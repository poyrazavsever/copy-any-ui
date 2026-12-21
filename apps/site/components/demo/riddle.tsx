"use client";

import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  CornerDownLeft,
  Loader2,
  RotateCcw,
} from "lucide-react";
import {
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Riddle: a one-question-at-a-time feedback survey. Lettered answers you can pick from the
 * keyboard (only while focus is inside the preview), a 1-10 rating, a multi-select and a short
 * text answer. Questions slide up or down depending on direction, choices blink twice to
 * confirm, the progress bar fills, and the end screen lists your answers before Submit.
 */

const CSS = `
.riddle-in-up { animation: riddle-in-up 520ms cubic-bezier(0.2, 0.9, 0.3, 1) both; }
.riddle-in-down { animation: riddle-in-down 520ms cubic-bezier(0.2, 0.9, 0.3, 1) both; }
.riddle-out-up { animation: riddle-out-up 420ms cubic-bezier(0.4, 0, 0.6, 1) both; }
.riddle-out-down { animation: riddle-out-down 420ms cubic-bezier(0.4, 0, 0.6, 1) both; }
@keyframes riddle-in-up { from { transform: translateY(56px); opacity: 0; } }
@keyframes riddle-in-down { from { transform: translateY(-56px); opacity: 0; } }
@keyframes riddle-out-up { to { transform: translateY(-56px); opacity: 0; } }
@keyframes riddle-out-down { to { transform: translateY(56px); opacity: 0; } }
.riddle-blink { animation: riddle-blink 520ms steps(1, end) both; }
@keyframes riddle-blink {
  0% { background-color: color-mix(in oklab, var(--primary) 14%, transparent); }
  20% { background-color: color-mix(in oklab, var(--primary) 34%, transparent); }
  40% { background-color: color-mix(in oklab, var(--primary) 14%, transparent); }
  60% { background-color: color-mix(in oklab, var(--primary) 34%, transparent); }
  80%, 100% { background-color: color-mix(in oklab, var(--primary) 14%, transparent); }
}
.riddle-pop { animation: riddle-pop 420ms cubic-bezier(0.3, 1.6, 0.5, 1) both; }
@keyframes riddle-pop { from { transform: scale(0.6); opacity: 0; } }
.riddle-bar { transition: width 520ms cubic-bezier(0.2, 0.9, 0.3, 1); }
.riddle-opt { transition: border-color 130ms ease, background-color 130ms ease, transform 130ms ease; }
.riddle-key { transition: background-color 130ms ease, color 130ms ease, border-color 130ms ease; }
.riddle-spin { animation: riddle-spin 36s linear infinite; transform-origin: 50% 50%; }
@keyframes riddle-spin { to { transform: rotate(360deg); } }
.riddle-nudge { animation: riddle-nudge 1.6s ease-in-out infinite; }
@keyframes riddle-nudge { 50% { transform: translateX(3px); } }
.riddle-hint { animation: riddle-hint 2.4s ease-in-out infinite; }
@keyframes riddle-hint { 50% { opacity: 0.45; } }
.riddle-num { animation: riddle-num 520ms cubic-bezier(0.2, 0.9, 0.3, 1) both; }
@keyframes riddle-num { from { transform: translateY(30%) scale(0.9); opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  .riddle-in-up, .riddle-in-down, .riddle-out-up, .riddle-out-down, .riddle-blink, .riddle-pop,
  .riddle-spin, .riddle-nudge, .riddle-hint, .riddle-num { animation: none !important; }
  .riddle-bar, .riddle-opt, .riddle-key { transition: none !important; }
}
`;

const FOCUS =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

/* ------------------------------------------------------------------ data */

type Q =
  | { kind: "choice"; title: string; help: string; options: string[] }
  | { kind: "multi"; title: string; help: string; options: string[] }
  | { kind: "rating"; title: string; help: string; low: string; high: string }
  | { kind: "text"; title: string; help: string; placeholder: string };

const QUESTIONS: Q[] = [
  {
    kind: "choice",
    title: "How did you first hear about Tidewell?",
    help: "Pick one. Press a letter to choose.",
    options: [
      "A friend or colleague",
      "A podcast or newsletter",
      "Searching for a notes app",
      "It came with my team's plan",
    ],
  },
  {
    kind: "rating",
    title: "How likely are you to recommend Tidewell to a friend?",
    help: "Press 1 to 9, or 0 for ten.",
    low: "Not likely",
    high: "Very likely",
  },
  {
    kind: "multi",
    title: "Which parts do you use every week?",
    help: "Choose as many as you like.",
    options: ["Daily notes", "Shared boards", "Reminders", "Web clipper", "Offline sync"],
  },
  {
    kind: "text",
    title: "What is one thing we should make better?",
    help: "A sentence is plenty. Enter to continue.",
    placeholder: "Type your answer here…",
  },
  {
    kind: "choice",
    title: "Can we follow up with you about it?",
    help: "We will write once, at most.",
    options: ["Yes, by email", "No thanks"],
  },
];

type Answers = { choice: Record<number, number>; rating?: number; multi: number[]; text: string };

const LETTERS = "ABCDEFGH";
const END = QUESTIONS.length;

function answered(q: Q, i: number, a: Answers) {
  if (q.kind === "choice") return a.choice[i] !== undefined;
  if (q.kind === "rating") return a.rating !== undefined;
  if (q.kind === "multi") return a.multi.length > 0;
  return a.text.trim().length > 2;
}

function answerText(q: Q, i: number, a: Answers) {
  if (q.kind === "choice") return a.choice[i] !== undefined ? q.options[a.choice[i]] : "Skipped";
  if (q.kind === "rating") return a.rating !== undefined ? `${a.rating} out of 10` : "Skipped";
  if (q.kind === "multi")
    return a.multi.length ? a.multi.map((m) => q.options[m]).join(", ") : "Skipped";
  return a.text.trim() || "Skipped";
}

/* -------------------------------------------------------------- question */

function KeyBox({ k, on }: { k: string; on: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "riddle-key grid size-6 shrink-0 place-items-center rounded-[6px] border font-mono text-[11px] font-medium",
        on
          ? "border-primary bg-primary text-primary-foreground"
          : "border-foreground/30 text-foreground/80",
      )}
    >
      {k}
    </span>
  );
}

function QuestionView({
  q,
  i,
  a,
  blink,
  onChoose,
  onRate,
  onToggle,
  onText,
  onOk,
  inputRef,
}: {
  q: Q;
  i: number;
  a: Answers;
  blink: string | null;
  onChoose: (n: number) => void;
  onRate: (n: number) => void;
  onToggle: (n: number) => void;
  onText: (s: string) => void;
  onOk: () => void;
  inputRef: RefObject<HTMLInputElement | null>;
}) {
  const ok = answered(q, i, a);
  let body: ReactNode = null;
  if (q.kind === "choice" || q.kind === "multi") {
    const multi = q.kind === "multi";
    body = (
      <fieldset aria-label={q.title} className="m-0 grid max-w-[26rem] min-w-0 gap-2 border-0 p-0">
        {q.options.map((o, n) => {
          const on = multi ? a.multi.includes(n) : a.choice[i] === n;
          return (
            <button
              key={o}
              type="button"
              aria-pressed={on}
              onClick={() => (multi ? onToggle(n) : onChoose(n))}
              className={cn(
                "riddle-opt drape-press flex min-h-[46px] items-center gap-3 rounded-[12px] border px-3 py-2 text-left text-[15px]",
                on
                  ? "border-primary bg-primary/[0.14]"
                  : "border-foreground/20 bg-card/60 hover:border-foreground/40 hover:bg-foreground/[0.06]",
                blink === `${i}-${n}` && "riddle-blink",
                FOCUS,
              )}
            >
              <KeyBox k={LETTERS[n]} on={on} />
              <span className="flex-1">{o}</span>
              {on ? <Check className="riddle-pop size-4 text-primary" strokeWidth={3} /> : null}
            </button>
          );
        })}
      </fieldset>
    );
  } else if (q.kind === "rating") {
    body = (
      <div className="max-w-[34rem]">
        <fieldset
          aria-label={q.title}
          className="m-0 grid min-w-0 grid-cols-5 gap-1.5 border-0 p-0 @xl:grid-cols-10"
        >
          {Array.from({ length: 10 }, (_, k) => k + 1).map((n) => {
            const on = a.rating === n;
            return (
              <button
                key={n}
                type="button"
                aria-pressed={on}
                aria-label={`${n} out of 10`}
                onClick={() => onRate(n)}
                className={cn(
                  "riddle-opt drape-press h-12 rounded-[12px] border font-mono text-[15px] font-medium",
                  on
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-foreground/20 bg-card/60 hover:border-foreground/40 hover:bg-foreground/[0.06]",
                  !on && n >= 9 && "text-[#9A6A12] dark:text-[#F2C46D]",
                  blink === `${i}-${n}` && "riddle-blink",
                  FOCUS,
                )}
              >
                {n}
              </button>
            );
          })}
        </fieldset>
        <div className="mt-2 flex justify-between text-[12px] text-muted-foreground">
          <span>{q.low}</span>
          <span>{q.high}</span>
        </div>
      </div>
    );
  } else {
    body = (
      <div className="max-w-[32rem]">
        <input
          ref={inputRef}
          value={a.text}
          maxLength={120}
          aria-label={q.title}
          placeholder={q.placeholder}
          onChange={(e) => onText(e.target.value)}
          className="h-[52px] w-full border-0 border-b-2 border-foreground/25 bg-transparent text-[20px] text-foreground outline-none transition-colors placeholder:text-foreground/35 focus:border-primary @xl:text-[22px]"
        />
        <p className="mt-2 text-right font-mono text-[11px] text-muted-foreground tabular-nums">
          {a.text.length} / 120
        </p>
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-[36rem] flex-col">
      <p className="flex items-center gap-1.5 font-mono text-[13px] text-primary">
        {i + 1}
        <ArrowRight className="riddle-nudge size-3.5" />
      </p>
      <h3 className="mt-2 font-heading text-[24px] leading-[1.15] font-semibold tracking-[-0.02em] @xl:text-[30px] @3xl:text-[34px]">
        {q.title}
      </h3>
      <p className="mt-2 mb-6 text-[14px] text-muted-foreground">{q.help}</p>
      {body}
      <div className="mt-6 flex h-11 items-center gap-3">
        {ok ? (
          <>
            <button
              type="button"
              onClick={onOk}
              className={cn(
                "riddle-pop drape-press inline-flex h-11 items-center gap-1.5 rounded-[12px] bg-primary px-[18px] text-[14px] font-semibold text-primary-foreground",
                FOCUS,
              )}
            >
              OK <Check className="size-4" strokeWidth={3} />
            </button>
            <span className="riddle-hint hidden items-center gap-1 text-[12px] text-muted-foreground @md:inline-flex">
              press <b className="font-mono font-medium text-foreground">Enter</b>{" "}
              <CornerDownLeft className="size-3.5" />
            </span>
          </>
        ) : null}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------- end */

function Summary({
  a,
  onEdit,
  onRestart,
}: {
  a: Answers;
  onEdit: (i: number) => void;
  onRestart: () => void;
}) {
  const notify = useContext(NotifyContext);
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  return (
    <div className="flex w-full max-w-[36rem] flex-col">
      <p className="font-mono text-[13px] text-primary">All done</p>
      <h3 className="mt-2 font-heading text-[26px] leading-[1.15] font-semibold tracking-[-0.02em] @xl:text-[32px]">
        {state === "done" ? "Thank you. We read every one." : "Here is what you told us"}
      </h3>
      <ol className="mt-5 grid gap-1.5">
        {QUESTIONS.map((q, i) => (
          <li
            key={q.title}
            className="drape-enter grid grid-cols-[1.5rem_minmax(0,1fr)_auto] items-start gap-x-3 rounded-[12px] bg-card/70 px-3 py-2.5"
            style={at(i)}
          >
            <span className="pt-0.5 font-mono text-[11px] text-muted-foreground">{i + 1}</span>
            <span className="min-w-0">
              <span className="block truncate text-[12px] text-muted-foreground">{q.title}</span>
              <span className="mt-0.5 block text-[14px] leading-snug">{answerText(q, i, a)}</span>
            </span>
            <button
              type="button"
              disabled={state !== "idle"}
              onClick={() => onEdit(i)}
              className={cn(
                "rounded-[6px] px-1.5 py-0.5 text-[12px] font-medium text-primary hover:underline disabled:opacity-40",
                FOCUS,
              )}
            >
              Edit
            </button>
          </li>
        ))}
      </ol>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        {state === "done" ? (
          <button
            type="button"
            onClick={onRestart}
            className={cn(
              "riddle-pop drape-press inline-flex h-11 items-center gap-1.5 rounded-[12px] bg-secondary px-4 text-[14px] font-semibold text-secondary-foreground",
              FOCUS,
            )}
          >
            <RotateCcw className="size-4" /> Start over
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              if (state !== "idle") return;
              setState("busy");
              timer.current = setTimeout(() => {
                setState("done");
                notify("Survey submitted · thank you");
              }, 900);
            }}
            className={cn(
              "drape-press inline-flex h-11 items-center gap-1.5 rounded-[12px] bg-primary px-[18px] text-[14px] font-semibold text-primary-foreground",
              FOCUS,
            )}
          >
            {state === "busy" ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Check className="size-4" strokeWidth={3} />
            )}
            {state === "busy" ? "Sending" : "Submit answers"}
          </button>
        )}
        <span className="text-[12px] text-muted-foreground">
          Anonymous unless you said yes to a follow-up.
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ shell */

const EMPTY: Answers = { choice: {}, multi: [], text: "" };

export function RiddleShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [idx, setIdx] = useState(0);
  const [prev, setPrev] = useState<{ i: number; dir: 1 | -1 } | null>(null);
  const [dir, setDir] = useState<1 | -1>(1);
  const [a, setA] = useState<Answers>(EMPTY);
  const [blink, setBlink] = useState<string | null>(null);
  const [run, setRun] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));

  const pending = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    const list = timers.current;
    return () => {
      for (const t of list) clearTimeout(t);
      if (pending.current) clearTimeout(pending.current);
    };
  }, []);

  const go = (n: number) => {
    if (pending.current) clearTimeout(pending.current);
    pending.current = null;
    if (n < 0 || n > END || n === idx) return;
    const d = n > idx ? 1 : -1;
    // Keep keyboard focus inside the survey only if it was already there.
    const inside = root.current?.contains(document.activeElement);
    setPrev({ i: idx, dir: d });
    setDir(d);
    setIdx(n);
    setBlink(null);
    later(() => setPrev(null), 440);
    if (inside)
      later(() => {
        if (QUESTIONS[n]?.kind === "text") input.current?.focus({ preventScroll: true });
        else stage.current?.focus({ preventScroll: true });
      }, 60);
  };

  const q = QUESTIONS[idx] as Q | undefined;
  const valid = q ? answered(q, idx, a) : true;
  const next = () => {
    if (q && valid) go(idx + 1);
  };

  /* A pick blinks twice, then the survey moves on. */
  const confirm = (key: string, then: number) => {
    setBlink(key);
    if (pending.current) clearTimeout(pending.current);
    pending.current = setTimeout(() => go(then), 600);
  };
  const choose = (n: number) => {
    setA((s) => ({ ...s, choice: { ...s.choice, [idx]: n } }));
    confirm(`${idx}-${n}`, idx + 1);
  };
  const rate = (n: number) => {
    setA((s) => ({ ...s, rating: n }));
    confirm(`${idx}-${n}`, idx + 1);
  };
  const toggle = (n: number) =>
    setA((s) => ({
      ...s,
      multi: s.multi.includes(n)
        ? s.multi.filter((x) => x !== n)
        : [...s.multi, n].sort((x, y) => x - y),
    }));

  /* Shortcuts only while focus is inside the preview: React key events never fire otherwise. */
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const t = e.target as HTMLElement;
    const typing = t.tagName === "INPUT" || t.tagName === "TEXTAREA";
    if (e.key === "Enter") {
      if (t.tagName === "BUTTON") return;
      e.preventDefault();
      next();
      return;
    }
    if (typing) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      next();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      go(idx - 1);
    } else if (q && (q.kind === "choice" || q.kind === "multi")) {
      const n = LETTERS.indexOf(e.key.toUpperCase());
      if (e.key.length === 1 && n >= 0 && n < q.options.length) {
        e.preventDefault();
        if (q.kind === "multi") toggle(n);
        else choose(n);
      }
    } else if (q?.kind === "rating" && /^[0-9]$/.test(e.key)) {
      e.preventDefault();
      rate(e.key === "0" ? 10 : Number(e.key));
    }
  };

  const restart = () => {
    setA(EMPTY);
    setRun((r) => r + 1);
    go(0);
  };

  const render = (i: number) =>
    i === END ? (
      <Summary key={`end-${run}`} a={a} onEdit={go} onRestart={restart} />
    ) : (
      <QuestionView
        q={QUESTIONS[i]}
        i={i}
        a={a}
        blink={blink}
        onChoose={choose}
        onRate={rate}
        onToggle={toggle}
        onText={(s) => setA((x) => ({ ...x, text: s }))}
        onOk={next}
        inputRef={input}
      />
    );

  const progress = (Math.min(idx, END) / END) * 100;

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: survey shortcuts; every key has a clickable equivalent
    <div
      ref={root}
      onKeyDown={onKey}
      className="relative flex h-[38rem] flex-col overflow-hidden bg-background text-foreground"
    >
      <style href="riddle-css" precedence="medium">
        {CSS}
      </style>
      <div className="h-1 shrink-0 bg-foreground/10">
        <div
          className="riddle-bar h-full rounded-r-full bg-primary"
          style={{ width: `${progress}%` }}
        />
      </div>
      <header
        className="drape-enter flex h-12 shrink-0 items-center justify-between px-5 @3xl:px-10"
        style={at(0)}
      >
        <span className="flex items-center gap-2 text-[14px] font-semibold">
          <span
            aria-hidden
            className="grid size-6 place-items-center rounded-[6px] bg-primary font-mono text-[12px] text-primary-foreground"
          >
            T
          </span>
          Tidewell feedback
        </span>
        <span
          className="font-mono text-[12px] text-muted-foreground tabular-nums"
          aria-live="polite"
        >
          {idx < END ? `${idx + 1} / ${END}` : "review"}
        </span>
      </header>

      <div className="relative min-h-0 flex-1 @4xl:grid @4xl:grid-cols-[minmax(0,1fr)_18rem]">
        <section
          ref={stage}
          tabIndex={-1}
          aria-label="Survey"
          className="relative h-full overflow-x-hidden overflow-y-auto outline-none"
          style={{ scrollbarWidth: "thin" }}
        >
          {prev ? (
            <div
              aria-hidden
              inert
              key={`out-${prev.i}-${idx}`}
              className={cn(
                "pointer-events-none absolute inset-x-0 top-0 flex px-5 pt-6 pb-20 @3xl:px-10 @3xl:pt-12",
                prev.dir === 1 ? "riddle-out-up" : "riddle-out-down",
              )}
            >
              {render(prev.i)}
            </div>
          ) : null}
          <div
            key={`in-${idx}-${run}`}
            className={cn(
              "flex px-5 pt-6 pb-20 @3xl:px-10 @3xl:pt-12",
              prev ? (dir === 1 ? "riddle-in-up" : "riddle-in-down") : "drape-enter",
            )}
            style={prev ? undefined : at(1)}
          >
            {render(idx)}
          </div>
        </section>

        <aside
          aria-hidden
          className="hidden items-center justify-center border-l border-foreground/10 @4xl:flex"
        >
          <div className="relative grid size-52 place-items-center">
            <svg
              viewBox="0 0 200 200"
              className="riddle-spin absolute inset-0 size-full"
              aria-hidden
            >
              <defs>
                <path id="riddle-ring" d="M100 100 m-78 0 a78 78 0 1 1 156 0 a78 78 0 1 1 -156 0" />
              </defs>
              <text className="fill-foreground/45 font-mono text-[11px] tracking-[0.32em] uppercase">
                <textPath href="#riddle-ring">Tidewell · feedback 2026 · one minute · </textPath>
              </text>
            </svg>
            <span className="absolute inset-[34px] rounded-full border border-foreground/15" />
            <span
              key={idx}
              className="riddle-num font-heading text-[64px] leading-none font-semibold tracking-[-0.04em] text-primary tabular-nums"
            >
              {idx < END ? (
                String(idx + 1).padStart(2, "0")
              ) : (
                <Check className="size-14" strokeWidth={2.5} />
              )}
            </span>
          </div>
        </aside>

        <div className="absolute right-4 bottom-4 flex overflow-hidden rounded-[12px] bg-primary text-primary-foreground @3xl:right-6 @3xl:bottom-5">
          <button
            type="button"
            aria-label="Previous question"
            disabled={idx === 0}
            onClick={() => go(idx - 1)}
            className="drape-press grid size-10 place-items-center transition-opacity outline-none focus-visible:bg-black/15 disabled:opacity-40"
          >
            <ChevronUp className="size-5" />
          </button>
          <span aria-hidden className="w-px bg-primary-foreground/25" />
          <button
            type="button"
            aria-label="Next question"
            disabled={idx === END || !valid}
            onClick={next}
            className="drape-press grid size-10 place-items-center transition-opacity outline-none focus-visible:bg-black/15 disabled:opacity-40"
          >
            <ChevronDown className="size-5" />
          </button>
        </div>
        <p className="pointer-events-none absolute bottom-6 left-5 hidden font-mono text-[11px] text-muted-foreground @2xl:block @3xl:left-10">
          ↑ ↓ to move · letters to pick
        </p>
      </div>
    </div>
  );
}
