"use client";

import { ArrowUpRight, Check, Loader2 } from "lucide-react";
import {
  type CSSProperties,
  type FormEvent,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Postmark: the contact section of Lowmoor, a small studio. Dusk over a misty field with a lone
 * cabin behind a huge wordmark; fog drifts. Office cards tick in local time. The form has
 * floating labels, topic chips, a budget slider and a counter; sending folds it into an envelope
 * that gets a postmark and flies off.
 */

const EASE = "cubic-bezier(0.25, 1, 0.5, 1)";
const IN_OUT = "cubic-bezier(0.65, 0, 0.35, 1)";

const CSS = `
.postmark-fog {
  background: radial-gradient(closest-side, var(--fog), transparent);
  animation: postmark-drift 28s ease-in-out infinite alternate;
}
.postmark-fog-b { animation-duration: 36s; animation-delay: -12s; }
@keyframes postmark-drift {
  from { transform: translateX(-14%); }
  to { transform: translateX(16%); }
}
.postmark-window { animation: postmark-flicker 5s steps(1, end) infinite; }
@keyframes postmark-flicker {
  0%, 100% { opacity: 1; }
  41% { opacity: 0.72; }
  43% { opacity: 1; }
  77% { opacity: 0.85; }
}
.postmark-colon { animation: postmark-colon 1s steps(1, end) infinite; }
@keyframes postmark-colon { 50% { opacity: 0.25; } }
.postmark-pulse { animation: postmark-pulse 2.4s ease-in-out infinite; }
@keyframes postmark-pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(217, 163, 91, 0.5); }
  60% { box-shadow: 0 0 0 5px rgba(217, 163, 91, 0); }
}
.postmark-field label { transition: top 180ms ${EASE}, font-size 180ms ${EASE}, color 180ms ${EASE}; }
.postmark-shake { animation: postmark-shake 420ms ${EASE}; }
@keyframes postmark-shake {
  20% { transform: translateX(-6px); }
  45% { transform: translateX(5px); }
  70% { transform: translateX(-2px); }
}
.postmark-pop { animation: postmark-pop 380ms ${EASE} both; }
@keyframes postmark-pop { from { transform: scale(0.4); opacity: 0; } }
.postmark-range {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 28px;
  background: transparent;
  cursor: pointer;
}
.postmark-range:focus { outline: none; }
.postmark-range::-webkit-slider-runnable-track {
  height: 4px;
  border-radius: 9999px;
  background: linear-gradient(to right, var(--pm-accent) var(--p), var(--pm-track) var(--p));
}
.postmark-range::-moz-range-track { height: 4px; border-radius: 9999px; background: var(--pm-track); }
.postmark-range::-moz-range-progress { height: 4px; border-radius: 9999px; background: var(--pm-accent); }
.postmark-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 18px;
  height: 18px;
  margin-top: -7px;
  border-radius: 50%;
  background: var(--pm-thumb);
  border: 2px solid var(--pm-accent);
  transition: transform 180ms ${EASE}, box-shadow 180ms ${EASE};
}
.postmark-range::-moz-range-thumb {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--pm-thumb);
  border: 2px solid var(--pm-accent);
}
.postmark-range:active::-webkit-slider-thumb { transform: scale(1.18); }
.postmark-range:focus-visible::-webkit-slider-thumb { box-shadow: 0 0 0 4px var(--pm-ring); }
.postmark-range:focus-visible::-moz-range-thumb { box-shadow: 0 0 0 4px var(--pm-ring); }
.postmark-bubble { transition: transform 180ms ${EASE}; }
.postmark-fold { animation: postmark-fold 560ms ${IN_OUT} forwards; transform-origin: 50% 40%; }
@keyframes postmark-fold {
  50% { transform: perspective(900px) rotateX(28deg) scale(0.86, 0.62); opacity: 0.9; }
  100% { transform: perspective(900px) rotateX(60deg) scale(0.6, 0.3); opacity: 0; }
}
.postmark-env { animation: postmark-env 420ms ${EASE} both; }
@keyframes postmark-env { from { transform: scale(0.82) translateY(16px); opacity: 0; } }
.postmark-flap { transform-origin: 50% 0; transition: transform 520ms ${IN_OUT}; }
.postmark-stamp { animation: postmark-stamp 360ms ${EASE} both; }
@keyframes postmark-stamp { from { transform: scale(1.6) rotate(8deg); opacity: 0; } }
.postmark-draw { stroke-dasharray: 1; stroke-dashoffset: 1; animation: postmark-draw 700ms ${IN_OUT} forwards; }
.postmark-draw-late { animation-delay: 240ms; }
@keyframes postmark-draw { to { stroke-dashoffset: 0; } }
.postmark-ink { animation: postmark-ink 500ms ease both 200ms; }
@keyframes postmark-ink { from { opacity: 0; } }
.postmark-fly { animation: postmark-fly 820ms cubic-bezier(0.5, 0, 0.75, 0) forwards; }
@keyframes postmark-fly {
  20% { transform: translate(-4%, 4%) rotate(2deg); }
  100% { transform: translate(70%, -140%) rotate(-16deg) scale(0.5); opacity: 0; }
}
.postmark-rise { animation: postmark-rise 700ms ${EASE} both; }
@keyframes postmark-rise { from { transform: translateY(12px); opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  .postmark-fog, .postmark-window, .postmark-colon, .postmark-pulse, .postmark-shake, .postmark-pop,
  .postmark-fold, .postmark-env, .postmark-stamp, .postmark-ink, .postmark-fly, .postmark-rise { animation: none; }
  .postmark-draw { animation: none; stroke-dashoffset: 0; }
  .postmark-field label, .postmark-flap, .postmark-bubble { transition: none; }
}
`;

/* ------------------------------------------------------------------ data */

const OFFICES = [
  {
    id: "halden",
    city: "Halden Moor",
    kind: "Studio & workshop",
    address: "4 Kiln Row",
    tz: "Europe/Oslo",
    person: "Ines",
  },
  {
    id: "ellery",
    city: "Port Ellery",
    kind: "Small office",
    address: "Pier 9, Unit 3",
    tz: "America/Halifax",
    person: "Tobiah",
  },
];

const TOPICS = ["Brand", "Website", "Product", "Motion", "Print"];
const MAX = 400;
/** The time shown in thumbnails, where nothing ticks. */
const STILL_TIME = Date.UTC(2026, 11, 21, 13, 24);

function clock(ms: number, tz: string) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: tz,
  }).formatToParts(new Date(ms));
  const h = parts.find((p) => p.type === "hour")?.value ?? "00";
  const m = parts.find((p) => p.type === "minute")?.value ?? "00";
  return { h, m, open: Number(h) >= 9 && Number(h) < 18 };
}

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ----------------------------------------------------------------- scene */

