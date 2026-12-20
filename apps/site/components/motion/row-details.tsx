import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

/**
 * The details under a table row that open in place: the panel's height glides from nothing
 * to its natural size (grid rows 0fr to 1fr, so no measuring), the contents fade and settle
 * a few pixels, and the chevron on the row turns a quarter. Closed details are `inert`, so
 * their links and buttons can't be tabbed into. Works in server components.
 */
const css = `
.drape-details { display: grid; grid-template-rows: 0fr;
  transition: grid-template-rows var(--dui-duration-slow, 400ms) var(--dui-ease-in-out, cubic-bezier(0.65, 0, 0.35, 1)); }
.drape-details[data-open] { grid-template-rows: 1fr; }
.drape-details > div { min-height: 0; overflow: hidden; }
.drape-details > div > div { opacity: 0; transform: translateY(-0.375rem);
  transition: opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out),
    transform var(--dui-duration-slow, 400ms) var(--dui-ease-out, ease-out); }
.drape-details[data-open] > div > div { opacity: 1; transform: none; transition-delay: calc(var(--dui-duration-base, 200ms) * 0.4); }
.drape-chevron { flex: none; transition: transform var(--dui-duration-slow, 400ms) var(--dui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1)); }
.drape-chevron[data-open] { transform: rotate(90deg); }
@media (prefers-reduced-motion: reduce) {
  .drape-details, .drape-details > div > div, .drape-chevron { transition-duration: 1ms; transition-delay: 0ms; }
}
`;

interface RowDetailsProps {
  open: boolean;
  /** Give the row's button `aria-controls` this id. */
  id: string;
  children: ReactNode;
  className?: string;
}

export function RowDetails({ open, id, children, className = "" }: RowDetailsProps) {
  return (
    <div id={id} className="drape-details" data-open={open || undefined} inert={!open}>
      <style href="drapeui-row-details" precedence="drapeui">
        {css}
      </style>
      <div>
        <div className={className}>{children}</div>
      </div>
    </div>
  );
}

/** The chevron that turns when its row opens. */
export function RowChevron({ open, className = "size-4" }: { open: boolean; className?: string }) {
  return (
    <>
      <style href="drapeui-row-details" precedence="drapeui">
        {css}
      </style>
      <ChevronRight
        aria-hidden
        className={`drape-chevron ${className}`}
        data-open={open || undefined}
      />
    </>
  );
}
