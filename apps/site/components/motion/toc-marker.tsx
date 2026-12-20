"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { DisclosureRegion } from "./smooth-disclosure";

/**
 * A table of contents that shows the first few entries and folds the rest away behind
 * "Show n more". A marker bar on the left slides to the chosen entry: its position is measured
 * once per change and moved with `transform`, and it follows along while the list opens or
 * closes (a ResizeObserver re-measures). If the chosen entry gets folded away, the marker fades
 * out instead of pointing at nothing. Reduced motion: the marker jumps.
 */
const css = `
.drape-toc__marker { position: absolute; left: 0; top: 0; width: 100%; pointer-events: none;
  transition: transform var(--dui-duration-slow, 360ms) var(--dui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1)), opacity var(--dui-duration-base, 220ms) ease-out; }
.drape-toc__marker[data-ready="false"] { transition: none; }
@media (prefers-reduced-motion: reduce) { .drape-toc__marker { transition: opacity 120ms linear; } }
`;

export interface TocEntry {
  id: string;
  title: string;
  meta?: string;
}

export function TocMarker({
  entries,
  shown = 4,
  active,
  onSelect,
  className,
}: {
  entries: TocEntry[];
  /** How many entries show before "Show more". */
  shown?: number;
  active: string;
  onSelect: (id: string) => void;
  className?: string;
}) {
  const uid = useId();
  const [more, setMore] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const [mark, setMark] = useState({ y: 0, h: 0, visible: false, ready: false });

  const activeIndex = entries.findIndex((e) => e.id === active);
  const hidden = activeIndex >= shown && !more;

  const measure = useCallback(() => {
    const list = listRef.current;
    const row = list?.querySelector<HTMLElement>(`[data-toc-id="${CSS.escape(active)}"]`);
    if (!list || !row) return;
    const lr = list.getBoundingClientRect();
    const rr = row.getBoundingClientRect();
    setMark((m) => ({
      y: Math.round(rr.top - lr.top),
      h: Math.round(rr.height),
      visible: !hidden,
      ready: m.ready || m.h > 0,
    }));
  }, [active, hidden]);

  useLayoutEffect(measure, [measure]);
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(list);
    return () => ro.disconnect();
  }, [measure]);

  const row = (e: TocEntry, i: number) => (
    <li key={e.id}>
      <button
        type="button"
        data-toc-id={e.id}
        aria-current={e.id === active ? "true" : undefined}
        onClick={() => onSelect(e.id)}
        className={cn(
          "flex w-full min-w-0 items-baseline gap-3 rounded-md py-2 pr-2 pl-4 text-left text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
          e.id === active
            ? "font-medium text-foreground"
            : "text-muted-foreground hover:text-foreground",
        )}
      >
        <span className="w-5 shrink-0 text-xs tabular-nums opacity-60">
          {String(i + 1).padStart(2, "0")}
        </span>
        <span className="min-w-0 flex-1 truncate">{e.title}</span>
        {e.meta && <span className="shrink-0 text-xs text-muted-foreground">{e.meta}</span>}
      </button>
    </li>
  );

  const rest = entries.length - shown;
  return (
    <nav aria-label="Contents" className={cn("min-w-0", className)}>
      <style href="drapeui-toc-marker" precedence="drapeui">
        {css}
      </style>
      <div ref={listRef} className="relative border-l">
        <span
          aria-hidden
          className="drape-toc__marker"
          data-ready={mark.ready}
          style={{
            transform: `translateY(${mark.y}px)`,
            height: mark.h,
            opacity: mark.visible ? 1 : 0,
          }}
        >
          <span className="absolute inset-y-1 -left-px w-0.5 rounded-full bg-primary" />
          <span className="absolute inset-y-0 right-0 left-1.5 rounded-md bg-muted" />
        </span>
        <ul className="relative m-0 grid list-none p-0">{entries.slice(0, shown).map(row)}</ul>
        {rest > 0 && (
          <DisclosureRegion open={more} id={`${uid}-more`}>
            <ul className="relative m-0 grid list-none p-0">
              {entries.slice(shown).map((e, i) => row(e, i + shown))}
            </ul>
          </DisclosureRegion>
        )}
      </div>
      {rest > 0 && (
        <button
          type="button"
          aria-expanded={more}
          aria-controls={`${uid}-more`}
          onClick={() => setMore((m) => !m)}
          className="mt-2 ml-4 rounded-md text-sm font-medium text-foreground underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          {more ? "Show fewer" : `Show ${rest} more`}
        </button>
      )}
    </nav>
  );
}
