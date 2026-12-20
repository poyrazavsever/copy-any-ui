"use client";

import { CalendarDays, FileText, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { BendWord } from "@/components/motion/bend-word";
import { HighlightLines } from "@/components/motion/highlight-lines";
import { NumberRoll } from "@/components/motion/number-roll";
import { ScatterLetters } from "@/components/motion/scatter-letters";
import { SplitFlap } from "@/components/motion/split-flap";
import { StreamText } from "@/components/motion/stream-text";
import { TextMorph } from "@/components/motion/text-morph";
import { TypeChips } from "@/components/motion/type-chips";
import { Button } from "@/components/ui/button";

export const ANSWER =
  "Motion tokens are the shared timing of a design: how long things take and how they ease. drapeui reads them from your design file, so a calm brand gets slow, soft curves and a playful one gets a little bounce. Every recipe uses the same three durations and three curves, which is why buttons, cards and page transitions feel like they belong to one product instead of five.";

export function StreamDemo() {
  const [run, setRun] = useState(0);
  return (
    <div className="grid w-full max-w-2xl gap-6">
      <div className="flex items-center justify-between gap-4">
        <Button variant="outline" size="sm" onClick={() => setRun((r) => r + 1)}>
          Ask again
        </Button>
        <div className="rounded-2xl bg-muted px-4 py-2 text-sm">What are motion tokens?</div>
      </div>
      <div data-probe data-text={ANSWER}>
        <StreamText text={ANSWER} run={run} className="text-lg leading-relaxed" />
      </div>
    </div>
  );
}

export function PriceDemo() {
  const [yearly, setYearly] = useState(false);
  return (
    <div className="grid justify-items-center gap-6">
      <div className="inline-flex rounded-full bg-muted p-1 text-sm font-medium">
        {["Monthly", "Yearly"].map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={(t === "Yearly") === yearly}
            onClick={() => setYearly(t === "Yearly")}
            className="rounded-full px-4 py-1.5 aria-pressed:bg-background aria-pressed:shadow-sm"
          >
            {t}
          </button>
        ))}
      </div>
      <p data-probe className="font-heading text-6xl font-bold">
        <NumberRoll
          value={yearly ? 1490 : 149}
          format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
        />
        <span className="ml-2 text-xl font-medium text-muted-foreground">
          / {yearly ? "year" : "month"}
        </span>
      </p>
    </div>
  );
}

export function CounterDemo() {
  const [n, setN] = useState(1287);
  useEffect(() => {
    const id = setInterval(() => setN((v) => v + 1 + Math.floor(Math.random() * 9)), 1800);
    return () => clearInterval(id);
  }, []);
  return (
    <p className="text-center text-muted-foreground">
      <span data-probe className="block font-heading text-5xl font-bold text-foreground">
        <NumberRoll value={n} />
      </span>
      sites built this week
    </p>
  );
}

export function MorphDemo() {
  const [yearly, setYearly] = useState(false);
  const [following, setFollowing] = useState(false);
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <Button data-probe size="lg" variant="outline" onClick={() => setYearly((y) => !y)}>
        <TextMorph text={yearly ? "Billed yearly" : "Billed monthly"} announce />
      </Button>
      <Button size="lg" onClick={() => setFollowing((f) => !f)} aria-pressed={following}>
        <TextMorph text={following ? "Following" : "Follow"} />
      </Button>
    </div>
  );
}

/** Anti-pattern: a swapped word with no reserved space, so the sentence around it jumps. */
const WORDS = ["designers", "founders", "small teams", "you"];

export function ShiftingWordsBad() {
  const words = WORDS;
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((n) => (n + 1) % WORDS.length), 1600);
    return () => clearInterval(id);
  }, []);
  return (
    <p data-probe className="max-w-xl text-center font-heading text-4xl font-bold leading-tight">
      Interfaces for <span className="text-primary">{words[i]}</span> who care how things feel.
    </p>
  );
}

/* Departures board: split-flap cells that flip to the next page of flights. */
type Flight = [time: string, city: string, gate: string, status: string];
const DEPARTURES: Flight[][] = [
  [
    ["06:40", "Lisbon", "B12", "Boarding"],
    ["07:15", "Oslo", "A03", "On time"],
    ["07:55", "Nairobi", "C21", "Delayed"],
    ["08:30", "Kyoto", "B07", "On time"],
  ],
  [
    ["09:05", "Montreal", "A11", "On time"],
    ["09:40", "Seville", "C02", "Boarding"],
    ["10:20", "Tallinn", "B15", "On time"],
    ["10:55", "Hobart", "A08", "Delayed"],
  ],
  [
    ["11:30", "Reykjavik", "C09", "Closing"],
    ["12:10", "Porto", "B04", "On time"],
    ["12:45", "Accra", "A19", "On time"],
    ["13:20", "Bergen", "C14", "Boarding"],
  ],
];
const STATUS_INK: Record<string, string> = {
  BOARDING: "oklch(0.82 0.17 150)",
  DELAYED: "oklch(0.8 0.16 70)",
  CLOSING: "oklch(0.72 0.19 25)",
};

