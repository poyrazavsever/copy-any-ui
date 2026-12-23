import type { ReactNode } from "react";
import s from "./garage.module.css";

/** The page's one shape: a rounded diagonal that hands one panel over to the next. */
export function Slope({ className }: { className?: string }) {
  return (
    <svg
      className={`${s.slope} ${className ?? ""}`}
      viewBox="0 0 110 90"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M0 0H110C96 0 89 5 81 13L27 78C19 87 10 90 0 90Z" fill="currentColor" />
    </svg>
  );
}

/** A trapezoid bite out of a panel's edge. */
export function Bite({ className }: { className?: string }) {
  return (
    <svg
      className={`${s.bite} ${className ?? ""}`}
      viewBox="0 0 220 60"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M0 60C12 60 19 56 24 48L46 11C51 3 57 0 67 0H153C163 0 169 3 174 11L196 48C201 56 208 60 220 60Z"
        fill="currentColor"
      />
    </svg>
  );
}

/** A heading that sits in a white tab cut out of the black panel under it. */
export function Tab({ children }: { children: ReactNode }) {
  return (
    <div className={s.tab}>
      <div>{children}</div>
      <Slope />
    </div>
  );
}
