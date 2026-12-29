"use client";

import { Phone } from "lucide-react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import s from "./book-barber-widget.module.css";
import {
  type Booking,
  barberName,
  calendarFile,
  clock,
  dayOf,
  handsFor,
  type Pick,
  SHOP,
  serviceOf,
  summary,
  tidy,
} from "./shop";
import { BarberStep, DayStep, DetailsStep, DoneStep, ServiceStep, TimeStep } from "./steps";
import { useFold } from "./use-fold";

const themes: Record<"Navy" | "Brick", Record<`--${string}`, string>> = {
  Navy: {
    "--sec-bg": "#101d40",
    "--sec-fg": "#ffffff",
    "--sec-muted": "#c3cce6",
    "--sec-ghost": "#7486b8",
    "--sec-mark": "#d95a3f",
    "--sec-sheet": "#ffffff",
    "--sec-ink": "#101d40",
    "--sec-ink-muted": "#55607c",
    "--sec-line": "#d5dae6",
    "--sec-tint": "#e9ecf4",
    "--sec-accent": "#b23f29",
    "--sec-accent-fg": "#ffffff",
    "--sec-flight": "#cf4f34",
  },
  Brick: {
    "--sec-bg": "#a83a25",
    "--sec-fg": "#ffffff",
    "--sec-muted": "#ffe7e0",
    "--sec-ghost": "#f0ad9d",
    "--sec-mark": "#ffffff",
    "--sec-sheet": "#ffffff",
    "--sec-ink": "#101d40",
    "--sec-ink-muted": "#55607c",
    "--sec-line": "#d5dae6",
    "--sec-tint": "#e9ecf4",
    "--sec-accent": "#101d40",
    "--sec-accent-fg": "#ffffff",
    "--sec-flight": "#101d40",
  },
};
type Theme = keyof typeof themes;
type Part = keyof Pick;
type Step = Part | "details" | "done" | "cancelled";

const PARTS: { id: Part; lead: string; ghost: string; change: string }[] = [
  { id: "service", lead: "A", ghost: "something", change: "Change the service" },
  { id: "who", lead: "with", ghost: "somebody", change: "Change the barber" },
  { id: "day", lead: "on", ghost: "some day", change: "Change the day" },
  { id: "time", lead: "at", ghost: "some time", change: "Change the time" },
];

const isWhole = (pick: Pick): pick is Booking => PARTS.every((p) => pick[p.id] !== undefined);

function wordFor(pick: Pick, part: Part) {
  if (part === "service") return pick.service && serviceOf(pick.service).noun;
  if (part === "who") return pick.who && barberName(pick.who);
  if (part === "day") return pick.day === undefined ? undefined : dayOf(pick.day).spoken;
  return pick.time === undefined ? undefined : clock(pick.time);
}