function Scene() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#F2F3EE_0%,#E7EAE2_55%)] dark:bg-[linear-gradient(180deg,#283027_0%,#1B1F1A_60%)]" />
      <svg
        aria-hidden
        viewBox="0 0 1200 600"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 size-full"
      >
        <path
          d="M0 372 C 150 326 262 348 380 318 S 640 258 782 298 S 1042 330 1200 286 V600 H0Z"
          className="fill-[#D3D9CE] dark:fill-[#242A23]"
        />
        {[
          [262, 340],
          [276, 336],
          [930, 312],
          [946, 316],
          [960, 311],
        ].map(([x, y]) => (
          <path
            key={x}
            d={`M${x} ${y} l7 -24 l7 24z`}
            className="fill-[#C3CBBD] dark:fill-[#20261F]"
          />
        ))}
      </svg>
      <div className="postmark-fog absolute top-[44%] left-[-10%] h-[22%] w-[80%] [--fog:rgba(255,255,255,0.75)] dark:[--fog:rgba(178,188,170,0.14)]" />
      <svg
        aria-hidden
        viewBox="0 0 1200 600"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 size-full"
      >
        <path
          d="M0 446 C 180 408 300 428 470 402 S 760 384 900 410 S 1100 438 1200 418 V600 H0Z"
          className="fill-[#BDC6B7] dark:fill-[#1F251E]"
        />
        <g className="fill-[#8F9B8A] dark:fill-[#141813]">
          <rect x="545" y="380" width="36" height="26" />
          <path d="M539 382 L563 362 L587 382Z" />
          <rect x="571" y="364" width="5" height="12" />
        </g>
        <rect x="553" y="389" width="7" height="7" className="postmark-window fill-[#D9A35B]" />
        <rect
          x="567"
          y="392"
          width="6"
          height="14"
          className="fill-[#7E8A79] dark:fill-[#10130F]"
        />
        <path
          d="M612 404 v-10 M624 403 v-10 M636 402 v-10 M608 398 h32"
          className="stroke-[#8F9B8A] dark:stroke-[#141813]"
          strokeWidth="1.5"
          fill="none"
        />
      </svg>
      <div className="postmark-fog postmark-fog-b absolute top-[62%] left-[10%] h-[24%] w-[90%] [--fog:rgba(255,255,255,0.7)] dark:[--fog:rgba(178,188,170,0.12)]" />
      <svg
        aria-hidden
        viewBox="0 0 1200 600"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 size-full"
      >
        <path
          d="M0 522 C 240 492 420 506 640 488 S 1000 470 1200 494 V600 H0Z"
          className="fill-[#AAB4A3] dark:fill-[#171B16]"
        />
      </svg>
    </div>
  );
}

