"use client";

import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

/**
 * A pill that grows into its own menu. There is one surface: closed, it's clipped down to the
 * pill; opened, the clip widens to the whole panel, so the button seems to stretch into the
 * menu instead of a second box appearing beside it. The contents fade in once the surface is
 * mostly open and fade out first on the way back. `side` picks which way it grows: "top" for
 * a pill in a composer at the bottom of a screen. Escape, a press outside or tabbing away
 * closes it and focus returns to the pill. With reduced motion the surface fades instead.
 */
const css = `
.drape-morph { position: relative; display: inline-block; vertical-align: middle; }
.drape-morph__sizer { visibility: hidden; display: inline-flex; }
.drape-morph__shadow { position: absolute; left: 0; z-index: 30; filter: drop-shadow(0 0 0.6px var(--drape-morph-edge, color-mix(in oklab, var(--foreground, #000) 30%, transparent))) drop-shadow(0 10px 18px rgb(0 0 0 / 0.14)); }
.drape-morph[data-side="bottom"] .drape-morph__shadow { top: 0; }
.drape-morph[data-side="top"] .drape-morph__shadow { bottom: 0; }
.drape-morph__surface { display: flex; flex-direction: column; background: var(--popover, #fff); color: var(--popover-foreground, #000);
  clip-path: inset(0 0 0 0 round var(--drape-morph-radius, 16px));
  transition: clip-path var(--dui-duration-slow, 360ms) var(--dui-ease-spring, var(--dui-ease-out, ease-out)); }
.drape-morph[data-side="top"] .drape-morph__surface { flex-direction: column-reverse; }
.drape-morph:not([data-ready]) .drape-morph__shadow { visibility: hidden; }
.drape-morph[data-side="bottom"]:not([data-open]) .drape-morph__surface {
  clip-path: inset(0 calc(100% - var(--pw)) calc(100% - var(--ph)) 0 round calc(var(--ph) / 2)); }
.drape-morph[data-side="top"]:not([data-open]) .drape-morph__surface {
  clip-path: inset(calc(100% - var(--ph)) calc(100% - var(--pw)) 0 0 round calc(var(--ph) / 2)); }
.drape-morph:not([data-open]) .drape-morph__surface { transition-duration: var(--dui-duration-base, 220ms); transition-timing-function: var(--dui-ease-out, ease-out); }
.drape-morph__pill { align-self: flex-start; }
.drape-morph__body { transition: opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out) 90ms, transform var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out) 90ms; }
.drape-morph:not([data-open]) .drape-morph__body { opacity: 0; transform: translateY(var(--drape-morph-shift, 6px)); transition-delay: 0s; transition-duration: 90ms; }
.drape-morph[data-side="top"] { --drape-morph-shift: -6px; }
.drape-morph:not([data-open]) .drape-morph__shadow { pointer-events: none; }
.drape-morph:not([data-open]) .drape-morph__pill { pointer-events: auto; }
@media (prefers-reduced-motion: reduce) {
  .drape-morph__surface { transition: none; }
  .drape-morph__body { transform: none !important; }
}
`;

interface MorphMenuProps {
  /** What the pill shows. */
  pill: ReactNode;
  /** The panel's accessible name. */
  label: string;
  /** The panel's contents; call `close` after a final choice. */
  children: (close: () => void) => ReactNode;
  side?: "top" | "bottom";
  pillClassName?: string;
  /** Width and padding of the open panel, e.g. "w-72 p-2". */
  panelClassName?: string;
}

export function MorphMenu({
  pill,
  label,
  children,
  side = "bottom",
  pillClassName = "",
  panelClassName = "",
}: MorphMenuProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const sizerRef = useRef<HTMLSpanElement>(null);
  const pillRef = useRef<HTMLButtonElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  // The pill's size, so the closed clip fits it exactly (it changes with the label).
  useLayoutEffect(() => {
    const el = sizerRef.current;
    if (!el) return;
    const measure = () => setSize({ w: el.offsetWidth, h: el.offsetHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) pillRef.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (!open) return;
    const first = bodyRef.current?.querySelector<HTMLElement>(
      '[aria-selected="true"], [aria-checked="true"], button, [tabindex="0"]',
    );
    first?.focus({ preventScroll: true });
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const pillClasses = `drape-morph__pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring ${pillClassName}`;

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: catches Escape and focus leaving from anything inside.
    <div
      ref={rootRef}
      className="drape-morph"
      data-side={side}
      data-open={open ? "" : undefined}
      data-ready={size ? "" : undefined}
      style={size ? ({ "--pw": `${size.w}px`, "--ph": `${size.h}px` } as CSSProperties) : undefined}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.preventDefault();
          e.stopPropagation();
          close();
        }
      }}
      onBlur={(e) => {
        if (open && e.relatedTarget && !rootRef.current?.contains(e.relatedTarget as Node))
          close(false);
      }}
    >
      <style href="drapeui-morph-menu" precedence="drapeui">
        {css}
      </style>
      {/* Holds the pill's place in the line and tells us its size. */}
      <span ref={sizerRef} aria-hidden className={`drape-morph__sizer ${pillClasses}`}>
        {pill}
      </span>
      <div className="drape-morph__shadow">
        <div className="drape-morph__surface">
          <button
            ref={pillRef}
            type="button"
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={`${id}-panel`}
            className={pillClasses}
            onClick={() => (open ? close() : setOpen(true))}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" && !open) {
                e.preventDefault();
                setOpen(true);
              }
            }}
          >
            {pill}
          </button>
          <div
            ref={bodyRef}
            id={`${id}-panel`}
            role="dialog"
            aria-label={label}
            inert={!open}
            className={`drape-morph__body ${panelClassName}`}
          >
            {children(() => close())}
          </div>
        </div>
      </div>
    </div>
  );
}