export function FlapBoardDemo() {
  const [page, setPage] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setPage((p) => (p + 1) % DEPARTURES.length), 7000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="grid w-full max-w-3xl justify-items-center gap-5">
      <div
        data-probe
        className="w-full overflow-hidden rounded-2xl bg-zinc-950 p-3 text-[13px] text-zinc-400 shadow-lg ring-1 ring-black/10 sm:p-6 sm:text-xl dark:ring-white/10"
      >
        <div className="mb-3 flex justify-between gap-3 px-1 font-mono text-[10px] uppercase tracking-[0.2em] sm:text-xs">
          <span>Departures</span>
          <span>Terminal 2</span>
        </div>
        <ul aria-label="Departures" className="grid gap-[0.3em]">
          {DEPARTURES[page].map(([time, city, gate, status], row) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: a row of the board keeps its place
            <li key={row} className="flex gap-[0.5em]">
              <SplitFlap text={time} width={5} delay={row * 140} />
              <SplitFlap text={city} width={9} delay={row * 140 + 80} />
              <SplitFlap
                text={gate}
                width={3}
                delay={row * 140 + 160}
                className="hidden! sm:inline-flex!"
              />
              <SplitFlap
                text={status}
                width={8}
                delay={row * 140 + 240}
                ink={STATUS_INK[status.toUpperCase()]}
              />
            </li>
          ))}
        </ul>
      </div>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setPage((p) => (p + 1) % DEPARTURES.length)}
      >
        Next departures
      </Button>
    </div>
  );
}

export function HighlightLinesDemo() {
  const [run, setRun] = useState(0);
  return (
    <div className="grid w-full max-w-2xl justify-items-center gap-5">
      <div
        data-probe
        data-text="Good tools disappear into the work you do with them."
        className="w-full overflow-hidden rounded-3xl bg-[oklch(0.48_0.2_268)] px-6 py-12 sm:px-12 sm:py-16"
      >
        <HighlightLines
          run={run}
          lines={["Good tools", "disappear", "into the work", "you do with them."]}
          offsets={[0, 1.2, 0.4, 1.6]}
          className="font-heading text-3xl font-bold leading-[1.05] tracking-tight sm:text-5xl"
        />
      </div>
      <Button variant="outline" size="sm" onClick={() => setRun((r) => r + 1)}>
        <RotateCcw aria-hidden className="size-4" /> Replay
      </Button>
    </div>
  );
}

export function BendWordDemo() {
  const [curl, setCurl] = useState(false);
  return (
    <div className="grid w-full max-w-2xl justify-items-center gap-5">
      <div
        data-probe
        data-text="motion"
        className="grid w-full place-items-center overflow-hidden rounded-3xl bg-[oklch(0.27_0.1_295)] px-4 py-16 text-[oklch(0.95_0.03_300)] sm:py-20"
      >
        <BendWord
          text="motion"
          bend={curl ? 1 : undefined}
          className="cursor-default font-heading text-7xl font-bold tracking-tight sm:text-9xl"
        />
      </div>
      <Button variant="outline" size="sm" aria-pressed={curl} onClick={() => setCurl((c) => !c)}>
        {curl ? "Flatten" : "Curl it"}
      </Button>
    </div>
  );
}

export function ScatterDemo() {
  const [run, setRun] = useState(0);
  return (
    <div className="grid w-full max-w-xl justify-items-center gap-5">
      <div
        data-probe
        data-text="Lost"
        className="grid w-full justify-items-center gap-3 overflow-hidden rounded-3xl border bg-card px-6 py-12 text-center"
      >
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
          Error 404
        </p>
        <h2 className="font-heading text-8xl font-bold tracking-tight sm:text-9xl">
          <ScatterLetters text="Lost" run={run} />
        </h2>
        <p className="max-w-xs text-muted-foreground">
          The page you were after has moved, or never existed in the first place.
        </p>
        <a
          href="#home"
          className="mt-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Back to the dashboard
        </a>
      </div>
      <Button variant="outline" size="sm" onClick={() => setRun((r) => r + 1)}>
        <RotateCcw aria-hidden className="size-4" /> Scatter
      </Button>
    </div>
  );
}

export function TypeChipsDemo() {
  const [run, setRun] = useState(0);
  return (
    <div className="grid w-full max-w-2xl gap-5">
      <div data-probe className="rounded-3xl border bg-card p-6 sm:p-10">
        <TypeChips
          run={run}
          className="font-serif text-2xl leading-relaxed sm:text-3xl"
          segments={[
            "Hi, I'm Noor. I lead design at ",
            {
              label: "Fieldnote",
              className:
                "bg-emerald-100 font-sans text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200",
              chip: (
                <>
                  <span aria-hidden className="size-3 rounded-sm bg-emerald-600" />
                  Fieldnote
                </>
              ),
            },
            ", working with ",
            {
              label: "Dana Ortiz",
              className: "bg-muted font-sans text-foreground",
              chip: (
                <>
                  <span
                    aria-hidden
                    className="grid size-[1.3em] place-items-center rounded-full bg-[oklch(0.7_0.14_40)] text-[0.6em] font-bold text-white"
                  >
                    DO
                  </span>
                  Dana Ortiz
                </>
              ),
            },
            " on the ",
            {
              label: "Q3 roadmap.pdf",
              className: "bg-sky-100 font-sans text-sky-900 dark:bg-sky-950 dark:text-sky-200",
              chip: (
                <>
                  <FileText aria-hidden className="size-[1em]" />
                  Q3 roadmap.pdf
                </>
              ),
            },
            ", shipping ",
            {
              label: "October 14",
              className:
                "bg-amber-100 font-sans text-amber-900 dark:bg-amber-950 dark:text-amber-200",
              chip: (
                <>
                  <CalendarDays aria-hidden className="size-[1em]" />
                  Oct 14
                </>
              ),
            },
            ".",
          ]}
        />
      </div>
      <Button
        variant="outline"
        size="sm"
        className="justify-self-center"
        onClick={() => setRun((r) => r + 1)}
      >
        <RotateCcw aria-hidden className="size-4" /> Type again
      </Button>
    </div>
  );
}