/* ---------------------------------------------------------------- fields */

function Field({
  label,
  value,
  onChange,
  error,
  type = "text",
  multiline,
  autoComplete,
  inputRef,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  type?: string;
  multiline?: boolean;
  autoComplete?: string;
  inputRef?: (el: HTMLInputElement | HTMLTextAreaElement | null) => void;
}) {
  const id = useId();
  const cls = cn(
    "peer block w-full rounded-[8px] border bg-background/60 px-3.5 pt-[22px] pb-2 text-[14px] text-foreground transition-colors outline-none placeholder:text-transparent hover:border-foreground/30 focus:border-foreground/70 focus-visible:ring-2 focus-visible:ring-[#D9A35B]/40",
    error && "border-[#A9361C] dark:border-[#F0907A]",
    multiline && "resize-none",
  );
  return (
    <div className="postmark-field relative">
      {multiline ? (
        <textarea
          id={id}
          ref={inputRef}
          rows={3}
          value={value}
          maxLength={MAX}
          placeholder=" "
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-note`}
          onChange={(e) => onChange(e.target.value)}
          className={cls}
        />
      ) : (
        <input
          id={id}
          ref={inputRef}
          type={type}
          value={value}
          placeholder=" "
          autoComplete={autoComplete}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-note`}
          onChange={(e) => onChange(e.target.value)}
          className={cn(cls, "h-[52px]")}
        />
      )}
      <label
        htmlFor={id}
        className="pointer-events-none absolute top-[15px] left-3.5 text-[14px] text-muted-foreground peer-focus:top-[7px] peer-focus:text-[11px] peer-[:not(:placeholder-shown)]:top-[7px] peer-[:not(:placeholder-shown)]:text-[11px]"
      >
        {label}
      </label>
      <p
        id={`${id}-note`}
        aria-live="polite"
        className="flex min-h-[18px] justify-between gap-2 pt-1 text-[11.5px]"
      >
        <span className="text-[#A9361C] dark:text-[#F0907A]">{error}</span>
        {multiline ? (
          <span
            className={cn(
              "font-mono text-[10.5px] tabular-nums transition-colors",
              value.length > MAX - 40
                ? "text-[#8A5A12] dark:text-[#D9A35B]"
                : "text-muted-foreground",
            )}
          >
            {value.length} / {MAX}
          </span>
        ) : null}
      </p>
    </div>
  );
}

/* -------------------------------------------------------------- envelope */

