import type { Language } from "./data";
import s from "./language-school.module.css";

const COMMA =
  "M60 0a60 60 0 0 1 60 60c0 88-34 142-98 176L0 200c36-24 56-48 60-80A60 60 0 0 1 60 0Z";

/** Punctuation as pictures: every mark is two or three plain shapes on a 300 x 480 sheet. */
export function Mark({ kind, className }: { kind: Language["mark"]; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={`${s.markArt} ${className ?? ""}`}
      viewBox="0 0 300 480"
      focusable="false"
    >
      {(kind === "question" || kind === "ask") && (
        <g transform={kind === "ask" ? "rotate(180 150 240)" : undefined}>
          <path
            d="M50 150a100 100 0 1 1 158 82c-40 28-58 48-58 98"
            fill="none"
            stroke="currentColor"
            strokeWidth="92"
          />
          <circle className={s.markDot} cx="150" cy="424" r="54" fill="currentColor" />
        </g>
      )}
      {kind === "exclaim" && (
        <>
          <path d="M82 0h136l-24 330h-88Z" fill="currentColor" />
          <circle className={s.markDot} cx="150" cy="424" r="54" fill="currentColor" />
        </>
      )}
      {kind === "quote" && (
        <g fill="currentColor" className={s.markDot}>
          <path transform="translate(4 150) scale(1.12)" d={COMMA} />
          <path transform="translate(162 150) scale(1.12)" d={COMMA} />
        </g>
      )}
      {kind === "chevrons" && (
        <g fill="none" stroke="currentColor" strokeWidth="62" className={s.markDot}>
          <path d="M24 92 112 240 24 388" />
          <path d="M164 92 252 240 164 388" />
        </g>
      )}
      {kind === "comma" && (
        <path
          className={s.markDot}
          fill="currentColor"
          transform="translate(38 30) scale(1.8)"
          d={COMMA}
        />
      )}
    </svg>
  );
}

export function Comma({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 120 236" focusable="false">
      <path fill="currentColor" d={COMMA} />
    </svg>
  );
}
