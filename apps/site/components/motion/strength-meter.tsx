/**
 * A four-part meter for password strength or how complete a profile is. Each part fills
 * from the left in turn, and all the filled parts share one colour that warms from red to
 * green as the score climbs. The word under it (Weak, Fair, Good, Strong) slides up into
 * place when it changes. Pure CSS; screen readers hear the word, politely, when it changes.
 */
const css = `
.drape-strength { display: grid; gap: 0.45rem; --s-color: var(--destructive, #d33); }
.drape-strength[data-score="2"] { --s-color: oklch(0.74 0.16 60); }
.drape-strength[data-score="3"] { --s-color: oklch(0.76 0.15 105); }
.drape-strength[data-score="4"] { --s-color: oklch(0.64 0.15 150); }
.drape-strength__bars { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 4px; }
.drape-strength__bars > i { position: relative; height: 5px; border-radius: 999px; overflow: hidden;
  background: color-mix(in oklab, var(--foreground, #000) 10%, transparent); }
.drape-strength__bars > i::after { content: ""; position: absolute; inset: 0; border-radius: inherit; background: var(--s-color);
  transform-origin: 0 50%; transform: scaleX(0);
  transition: transform var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out), background-color var(--dui-duration-slow, 360ms);
  transition-delay: calc(var(--i) * var(--dui-stagger, 40ms) * 2); }
.drape-strength__bars > i[data-on]::after { transform: scaleX(1); }
.drape-strength__word { display: grid; overflow: hidden; height: 1.25rem; font-size: 0.75rem; font-weight: 500; }
.drape-strength__word > span { grid-area: 1 / 1; line-height: 1.25rem; animation: drape-strength-word var(--dui-duration-slow, 360ms) var(--dui-ease-spring, ease-out); }
.drape-strength__dot { width: 6px; height: 6px; border-radius: 999px; background: var(--s-color); transition: background-color var(--dui-duration-slow, 360ms); }
.drape-strength[data-score="0"] .drape-strength__dot { background: color-mix(in oklab, var(--foreground, #000) 25%, transparent); }
@keyframes drape-strength-word { from { transform: translateY(100%); opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  .drape-strength__bars > i::after { transition-duration: 1ms; transition-delay: 0s; }
  .drape-strength__word > span { animation: none; }
}
`;

const WORDS = ["Too short", "Weak", "Fair", "Good", "Strong"];

interface StrengthMeterProps {
  /** 0–4. */
  score: number;
  /** Words for scores 0–4. */
  words?: string[];
  /** Show the word under the bars. */
  showWord?: boolean;
  className?: string;
}

export function StrengthMeter({
  score,
  words = WORDS,
  showWord = true,
  className = "",
}: StrengthMeterProps) {
  const s = Math.max(0, Math.min(4, Math.round(score)));
  return (
    <div className={`drape-strength ${className}`} data-score={s}>
      <style href="drapeui-strength-meter" precedence="drapeui">
        {css}
      </style>
      <div className="drape-strength__bars" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <i key={i} data-on={i < s ? "" : undefined} style={{ "--i": i } as React.CSSProperties} />
        ))}
      </div>
      {showWord && (
        <div className="drape-strength__word" aria-live="polite">
          {/* A new key per word restarts the slide. */}
          <span key={s} className="inline-flex items-center gap-1.5">
            <i aria-hidden className="drape-strength__dot" />
            {words[s]}
          </span>
        </div>
      )}
    </div>
  );
}
