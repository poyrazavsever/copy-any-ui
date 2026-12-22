"use client";

import { type ReactNode, useEffect, useId, useRef } from "react";

/**
 * A form field that says "not quite" clearly: when it gets an error, the field gives one
 * short shake, its border turns the error colour, and the message slides open underneath,
 * pushing what follows down smoothly instead of all at once. The message is tied to the
 * input (`aria-describedby`, `aria-invalid`), so screen readers read it with the field.
 * With reduced motion there is no shake and the message simply appears.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-field__control[data-shake] { animation: drape-field-shake 360ms var(--dui-ease-out, ease-out); }
@keyframes drape-field-shake {
  0%, 100% { translate: 0 0; } 20% { translate: -6px 0; } 40% { translate: 5px 0; } 60% { translate: -3px 0; } 80% { translate: 2px 0; }
}
.drape-field__message { display: grid; grid-template-rows: 0fr; opacity: 0;
  transition: grid-template-rows var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out), opacity var(--dui-duration-base, 200ms) linear; }
.drape-field__message[data-open] { grid-template-rows: 1fr; opacity: 1; }
.drape-field__message > span { min-height: 0; overflow: hidden; color: var(--destructive, #c00); font-size: 0.8125rem; padding-top: 0.35rem; }
@media (prefers-reduced-motion: reduce) {
  .drape-field__control[data-shake] { animation: none; }
  .drape-field__message { transition: none; }
}
}
`;

interface FieldErrorProps {
  label: string;
  /** The error message, or empty when the value is fine. */
  error?: string;
  /** Bump this to shake again for the same error (a second submit). */
  attempt?: number;
  children: (props: {
    id: string;
    "aria-invalid": boolean;
    "aria-describedby": string;
  }) => ReactNode;
}

export function FieldError({ label, error, attempt = 0, children }: FieldErrorProps) {
  const id = useId();
  const control = useRef<HTMLDivElement>(null);
  const messageId = `${id}-error`;

  // biome-ignore lint/correctness/useExhaustiveDependencies: shake on each new error or attempt
  useEffect(() => {
    const el = control.current;
    if (!el || !error) return;
    el.removeAttribute("data-shake");
    void el.offsetWidth; // restart the animation
    el.setAttribute("data-shake", "");
  }, [error, attempt]);

  return (
    <div className="grid gap-1.5">
      <style href="drapeui-field-error" precedence="drapeui">
        {css}
      </style>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <div
        ref={control}
        className="drape-field__control"
        onAnimationEnd={(e) => e.currentTarget.removeAttribute("data-shake")}
      >
        {children({ id, "aria-invalid": Boolean(error), "aria-describedby": messageId })}
      </div>
      <div className="drape-field__message" data-open={error ? "" : undefined}>
        <span id={messageId}>{error}</span>
      </div>
    </div>
  );
}
