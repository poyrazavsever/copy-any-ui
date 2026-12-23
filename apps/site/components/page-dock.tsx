"use client";

import { ArrowDown, ArrowUp, ChevronUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Entry = { key: string; name: string; count: number };

/**
 * A floating bar at the bottom of a long gallery page, like a phone's tab bar. It shows once the
 * hero has scrolled away: back to the top, the topic you're reading (tap it for all of them)
 * and a jump to the next topic.
 */
export function PageDock({
  topics,
  label,
  start,
}: {
  topics: Entry[];
  /** What the list holds, for screen readers. */
  label: string;
  /** Shown before the first topic is reached. */
  start: string;
}) {
  const [shown, setShown] = useState(false);
  const [current, setCurrent] = useState(-1);
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setShown(window.scrollY > window.innerHeight * 0.6);
      // The topic whose heading last passed a line a third of the way down the screen.
      const line = window.innerHeight / 3;
      let at = -1;
      topics.forEach((t, i) => {
        const el = document.getElementById(t.key);
        if (el && el.getBoundingClientRect().top < line) at = i;
      });
      setCurrent(at);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [topics]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (panel.current && !panel.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  useEffect(() => {
    if (!shown) setOpen(false);
  }, [shown]);

  const go = (key: string) => {
    setOpen(false);
    document.getElementById(key)?.scrollIntoView({ behavior: "smooth", block: "start" });
    history.replaceState(null, "", `#${key}`);
  };

  const here = topics[current];
  const next = topics[current + 1];

  return (
    <div
      ref={panel}
      inert={!shown}
      className={cn(
        "fixed inset-x-0 bottom-5 z-40 mx-auto w-fit max-w-[calc(100vw-1.5rem)] transition-[opacity,translate] duration-300 ease-out",
        shown ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0",
      )}
    >
      {open ? (
        <nav
          aria-label={label}
          className="dock-open absolute bottom-full left-1/2 mb-2 w-[min(24rem,calc(100vw-1.5rem))] -translate-x-1/2 grid max-h-[60vh] grid-cols-2 gap-1 overflow-y-auto rounded-2xl border border-white/10 bg-[#0b1322]/90 p-2 shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-xl"
        >
          {topics.map((t, i) => (
            <button
              key={t.key}
              type="button"
              onClick={() => go(t.key)}
              aria-current={i === current ? "true" : undefined}
              className={cn(
                "flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors",
                i === current
                  ? "bg-white text-[var(--ink)]"
                  : "text-white/75 hover:bg-white/[0.07] hover:text-white",
              )}
            >
              <span className="truncate">{t.name}</span>
              <span
                className={cn(
                  "label tabular-nums",
                  i === current ? "text-[var(--ink)]/50" : "text-white/35",
                )}
              >
                {t.count}
              </span>
            </button>
          ))}
        </nav>
      ) : null}

      <div className="flex items-center gap-1 rounded-full border border-white/10 bg-[#0b1322]/85 p-1.5 shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl">
        <button
          type="button"
          aria-label="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="grid size-10 place-items-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white active:scale-95"
        >
          <ArrowUp className="size-4" />
        </button>

        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="flex h-10 min-w-0 items-center gap-2.5 rounded-full bg-white/[0.07] px-4 text-sm text-white transition-colors hover:bg-white/[0.12] active:scale-[0.98]"
        >
          <span className="label text-white/40 tabular-nums">
            {here ? String(current + 1).padStart(2, "0") : "—"}/
            {String(topics.length).padStart(2, "0")}
          </span>
          <span key={here?.key ?? "none"} className="dock-swap truncate">
            {here ? here.name : start}
          </span>
          <ChevronUp
            className={cn(
              "size-4 shrink-0 text-white/50 transition-transform",
              open && "rotate-180",
            )}
          />
        </button>

        <button
          type="button"
          aria-label={next ? `Next: ${next.name}` : "Last topic"}
          disabled={!next}
          onClick={() => next && go(next.key)}
          className="grid size-10 place-items-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white active:scale-95 disabled:opacity-30 disabled:hover:bg-transparent"
        >
          <ArrowDown className="size-4" />
        </button>
      </div>
    </div>
  );
}
