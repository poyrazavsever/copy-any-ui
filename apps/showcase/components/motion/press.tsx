import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";

/**
 * A button that sinks slightly the instant it's pressed, by mouse, finger or keyboard, and
 * eases back when let go. The press is fast and the release is slower, so the feedback
 * lands before the click does. Pure CSS; only `transform` changes, so nothing around it
 * moves.
 */
const css = `
.drape-press {
  transition: transform var(--dui-duration-base, 200ms) var(--dui-ease-spring, var(--dui-ease-out, ease-out));
}
.drape-press:active:not(:disabled) {
  transform: scale(var(--press-scale, 0.96));
  transition-duration: 60ms;
  transition-timing-function: ease-out;
}
@media (prefers-reduced-motion: reduce) {
  .drape-press { transition: none; }
  .drape-press:active:not(:disabled) { transform: none; filter: brightness(0.92); }
}
`;

export function Press({ className = "", ...props }: ComponentProps<typeof Button>) {
  return (
    <>
      <style href="drapeui-press" precedence="drapeui">
        {css}
      </style>
      <Button className={`drape-press ${className}`} {...props} />
    </>
  );
}
