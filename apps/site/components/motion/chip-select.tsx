"use client";

import { type ReactNode, useEffect, useId, useRef, useState } from "react";

/**
 * A multi-select whose choices become chips in the field. Tick an option and its box fills
 * and the check draws itself; at the same moment a chip pops into the field above. Remove a
 * chip (its ×, or Backspace on the field) and it shrinks away while its neighbours close the
 * gap, and the box in the list unticks. The list stays open while you pick several. Focus
 * stays on the field and the list follows with `aria-activedescendant`. With reduced motion
 * chips and checks appear without scaling or drawing.
 */
const css = `
.drape-chips__chip { display: inline-grid; grid-template-columns: 1fr; transition: grid-template-columns var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out); }
.drape-chips__chip > span { min-width: 0; overflow: hidden; }
.drape-chips__chip > span > span { animation: drape-chip-in var(--dui-duration-slow, 320ms) var(--dui-ease-spring, var(--dui-ease-out, ease-out)) both; }
.drape-chips__chip[data-leaving] { grid-template-columns: 0fr; }
.drape-chips__chip[data-leaving] > span > span { animation: drape-chip-out var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out) both; }
@keyframes drape-chip-in { from { opacity: 0; transform: scale(0.6); } }
@keyframes drape-chip-out { to { opacity: 0; transform: scale(0.6); } }
.drape-chips__list { position: absolute; z-index: 30; top: calc(100% + 6px); left: 0; right: 0; transform-origin: top center;
  transition: opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out), transform var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out), visibility 0s; }
.drape-chips__list[data-closed] { opacity: 0; transform: translateY(-6px) scale(0.98); visibility: hidden; pointer-events: none;
  transition: opacity var(--dui-duration-fast, 120ms) linear, transform var(--dui-duration-fast, 120ms) var(--dui-ease-out, ease-out), visibility 0s linear var(--dui-duration-fast, 120ms); }
.drape-chips__box { display: grid; place-items: center; width: 16px; height: 16px; border-radius: 4.5px; border: 1.5px solid color-mix(in oklab, var(--foreground, #000) 30%, transparent);
  position: relative; flex-shrink: 0; transition: border-color var(--dui-duration-fast, 120ms) linear; }
.drape-chips__box::before { content: ""; position: absolute; inset: -1.5px; border-radius: inherit; background: var(--primary, #000); transform: scale(0); opacity: 0;
  transition: transform var(--dui-duration-base, 200ms) var(--dui-ease-spring, var(--dui-ease-out, ease-out)), opacity var(--dui-duration-fast, 120ms) linear; }
.drape-chips__box svg { position: relative; color: var(--primary-foreground, #fff); }
.drape-chips__box path { stroke-dasharray: 14; stroke-dashoffset: 14; transition: stroke-dashoffset var(--dui-duration-fast, 120ms) var(--dui-ease-out, ease-out); }
[aria-selected="true"] > .drape-chips__box { border-color: var(--primary, #000); }
[aria-selected="true"] > .drape-chips__box::before { transform: scale(1); opacity: 1; }
[aria-selected="true"] > .drape-chips__box path { stroke-dashoffset: 0; transition-duration: var(--dui-duration-slow, 320ms); transition-delay: 80ms; }
@media (prefers-reduced-motion: reduce) {
  .drape-chips__chip { transition: none; }
  .drape-chips__chip > span > span, .drape-chips__chip[data-leaving] > span > span { animation-name: drape-chip-fade; }
  @keyframes drape-chip-fade { from { opacity: 0; } }
  .drape-chips__list, .drape-chips__list[data-closed] { transform: none; }
  .drape-chips__box::before, .drape-chips__box path { transition: none; }
}
`;

export interface ChipOption {
  value: string;
  label: string;
  /** A small mark before the label, e.g. a coloured dot. */
  mark?: ReactNode;
}

interface ChipSelectProps {
  label: string;
  options: ChipOption[];
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
}

const LEAVE_MS = 220;

