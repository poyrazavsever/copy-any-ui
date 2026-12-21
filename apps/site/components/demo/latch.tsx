"use client";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  Fingerprint,
  KeyRound,
  Laptop,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Timer,
} from "lucide-react";
import {
  type ClipboardEvent,
  type KeyboardEvent,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Latch: a two-step sign-in for an invented workspace, Keystone. Near-black on a dot grid,
 * six mono digit cells, acid green only on success. Real input: typing, paste, backspace,
 * arrows; a wrong code shakes red, the right one sweeps green and folds into a check.
 */

const CODE = "726431";
const WAIT = 30;
const EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";

const CSS = `
@keyframes latch-blink { 0%, 45% { opacity: 1; } 50%, 95% { opacity: 0; } }
.latch-caret { animation: latch-blink 1.05s steps(1) infinite; }
@keyframes latch-drop { from { opacity: 0; transform: translateY(-14px) scale(0.86); } }
.latch-drop { animation: latch-drop 280ms ${EASE} both; }
@keyframes latch-shake {
  15%, 55% { transform: translateX(-9px); }
  35%, 75% { transform: translateX(9px); }
  90% { transform: translateX(-3px); }
}
.latch-shake { animation: latch-shake 420ms ${EASE} both; }
.latch-cell { transition: background-color 280ms ${EASE}, border-color 140ms ease, color 280ms ${EASE}, transform 280ms ${EASE}, opacity 280ms ${EASE}; }
.latch-row[data-fold="true"] .latch-cell { transform: translateX(var(--latch-pull)) scale(0.4); opacity: 0; }
@keyframes latch-check { 0% { transform: scale(0.2) rotate(-40deg); opacity: 0; } 70% { transform: scale(1.06) rotate(0); opacity: 1; } }
.latch-check { animation: latch-check 560ms ${EASE} both; }
@keyframes latch-draw { from { stroke-dashoffset: 30; } to { stroke-dashoffset: 0; } }
.latch-draw { stroke-dasharray: 30; animation: latch-draw 420ms ${EASE} 260ms both; }
@keyframes latch-in-right { from { opacity: 0; transform: translateX(28px); } }
@keyframes latch-in-left { from { opacity: 0; transform: translateX(-28px); } }
.latch-in-right { animation: latch-in-right 560ms cubic-bezier(0.65, 0, 0.35, 1) both; }
.latch-in-left { animation: latch-in-left 560ms cubic-bezier(0.65, 0, 0.35, 1) both; }
@keyframes latch-rise { from { opacity: 0; transform: translateY(10px); } }
.latch-rise { animation: latch-rise 280ms ${EASE} both; }
@keyframes latch-drift { to { background-position: 18px 18px; } }
.latch-grid { animation: latch-drift 9s linear infinite; }
@keyframes latch-buzz {
  0%, 12%, 100% { transform: rotate(0); }
  2%, 6%, 10% { transform: rotate(-12deg); }
  4%, 8% { transform: rotate(12deg); }
}
.latch-buzz { animation: latch-buzz 4.2s ease-in-out 1.2s infinite; }
@keyframes latch-pulse { 50% { opacity: 0.45; } }
.latch-checking { animation: latch-pulse 520ms ease-in-out infinite; }
.latch-ring { transition: stroke-dashoffset 1s linear; }
@media (prefers-reduced-motion: reduce) {
  .latch-caret, .latch-drop, .latch-shake, .latch-check, .latch-draw, .latch-in-right,
  .latch-in-left, .latch-rise, .latch-grid, .latch-buzz, .latch-checking { animation: none; }
  .latch-cell, .latch-ring { transition: none; }
}
`;

type Status = "idle" | "checking" | "error" | "success" | "fold" | "done";
const EMPTY = ["", "", "", "", "", ""];

const NOTES = [
  {
    icon: Timer,
    title: "Codes expire in five minutes",
    text: "Each one works once, on this device only.",
  },
  {
    icon: ShieldCheck,
    title: "We never ask for it by phone",
    text: "Nobody at Keystone will call you for a code.",
  },
  {
    icon: Fingerprint,
    title: "Skip this next time",
    text: "Add a passkey after signing in and codes become a fallback.",
  },
];

/* ------------------------------------------------------------- resend ring */

function ResendRing({ seconds, onResend }: { seconds: number; onResend: () => void }) {
  const r = 9;
  const c = 2 * Math.PI * r;
  if (seconds <= 0) {
    return (
      <button
        type="button"
        onClick={onResend}
        className="latch-rise drape-press inline-flex h-9 items-center gap-1.5 rounded-[10px] px-2.5 text-[13px] font-bold transition-colors hover:bg-foreground/[0.06] focus-visible:ring-2 focus-visible:ring-foreground focus-visible:outline-none"
      >
        <RotateCcw className="size-3.5" />
        Resend code
      </button>
    );
  }
  return (
    <span className="inline-flex h-9 items-center gap-2 px-1 text-[13px] text-muted-foreground">
      <svg viewBox="0 0 24 24" className="size-6 -rotate-90" aria-hidden>
        <circle
          cx="12"
          cy="12"
          r={r}
          fill="none"
          strokeWidth="2.2"
          className="stroke-foreground/10"
        />
        <circle
          cx="12"
          cy="12"
          r={r}
          fill="none"
          strokeWidth="2.2"
          strokeLinecap="round"
          className="latch-ring stroke-foreground"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - seconds / WAIT)}
        />
      </svg>
      <span>
        Resend in{" "}
        <span className="font-mono text-foreground tabular-nums">
          0:{String(seconds).padStart(2, "0")}
        </span>
      </span>
    </span>
  );
}

