"use client";

import { useEffect, useState } from "react";
import { NumberRoll } from "@/components/motion/number-roll";
import { StreamText } from "@/components/motion/stream-text";
import { TextMorph } from "@/components/motion/text-morph";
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