export function Widget({ font }: { font: string }) {
  const [theme, setTheme] = useState<Theme>("Navy");
  const [step, setStep] = useState<Step>("service");
  const [pick, setPick] = useState<Pick>({});
  /** The booking the shop holds. While it is being changed it stays as it was. */
  const [held, setHeld] = useState<Booking | null>(null);
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [notice, setNotice] = useState("");
  const { root, before } = useFold(s.leaving);
  const moved = useRef(false);

  const go = (next: Step, word?: Part, pressed?: Element) => {
    if (next === step) return;
    before(word, pressed);
    moved.current = true;
    setStep(next);
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the step has changed
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    const node = root.current;
    node?.querySelector<HTMLElement>("[data-sheet] h3")?.focus({ preventScroll: true });
    if (node && node.getBoundingClientRect().top < -8) {
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      node.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    }
  }, [step]);

  const choose = (change: Pick, part: Part, pressed: Element) => {
    const { pick: next, dropped } = tidy({ ...pick, ...change });
    setPick(next);
    setNotice(dropped ?? "");
    const missing = PARTS.find((p) => next[p.id] === undefined);
    if (missing) go(missing.id, part, pressed);
    else if (held && isWhole(next)) {
      const same = PARTS.every((p) => held[p.id] === next[p.id]);
      setHeld(next);
      setNotice(same ? "" : "Changed. Your old time has gone back to the shop.");
      go("done", part, pressed);
    } else go("details", part, pressed);
  };

  const reopen = (part: Part) => {
    setNotice(held ? "Your booking stays as it is until you have picked something new." : "");
    go(part);
  };

  const keep = () => {
    if (!held) return;
    setPick(held);
    setNotice("");
    go("done");
  };

  const startAgain = () => {
    setPick({});
    setHeld(null);
    setNotice("");
    go("service");
  };

  const save = () => {
    if (!held) return;
    const stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, "");
    const url = URL.createObjectURL(
      new Blob([calendarFile(held, stamp)], { type: "text/calendar;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "strop-booking.ics";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const editing = PARTS.findIndex((p) => p.id === step);
  const back = held && editing >= 0 ? keep : undefined;
  const service = pick.service ?? "";
  const mins = serviceOf(service).mins;
  const who = pick.who ?? "anyone";

  return (
    <section
      ref={root}
      className={s.root}
      style={{ ...themes[theme], "--font-display": font, "--font-body": font } as CSSProperties}
      aria-labelledby="strop-sentence"
    >
      <header className={s.header}>
        <p className={s.brand}>{SHOP.name}</p>
        <p className={s.where}>{SHOP.street}</p>
        <a className={s.phone} href={`tel:${SHOP.phone.replace(" ", "")}`}>
          <Phone size={16} aria-hidden="true" />
          {SHOP.phone}
        </a>
        <fieldset className={s.themes}>
          <legend className={s.hidden}>Colours</legend>
          {(Object.keys(themes) as Theme[]).map((t) => (
            <button key={t} type="button" aria-pressed={t === theme} onClick={() => setTheme(t)}>
              {t}
            </button>
          ))}
        </fieldset>
      </header>

      <h2 id="strop-sentence" className={s.sentence} data-off={step === "cancelled" || undefined}>
        {PARTS.map((p, i) => {
          const word = wordFor(pick, p.id);
          return (
            <span key={p.id}>
              <span data-part={`${p.id}-lead`} data-lit={word ? "" : undefined} className={s.lead}>
                {p.lead}
              </span>{" "}
              <span
                data-part={p.id}
                data-lit={word ? "" : undefined}
                data-now={p.id === step ? "" : undefined}
                className={s.word}
              >
                {word && p.id !== step && step !== "cancelled" ? (
                  <button type="button" title={p.change} onClick={() => reopen(p.id)}>
                    {word}
                  </button>
                ) : (
                  (word ?? p.ghost)
                )}
                {i === 3 && "."}
              </span>{" "}
            </span>
          );
        })}
      </h2>
      <p className={s.hidden} aria-live="polite">
        {isWhole(pick) && step !== "cancelled" ? summary(pick) : ""}
      </p>

      <div className={s.stage} data-stage="">
        <div className={s.sheet} data-sheet="" data-step={step}>
          {step === "service" && (
            <ServiceStep
              notice={notice}
              back={back}
              value={pick.service}
              onPick={(id, el) => choose({ service: id }, "service", el)}
            />
          )}
          {step === "who" && (
            <BarberStep
              notice={notice}
              back={back}
              mins={mins}
              value={pick.who}
              onPick={(id, el) => choose({ who: id }, "who", el)}
            />
          )}
          {step === "day" && (
            <DayStep
              notice={notice}
              back={back}
              mins={mins}
              who={who}
              value={pick.day}
              onPick={(day, el) => choose({ day }, "day", el)}
            />
          )}
          {step === "time" && pick.day !== undefined && (
            <TimeStep
              notice={notice}
              back={back}
              mins={mins}
              who={who}
              day={pick.day}
              value={pick.time}
              onPick={(time, el) => choose({ time }, "time", el)}
              onOtherDay={() => reopen("day")}
            />
          )}
          {step === "details" && isWhole(pick) && (
            <DetailsStep
              booking={pick}
              name={name}
              mobile={mobile}
              onName={setName}
              onMobile={setMobile}
              onBook={() => {
                setHeld(pick);
                setNotice("");
                go("done");
              }}
            />
          )}
          {step === "done" && held && (
            <DoneStep
              notice={notice}
              booking={held}
              hands={barberName(handsFor(held))}
              name={name}
              onSave={save}
              onChange={() => reopen("time")}
              onCancel={() => {
                setHeld(null);
                setNotice("");
                setName("");
                setMobile("");
                go("cancelled");
              }}
            />
          )}
          {step === "cancelled" && (
            <div className={s.ending}>
              <h3 tabIndex={-1}>Cancelled, no hard feelings</h3>
              <p>The time is free for somebody else and we have thrown your number away.</p>
              <button type="button" className={s.primary} onClick={startAgain}>
                Book something else
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
