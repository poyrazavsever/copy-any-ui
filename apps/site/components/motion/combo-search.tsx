"use client";

import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

/**
 * A search box with a results list that narrows as you type. The part of each result that
 * matches is marked with a highlighter stroke that sweeps across it, so your eye finds why
 * each row is there; rows that newly match slide in, and rows that stop matching simply go,
 * best matches first. Empty, it shows recent items. Arrow keys move through the
 * results with the caret staying in the box, Enter opens one, Escape clears and then closes.
 * With reduced motion the stroke and rows appear without moving.
 */
const css = `
.drape-combo__list { position: absolute; z-index: 30; top: calc(100% + 6px); left: 0; right: 0; transform-origin: top center;
  transition: opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out), transform var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out), visibility 0s; }
.drape-combo__list[data-closed] { opacity: 0; transform: translateY(-4px); visibility: hidden; pointer-events: none;
  transition: opacity var(--dui-duration-fast, 120ms) linear, transform var(--dui-duration-fast, 120ms) linear, visibility 0s linear var(--dui-duration-fast, 120ms); }
.drape-combo__row { animation: drape-combo-in var(--dui-duration-base, 220ms) var(--dui-ease-out, ease-out) both; animation-delay: calc(min(var(--i, 0), 6) * var(--dui-stagger, 40ms) * 0.5); }
@keyframes drape-combo-in { from { opacity: 0; transform: translateY(6px); } }
.drape-combo__mark { color: inherit; border-radius: 2px; padding: 0 1px; margin: 0 -1px;
  background: linear-gradient(var(--drape-combo-mark, color-mix(in oklab, oklch(0.85 0.15 90) 70%, transparent)), var(--drape-combo-mark, color-mix(in oklab, oklch(0.85 0.15 90) 70%, transparent))) left / 100% 100% no-repeat;
  animation: drape-combo-mark var(--dui-duration-slow, 320ms) var(--dui-ease-out, ease-out) both; }
@keyframes drape-combo-mark { from { background-size: 0% 100%; } }
@media (prefers-reduced-motion: reduce) {
  .drape-combo__row, .drape-combo__mark { animation: none; }
  .drape-combo__list, .drape-combo__list[data-closed] { transform: none; }
}
`;

export interface ComboItem {
  id: string;
  label: string;
  /** Results are grouped under this heading. */
  group: string;
  /** Right-hand detail: a path, a date, a shortcut. */
  meta?: string;
  icon?: ReactNode;
}

interface ComboSearchProps {
  label: string;
  items: ComboItem[];
  /** Ids shown under "Recent" while the box is empty. */
  recent?: string[];
  placeholder?: string;
  onPick?: (item: ComboItem) => void;
}

function Highlight({ text, query }: { text: string; query: string }) {
  const at = query ? text.toLowerCase().indexOf(query.toLowerCase()) : -1;
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <mark key={query} className="drape-combo__mark">
        {text.slice(at, at + query.length)}
      </mark>
      {text.slice(at + query.length)}
    </>
  );
}

