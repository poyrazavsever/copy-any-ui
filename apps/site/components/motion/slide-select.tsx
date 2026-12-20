"use client";

import {
  type CSSProperties,
  type ReactNode,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useMenuNav } from "./use-menu-nav";

/**
 * A select whose highlight is one shape that slides from option to option as you move, the
 * way a finger slides along a list, instead of each row lighting up on its own. The list
 * unrolls downward from the button, and the check beside the chosen option draws itself in.
 * The highlight appears in place the first time (it doesn't fly in from the top) and only
 * slides between options after that. Full listbox keyboard: arrows, Home, End, typed letters,
 * Enter, Escape. With reduced motion the highlight jumps and the list fades.
 */
const css = `
.drape-sselect__list { position: absolute; z-index: 30; top: calc(100% + 6px); left: 0; right: 0;
  clip-path: inset(0 0 0 0 round 12px);
  transition: clip-path var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out), opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out), visibility 0s; }
.drape-sselect__list[data-closed] { clip-path: inset(0 0 100% 0 round 12px); opacity: 0; visibility: hidden; pointer-events: none;
  transition: clip-path var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out), opacity var(--dui-duration-base, 200ms) linear, visibility 0s linear var(--dui-duration-base, 200ms); }
.drape-sselect__list:focus { outline: none; }
.drape-sselect__hl { position: absolute; left: 4px; right: 4px; top: 0; border-radius: 8px; pointer-events: none;
  transform: translateY(var(--hy, 0)); height: var(--hh, 0); opacity: 1;
  transition: transform var(--dui-duration-base, 200ms) var(--dui-ease-spring, var(--dui-ease-out, ease-out)), opacity var(--dui-duration-fast, 120ms) linear; }
.drape-sselect__hl[data-hidden] { opacity: 0; }
.drape-sselect__hl[data-jump] { transition: opacity var(--dui-duration-fast, 120ms) linear; }
.drape-sselect__opt { position: relative; }
.drape-sselect__check path { stroke-dasharray: 16; stroke-dashoffset: 0; transition: stroke-dashoffset var(--dui-duration-slow, 320ms) var(--dui-ease-out, ease-out) 60ms; }
.drape-sselect__opt[aria-selected="false"] .drape-sselect__check path { stroke-dashoffset: 16; transition: none; }
.drape-sselect__chev { transition: transform var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out); }
[aria-expanded="true"] > .drape-sselect__chev { transform: rotate(180deg); }
@media (prefers-reduced-motion: reduce) {
  .drape-sselect__hl { transition: opacity var(--dui-duration-fast, 120ms) linear; }
  .drape-sselect__list, .drape-sselect__list[data-closed] { clip-path: none; }
  .drape-sselect__check path { transition: none; }
}
`;

export interface SlideSelectOption {
  value: string;
  label: string;
  /** A second, quieter line under the label. */
  hint?: string;
  icon?: ReactNode;
}

interface SlideSelectProps {
  /** The visible label above the button, also the list's name. */
  label: string;
  options: SlideSelectOption[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export function SlideSelect({ label, options, value, onChange, className = "" }: SlideSelectProps) {
  const id = useId();
  const selected = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const nav = useMenuNav({
    count: options.length,
    labels: options.map((o) => o.label),
    onSelect: (i) => {
      const o = options[i];
      if (o) onChange(o.value);
      return undefined;
    },
  });
  const [hl, setHl] = useState<{ y: number; h: number; jump: boolean } | null>(null);
  const shown = useRef(false);

  // Follow the active option; place the highlight without sliding when it first appears.
  useLayoutEffect(() => {
    const el = nav.active >= 0 ? nav.itemRefs.current[nav.active] : null;
    if (!el) {
      shown.current = false;
      setHl((h) => (h ? { ...h, jump: true } : h));
      return;
    }
    setHl({ y: el.offsetTop, h: el.offsetHeight, jump: !shown.current });
    shown.current = true;
  }, [nav.active, nav.itemRefs]);

  const current = options[selected];

  return (
    <div ref={nav.rootRef} className={`relative grid gap-1.5 ${className}`}>
      <style href="drapeui-slide-select" precedence="drapeui">
        {css}
      </style>
      <span id={`${id}-label`} className="text-sm font-medium">
        {label}
      </span>
      <button
        ref={(el) => {
          nav.triggerRef.current = el;
        }}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={nav.open}
        aria-controls={`${id}-list`}
        aria-labelledby={`${id}-label ${id}-value`}
        onClick={() => (nav.open ? nav.close() : nav.openMenu(selected))}
        onKeyDown={(e) => {
          if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
            e.preventDefault();
            nav.openMenu(selected);
          }
        }}
        className="flex h-10 w-full items-center gap-2 rounded-lg border bg-background px-3 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {current?.icon && (
          <span aria-hidden className="text-muted-foreground [&_svg]:size-4">
            {current.icon}
          </span>
        )}
        <span id={`${id}-value`} className="min-w-0 flex-1 truncate">
          {current?.label}
        </span>
        <svg
          aria-hidden
          viewBox="0 0 16 16"
          className="drape-sselect__chev size-4 text-muted-foreground"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
        >
          <path d="m4 6 4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div
        ref={nav.menuRef}
        id={`${id}-list`}
        role="listbox"
        aria-labelledby={`${id}-label`}
        tabIndex={-1}
        inert={!nav.open}
        data-closed={nav.open ? undefined : ""}
        onKeyDown={nav.onMenuKeyDown}
        onPointerLeave={nav.onMenuPointerLeave}
        className="drape-sselect__list border bg-popover p-1 text-popover-foreground shadow-lg shadow-black/10"
        style={{ borderRadius: 12 }}
      >
        <div
          aria-hidden
          className="drape-sselect__hl bg-accent"
          data-hidden={nav.active < 0 ? "" : undefined}
          data-jump={hl?.jump ? "" : undefined}
          style={hl ? ({ "--hy": `${hl.y}px`, "--hh": `${hl.h}px` } as CSSProperties) : undefined}
        />
        {options.map((o, i) => (
          <div
            key={o.value}
            {...nav.getItemProps(i)}
            tabIndex={-1}
            role="option"
            aria-selected={i === selected}
            className="drape-sselect__opt flex cursor-default items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm outline-none select-none"
          >
            {o.icon && (
              <span aria-hidden className="text-muted-foreground [&_svg]:size-4">
                {o.icon}
              </span>
            )}
            <span className="grid min-w-0 flex-1">
              <span className="truncate">{o.label}</span>
              {o.hint && <span className="truncate text-xs text-muted-foreground">{o.hint}</span>}
            </span>
            <svg
              aria-hidden
              viewBox="0 0 16 16"
              className="drape-sselect__check size-4 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="m3.5 8.5 3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        ))}
      </div>
    </div>
  );
}