/* --------------------------------------------------------------- the card */

function Card() {
  const notify = useContext(NotifyContext);
  const root = useRef<HTMLDivElement>(null);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);
  const timers = useRef<number[]>([]);
  const [step, setStep] = useState<1 | 2>(2);
  const [dir, setDir] = useState<"left" | "right">("right");
  const [phone, setPhone] = useState("7700 900218");
  const [sending, setSending] = useState(false);
  const [digits, setDigits] = useState<string[]>(EMPTY);
  const [status, setStatus] = useState<Status>("idle");
  const [focus, setFocus] = useState(-1);
  const [shake, setShake] = useState(0);
  const [tries, setTries] = useState(3);
  const [seconds, setSeconds] = useState(WAIT);
  const [typing, setTyping] = useState(false);
  const [still, setStill] = useState(false);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // a gallery thumbnail shows a code half typed in
  useEffect(() => {
    if (root.current?.closest("[data-still]")) {
      setStill(true);
      setDigits(["7", "2", "6", "", "", ""]);
      setSeconds(24);
    }
  }, []);

  // the resend clock
  useEffect(() => {
    if (still || step !== 2 || status === "done") return;
    const t = setInterval(() => setSeconds((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [still, step, status]);

  // check the code once all six are in
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the digits change
  useEffect(() => {
    if (still || status !== "idle" || digits.some((d) => d === "")) return;
    setStatus("checking");
    later(() => {
      if (digits.join("") === CODE) {
        inputs.current.forEach((el) => {
          el?.blur();
        });
        setStatus("success");
        later(() => setStatus("fold"), 760);
        later(() => setStatus("done"), 1100);
      } else {
        setStatus("error");
        setShake((n) => n + 1);
        const left = Math.max(0, tries - 1);
        setTries(left);
        if (left === 0) setSeconds(0);
      }
    }, 520);
  }, [digits]);

  const focusCell = (i: number) => {
    const el = inputs.current[Math.max(0, Math.min(5, i))];
    el?.focus();
    el?.select();
  };

  const put = (i: number, d: string) => {
    setDigits((prev) => {
      const base = status === "error" ? EMPTY : prev;
      const next = [...base];
      next[status === "error" ? 0 : i] = d;
      return next;
    });
    if (status === "error") {
      setStatus("idle");
      focusCell(1);
    } else focusCell(i + 1);
  };

  const fillAll = (code: string) => {
    const clean = code.replace(/\D/g, "").slice(0, 6).split("");
    if (!clean.length) return;
    setStatus("idle");
    setDigits(EMPTY.map((_, i) => clean[i] ?? ""));
    focusCell(clean.length);
  };

  const onKey = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (status === "checking" || status === "success" || typing) {
      if (e.key !== "Tab") e.preventDefault();
      return;
    }
    if (/^\d$/.test(e.key)) {
      e.preventDefault();
      put(i, e.key);
    } else if (e.key === "Backspace") {
      e.preventDefault();
      if (status === "error") {
        setStatus("idle");
        setDigits(EMPTY);
        focusCell(0);
        return;
      }
      if (digits[i]) {
        setDigits((p) => p.map((d, j) => (j === i ? "" : d)));
      } else if (i > 0) {
        setDigits((p) => p.map((d, j) => (j === i - 1 ? "" : d)));
        focusCell(i - 1);
      }
    } else if (e.key === "Delete") {
      e.preventDefault();
      setDigits((p) => p.map((d, j) => (j === i ? "" : d)));
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      focusCell(i - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      focusCell(i + 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      focusCell(0);
    } else if (e.key === "End") {
      e.preventDefault();
      focusCell(5);
    }
  };

  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (status === "checking" || status === "success") return;
    fillAll(e.clipboardData.getData("text"));
  };

  const typeDemo = () => {
    if (typing) return;
    setTyping(true);
    setStatus("idle");
    setDigits(EMPTY);
    CODE.split("").forEach((d, i) => {
      later(
        () => {
          setDigits((p) => p.map((x, j) => (j === i ? d : x)));
          if (i === CODE.length - 1) setTyping(false);
        },
        160 + i * 130,
      );
    });
  };

  const resend = () => {
    setSeconds(WAIT);
    setDigits(EMPTY);
    setStatus("idle");
    setTries(3);
    notify(`New code sent to •••• ${phone.slice(-3)}`);
  };

  const sendCode = () => {
    if (phone.replace(/\D/g, "").length < 7) return;
    setSending(true);
    later(() => {
      setSending(false);
      setDir("right");
      setStep(2);
      setSeconds(WAIT);
      setDigits(EMPTY);
      setStatus("idle");
      setTries(3);
    }, 650);
  };

  const replay = () => {
    setDigits(EMPTY);
    setStatus("idle");
    setSeconds(WAIT);
    setTries(3);
    setDir("left");
    setStep(2);
  };

  const caretAt = focus >= 0 ? focus : still ? 3 : -1;
  const done = status === "done";

  return (
    <div
      ref={root}
      className="relative w-full max-w-[27rem] overflow-hidden rounded-[20px] border border-[#DEDCD4] bg-white p-5 dark:border-[#2A2A2E] dark:bg-[#141416] @xl:p-7"
    >
      {/* step header */}
      <div className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
        <span
          className={cn(
            "grid size-5 place-items-center rounded-full",
            step === 2 || done
              ? "bg-foreground text-background"
              : "border border-foreground text-foreground",
          )}
        >
          {step === 2 || done ? <Check className="size-3" strokeWidth={3} /> : "1"}
        </span>
        <span className={cn(step === 1 && "text-foreground")}>Number</span>
        <span className="h-px flex-1 bg-foreground/15">
          <span
            className="block h-full origin-left bg-foreground transition-transform duration-500"
            style={{ transform: `scaleX(${step === 2 ? 1 : 0})` }}
          />
        </span>
        <span
          className={cn(
            "grid size-5 place-items-center rounded-full transition-colors duration-300",
            done
              ? "bg-[#B8FF3B] text-[#0A0A0B]"
              : step === 2
                ? "border border-foreground text-foreground"
                : "border border-foreground/25",
          )}
        >
          {done ? <Check className="size-3" strokeWidth={3} /> : "2"}
        </span>
        <span className={cn(step === 2 && "text-foreground")}>Code</span>
      </div>

      {step === 1 ? (
        <div key="s1" className={dir === "left" ? "latch-in-left" : "latch-in-right"}>
          <h3 className="mt-6 font-heading text-[22px] font-bold tracking-[-0.02em]">
            Where should we text you?
          </h3>
          <p className="mt-1.5 text-[14px] text-muted-foreground">
            We'll send a six-digit code. Standard rates may apply.
          </p>
          <form
            className="mt-5"
            onSubmit={(e) => {
              e.preventDefault();
              sendCode();
            }}
          >
            <label htmlFor="latch-phone" className="text-[12px] font-bold">
              Mobile number
            </label>
            <div className="mt-1.5 flex h-[46px] items-center rounded-[12px] border border-[#DEDCD4] bg-[#F6F5F1] transition-shadow focus-within:ring-2 focus-within:ring-foreground dark:border-[#2A2A2E] dark:bg-[#1D1D20]">
              <span className="border-r border-inherit px-3 font-mono text-[14px] text-muted-foreground">
                +44
              </span>
              <input
                id="latch-phone"
                inputMode="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/[^\d ]/g, "").slice(0, 13))}
                className="h-full min-w-0 flex-1 bg-transparent px-3 font-mono text-[15px] outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={sending}
              className="drape-press mt-4 inline-flex h-[46px] w-full items-center justify-center gap-2 rounded-[12px] bg-primary text-[14px] font-bold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none"
            >
              {sending ? (
                <span className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" />
              ) : (
                <>
                  Send code <ArrowRight className="size-4" />
                </>
              )}
            </button>
          </form>
        </div>
      ) : done ? (
        <div key="done" className="flex flex-col items-center pt-7 pb-1 text-center">
          <span className="latch-check grid size-16 place-items-center rounded-full bg-[#B8FF3B] text-[#0A0A0B]">
            <svg viewBox="0 0 24 24" className="size-8" aria-hidden>
              <path
                d="M5 12.5l4.5 4.5L19 7.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="latch-draw"
              />
            </svg>
          </span>
          <h3
            className="latch-rise mt-5 font-heading text-[22px] font-bold tracking-[-0.02em]"
            style={{ animationDelay: "300ms" }}
            aria-live="polite"
          >
            Signed in
          </h3>
          <p
            className="latch-rise mt-1 text-[14px] text-muted-foreground"
            style={{ animationDelay: "360ms" }}
          >
            Welcome back, Ines Moreau.
          </p>
          <div
            className="latch-rise mt-5 flex w-full items-center gap-3 rounded-[12px] border border-[#DEDCD4] px-3.5 py-3 text-left dark:border-[#2A2A2E]"
            style={{ animationDelay: "420ms" }}
          >
            <Laptop className="size-4 shrink-0 text-muted-foreground" />
            <span className="min-w-0 flex-1 text-[13px]">
              <span className="block font-semibold">This laptop, Lisbon</span>
              <span className="block font-mono text-[11px] text-muted-foreground">
                trusted for 30 days
              </span>
            </span>
            <span className="rounded-full bg-[#B8FF3B] px-2 py-0.5 font-mono text-[10px] text-[#0A0A0B]">
              new
            </span>
          </div>
          <div
            className="latch-rise mt-4 flex w-full flex-col gap-2 @xl:flex-row"
            style={{ animationDelay: "480ms" }}
          >
            <button
              type="button"
              onClick={() => notify("Opening the Keystone workspace")}
              className="drape-press inline-flex h-[46px] flex-1 items-center justify-center gap-2 rounded-[12px] bg-primary text-[14px] font-bold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none"
            >
              Continue <ArrowRight className="size-4" />
            </button>
            <button
              type="button"
              onClick={replay}
              className="drape-press inline-flex h-[46px] items-center justify-center gap-2 rounded-[12px] bg-[#EDECE7] px-4 text-[14px] font-bold text-foreground transition-colors hover:bg-[#E2E0D9] focus-visible:ring-2 focus-visible:ring-foreground focus-visible:outline-none dark:bg-[#1D1D20] dark:hover:bg-[#26262A]"
            >
              <RotateCcw className="size-4" /> Replay
            </button>
          </div>
        </div>
      ) : (
        <div key="s2" className={dir === "left" ? "latch-in-left" : "latch-in-right"}>
          <div className="mt-6 flex items-start gap-3">
            <span className="latch-buzz grid size-10 shrink-0 place-items-center rounded-[12px] bg-[#EDECE7] dark:bg-[#1D1D20]">
              <Smartphone className="size-5" />
            </span>
            <div className="min-w-0">
              <h3 className="font-heading text-[22px] leading-tight font-bold tracking-[-0.02em]">
                Check your phone
              </h3>
              <p className="mt-1 text-[14px] text-muted-foreground">
                We texted a code to{" "}
                <span className="font-mono text-foreground">+44 •••• ••{phone.slice(-4)}</span>
              </p>
            </div>
          </div>

          <fieldset className="mt-6">
            <legend className="sr-only">Six-digit code</legend>
            <div
              key={shake}
              className={cn(
                "latch-row grid grid-cols-[repeat(3,minmax(0,1fr))_6px_repeat(3,minmax(0,1fr))] gap-1.5 @xl:gap-2",
                status === "error" && "latch-shake",
              )}
              data-fold={status === "fold"}
            >
              {digits.map((d, i) => {
                const green = status === "success" || status === "fold";
                const red = status === "error";
                return (
                  <label
                    // biome-ignore lint/suspicious/noArrayIndexKey: six fixed cells
                    key={i}
                    className={cn(
                      "latch-cell relative grid h-14 cursor-text place-items-center rounded-[12px] border font-mono text-[26px] font-medium @xl:h-[60px] @xl:text-[30px]",
                      i === 3 && "col-start-5",
                      green
                        ? "border-[#B8FF3B] bg-[#B8FF3B] text-[#0A0A0B]"
                        : red
                          ? "border-[#C8202C] bg-[#C8202C]/[0.06] text-[#C8202C] dark:border-[#FF5A5F] dark:bg-[#FF5A5F]/[0.08] dark:text-[#FF5A5F]"
                          : focus === i
                            ? "border-foreground bg-[#F6F5F1] dark:bg-[#1D1D20]"
                            : "border-[#DEDCD4] bg-[#F6F5F1] hover:border-[#B9B6AC] dark:border-[#2A2A2E] dark:bg-[#1D1D20] dark:hover:border-[#45454B]",
                      status === "checking" && "latch-checking",
                    )}
                    style={{
                      transitionDelay: green ? `${i * 70}ms` : undefined,
                      ["--latch-pull" as string]: `${(2.5 - i) * 100}%`,
                    }}
                  >
                    <input
                      ref={(el) => {
                        inputs.current[i] = el;
                      }}
                      value={d}
                      inputMode="numeric"
                      autoComplete={i === 0 ? "one-time-code" : "off"}
                      aria-label={`Digit ${i + 1} of 6`}
                      aria-invalid={red || undefined}
                      maxLength={6}
                      onChange={(e) => {
                        const v = e.target.value.replace(/\D/g, "");
                        if (v.length >= 6) fillAll(v);
                        else if (v) put(i, v[v.length - 1]);
                      }}
                      onKeyDown={(e) => onKey(i, e)}
                      onPaste={onPaste}
                      onFocus={(e) => {
                        setFocus(i);
                        e.currentTarget.select();
                      }}
                      onBlur={() => setFocus((f) => (f === i ? -1 : f))}
                      className="absolute inset-0 size-full cursor-text rounded-[12px] bg-transparent text-center text-transparent caret-transparent outline-none selection:bg-transparent"
                    />
                    {d ? (
                      <span key={d} className="latch-drop pointer-events-none">
                        {d}
                      </span>
                    ) : null}
                    {caretAt === i && !d && status === "idle" ? (
                      <span
                        aria-hidden
                        className="latch-caret pointer-events-none absolute h-7 w-[2px] rounded-full bg-foreground"
                      />
                    ) : null}
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="mt-3 min-h-5 text-[13px]" aria-live="polite">
            {status === "error" ? (
              <p key={shake} className="latch-rise text-[#C8202C] dark:text-[#FF5A5F]">
                {tries > 0
                  ? `That code didn't match. ${tries} ${tries === 1 ? "try" : "tries"} left.`
                  : "Too many tries. Ask for a new code below."}
              </p>
            ) : status === "checking" ? (
              <p className="text-muted-foreground">Checking…</p>
            ) : status === "success" || status === "fold" ? (
              <p className="font-semibold text-[#3D6B00] dark:text-[#B8FF3B]">Code accepted</p>
            ) : (
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-muted-foreground">
                Demo code
                <span className="rounded-full bg-[#EDECE7] px-2.5 py-0.5 font-mono text-[12px] text-foreground dark:bg-[#1D1D20]">
                  726 431
                </span>
                <button
                  type="button"
                  onClick={typeDemo}
                  disabled={typing}
                  className="rounded-[6px] font-semibold text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground focus-visible:ring-2 focus-visible:ring-foreground focus-visible:outline-none disabled:opacity-50"
                >
                  Fill it in
                </button>
              </p>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#DEDCD4] pt-4 dark:border-[#2A2A2E]">
            <button
              type="button"
              onClick={() => {
                setDir("left");
                setStep(1);
                setStatus("idle");
                setDigits(EMPTY);
              }}
              className="drape-press inline-flex h-9 items-center gap-1.5 rounded-[10px] px-2.5 text-[13px] font-semibold text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground focus-visible:ring-2 focus-visible:ring-foreground focus-visible:outline-none"
            >
              <ArrowLeft className="size-3.5" />
              Change number
            </button>
            <ResendRing seconds={seconds} onResend={resend} />
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ shell */

export function LatchShell(_props: { page: Page; onPage: (p: Page) => void }) {
  return (
    <div className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="latch-css" precedence="medium">
        {CSS}
      </style>
      <div
        aria-hidden
        className="latch-grid pointer-events-none absolute inset-0 text-[#111113]/[0.13] dark:text-white/[0.09]"
        style={{
          backgroundImage: "radial-gradient(currentColor 1px, transparent 1.3px)",
          backgroundSize: "18px 18px",
          maskImage: "radial-gradient(ellipse 80% 75% at 60% 45%, black 30%, transparent 100%)",
        }}
      />
      <div className="absolute inset-0 overflow-x-hidden overflow-y-auto [scrollbar-width:thin]">
        <div className="mx-auto grid max-w-[1040px] gap-8 px-5 py-8 @xl:px-8 @4xl:min-h-full @4xl:grid-cols-[1fr_27rem] @4xl:items-center @4xl:gap-14 @4xl:px-12">
          <div className="min-w-0 @4xl:order-none">
            <p
              className="drape-enter inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase"
              style={at(0)}
            >
              <KeyRound className="size-3.5" />
              Keystone · Sign in
            </p>
            <h2
              className="drape-enter mt-4 font-heading text-[34px] leading-[1.05] font-bold tracking-[-0.03em] text-balance @xl:text-[40px] @4xl:text-[46px]"
              style={at(1)}
            >
              One code, and you're back at your desk.
            </h2>
            <p
              className="drape-enter mt-3 max-w-[26rem] text-[14px] leading-relaxed text-muted-foreground"
              style={at(2)}
            >
              New device, same you. Type the six digits we sent and Keystone remembers this laptop
              for a month.
            </p>
            <ul className="mt-7 hidden flex-col gap-4 @4xl:flex">
              {NOTES.map((n, i) => (
                <li key={n.title} className="drape-enter flex gap-3" style={at(3 + i)}>
                  <span className="grid size-8 shrink-0 place-items-center rounded-[10px] border border-[#DEDCD4] bg-white dark:border-[#2A2A2E] dark:bg-[#141416]">
                    <n.icon className="size-4" />
                  </span>
                  <span>
                    <span className="block text-[13px] font-bold">{n.title}</span>
                    <span className="block text-[13px] text-muted-foreground">{n.text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="drape-enter flex justify-center @4xl:justify-end" style={at(2)}>
            <Card />
          </div>

          <ul className="flex flex-col gap-4 @4xl:hidden">
            {NOTES.map((n, i) => (
              <li key={n.title} className="drape-enter flex gap-3" style={at(4 + i)}>
                <span className="grid size-8 shrink-0 place-items-center rounded-[10px] border border-[#DEDCD4] bg-white dark:border-[#2A2A2E] dark:bg-[#141416]">
                  <n.icon className="size-4" />
                </span>
                <span>
                  <span className="block text-[13px] font-bold">{n.title}</span>
                  <span className="block text-[13px] text-muted-foreground">{n.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
