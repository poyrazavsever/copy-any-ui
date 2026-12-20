"use client";

import {
  ArrowRight,
  Eye,
  EyeOff,
  FileArchive,
  FileImage,
  FileText,
  Music,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { MeterBar } from "@/components/motion/meter-bar";
import { NumberRoll } from "@/components/motion/number-roll";
import { ReadingMeter } from "@/components/motion/reading-meter";
import { RingMeter } from "@/components/motion/ring-meter";
import { SegmentBar } from "@/components/motion/segment-bar";
import { StepTrack } from "@/components/motion/step-track";
import { StreamText } from "@/components/motion/stream-text";
import { StrengthMeter } from "@/components/motion/strength-meter";
import { type TaskState, TaskTick } from "@/components/motion/task-tick";
import { WaveFill } from "@/components/motion/wave-fill";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/** Calls `fn` every `ms` while `on`; always the latest `fn`. */
function useTick(fn: () => void, ms: number, on: boolean) {
  const saved = useRef(fn);
  saved.current = fn;
  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => saved.current(), ms);
    return () => clearInterval(t);
  }, [ms, on]);
}

const card = "w-full min-w-0 rounded-2xl border bg-card text-card-foreground shadow-sm";

/* ------------------------------------------------------------------ stepper */

const STEPS = ["Cart", "Shipping", "Payment", "Review"];
const STEP_BODY: { title: string; lines: [string, string][] }[] = [
  {
    title: "Your cart",
    lines: [
      ["Linen overshirt, sand, M", "$84.00"],
      ["Waxed canvas tote", "$46.00"],
    ],
  },
  {
    title: "Shipping",
    lines: [
      ["Deliver to", "14 Alder Row, Leeds LS6 2QT"],
      ["Method", "Standard · Thu 9 Jan"],
    ],
  },
  {
    title: "Payment",
    lines: [
      ["Card", "Visa ending 0142"],
      ["Billing", "Same as shipping"],
    ],
  },
  {
    title: "Review",
    lines: [
      ["2 items", "$130.00"],
      ["Shipping", "$4.95"],
    ],
  },
];

