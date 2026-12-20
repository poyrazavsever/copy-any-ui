"use client";

import {
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  useId,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";

/**
 * A row of panels where one is wide and the others are slim strips. Rest the mouse on a strip,
 * or click it, or Tab to it and press Enter, and it widens while the open one narrows: the row
 * is a grid and only `grid-template-columns` changes (5fr for the open panel, 1fr for the rest),
 * so the browser does the sizing. The picture inside each panel is as wide as the whole row and
 * centred, so it is revealed, not squashed. Slim panels show a vertical label; the open one's
 * caption rises in once it has room. ← → move between panels. Reduced motion: no glide.
 */
const css = `
.drape-strip { display: grid; gap: 0.5rem; container-type: inline-size; grid-template-columns: var(--strip-cols);
  transition: grid-template-columns calc(var(--dui-duration-slow, 360ms) * 1.6) var(--dui-ease-out, cubic-bezier(0.2, 0.8, 0.2, 1)); }
.drape-strip__panel { position: relative; min-width: 0; overflow: hidden; isolation: isolate; }
.drape-strip__art { position: absolute; inset: 0 auto 0 50%; width: 100cqw; transform: translateX(-50%) scale(1.06); z-index: -1;
  transition: transform calc(var(--dui-duration-slow, 360ms) * 2) var(--dui-ease-out, ease-out); }
.drape-strip__panel[data-open="true"] .drape-strip__art { transform: translateX(-50%) scale(1); }
.drape-strip__label { writing-mode: vertical-rl; transform: rotate(180deg);
  padding: 8px 3px; border-radius: 999px; background: rgb(0 0 0 / 0.55);
  transition: opacity var(--dui-duration-base, 220ms) var(--dui-ease-out, ease-out); }
.drape-strip__panel[data-open="true"] .drape-strip__label { opacity: 0; }
.drape-strip__caption { opacity: 0; transform: translateY(10px);
  transition: opacity var(--dui-duration-base, 220ms) ease-out, transform var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out); }
.drape-strip__panel[data-open="true"] .drape-strip__caption { opacity: 1; transform: none;
  transition-delay: calc(var(--dui-duration-slow, 360ms) * 0.7); }
@media (prefers-reduced-motion: reduce) {
  .drape-strip, .drape-strip__art { transition: none; }
  .drape-strip__caption { transform: none; transition: opacity 120ms linear; }
}
`;

export interface StripPanel {
  id: string;
  label: string;
  art: ReactNode;
  caption: ReactNode;
}

export function PanelStrip({
  panels,
  initial = 0,
  className,
}: {
  panels: StripPanel[];
  initial?: number;
  className?: string;
}) {
  const uid = useId();
  const [open, setOpen] = useState(initial);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const cols = panels.map((_, i) => (i === open ? "minmax(0, 5fr)" : "minmax(0, 1fr)")).join(" ");

  const onKey = (e: KeyboardEvent, i: number) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = (i + d + panels.length) % panels.length;
    buttons.current[next]?.focus();
    setOpen(next);
  };

  return (
    <div className={cn("drape-strip", className)} style={{ "--strip-cols": cols } as CSSProperties}>
      <style href="drapeui-panel-strip" precedence="drapeui">
        {css}
      </style>
      {panels.map((p, i) => {
        const isOpen = i === open;
        return (
          <div key={p.id} className="drape-strip__panel rounded-2xl" data-open={isOpen}>
            <div className="drape-strip__art" aria-hidden>
              {p.art}
            </div>
            <button
              type="button"
              ref={(el) => {
                buttons.current[i] = el;
              }}
              id={`${uid}-${p.id}-t`}
              aria-expanded={isOpen}
              aria-controls={`${uid}-${p.id}-c`}
              onClick={() => setOpen(i)}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") setOpen(i);
              }}
              onKeyDown={(e) => onKey(e, i)}
              className="absolute inset-0 flex items-end justify-center rounded-2xl p-3 text-white outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <span className="drape-strip__label text-sm font-medium tracking-wide [text-shadow:0_1px_2px_rgb(0_0_0/0.4)]">
                {p.label}
              </span>
            </button>
            <section
              id={`${uid}-${p.id}-c`}
              aria-labelledby={`${uid}-${p.id}-t`}
              inert={!isOpen}
              className="drape-strip__caption pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-black/60 to-transparent p-4 pt-10 text-white"
            >
              {p.caption}
            </section>
          </div>
        );
      })}
    </div>
  );
}