export function ComboSearch({
  label,
  items,
  recent = [],
  placeholder = "Search…",
  onPick,
}: ComboSearchProps) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const q = query.trim();

  const results = useMemo(() => {
    if (!q)
      return items.filter((i) => recent.includes(i.id)).map((i) => ({ ...i, group: "Recent" }));
    const lower = q.toLowerCase();
    return items
      .filter((i) => i.label.toLowerCase().includes(lower))
      .sort((a, b) => a.label.toLowerCase().indexOf(lower) - b.label.toLowerCase().indexOf(lower));
  }, [items, recent, q]);

  // Group in first-seen order; the flat index drives the keyboard.
  const groups = useMemo(() => {
    const map = new Map<string, { item: ComboItem; index: number }[]>();
    const ordered: ComboItem[] = [];
    for (const r of results) if (!map.has(r.group)) map.set(r.group, []);
    for (const [g] of map) for (const r of results) if (r.group === g) ordered.push(r);
    ordered.forEach((item, index) => {
      map.get(item.group)?.push({ item, index });
    });
    return { map, ordered };
  }, [results]);

  // Keep the active row in view inside the list, without scrolling the page.
  useLayoutEffect(() => {
    const list = listRef.current;
    const row = list?.querySelector<HTMLElement>("[data-active]");
    if (!list || !row) return;
    if (row.offsetTop < list.scrollTop) list.scrollTop = row.offsetTop - 4;
    else if (row.offsetTop + row.offsetHeight > list.scrollTop + list.clientHeight)
      list.scrollTop = row.offsetTop + row.offsetHeight - list.clientHeight + 4;
  });

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const n = groups.ordered.length;
  const pick = (item: ComboItem | undefined) => {
    if (!item) return;
    onPick?.(item);
    setOpen(false);
    setQuery("");
  };

  return (
    <div ref={rootRef} className="relative">
      <style href="drapeui-combo-search" precedence="drapeui">
        {css}
      </style>
      <label htmlFor={`${id}-input`} className="sr-only">
        {label}
      </label>
      <div className="flex h-10 items-center gap-2 rounded-lg border bg-background px-3 focus-within:ring-2 focus-within:ring-ring">
        <svg
          aria-hidden
          viewBox="0 0 16 16"
          className="size-4 shrink-0 text-muted-foreground"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
        >
          <circle cx="7" cy="7" r="4.5" />
          <path d="m10.5 10.5 3 3" strokeLinecap="round" />
        </svg>
        <input
          id={`${id}-input`}
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={open && n ? `${id}-opt-${active}` : undefined}
          autoComplete="off"
          spellCheck={false}
          value={query}
          placeholder={placeholder}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              setOpen(true);
              if (open && n) setActive((a) => (a + 1) % n);
            } else if (e.key === "ArrowUp") {
              if (open && n) setActive((a) => (a - 1 + n) % n);
            } else if (e.key === "Enter") {
              if (open) pick(groups.ordered[active]);
            } else if (e.key === "Escape") {
              if (query) setQuery("");
              else if (open) setOpen(false);
              else return;
            } else return;
            e.preventDefault();
          }}
          className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
        <kbd className="hidden rounded border px-1.5 py-0.5 font-sans text-[10px] text-muted-foreground sm:inline">
          esc
        </kbd>
      </div>
      <div
        ref={listRef}
        id={`${id}-list`}
        role="listbox"
        aria-label={label}
        data-closed={open ? undefined : ""}
        className="drape-combo__list max-h-72 overflow-y-auto overscroll-contain rounded-xl border bg-popover p-1 text-popover-foreground shadow-lg shadow-black/10"
      >
        {n === 0 && (
          <p className="px-3 py-6 text-center text-sm text-muted-foreground">
            Nothing matches “{q}”. Try a shorter word.
          </p>
        )}
        {[...groups.map].map(([group, rows]) => (
          // biome-ignore lint/a11y/useSemanticElements: an ARIA group inside a listbox, not a fieldset.
          <div key={group} role="group" aria-labelledby={`${id}-g-${group}`}>
            <div
              id={`${id}-g-${group}`}
              className="px-2.5 pt-2 pb-1 text-xs font-medium text-muted-foreground"
            >
              {group}
            </div>
            {rows.map(({ item, index }) => (
              // biome-ignore lint/a11y/useKeyWithClickEvents: keys are handled on the input, which keeps focus.
              <div
                key={item.id}
                id={`${id}-opt-${index}`}
                role="option"
                tabIndex={-1}
                aria-selected={index === active}
                data-active={index === active ? "" : undefined}
                style={{ "--i": index } as CSSProperties}
                onPointerMove={(e) => e.pointerType === "mouse" && setActive(index)}
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => pick(item)}
                className="drape-combo__row flex cursor-default items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm select-none data-active:bg-accent"
              >
                {item.icon && (
                  <span
                    aria-hidden
                    className="grid size-4 shrink-0 place-items-center text-muted-foreground [&_svg]:size-4"
                  >
                    {item.icon}
                  </span>
                )}
                <span className="min-w-0 flex-1 truncate">
                  <Highlight text={item.label} query={q} />
                </span>
                {item.meta && (
                  <span className="hidden shrink-0 text-xs text-muted-foreground sm:inline">
                    {item.meta}
                  </span>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {open ? (q ? `${n} result${n === 1 ? "" : "s"}` : "") : ""}
      </p>
    </div>
  );
}
