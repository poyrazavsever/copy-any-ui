"use client";

import { useEffect, useState } from "react";
import { Shimmer } from "@/components/motion/shimmer";

const POSTS = [
  { title: "Designing with motion tokens", meta: "Guide · 4 min" },
  { title: "Why springs feel alive", meta: "Essay · 6 min" },
  { title: "Reduced motion, done well", meta: "Guide · 5 min" },
];

/** Skeletons the same size as the cards they stand for, so the swap moves nothing. */
export function SkeletonDemo() {
  const [round, setRound] = useState(0);
  const [ready, setReady] = useState(false);
  // biome-ignore lint/correctness/useExhaustiveDependencies: Load again replays it.
  useEffect(() => {
    setReady(false);
    const t = setTimeout(() => setReady(true), 1400);
    return () => clearTimeout(t);
  }, [round]);

  return (
    <div className="grid gap-6">
      <button
        type="button"
        className="justify-self-start rounded-full border px-4 py-1.5 text-sm"
        onClick={() => setRound((r) => r + 1)}
      >
        Load again
      </button>
      <div className="grid gap-4 sm:grid-cols-3" aria-busy={!ready}>
        {POSTS.map((p, i) => (
          <div
            key={p.title}
            data-card
            {...(i === 1 ? { "data-probe": "" } : {})}
            className="grid h-44 grid-rows-[auto_1fr_auto] gap-3 rounded-xl border bg-card p-5"
          >
            {ready ? (
              <>
                <p className="lab-fade text-xs text-muted-foreground">{p.meta}</p>
                <h3 className="lab-fade font-heading text-lg font-semibold leading-snug">
                  {p.title}
                </h3>
                <p className="lab-fade text-sm text-primary">Read →</p>
              </>
            ) : (
              <>
                <Shimmer aria-hidden className="h-3 w-20 rounded bg-muted" />
                <span aria-hidden className="grid content-start gap-2">
                  <Shimmer className="h-5 w-11/12 rounded bg-muted" />
                  <Shimmer className="h-5 w-2/3 rounded bg-muted" />
                </span>
                <Shimmer aria-hidden className="h-4 w-12 rounded bg-muted" />
              </>
            )}
          </div>
        ))}
      </div>
      <style>{`
        .lab-fade { animation: lab-fade var(--dui-duration-slow, 400ms) var(--dui-ease-out, ease-out) both; }
        @keyframes lab-fade { from { opacity: 0; } }
        @media (prefers-reduced-motion: reduce) { .lab-fade { animation: none; } }
      `}</style>
    </div>
  );
}
