"use client";

import { Check, ChevronRight } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { Paint, type PaintApi } from "./paint";
import s from "./quote-form.module.css";

type Option = { name: string; value: number };
type Question = { id: string; ask: string; many?: boolean; options: Option[] };
type Step = { name: string; title: string; lead: string; questions: Question[] };

const STEPS: Step[] = [
  {
    name: "The job",
    title: "What are we painting?",
    lead: "A rough idea is plenty. We measure properly when we visit.",
    questions: [
      {
        id: "parts",
        ask: "Which parts?",
        many: true,
        options: [
          { name: "Walls", value: 1 },
          { name: "Ceilings", value: 0.35 },
          { name: "Woodwork", value: 0.4 },
          { name: "Doors", value: 0.25 },
          { name: "Cabinets", value: 0.6 },
          { name: "Outside", value: 1.1 },
        ],
      },
      {
        id: "size",
        ask: "How big is it?",
        options: [
          { name: "One room", value: 480 },
          { name: "Two or three rooms", value: 1240 },
          { name: "A whole flat", value: 2600 },
          { name: "A whole house", value: 4900 },
        ],
      },
    ],
  },
  {
    name: "How it looks now",
    title: "How does it look now?",
    lead: "Be honest. Most of a good paint job happens before the paint.",
    questions: [
      {
        id: "state",
        ask: "What shape is the surface in?",
        options: [
          { name: "Just tired", value: 1 },
          { name: "A few cracks", value: 1.12 },
          { name: "Peeling", value: 1.28 },
          { name: "New plaster", value: 1.1 },
        ],
      },
      {
        id: "shift",
        ask: "What is the colour doing?",
        options: [
          { name: "Staying the same", value: 1 },
          { name: "Going lighter", value: 1.15 },
          { name: "Going darker", value: 1.06 },
          { name: "Need advice", value: 1.05 },
        ],
      },
    ],
  },
  {
    name: "The finish",
    title: "How should it end up?",
    lead: "Paint and two coats are in the price, whichever you choose.",
    questions: [
      {
        id: "finish",
        ask: "Which finish?",
        options: [
          { name: "Chalky matt", value: 1 },
          { name: "Eggshell", value: 1.05 },
          { name: "Limewash", value: 1.3 },
          { name: "You choose", value: 1 },
        ],
      },
      {
        id: "when",
        ask: "When suits you?",
        options: [
          { name: "This month", value: 1.08 },
          { name: "Next month", value: 1 },
          { name: "In spring", value: 1 },
          { name: "No rush", value: 0.95 },
        ],
      },
    ],
  },
  {
    name: "Your details",
    title: "Where do we send it?",
    lead: "One written quote, within two working days. No phone calls unless you ask.",
    questions: [],
  },
];

type Answers = Record<string, string[]>;
const START: Answers = { parts: ["Walls"], size: ["Two or three rooms"] };

const questions = STEPS.flatMap((x) => x.questions);

function estimate(a: Answers) {
  const total = (id: string, none: number) => {
    const q = questions.find((x) => x.id === id);
    const picked = q?.options.filter((o) => a[id]?.includes(o.name)) ?? [];
    return picked.length ? picked.reduce((n, o) => n + o.value, 0) : none;
  };
  const raw =
    total("size", 0) *
    total("parts", 0) *
    total("state", 1) *
    total("shift", 1) *
    total("finish", 1) *
    total("when", 1);
  return Math.round(raw / 10) * 10;
}

const money = (n: number) => `€${String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ",")}`;

