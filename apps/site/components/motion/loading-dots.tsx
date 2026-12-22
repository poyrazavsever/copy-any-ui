import type { ComponentProps, ReactNode } from "react";
import { Button } from "@/components/ui/button";

/**
 * A button that says what it's doing while it works: "Place order" becomes "Placing order"
 * with three dots that rise and fall one after another. Both labels share one grid cell,
 * so the button is as wide as the longer one from the start and never changes width.
 * While busy it's disabled for the pointer and marked `aria-busy`, so a second press does
 * nothing and screen readers hear it's working. Pure CSS animation.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
@keyframes drape-dots { 0%, 60%, 100% { transform: translateY(0); opacity: 0.35; } 30% { transform: translateY(-0.28em); opacity: 1; } }
.drape-dots-label { display: inline-grid; }
.drape-dots-label > * { grid-area: 1 / 1; display: inline-flex; align-items: center; justify-content: center; gap: inherit;
  transition: opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out), transform var(--dui-duration-slow, 320ms) var(--dui-ease-out, ease-out); }
.drape-dots-label > [aria-hidden="true"] { opacity: 0; }
.drape-dots-label > [aria-hidden="true"]:first-child { transform: translateY(-70%); }
.drape-dots-label > [aria-hidden="true"]:last-child { transform: translateY(70%); }
.drape-dots { display: inline-flex; gap: 0.18em; margin-left: 0.2em; }
.drape-dots > i { width: 0.26em; height: 0.26em; border-radius: 9999px; background: currentColor;
  animation: drape-dots calc(var(--dui-duration-slow, 320ms) * 3.6) var(--dui-ease-in-out, ease-in-out) infinite; }
/* Hidden dots don't animate, so an idle button costs nothing. */
.drape-dots-label > [aria-hidden="true"] .drape-dots > i { animation: none; }
.drape-dots > i:nth-child(2) { animation-delay: calc(var(--dui-duration-slow, 320ms) * 0.4); }
.drape-dots > i:nth-child(3) { animation-delay: calc(var(--dui-duration-slow, 320ms) * 0.8); }
[aria-busy="true"] { cursor: progress; }
@media (prefers-reduced-motion: reduce) {
  .drape-dots > i { animation-duration: 2.4s; animation-name: drape-dots-fade; }
  .drape-dots-label > * { transform: none !important; }
  @keyframes drape-dots-fade { 0%, 100% { opacity: 0.35; } 50% { opacity: 1; } }
}
}
`;

/** Just the three dots, for use anywhere: "Saving<LoadingDots />". */
export function LoadingDots() {
  return (
    <span aria-hidden className="drape-dots">
      <style href="drapeui-loading-dots" precedence="drapeui">
        {css}
      </style>
      <i />
      <i />
      <i />
    </span>
  );
}

type BusyButtonProps = ComponentProps<typeof Button> & {
  busy: boolean;
  /** What it says while working, without the dots: "Placing order". */
  busyLabel: ReactNode;
};

export function BusyButton({ busy, busyLabel, children, onClick, ...props }: BusyButtonProps) {
  return (
    <Button
      {...props}
      aria-busy={busy}
      onClick={(e) => {
        if (!busy) onClick?.(e);
      }}
    >
      <style href="drapeui-loading-dots" precedence="drapeui">
        {css}
      </style>
      <span className="drape-dots-label">
        <span aria-hidden={busy}>{children}</span>
        <span aria-hidden={!busy}>
          {busyLabel}
          <LoadingDots />
        </span>
      </span>
    </Button>
  );
}