export function StepperDemo() {
  const [step, setStep] = useState(0);
  const done = step >= STEPS.length;
  const body = STEP_BODY[Math.min(step, STEPS.length - 1)];
  return (
    <div className={`${card} mx-auto max-w-xl overflow-hidden`}>
      <div className="border-b px-4 py-5 sm:px-6">
        <StepTrack steps={STEPS} current={step} />
      </div>
      <div className="grid min-h-40 content-start gap-3 px-4 py-5 sm:px-6">
        {done ? (
          <div key="done" className="drape-enter grid gap-1">
            <p className="font-heading text-lg font-semibold">Order placed</p>
            <p className="text-sm text-muted-foreground">
              Order #20419 is confirmed. A receipt is on its way to your inbox.
            </p>
          </div>
        ) : (
          <div key={step} className="drape-enter grid gap-3">
            <p className="font-heading text-lg font-semibold">{body.title}</p>
            <dl className="grid gap-2 text-sm">
              {body.lines.map(([k, v]) => (
                <div key={k} className="flex flex-wrap justify-between gap-x-4 gap-y-0.5">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
      <div className="flex items-center justify-between gap-2 border-t bg-muted/40 px-4 py-3 sm:px-6">
        <Button
          variant="ghost"
          size="sm"
          disabled={step === 0 || done}
          onClick={() => setStep((s) => s - 1)}
        >
          Back
        </Button>
        {done ? (
          <Button size="sm" variant="outline" onClick={() => setStep(0)}>
            <RotateCcw /> Start over
          </Button>
        ) : (
          <Button size="sm" onClick={() => setStep((s) => s + 1)}>
            {step === STEPS.length - 1 ? "Place order" : "Continue"}
            <ArrowRight />
          </Button>
        )}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- checklist */

const TODO = [
  "Create your workspace",
  "Invite a teammate",
  "Connect your calendar",
  "Import contacts",
  "Publish a booking page",
];

export function ChecklistDemo() {
  const [done, setDone] = useState<boolean[]>([true, false, false, false, false]);
  const count = done.filter(Boolean).length;
  const all = count === TODO.length;
  return (
    <div className={`${card} mx-auto max-w-sm p-5`}>
      <div className="flex items-center gap-4">
        <RingMeter
          size="4.5rem"
          thickness={10}
          rings={[{ value: count / TODO.length, label: "Setup progress" }]}
          className="text-primary"
        >
          <span className="text-sm font-semibold tabular-nums">
            {count}/{TODO.length}
          </span>
        </RingMeter>
        <div className="grid min-w-0 gap-0.5">
          <p key={all ? "all" : "some"} className="drape-enter font-heading font-semibold">
            {all ? "You're all set" : "Get started"}
          </p>
          <p className="text-sm text-muted-foreground">
            {all ? "Your booking page is live." : `${TODO.length - count} steps left to go live`}
          </p>
        </div>
      </div>
      <ul className="mt-4 grid gap-1">
        {TODO.map((t, i) => (
          <li key={t}>
            <label className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-sm transition-colors hover:bg-muted has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring">
              <input
                type="checkbox"
                className="sr-only"
                checked={done[i]}
                onChange={() => setDone((d) => d.map((x, j) => (j === i ? !x : x)))}
              />
              <TaskTick state={done[i] ? "done" : "todo"} decorative />
              <span
                className={`min-w-0 truncate transition-colors ${done[i] ? "text-muted-foreground line-through decoration-muted-foreground/50" : ""}`}
              >
                {t}
              </span>
            </label>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex justify-end">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setDone([true, false, false, false, false])}
        >
          <RotateCcw /> Reset
        </Button>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- transfer */

const STAGES: { at: number; label: string; note: string; time: string }[] = [
  { at: 0, label: "Transfer started", note: "Your request was received.", time: "09:41" },
  { at: 0.12, label: "Checking details", note: "Account and limits verified.", time: "09:41" },
  {
    at: 0.55,
    label: "Sent to recipient's bank",
    note: "Waiting for them to accept.",
    time: "09:42",
  },
  { at: 1, label: "Completed", note: "Mira can use the money now.", time: "09:42" },
];

export function TransferDemo() {
  const [p, setP] = useState(0);
  const running = p < 1;
  useTick(() => setP((v) => Math.min(1, v + 0.012 + Math.random() * 0.03)), 140, running);
  const reached = STAGES.filter((s) => p >= s.at).length;
  return (
    <div className={`${card} mx-auto max-w-md overflow-hidden`}>
      <div className="grid gap-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm text-muted-foreground">Transfer to Mira Okafor</p>
            <p className="font-heading text-3xl font-semibold tabular-nums">$2,480.00</p>
          </div>
          <span
            key={running ? "busy" : "done"}
            className={`drape-enter shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${running ? "bg-muted text-muted-foreground" : "bg-[oklch(0.93_0.06_150)] text-[oklch(0.4_0.1_150)] dark:bg-[oklch(0.35_0.07_150)] dark:text-[oklch(0.9_0.08_150)]"}`}
          >
            {running ? "In progress" : "Completed"}
          </span>
        </div>
        <div className="grid gap-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Checking ••4021</span>
            <span className="tabular-nums">{Math.round(p * 100)}%</span>
          </div>
          <SegmentBar value={p} label="Transfer progress" count={36} active={running} />
        </div>
      </div>
      <ol className="grid gap-0 border-t px-5 py-4">
        {STAGES.map((s, i) => {
          const state: TaskState =
            i < reached - 1 || !running ? "done" : i === reached - 1 ? "running" : "todo";
          const shown = i < reached;
          return (
            <li key={s.label} className="relative flex gap-3 pb-4 last:pb-0">
              {i < STAGES.length - 1 && (
                <span
                  aria-hidden
                  className="absolute top-6 bottom-1 left-[9px] w-0.5 rounded bg-border"
                />
              )}
              <TaskTick state={state} />
              <div
                className={`grid min-w-0 flex-1 gap-0.5 transition-opacity duration-300 ${shown ? "" : "opacity-40"}`}
              >
                <div className="flex justify-between gap-3 text-sm">
                  <span className="font-medium">{s.label}</span>
                  <span className="text-muted-foreground tabular-nums">
                    {shown ? s.time : "--:--"}
                  </span>
                </div>
                {shown && <p className="drape-enter text-xs text-muted-foreground">{s.note}</p>}
              </div>
            </li>
          );
        })}
      </ol>
      <div className="flex justify-end border-t bg-muted/40 px-5 py-3">
        <Button size="sm" variant="outline" disabled={running} onClick={() => setP(0)}>
          <RotateCcw /> Replay
        </Button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ uploads */

interface Upload {
  name: string;
  size: number;
  speed: number;
  icon: ReactNode;
}

const FILES: Upload[] = [
  { name: "brand-guidelines-v4.pdf", size: 8.4, speed: 0.9, icon: <FileText /> },
  { name: "launch-hero@2x.png", size: 5.1, speed: 1.4, icon: <FileImage /> },
  { name: "podcast-ep-31.mp3", size: 22.6, speed: 2.1, icon: <Music /> },
  { name: "press-kit.zip", size: 12.9, speed: 1.2, icon: <FileArchive /> },
];

export function UploadsDemo() {
  const [sent, setSent] = useState<number[]>(() => FILES.map(() => 0));
  const [paused, setPaused] = useState<boolean[]>(() => FILES.map(() => false));
  const active = FILES.some((f, i) => sent[i] < f.size && !paused[i]);
  useTick(
    () =>
      setSent((s) =>
        s.map((v, i) =>
          paused[i]
            ? v
            : Math.min(FILES[i].size, v + FILES[i].speed * (0.08 + Math.random() * 0.14)),
        ),
      ),
    150,
    active,
  );
  const total = FILES.reduce((a, f) => a + f.size, 0);
  const got = sent.reduce((a, v) => a + v, 0);
  const finished = sent.filter((v, i) => v >= FILES[i].size).length;
  const allDone = finished === FILES.length;
  const anyRunning = active;
  return (
    <div className={`${card} mx-auto max-w-lg overflow-hidden`}>
      <div className="flex items-center justify-between gap-3 border-b px-5 py-4">
        <div className="min-w-0">
          <p className="font-heading font-semibold">Uploading to Launch assets</p>
          <p className="text-xs text-muted-foreground tabular-nums">
            {finished} of {FILES.length} done · {got.toFixed(1)} of {total.toFixed(1)} MB
          </p>
        </div>
        {allDone ? (
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setSent(FILES.map(() => 0));
              setPaused(FILES.map(() => false));
            }}
          >
            <RotateCcw /> Replay
          </Button>
        ) : (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setPaused(FILES.map(() => anyRunning))}
          >
            {anyRunning ? <Pause /> : <Play />}
            {anyRunning ? "Pause all" : "Resume all"}
          </Button>
        )}
      </div>
      <ul className="grid gap-0 divide-y">
        {FILES.map((f, i) => {
          const v = sent[i] / f.size;
          const done = v >= 1;
          return (
            <li key={f.name} className="flex items-center gap-3 px-5 py-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground [&_svg]:size-4">
                {f.icon}
              </span>
              <div className="grid min-w-0 flex-1 gap-1.5">
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="min-w-0 truncate font-medium">{f.name}</span>
                  <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                    {done ? `${f.size} MB` : paused[i] ? "Paused" : `${Math.round(v * 100)}%`}
                  </span>
                </div>
                <MeterBar
                  value={v}
                  label={`Uploading ${f.name}`}
                  warnAt={2}
                  fullAt={2}
                  active={!done && !paused[i]}
                  className={`[--meter-height:6px] ${paused[i] ? "[--meter-color:var(--muted-foreground)]" : ""}`}
                />
              </div>
              <span className="grid size-8 shrink-0 place-items-center">
                {done ? (
                  <TaskTick state="done" />
                ) : (
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={paused[i] ? `Resume ${f.name}` : `Pause ${f.name}`}
                    onClick={() => setPaused((p) => p.map((x, j) => (j === i ? !x : x)))}
                  >
                    {paused[i] ? <Play /> : <Pause />}
                  </Button>
                )}
              </span>
            </li>
          );
        })}
      </ul>
      <div className="grid gap-2 border-t bg-muted/40 px-5 py-4">
        <div className="flex justify-between text-xs">
          <span className="font-medium">Total</span>
          <span className="text-muted-foreground tabular-nums">
            {Math.round((got / total) * 100)}%
          </span>
        </div>
        <MeterBar
          value={got / total}
          label="Total upload"
          warnAt={2}
          fullAt={2}
          active={anyRunning}
        />
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------- wave */

export function WaveDemo() {
  const [p, setP] = useState(0);
  const [paused, setPaused] = useState(false);
  const done = p >= 1;
  useTick(() => setP((v) => Math.min(1, v + 0.004 + Math.random() * 0.012)), 160, !paused && !done);
  const pct = Math.floor(p * 100);
  return (
    <WaveFill
      value={p}
      label="Export progress"
      paused={paused}
      flat={done}
      className="mx-auto grid h-80 w-full max-w-3xl grid-rows-[auto_1fr_auto] rounded-2xl bg-[oklch(0.55_0.2_264)] p-5 text-white sm:h-96 sm:p-7 [--wave-y:60%]"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="text-sm font-medium">
          {done ? "Exported" : paused ? "Paused" : "Exporting"}
          <span className="text-white/70"> · Harbor Lights (final mix).wav</span>
        </p>
        <p className="text-xs text-white/70 tabular-nums">
          {done ? "48.2 MB" : `${(p * 48.2).toFixed(1)} of 48.2 MB`}
        </p>
      </div>
      <div className="grid place-items-center self-start pt-6 sm:pt-10">
        <span className="font-heading text-6xl font-light tracking-tight sm:text-7xl">
          <NumberRoll value={pct} />
          <span className="text-white/60">%</span>
        </span>
      </div>
      <div className="flex justify-center">
        {done ? (
          <button
            type="button"
            onClick={() => {
              setP(0);
              setPaused(false);
            }}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-white/40 px-4 text-sm font-medium transition-colors outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white"
          >
            <RotateCcw className="size-4" /> Export again
          </button>
        ) : (
          <button
            type="button"
            aria-label={paused ? "Resume export" : "Pause export"}
            onClick={() => setPaused((x) => !x)}
            className="grid size-11 place-items-center rounded-full border border-white/40 transition-colors outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white"
          >
            {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
          </button>
        )}
      </div>
    </WaveFill>
  );
}

/* ------------------------------------------------------------------- quotas */

interface Quota {
  label: string;
  unit: string;
  limit: number;
  calm: number;
  busy: number;
}

const QUOTAS: Quota[] = [
  { label: "Storage", unit: "GB", limit: 100, calm: 62, busy: 86 },
  { label: "API requests", unit: "", limit: 10000, calm: 6240, busy: 9612 },
  { label: "Seats", unit: "", limit: 10, calm: 7, busy: 10 },
];

export function QuotasDemo() {
  const [busy, setBusy] = useState(false);
  const [mount, setMount] = useState(0);
  return (
    <div className={`${card} mx-auto max-w-md p-5`}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="font-heading font-semibold">Usage this month</p>
          <p className="text-xs text-muted-foreground">Team plan · resets on 1 Feb</p>
        </div>
        <Button variant="ghost" size="sm" onClick={() => setMount((m) => m + 1)}>
          <RotateCcw /> Replay
        </Button>
      </div>
      <ul key={mount} className="mt-5 grid gap-5">
        {QUOTAS.map((q, i) => {
          const used = busy ? q.busy : q.calm;
          const v = used / q.limit;
          const tone = v >= 1 ? "full" : v >= 0.8 ? "warn" : "ok";
          return (
            <li key={q.label} className="grid gap-2">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-sm">
                <span className="flex items-center gap-2 font-medium">
                  {q.label}
                  {tone !== "ok" && (
                    <span
                      key={tone}
                      className={`drape-enter rounded-full px-1.5 py-0.5 text-[0.7rem] leading-none font-medium ${tone === "full" ? "bg-destructive/10 text-destructive" : "bg-[oklch(0.95_0.06_75)] text-[oklch(0.45_0.11_60)] dark:bg-[oklch(0.35_0.07_65)] dark:text-[oklch(0.9_0.1_75)]"}`}
                    >
                      {tone === "full" ? "At limit" : "Near limit"}
                    </span>
                  )}
                </span>
                <span className="text-muted-foreground tabular-nums">
                  <NumberRoll value={used} className="text-foreground" /> of{" "}
                  {q.limit.toLocaleString("en-US")}
                  {q.unit && ` ${q.unit}`}
                </span>
              </div>
              <MeterBar
                value={v}
                label={q.label}
                delay={`${i * 120}ms`}
                valueText={`${used} of ${q.limit}${q.unit ? ` ${q.unit}` : ""}`}
              />
            </li>
          );
        })}
      </ul>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <p className="text-xs text-muted-foreground">
          {busy ? "Seats are full. New invites will wait." : "Bars turn amber past 80%."}
        </p>
        <Button size="sm" variant={busy ? "outline" : "default"} onClick={() => setBusy((b) => !b)}>
          {busy ? "Back to normal" : "Simulate a busy week"}
        </Button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ reading */

const ARTICLE: { h: string; p: string[] }[] = [
  {
    h: "Where the time went",
    p: [
      "Our main app took eleven minutes to build on a clean runner. Nobody had decided that; it crept up one dependency and one test suite at a time, and every pull request paid for it twice: once in CI and once in the attention of whoever was waiting.",
      "We started by timing each step of the pipeline for a week. Installing packages took three minutes, type checking two, the test suite four, and the bundle itself the rest. None of it was outrageous alone.",
    ],
  },
  {
    h: "Caching what never changes",
    p: [
      "The lockfile changes about twice a week, yet we installed from scratch on every run. Keying the package cache on the lockfile's hash took installs from three minutes to twenty seconds on a warm cache.",
      "We did the same for the type checker's build info. Incremental checks now only look at the files a change touches, which for most pull requests is a handful.",
    ],
  },
  {
    h: "Splitting the test suite",
    p: [
      "Four minutes of tests ran on one machine while three others sat idle. We split the suite into four shards, balanced by last week's timings rather than by file count, so no shard waits on a single slow folder.",
      "The slowest shard now finishes in seventy seconds. The flaky ones were easier to spot too, because a shard that fails alone points at a much smaller set of files.",
    ],
  },
  {
    h: "What we'd do first next time",
    p: [
      "Measure before changing anything. Our first guess was the bundler, and it turned out to be the smallest of the four costs.",
      "Builds now take four and a half minutes. The bigger win is that people stopped switching tasks while they wait, and reviews come back the same morning.",
    ],
  },
];

export function ReadingDemo() {
  const box = useRef<HTMLDivElement>(null);
  return (
    <div className={`${card} mx-auto max-w-2xl overflow-hidden`}>
      <div className="grid gap-3 border-b px-5 pt-4 pb-3">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">Engineering notes · 6 min read</p>
          <p className="truncate font-heading font-semibold">How we cut our build time in half</p>
        </div>
        <ReadingMeter scroller={box} minutes={6} />
      </div>
      <div
        ref={box}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a scroll region must be reachable by keyboard
        tabIndex={0}
        className="relative h-80 overflow-y-auto overscroll-contain px-5 py-5 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        <article className="grid gap-4 text-sm leading-relaxed">
          {ARTICLE.map((s) => (
            <section key={s.h} className="grid gap-3">
              <h3 className="pt-2 font-heading text-base font-semibold">{s.h}</h3>
              {s.p.map((t) => (
                <p key={t.slice(0, 24)} className="text-muted-foreground">
                  {t}
                </p>
              ))}
            </section>
          ))}
          <p className="pt-2 pb-6 text-xs text-muted-foreground">Written by the platform team.</p>
        </article>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------- agent */

const AGENT_STEPS = [
  "Reading 14 invoices in Finance / Q3",
  "Matching each invoice to its purchase order",
  "Flagging 3 amounts that don't match",
  "Drafting a summary for Priya",
  "Saving the report to Shared / Reviews",
];

const SUMMARY =
  "14 invoices checked. 11 match their purchase orders. Three need a look: Northgate Print billed $1,240 against a $1,040 order, and two Halden Freight invoices repeat the same delivery.";

export function AgentDemo() {
  // -1: idle; 0..n-1: running that step; n: finished.
  const [at, setAt] = useState(-1);
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (at < 0 || at >= AGENT_STEPS.length) return;
    const t = setTimeout(() => setAt((a) => a + 1), 1300 + ((at * 431) % 700));
    return () => clearTimeout(t);
  }, [at]);
  const finished = at >= AGENT_STEPS.length;
  const shown = at < 0 ? 0 : Math.min(at + 1, AGENT_STEPS.length);
  return (
    <div className={`${card} mx-auto max-w-lg overflow-hidden`}>
      <div className="flex items-center justify-between gap-3 border-b px-5 py-4">
        <div className="min-w-0">
          <p className="font-heading font-semibold">Vendor invoice review</p>
          <p className="text-xs text-muted-foreground tabular-nums">
            {at < 0
              ? "Ready to run"
              : finished
                ? `Finished · ${AGENT_STEPS.length} steps`
                : `Step ${at + 1} of ${AGENT_STEPS.length}`}
          </p>
        </div>
        <Button
          size="sm"
          variant={at < 0 ? "default" : "outline"}
          disabled={at >= 0 && !finished}
          onClick={() => {
            setRun((r) => r + 1);
            setAt(0);
          }}
        >
          {at < 0 ? <Play /> : <RotateCcw />}
          {at < 0 ? "Run" : "Run again"}
        </Button>
      </div>
      <div className="px-5 pt-3">
        <MeterBar
          value={at < 0 ? 0 : Math.min(1, at / AGENT_STEPS.length)}
          label="Agent progress"
          warnAt={2}
          fullAt={2}
          active={at >= 0 && !finished}
          className="[--meter-height:4px]"
        />
      </div>
      <ol key={run} className="grid min-h-56 content-start gap-2.5 px-5 py-4" aria-live="polite">
        {at < 0 && (
          <li className="text-sm text-muted-foreground">
            Press Run. Each step appears as the agent starts it and ticks off when it's done.
          </li>
        )}
        {AGENT_STEPS.slice(0, shown).map((s, i) => (
          <li key={s} className="drape-enter flex items-start gap-3 text-sm">
            <TaskTick state={i < at ? "done" : "running"} className="mt-0.5" />
            <StreamText
              text={s}
              wordsPerSecond={14}
              className={`min-w-0 transition-colors ${i < at ? "text-muted-foreground" : "font-medium"}`}
            />
          </li>
        ))}
      </ol>
      {finished && (
        <div className="drape-enter mx-5 mb-5 rounded-xl border bg-muted/40 p-4">
          <p className="mb-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Summary
          </p>
          <StreamText key={run} text={SUMMARY} className="text-sm leading-relaxed" />
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------- rings */

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const ACTIVITY: [number, number, number][] = [
  [420, 24, 9],
  [610, 38, 11],
  [280, 12, 7],
  [540, 31, 12],
  [495, 22, 10],
  [700, 55, 8],
  [180, 6, 5],
];
const GOALS = [
  { label: "Move", unit: "kcal", goal: 600, color: "oklch(0.64 0.21 18)" },
  { label: "Exercise", unit: "min", goal: 30, color: "oklch(0.72 0.18 135)" },
  { label: "Stand", unit: "h", goal: 12, color: "oklch(0.7 0.13 220)" },
];

export function RingsDemo() {
  const [day, setDay] = useState(3);
  const vals = ACTIVITY[day];
  return (
    <div className={`${card} mx-auto max-w-lg p-5`}>
      <fieldset className="grid grid-cols-7 gap-1 rounded-xl bg-muted p-1">
        <legend className="sr-only">Day</legend>
        {DAYS.map((d, i) => (
          <button
            key={d}
            type="button"
            aria-pressed={day === i}
            onClick={() => setDay(i)}
            className={`rounded-lg py-1.5 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring ${day === i ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
          >
            {d}
          </button>
        ))}
      </fieldset>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-10 gap-y-6">
        <RingMeter
          size="10.5rem"
          thickness={11}
          gap={2.5}
          rings={GOALS.map((g, i) => ({
            value: vals[i] / g.goal,
            color: g.color,
            label: `${g.label}, ${DAYS[day]}`,
          }))}
        />
        <dl className="grid gap-3">
          {GOALS.map((g, i) => (
            <div key={g.label} className="grid gap-0.5">
              <dt className="flex items-center gap-2 text-xs text-muted-foreground">
                <span aria-hidden className="size-2 rounded-full" style={{ background: g.color }} />
                {g.label}
              </dt>
              <dd className="font-heading text-xl font-semibold tabular-nums">
                <NumberRoll value={vals[i]} />
                <span className="text-sm font-normal text-muted-foreground">
                  {" "}
                  / {g.goal} {g.unit}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <p aria-live="polite" className="mt-5 text-center text-xs text-muted-foreground">
        {vals.every((v, i) => v >= GOALS[i].goal)
          ? "All three rings closed."
          : `${GOALS.filter((g, i) => vals[i] >= g.goal).length} of 3 goals met on ${DAYS[day]}.`}
      </p>
    </div>
  );
}

/* ----------------------------------------------------------------- strength */

const RULES: [string, (s: string) => boolean][] = [
  ["At least 10 characters", (s) => s.length >= 10],
  ["Upper and lower case", (s) => /[a-z]/.test(s) && /[A-Z]/.test(s)],
  ["A number", (s) => /\d/.test(s)],
  ["A symbol", (s) => /[^A-Za-z0-9\s]/.test(s)],
];

const EXAMPLE = "Copper-Kettle-71";

export function StrengthDemo() {
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [typing, setTyping] = useState(false);
  const id = useId();
  const met = RULES.map(([, test]) => test(pw));
  const count = met.filter(Boolean).length;
  const score = !pw ? 0 : pw.length < 10 ? 1 : count;

  useEffect(() => {
    if (!typing) return;
    if (pw.length >= EXAMPLE.length) {
      setTyping(false);
      return;
    }
    const t = setTimeout(() => setPw(EXAMPLE.slice(0, pw.length + 1)), 90);
    return () => clearTimeout(t);
  }, [typing, pw]);

  return (
    <div className={`${card} mx-auto max-w-sm p-5`}>
      <p className="font-heading font-semibold">Choose a password</p>
      <p className="text-sm text-muted-foreground">For your Fieldnote account.</p>
      <div className="mt-4 grid gap-2">
        <label htmlFor={id} className="text-sm font-medium">
          Password
        </label>
        <div className="relative">
          <Input
            id={id}
            type={show ? "text" : "password"}
            autoComplete="new-password"
            value={pw}
            onChange={(e) => {
              setTyping(false);
              setPw(e.target.value);
            }}
            className="h-9 pr-10"
            aria-describedby={`${id}-rules`}
          />
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            aria-label={show ? "Hide password" : "Show password"}
            onClick={() => setShow((s) => !s)}
            className="absolute top-1 right-1"
          >
            {show ? <EyeOff /> : <Eye />}
          </Button>
        </div>
        <StrengthMeter
          score={score}
          words={["Type a password", "Weak", "Fair", "Good", "Strong"]}
          className="mt-1"
        />
      </div>
      <ul id={`${id}-rules`} className="mt-3 grid gap-2">
        {RULES.map(([label], i) => (
          <li key={label} className="flex items-center gap-2.5 text-sm">
            <TaskTick state={met[i] ? "done" : "todo"} decorative className="[--tick-size:1rem]" />
            <span className={met[i] ? "" : "text-muted-foreground"}>
              {label}
              <span className="sr-only">{met[i] ? " (met)" : " (not yet)"}</span>
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap justify-end gap-2 border-t pt-4">
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            setTyping(false);
            setPw("");
          }}
        >
          Clear
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setShow(true);
            setPw("");
            setTyping(true);
          }}
        >
          Type an example
        </Button>
      </div>
    </div>
  );
}
