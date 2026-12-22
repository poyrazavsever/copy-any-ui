"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Benchmark, Board, Step } from "@/lib/benchmarks";
import { cn } from "@/lib/utils";

type Ink = NonNullable<Benchmark["flow"]>["ink"];

/** Every step beside the thing that was shown at that step. The board stays while the steps pass. */
export function BrandSteps({ steps, ink }: { steps: Step[]; ink: Ink }) {
  const [now, setNow] = useState(0);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const items = [...(list.current?.children ?? [])];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setNow(items.indexOf(e.target));
      },
      { rootMargin: "-45% 0px -54% 0px" },
    );
    for (const i of items) io.observe(i);
    return () => io.disconnect();
  }, []);

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.55fr)] lg:gap-16">
      <ol ref={list} className="grid gap-20 lg:gap-0">
        {steps.map((s) => (
          <li key={s.title} className="flex flex-col justify-center lg:min-h-[72svh]">
            <h3 className="text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.05] tracking-[-0.03em]">
              {s.title}
            </h3>
            <p className="mt-4 max-w-md text-lg text-black/75">{s.brought}</p>
            <p className="mt-6 w-fit max-w-md rounded-2xl rounded-bl-sm bg-white px-5 py-4 text-lg leading-snug shadow-[0_1px_2px_rgb(0_0_0/0.06)]">
              <span className="sr-only">The answer: </span>
              {s.answer}
            </p>
            <div className="mt-7 lg:hidden">
              <BoardView board={s.board} ink={ink} />
            </div>
          </li>
        ))}
      </ol>
      <div className="hidden lg:block" aria-hidden>
        <div className="sticky top-0 flex h-svh items-center">
          <div className="relative w-[min(100%,calc((100svh-9rem)*1.25))]">
            {steps.map((s, i) => (
              <div
                key={s.title}
                className={cn(
                  "transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none",
                  i > 0 && "absolute inset-0",
                  i === now ? "opacity-100" : "scale-[0.98] opacity-0",
                )}
              >
                <BoardView board={s.board} ink={ink} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function BoardView({ board, ink: [ground, text, strike] }: { board: Board; ink: Ink }) {
  if ("src" in board)
    return (
      <Image
        src={board.src}
        width={board.width}
        height={board.height}
        alt={board.alt}
        className="h-auto w-full rounded-2xl"
        unoptimized
      />
    );
  return (
    <div
      className="@container aspect-[5/4] w-full rounded-2xl"
      style={{ background: ground, color: text }}
    >
      {board.facts ? (
        <dl className="flex h-full flex-col justify-center px-[6cqw]">
          {board.facts.map(([what, value]) => (
            <div
              key={what}
              className="grid grid-cols-[26cqw_1fr] items-baseline border-b border-white/20 py-[2.4cqw] last:border-0"
            >
              <dt className="text-[max(0.875rem,2.3cqw)] text-white/75">{what}</dt>
              <dd className="text-[max(1.05rem,4.6cqw)] leading-tight tracking-[-0.02em]">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <ul className="flex h-full flex-col justify-center gap-[1.6cqw] px-[6cqw]">
          {board.kept.map((k) => (
            <li key={k} className={cn(board.size, "leading-[1.05] tracking-[-0.035em]")}>
              {k}
            </li>
          ))}
          {board.dropped.map((k) => (
            <li
              key={k}
              className={cn(board.size, "leading-[1.05] tracking-[-0.035em] text-white/55")}
            >
              <span className="sr-only">Not: </span>
              <s className="decoration-[0.07em]" style={{ textDecorationColor: strike }}>
                {k}
              </s>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
