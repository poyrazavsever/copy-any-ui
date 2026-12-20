import type { CSSProperties, ReactNode } from "react";

/**
 * Lab comparison: the same rise, written as a transition with `@starting-style` instead of
 * keyframes. Kept to test whether browsers play it on the first page load.
 */
const css = `
.lab-starting-style {
  transition: opacity 600ms var(--dui-ease-out, ease-out), translate 600ms var(--dui-ease-out, ease-out);
  transition-delay: calc(var(--order, 0) * 100ms);
}
@starting-style {
  .lab-starting-style { opacity: 0; translate: 0 24px; }
}
@media (prefers-reduced-motion: reduce) {
  .lab-starting-style { transition: none; }
}
`;

export function StartingStyle({ children, order = 0 }: { children: ReactNode; order?: number }) {
  return (
    <div className="lab-starting-style" style={{ "--order": order } as CSSProperties}>
      <style href="lab-starting-style" precedence="drapeui">
        {css}
      </style>
      {children}
    </div>
  );
}