type Phase = "form" | "fold" | "seal" | "stamp" | "fly" | "sent";
const ORDER: Phase[] = ["form", "fold", "seal", "stamp", "fly", "sent"];

function Envelope({ phase, to, date }: { phase: Phase; to: string; date: string }) {
  const p = ORDER.indexOf(phase);
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className={cn("relative w-[min(19rem,88%)]", p >= 4 && "postmark-fly")}>
        <div className="postmark-env relative aspect-[3/2] w-full rounded-[6px] bg-[#EFE7D6] text-[#2A2A22] shadow-[0_18px_40px_-18px_rgba(0,0,0,0.45)]">
          {/* back flaps */}
          <svg
            aria-hidden
            viewBox="0 0 300 200"
            preserveAspectRatio="none"
            className="absolute inset-0 size-full"
          >
            <path d="M0 200 L150 104 L300 200Z" fill="#E4DAC5" />
            <path d="M0 0 L132 112 L0 200Z M300 0 L168 112 L300 200Z" fill="#E9E0CD" />
          </svg>
          <div className="absolute top-[68%] left-[9%] font-mono text-[9.5px] leading-[1.6] tracking-[0.08em] uppercase">
            Lowmoor Studio
            <br />
            {to}
          </div>
          {/* top flap, closes over the letter */}
          <svg
            aria-hidden
            viewBox="0 0 300 120"
            preserveAspectRatio="none"
            className="postmark-flap absolute inset-x-0 top-0 h-[60%] w-full"
            style={{ transform: p >= 2 ? "none" : "rotateX(180deg)" }}
          >
            <path d="M0 0 L150 112 L300 0Z" fill="#E1D6BF" />
          </svg>
          {p >= 3 ? (
            <>
              <span className="postmark-stamp absolute top-[9%] right-[7%] grid h-[30%] w-[20%] place-items-end rounded-[2px] border-[3px] border-dotted border-[#EFE7D6] bg-[#B4532F] p-1 outline outline-1 outline-[#B4532F]">
                <svg aria-hidden viewBox="0 0 40 30" className="size-full">
                  <path
                    d="M0 30 C10 18 18 22 26 14 S36 16 40 12 V30Z"
                    fill="#EFE7D6"
                    opacity="0.55"
                  />
                  <circle cx="30" cy="8" r="4" fill="#EFE7D6" opacity="0.8" />
                </svg>
              </span>
              <svg
                aria-hidden
                viewBox="0 0 160 80"
                className="absolute top-[4%] right-[16%] w-[52%] text-[#2A2A22]/80"
              >
                <circle
                  cx="118"
                  cy="40"
                  r="30"
                  pathLength={1}
                  className="postmark-draw"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <circle
                  cx="118"
                  cy="40"
                  r="23"
                  pathLength={1}
                  className="postmark-draw postmark-draw-late"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                />
                {[28, 38, 48].map((y) => (
                  <path
                    key={y}
                    d={`M4 ${y} q8 -6 16 0 t16 0 t16 0 t16 0 t16 0 t16 0`}
                    pathLength={1}
                    className="postmark-draw postmark-draw-late"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                ))}
                <text
                  x="118"
                  y="37"
                  textAnchor="middle"
                  className="postmark-ink"
                  fontSize="8"
                  fill="currentColor"
                  style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.1em" }}
                >
                  {date}
                </text>
                <text
                  x="118"
                  y="48"
                  textAnchor="middle"
                  className="postmark-ink"
                  fontSize="6"
                  fill="currentColor"
                  style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.14em" }}
                >
                  LOWMOOR
                </text>
              </svg>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ form */

function ContactForm({ to, toName }: { to: string; toName: string }) {
  const notify = useContext(NotifyContext);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [topics, setTopics] = useState<string[]>(["Brand"]);
  const [budget, setBudget] = useState(25);
  const [sliding, setSliding] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [shaking, setShaking] = useState(false);
  const [phase, setPhase] = useState<Phase>("form");
  const [meta, setMeta] = useState({ date: "", reply: "" });
  const refs = useRef<Record<string, HTMLInputElement | HTMLTextAreaElement | null>>({});
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const clear = (key: string) => {
    if (errors[key]) setErrors((e) => ({ ...e, [key]: "" }));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (phase !== "form") return;
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = "Tell us who you are.";
    if (!/^\S+@\S+\.\S+$/.test(email)) next.email = "We need an address to reply to.";
    if (message.trim().length < 12) next.message = "A sentence or two, please.";
    setErrors(next);
    const first = ["name", "email", "message"].find((k) => next[k]);
    if (first) {
      setShaking(true);
      refs.current[first]?.focus();
      return;
    }
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 86400000);
    const day =
      tomorrow.getDay() === 6 || tomorrow.getDay() === 0
        ? "Monday"
        : tomorrow.toLocaleDateString("en-GB", { weekday: "long" });
    setMeta({
      date: now.toLocaleDateString("en-GB", { day: "2-digit", month: "short" }).toUpperCase(),
      reply: day,
    });
    const done = () => notify(`Message sent to ${toName}. Expect a reply within a day.`);
    if (reduced()) {
      setPhase("sent");
      done();
      return;
    }
    const steps: Array<[Phase, number]> = [
      ["fold", 0],
      ["seal", 520],
      ["stamp", 1100],
      ["fly", 2350],
      ["sent", 3100],
    ];
    timers.current = steps.map(([ph, t]) =>
      setTimeout(() => {
        setPhase(ph);
        if (ph === "sent") done();
      }, t),
    );
  };

  const reset = () => {
    setPhase("form");
    setMessage("");
    setErrors({});
  };

  const p = ORDER.indexOf(phase);
  const pct = ((budget - 5) / 75) * 100;
  const first = name.trim().split(/\s+/)[0];

  return (
    <div className="relative min-h-[30rem] @3xl:my-auto">
      {p <= 1 ? (
        <form
          onSubmit={submit}
          onAnimationEnd={(e) => {
            if (e.animationName === "postmark-shake") setShaking(false);
          }}
          noValidate
          aria-label={`Write to ${toName}`}
          className={cn(
            "grid gap-1 rounded-[8px] border bg-card/80 p-5 backdrop-blur-md @3xl:p-6",
            shaking && "postmark-shake",
            p === 1 && "postmark-fold pointer-events-none",
          )}
        >
          <p className="mb-2 flex items-baseline justify-between gap-2 font-mono text-[10.5px] tracking-[0.08em] text-muted-foreground uppercase">
            <span>
              To: <span className="text-foreground">{toName}</span>
            </span>
            <span>{to}</span>
          </p>
          <div className="grid gap-x-3 @xl:grid-cols-2">
            <Field
              label="Your name"
              value={name}
              autoComplete="name"
              error={errors.name}
              inputRef={(el) => {
                refs.current.name = el;
              }}
              onChange={(v) => {
                setName(v);
                clear("name");
              }}
            />
            <Field
              label="Email"
              type="email"
              value={email}
              autoComplete="email"
              error={errors.email}
              inputRef={(el) => {
                refs.current.email = el;
              }}
              onChange={(v) => {
                setEmail(v);
                clear("email");
              }}
            />
          </div>

          <fieldset>
            <legend className="text-[12px] text-muted-foreground">What is it about?</legend>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {TOPICS.map((t) => {
                const on = topics.includes(t);
                return (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={on}
                    onClick={() =>
                      setTopics((list) => (on ? list.filter((x) => x !== t) : [...list, t]))
                    }
                    className={cn(
                      "drape-press inline-flex h-8 items-center gap-1 rounded-full border px-3 text-[12.5px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#D9A35B]/60",
                      on
                        ? "border-foreground bg-foreground text-background"
                        : "border-border bg-transparent text-foreground hover:border-foreground/40",
                    )}
                  >
                    {on ? <Check key="on" className="postmark-pop size-3.5" /> : null}
                    {t}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="mt-4">
            <div className="flex items-baseline justify-between text-[12px] text-muted-foreground">
              <label htmlFor="postmark-budget">Budget</label>
              <span className="font-mono text-[10.5px] tracking-[0.06em]">EUR, ROUGHLY</span>
            </div>
            <div className="relative mt-7">
              <span
                aria-hidden
                className="postmark-bubble absolute -top-7 rounded-[6px] bg-foreground px-1.5 py-0.5 font-mono text-[11px] text-background tabular-nums"
                style={{
                  left: `calc(${pct}% + ${9 - pct * 0.18}px)`,
                  transform: `translateX(-50%) scale(${sliding ? 1.12 : 1})`,
                }}
              >
                €{budget}k{budget === 80 ? "+" : ""}
              </span>
              <input
                id="postmark-budget"
                type="range"
                min={5}
                max={80}
                step={5}
                value={budget}
                aria-valuetext={`${budget} thousand euros${budget === 80 ? " or more" : ""}`}
                onChange={(e) => setBudget(Number(e.target.value))}
                onPointerDown={() => setSliding(true)}
                onPointerUp={() => setSliding(false)}
                onBlur={() => setSliding(false)}
                className="postmark-range [--pm-accent:#9A6A22] [--pm-ring:rgba(154,106,34,0.3)] [--pm-thumb:#F3F4EF] [--pm-track:rgba(30,35,29,0.16)] dark:[--pm-accent:#D9A35B] dark:[--pm-ring:rgba(217,163,91,0.3)] dark:[--pm-thumb:#EDE6D6] dark:[--pm-track:rgba(237,230,214,0.16)]"
                style={{ "--p": `${pct}%` } as CSSProperties}
              />
              <div className="flex justify-between font-mono text-[10px] text-muted-foreground">
                <span>€5k</span>
                <span>€80k+</span>
              </div>
            </div>
          </div>

          <div className="mt-3">
            <Field
              label="A few lines about the project"
              value={message}
              multiline
              error={errors.message}
              inputRef={(el) => {
                refs.current.message = el;
              }}
              onChange={(v) => {
                setMessage(v);
                clear("message");
              }}
            />
          </div>

          <div className="mt-1 flex items-center justify-between gap-3">
            <p className="text-[12px] text-muted-foreground">
              Replies within a <span className="font-heading italic">working day</span>.
            </p>
            <button
              type="submit"
              className="drape-press inline-flex h-11 shrink-0 items-center gap-1.5 rounded-[8px] bg-primary px-5 text-[13px] font-medium text-primary-foreground transition-colors outline-none hover:bg-primary/85 focus-visible:ring-2 focus-visible:ring-[#D9A35B] focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              {p === 1 ? <Loader2 className="size-4 animate-spin" /> : null}
              Send message
              {p === 0 ? <ArrowUpRight className="size-4" /> : null}
            </button>
          </div>
        </form>
      ) : null}

      {p >= 2 && p <= 4 ? <Envelope phase={phase} to={to} date={meta.date} /> : null}

      {p === 5 ? (
        <div className="grid h-full min-h-[24rem] place-items-center" role="status">
          <div className="max-w-[22rem] text-center">
            <span className="postmark-rise mx-auto grid size-16 place-items-center rounded-full border-2 border-dashed border-foreground/40 font-mono text-[9px] leading-tight tracking-[0.12em] text-muted-foreground">
              SENT
              <br />
              {meta.date}
            </span>
            <h3
              className="postmark-rise mt-5 font-heading text-[26px] leading-[1.2]"
              style={{ animationDelay: "120ms" }}
            >
              Thank you{first ? ", " : ""}
              <em>{first || ""}</em>.
            </h3>
            <p
              className="postmark-rise mt-2 text-[14px] text-muted-foreground"
              style={{ animationDelay: "220ms" }}
            >
              Your letter is on its way to {to}. {toName} usually replies within a working day, so
              expect a note by {meta.reply} morning.
            </p>
            <button
              type="button"
              onClick={reset}
              className="postmark-rise drape-press mt-5 inline-flex h-10 items-center rounded-[8px] bg-muted px-4 text-[13px] font-medium text-foreground transition-colors outline-none hover:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-[#D9A35B]"
              style={{ animationDelay: "320ms" }}
            >
              Write another
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/* ----------------------------------------------------------------- shell */

export function PostmarkShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState<number | null>(null);
  const [office, setOffice] = useState(OFFICES[0].id);

  useEffect(() => {
    if (root.current?.closest("[data-still]")) {
      setNow(STILL_TIME);
      return;
    }
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const target = OFFICES.find((o) => o.id === office) ?? OFFICES[0];

  return (
    <div ref={root} className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="postmark-css" precedence="medium">
        {CSS}
      </style>
      <Scene />
      <div className="relative h-full overflow-y-auto" style={{ scrollbarWidth: "thin" }}>
        <div className="grid min-h-full gap-8 px-5 py-6 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] @3xl:gap-12 @3xl:px-10 @3xl:py-8 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,27rem)]">
          <div className="flex min-w-0 flex-col">
            <p
              className="drape-enter font-mono text-[10.5px] tracking-[0.12em] text-muted-foreground uppercase"
              style={at(0)}
            >
              Lowmoor Studio · Contact
            </p>
            <h2
              className="drape-enter mt-2 font-sans text-[64px] leading-[0.9] font-bold tracking-[-0.045em] @xl:text-[88px] @4xl:text-[104px]"
              style={at(1)}
            >
              Lowmoor
            </h2>
            <p
              className="drape-enter mt-4 max-w-[26rem] font-heading text-[21px] leading-[1.3] @xl:text-[24px]"
              style={at(2)}
            >
              Tell us about the <em>quiet</em> thing you want to make. We read every letter, slowly.
            </p>

            <div className="min-h-10 flex-1" />

            <fieldset className="grid gap-2.5 @xl:grid-cols-2">
              <legend className="sr-only">Write to</legend>
              {OFFICES.map((o, i) => {
                const c = now === null ? null : clock(now, o.tz);
                const on = office === o.id;
                return (
                  <button
                    key={o.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setOffice(o.id)}
                    className={cn(
                      "drape-enter drape-press rounded-[8px] border bg-card/70 p-4 text-left backdrop-blur-md transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#D9A35B]",
                      on ? "border-foreground/70" : "hover:border-foreground/30",
                    )}
                    style={at(3 + i)}
                  >
                    <span className="flex items-start justify-between gap-2">
                      <span>
                        <span className="block text-[15px] font-semibold">{o.city}</span>
                        <span className="mt-0.5 block text-[12px] text-muted-foreground">
                          {o.kind} · {o.address}
                        </span>
                      </span>
                      <span
                        aria-hidden
                        className={cn(
                          "mt-1 grid size-4 shrink-0 place-items-center rounded-full border transition-colors",
                          on ? "border-foreground" : "border-foreground/30",
                        )}
                      >
                        {on ? (
                          <span className="postmark-pop size-2 rounded-full bg-foreground" />
                        ) : null}
                      </span>
                    </span>
                    <span className="mt-3 flex items-end justify-between gap-2">
                      <span className="font-mono text-[26px] leading-none tracking-[-0.02em] tabular-nums">
                        {c ? c.h : "--"}
                        <span className="postmark-colon">:</span>
                        {c ? c.m : "--"}
                      </span>
                      <span className="flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
                        <span
                          className={cn(
                            "size-1.5 rounded-full",
                            c?.open
                              ? "postmark-pulse bg-[#B07A2E] dark:bg-[#D9A35B]"
                              : "bg-foreground/30",
                          )}
                        />
                        {c ? (c.open ? `${o.person} is in` : "Closed, opens 09:00") : " "}
                      </span>
                    </span>
                  </button>
                );
              })}
            </fieldset>
          </div>

          <div className="drape-enter flex min-w-0 flex-col" style={at(4)}>
            <ContactForm to={target.city} toName={target.person} />
          </div>
        </div>
      </div>
    </div>
  );
}
