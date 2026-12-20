/**
 * A blueprint behind a section: pale drafting paper with a fine grid and a heavier grid
 * every fifth line, a couple of drawn parts in the corners, and a scanner line that sweeps
 * slowly from top to bottom, leaving a short fading wash behind it. Light paper in a light
 * theme, deep navy in a dark one, with the foreground text readable on both. Pure CSS;
 * only `transform` moves. With reduced motion the scanner is hidden.
 */
const css = `
.drape-blueprint { container-type: size; --bp-ink: oklch(0.52 0.14 252); background-color: oklch(0.965 0.02 245); }
.drape-blueprint:is(.dark *):not(.light, .light *) {
  --bp-ink: oklch(0.78 0.09 240); background-color: oklch(0.24 0.06 258); }
.drape-blueprint__grid { position: absolute; inset: 0;
  background-image:
    linear-gradient(to right, color-mix(in oklab, var(--bp-ink) 30%, transparent) 1px, transparent 1px),
    linear-gradient(to bottom, color-mix(in oklab, var(--bp-ink) 30%, transparent) 1px, transparent 1px),
    linear-gradient(to right, color-mix(in oklab, var(--bp-ink) 13%, transparent) 1px, transparent 1px),
    linear-gradient(to bottom, color-mix(in oklab, var(--bp-ink) 13%, transparent) 1px, transparent 1px);
  background-size: 80px 80px, 80px 80px, 16px 16px, 16px 16px; background-position: -1px -1px; }
.drape-blueprint__scan { position: absolute; left: 0; right: 0; top: 0; height: 140px;
  background: linear-gradient(to bottom, transparent, color-mix(in oklab, var(--bp-ink) 14%, transparent));
  border-bottom: 1px solid color-mix(in oklab, var(--bp-ink) 70%, transparent);
  transform: translateY(-100%); animation: drape-bp-scan 7s cubic-bezier(0.45, 0, 0.55, 1) infinite; will-change: transform; }
@keyframes drape-bp-scan { 0% { transform: translateY(-100%); } 85%, 100% { transform: translateY(100cqh); } }
.drape-blueprint svg { position: absolute; color: var(--bp-ink); opacity: 0.55; }
@media (prefers-reduced-motion: reduce) { .drape-blueprint__scan { display: none; } }
`;

export function Blueprint({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={`drape-blueprint pointer-events-none absolute inset-0 -z-10 overflow-hidden ${className}`}
    >
      <style href="drapeui-blueprint" precedence="drapeui">
        {css}
      </style>
      <div className="drape-blueprint__grid" />
      {/* A flange, top left: two circles, bolt holes and centre lines. */}
      <svg
        aria-hidden
        viewBox="0 0 160 160"
        className="-left-6 -top-6 size-40 sm:size-48"
        fill="none"
        stroke="currentColor"
      >
        <circle cx="80" cy="80" r="52" strokeWidth="1.2" />
        <circle cx="80" cy="80" r="22" strokeWidth="1.2" />
        {[0, 90, 180, 270].map((a) => (
          <circle
            key={a}
            cx={80 + Math.round(Math.cos((a * Math.PI) / 180) * 37)}
            cy={80 + Math.round(Math.sin((a * Math.PI) / 180) * 37)}
            r="5"
            strokeWidth="1"
          />
        ))}
        <path d="M80 14V146M14 80H146" strokeWidth="0.8" strokeDasharray="10 3 2 3" />
      </svg>
      {/* A bracket with a dimension line, bottom right. */}
      <svg
        aria-hidden
        viewBox="0 0 220 120"
        className="-bottom-2 -right-4 w-52 sm:w-64"
        fill="none"
        stroke="currentColor"
      >
        <path d="M20 90H170V40H200V100H20Z" strokeWidth="1.2" />
        <circle cx="185" cy="55" r="6" strokeWidth="1" />
        <path
          d="M20 110H200M20 104V116M200 104V116M20 110l6-3v6zM200 110l-6-3v6z"
          strokeWidth="0.8"
        />
        <path d="M20 22H170M20 16V28M170 16V28" strokeWidth="0.8" strokeDasharray="4 3" />
      </svg>
      <div className="drape-blueprint__scan" />
    </div>
  );
}