export function ChipSelect({
  label,
  options,
  value,
  onChange,
  placeholder = "Add…",
}: ChipSelectProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [leaving, setLeaving] = useState<string[]>([]);
  const rootRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLButtonElement>(null);
  const typed = useRef({ text: "", at: 0 });

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const remove = (v: string) => {
    setLeaving((l) => [...l, v]);
    onChange(value.filter((x) => x !== v));
    setTimeout(() => setLeaving((l) => l.filter((x) => x !== v)), LEAVE_MS);
  };
  const toggle = (v: string) => {
    if (value.includes(v)) remove(v);
    else {
      setLeaving((l) => l.filter((x) => x !== v));
      onChange(options.filter((o) => o.value === v || value.includes(o.value)).map((o) => o.value));
    }
  };

  // Chips in list order; ones being removed stay a moment to shrink away.
  const chips = options.filter((o) => value.includes(o.value) || leaving.includes(o.value));
  const n = options.length;

  return (
    <div ref={rootRef} className="relative grid gap-1.5">
      <style href="drapeui-chip-select" precedence="drapeui">
        {css}
      </style>
      <span id={`${id}-label`} className="text-sm font-medium">
        {label}
      </span>
      <div className="flex min-h-10 flex-wrap items-center gap-y-1.5 rounded-lg border bg-background py-1.5 pr-1.5 pl-1.5 has-[[role=combobox]:focus-visible]:ring-2 has-[[role=combobox]:focus-visible]:ring-ring">
        {chips.map((o) => {
          const gone = !value.includes(o.value);
          return (
            <span key={o.value} className="drape-chips__chip" data-leaving={gone ? "" : undefined}>
              <span>
                <span className="mr-1.5 inline-flex items-center gap-1.5 rounded-md bg-muted py-0.5 pr-0.5 pl-2 text-xs font-medium whitespace-nowrap">
                  {o.mark}
                  {o.label}
                  <button
                    type="button"
                    tabIndex={gone ? -1 : 0}
                    aria-label={`Remove ${o.label}`}
                    onClick={() => {
                      remove(o.value);
                      fieldRef.current?.focus();
                    }}
                    className="grid size-4 place-items-center rounded text-muted-foreground outline-none hover:bg-foreground/10 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <svg
                      aria-hidden
                      viewBox="0 0 12 12"
                      className="size-2.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                    >
                      <path d="m3 3 6 6M9 3 3 9" strokeLinecap="round" />
                    </svg>
                  </button>
                </span>
              </span>
            </span>
          );
        })}
        <button
          ref={fieldRef}
          type="button"
          role="combobox"
          aria-labelledby={`${id}-label`}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-activedescendant={open ? `${id}-opt-${active}` : undefined}
          onClick={() => setOpen((o) => !o)}
          onKeyDown={(e) => {
            const k = e.key;
            if (!open && (k === "ArrowDown" || k === "ArrowUp" || k === "Enter" || k === " "))
              setOpen(true);
            else if (k === "ArrowDown") setActive((a) => (a + 1) % n);
            else if (k === "ArrowUp") setActive((a) => (a - 1 + n) % n);
            else if (k === "Home") setActive(0);
            else if (k === "End") setActive(n - 1);
            else if (open && (k === "Enter" || k === " ")) {
              const o = options[active];
              if (o) toggle(o.value);
            } else if (k === "Escape" && open) setOpen(false);
            else if (k === "Backspace" && value.length) {
              const last = value[value.length - 1];
              if (last) remove(last);
            } else if (k.length === 1 && open && !e.metaKey && !e.ctrlKey) {
              const now = Date.now();
              typed.current.text =
                (now - typed.current.at > 600 ? "" : typed.current.text) + k.toLowerCase();
              typed.current.at = now;
              const i = options.findIndex((o) =>
                o.label.toLowerCase().startsWith(typed.current.text),
              );
              if (i >= 0) setActive(i);
            } else return;
            e.preventDefault();
          }}
          onBlur={(e) => {
            if (!rootRef.current?.contains(e.relatedTarget as Node)) setOpen(false);
          }}
          className="ml-0.5 flex min-w-24 flex-1 items-center justify-between gap-2 rounded-md px-1.5 py-0.5 text-left text-sm text-muted-foreground outline-none"
        >
          {value.length ? "" : placeholder}
          <svg
            aria-hidden
            viewBox="0 0 16 16"
            className="size-4 shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          >
            <path d="m5 6.5 3-3 3 3M5 9.5l3 3 3-3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
      <div
        id={`${id}-list`}
        role="listbox"
        aria-multiselectable="true"
        aria-labelledby={`${id}-label`}
        data-closed={open ? undefined : ""}
        className="drape-chips__list rounded-xl border bg-popover p-1 text-popover-foreground shadow-lg shadow-black/10"
      >
        {options.map((o, i) => (
          // biome-ignore lint/a11y/useKeyWithClickEvents: keys are handled on the combobox, which keeps focus.
          <div
            key={o.value}
            id={`${id}-opt-${i}`}
            role="option"
            tabIndex={-1}
            aria-selected={value.includes(o.value)}
            data-active={open && i === active ? "" : undefined}
            onPointerMove={(e) => e.pointerType === "mouse" && setActive(i)}
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => {
              setActive(i);
              toggle(o.value);
            }}
            className="flex cursor-default items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm select-none data-active:bg-accent"
          >
            <span aria-hidden className="drape-chips__box">
              <svg
                aria-hidden
                viewBox="0 0 16 16"
                className="size-3"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <path d="m3.5 8.5 3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            {o.mark}
            <span className="min-w-0 flex-1 truncate">{o.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
