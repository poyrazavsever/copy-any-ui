"use client";

import { type ReactNode, useId } from "react";
import { usePresence } from "./overlay-utils";

/**
 * A consent banner that slides up from the bottom of its container a moment after the page
 * settles, and opens in place into a panel of choices when asked. The panel grows with
 * `grid-template-rows: 0fr → 1fr`, so the banner's height follows its content smoothly and
 * the buttons ride up with it; the choices inside then slide in one after another. Saying
 * yes or no slides it back down.
 *
 * It's a labelled region, not a modal: the page stays usable behind it and focus isn't
 * taken. Put `aria-expanded` and `aria-controls={panelId}` on your Customise button; the id
 * comes from `id`. With reduced motion it fades and the panel opens instantly.
 */
const css = `
.drape-consent { position: absolute; left: 0.75rem; right: 0.75rem; bottom: 0.75rem; z-index: 30;
  animation: drape-consent-up var(--dui-duration-slow, 360ms) var(--dui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1)) var(--consent-delay, 0ms) both; }
.drape-consent[data-state="closed"] { animation: drape-consent-down var(--dui-duration-base, 220ms) cubic-bezier(0.4, 0, 1, 1) both; pointer-events: none; }
.drape-consent__more { display: grid; grid-template-rows: 0fr;
  transition: grid-template-rows var(--dui-duration-slow, 360ms) var(--dui-ease-out, cubic-bezier(0.2, 0.8, 0.2, 1)); }
.drape-consent__more > div { min-height: 0; overflow: hidden; }
.drape-consent[data-expanded] .drape-consent__more { grid-template-rows: 1fr; }
.drape-consent__more [data-rise] { opacity: 0; transform: translateY(6px);
  transition: opacity var(--dui-duration-fast, 120ms) linear, transform var(--dui-duration-fast, 120ms) linear; }
.drape-consent[data-expanded] .drape-consent__more [data-rise] { opacity: 1; transform: none;
  transition: opacity var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out), transform var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out);
  transition-delay: calc(var(--dui-duration-fast, 120ms) + min(var(--i, 0), 10) * var(--dui-stagger, 40ms)); }
@keyframes drape-consent-up { from { opacity: 0; transform: translateY(calc(100% + 1rem)); } }
@keyframes drape-consent-down { to { opacity: 0; transform: translateY(calc(100% + 1rem)); } }
@keyframes drape-consent-fade { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  .drape-consent { animation-name: drape-consent-fade; }
  .drape-consent[data-state="closed"] { animation: drape-consent-fade var(--dui-duration-base, 220ms) linear reverse both; }
  .drape-consent__more, .drape-consent__more [data-rise] { transition: none !important; transform: none !important; }
}
`;

interface ConsentBannerProps {
  open: boolean;
  /** Whether the panel of choices is open. */
  expanded: boolean;
  /** Id for the choices panel, for your button's `aria-controls`. */
  id: string;
  title: ReactNode;
  /** One or two sentences under the title. */
  children: ReactNode;
  /** The choices; mark each with `data-rise` and `--i`. */
  options: ReactNode;
  /** The buttons. */
  actions: ReactNode;
  /** Wait before sliding up, in ms. */
  delay?: number;
  className?: string;
}

export function ConsentBanner({
  open,
  expanded,
  id,
  title,
  children,
  options,
  actions,
  delay = 0,
  className = "",
}: ConsentBannerProps) {
  const { mounted, state } = usePresence(open, 220);
  const titleId = useId();
  if (!mounted) return null;
  return (
    <section
      aria-labelledby={titleId}
      className={`drape-consent ${className}`}
      data-state={state}
      data-expanded={expanded || undefined}
      style={{ "--consent-delay": `${delay}ms` } as React.CSSProperties}
    >
      <style href="drapeui-consent-banner" precedence="drapeui">
        {css}
      </style>
      <h2 id={titleId} className="font-heading text-sm font-semibold">
        {title}
      </h2>
      <div className="mt-1 text-sm text-muted-foreground">{children}</div>
      <div id={id} className="drape-consent__more" inert={!expanded}>
        <div>{options}</div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-end gap-2">{actions}</div>
    </section>
  );
}