/** Counts to a new sum, starting from whatever is on screen. */
function Sum({ value }: { value: number }) {
  const out = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  useEffect(() => {
    const el = out.current;
    if (!el) return;
    const from = shown.current;
    if (from === value || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      shown.current = value;
      el.textContent = money(value);
      return;
    }
    let raf = 0;
    let start = 0;
    const step = (now: number) => {
      start ||= now;
      const t = Math.min(1, Math.max(0, (now - start - 260) / 700));
      shown.current = from + (value - from) * (1 - (1 - t) ** 4);
      el.textContent = money(shown.current);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  // the text belongs to the effect after the first render
  const first = useRef(money(value));
  return <span ref={out}>{first.current}</span>;
}

export function QuoteForm() {
  const [step, setStep] = useState(0);
  const [reach, setReach] = useState(0);
  const [way, setWay] = useState<"on" | "back">("on");
  const [answers, setAnswers] = useState<Answers>(START);
  const [flying, setFlying] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [sent, setSent] = useState("");

  const paint = useRef<PaintApi | null>(null);
  const side = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  // after a step change the heading takes focus, so keyboard and screen reader users land in the right place
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the step or the sent state changes
  useEffect(() => {
    if (moved.current) title.current?.focus({ preventScroll: true });
  }, [step, sent]);

  const go = (to: number) => {
    if (to === step) return;
    moved.current = true;
    setError("");
    setWay(to > step ? "on" : "back");
    setStep(to);
    setReach((r) => Math.max(r, to));
  };

  /** Throws a copy of the chosen word from its chip into the summary; it lands with a splash. */
  const fly = (name: string, chip: HTMLElement) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setFlying((f) => [...f, name]);
    requestAnimationFrame(() => {
      const goal = side.current?.querySelector<HTMLElement>(`[data-answer="${CSS.escape(name)}"]`);
      const word = chip.querySelector<HTMLElement>("[data-word]");
      const host = side.current?.parentElement;
      const land = () => setFlying((f) => f.filter((n) => n !== name));
      if (!goal || !word || !host) return land();
      const a = word.getBoundingClientRect();
      const b = goal.getBoundingClientRect();
      const o = host.getBoundingClientRect();
      const ghost = document.createElement("span");
      ghost.className = s.ghost ?? "";
      ghost.textContent = name;
      ghost.setAttribute("aria-hidden", "true");
      ghost.style.left = `${a.left - o.left}px`;
      ghost.style.top = `${a.top - o.top}px`;
      host.append(ghost);
      const dx = b.left - a.left;
      const dy = b.top - a.top;
      const k = b.height / a.height;
      const rise = Math.min(90, 30 + Math.abs(dx) * 0.09);
      const frames = Array.from({ length: 13 }, (_, i) => {
        const t = i / 12;
        const e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
        const up = Math.sin(Math.PI * e) * rise;
        return {
          transform: `translate(${dx * e}px, ${dy * e - up}px) scale(${1 + (k - 1) * e + Math.sin(Math.PI * e) * 0.12}) rotate(${Math.sin(Math.PI * 2 * e) * -4}deg)`,
        };
      });
      const run = ghost.animate(frames, { duration: 680, easing: "linear", fill: "both" });
      run.finished
        .catch(() => {})
        .then(() => {
          ghost.remove();
          land();
          paint.current?.splash(b.left + b.width / 2);
        });
    });
  };

  const choose = (q: Question, name: string, chip: HTMLElement | null) => {
    const had = answers[q.id] ?? [];
    const on = !had.includes(name);
    setError("");
    setAnswers({
      ...answers,
      [q.id]: q.many ? (on ? [...had, name] : had.filter((n) => n !== name)) : [name],
    });
    if (on && chip) fly(name, chip);
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const open = STEPS[step]?.questions.find((q) => !answers[q.id]?.length);
    if (open) {
      setError(`Still open: ${open.ask}`);
      return;
    }
    if (step < STEPS.length - 1) return go(step + 1);
    moved.current = true;
    const name = String(new FormData(e.currentTarget).get("name") ?? "").trim();
    setSent(name.split(/\s+/)[0] || "you");
  };

  const restart = () => {
    setSent("");
    setAnswers(START);
    setReach(0);
    setWay("back");
    setStep(0);
  };

  const now = STEPS[step] ?? STEPS[0];
  if (!now) return null;
  // each level rests in a gap of the step list, so the waterline never sits on the words
  const level = sent ? 1.04 : ([0.24, 0.35, 0.46, 0.885][step] ?? 0.24);

  return (
    <div className={s.frame}>
      <aside className={s.side} ref={side} aria-label="Your quote so far">
        <Paint level={level} api={paint} />
        <p className={s.brand}>Rook &amp; Daughter</p>
        <ol className={s.steps}>
          {STEPS.map((x, i) => {
            const done = sent !== "" || i < step || (i < reach && i !== step);
            const list = x.questions.flatMap((q) => answers[q.id] ?? []);
            return (
              <li key={x.name} data-now={i === step && !sent} data-done={done}>
                <button
                  type="button"
                  disabled={i > reach || sent !== ""}
                  aria-current={i === step && !sent ? "step" : undefined}
                  onClick={() => go(i)}
                >
                  <span className={s.dot}>
                    {done ? <Check size={15} strokeWidth={3} aria-label="Done" /> : i + 1}
                  </span>
                  <span className={s.stepText}>
                    <span className={s.stepName}>{x.name}</span>
                    {list.length > 0 && (
                      <span className={s.list}>
                        {list.map((n) => (
                          <span key={n} data-answer={n} data-flying={flying.includes(n)}>
                            {n}
                          </span>
                        ))}
                      </span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <p className={s.sum}>
          <span>Rough estimate</span>
          <strong>
            <Sum value={estimate(answers)} />
          </strong>
        </p>
      </aside>

      <form className={s.form} onSubmit={submit}>
        {sent ? (
          <div className={s.page} data-way="on" key="sent">
            <h2 id="quote-title" ref={title} tabIndex={-1}>
              Thanks, {sent}. It’s on the bench.
            </h2>
            <p className={s.lead}>
              Marla reads every request herself. Your written quote arrives within two working days.
            </p>
            <button type="button" className={s.back} onClick={restart}>
              Price another job
            </button>
          </div>
        ) : (
          <div className={s.page} data-way={way} key={step}>
            <h2 id="quote-title" ref={title} tabIndex={-1}>
              {now.title}
            </h2>
            <p className={s.lead}>{now.lead}</p>

            {now.questions.map((q) => (
              <fieldset key={q.id} className={s.question} data-count={q.options.length}>
                <legend>{q.ask}</legend>
                {q.options.map((o) => (
                  <label key={o.name}>
                    <input
                      type={q.many ? "checkbox" : "radio"}
                      name={q.id}
                      value={o.name}
                      checked={answers[q.id]?.includes(o.name) ?? false}
                      onChange={(e) => choose(q, o.name, e.currentTarget.parentElement)}
                    />
                    <span data-word>{o.name}</span>
                  </label>
                ))}
              </fieldset>
            ))}

            {now.questions.length === 0 && (
              <div className={s.details}>
                <label htmlFor="quote-name">Your name</label>
                <input id="quote-name" name="name" autoComplete="name" required />
                <label htmlFor="quote-email">Email</label>
                <input id="quote-email" name="email" type="email" autoComplete="email" required />
                <label htmlFor="quote-place">Town or postcode</label>
                <input id="quote-place" name="place" autoComplete="postal-code" required />
              </div>
            )}

            <div className={s.nav}>
              {step > 0 && (
                <button type="button" className={s.back} onClick={() => go(step - 1)}>
                  Back
                </button>
              )}
              <button type="submit" className={s.next}>
                {step === STEPS.length - 1 ? "Send my request" : "Continue"}
                <ChevronRight size={20} aria-hidden="true" />
              </button>
            </div>
            <p className={s.error} role="alert">
              {error}
            </p>
          </div>
        )}
      </form>
    </div>
  );
}
