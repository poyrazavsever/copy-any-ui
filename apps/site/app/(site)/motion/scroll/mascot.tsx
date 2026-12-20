/**
 * The lab's stand-in mascot: a round little character drawn from theme tokens, so it
 * takes on every design's colours. It waves while it's on screen; with reduced motion it
 * just stands there.
 */
const css = `
@keyframes lab-mascot-wave {
  0%, 60%, 100% { transform: rotate(0deg); }
  10%, 30% { transform: rotate(-24deg); }
  20%, 40% { transform: rotate(10deg); }
}
@keyframes lab-mascot-blink {
  0%, 92%, 100% { transform: scaleY(1); }
  95% { transform: scaleY(0.1); }
}
@media (prefers-reduced-motion: no-preference) {
  .lab-mascot__arm { transform-origin: 104px 92px; animation: lab-mascot-wave 2.4s ease-in-out infinite; }
  .lab-mascot__eyes { transform-origin: 80px 70px; animation: lab-mascot-blink 4s infinite; }
}
`;

export function Mascot({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 160 170" className={className}>
      <style href="lab-mascot" precedence="drapeui">
        {css}
      </style>
      <path
        className="lab-mascot__arm"
        d="M104 92 C 124 80, 134 60, 138 44"
        fill="none"
        stroke="var(--primary)"
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d="M80 20 C 128 20, 146 64, 146 110 C 146 150, 120 170, 80 170 C 40 170, 14 150, 14 110 C 14 64, 32 20, 80 20 Z"
        fill="var(--primary)"
      />
      <g className="lab-mascot__eyes">
        <circle cx="62" cy="70" r="13" fill="var(--background)" />
        <circle cx="98" cy="70" r="13" fill="var(--background)" />
        <circle cx="65" cy="72" r="6" fill="var(--foreground)" />
        <circle cx="101" cy="72" r="6" fill="var(--foreground)" />
      </g>
      <path
        d="M64 104 Q 80 118, 96 104"
        fill="none"
        stroke="var(--background)"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}
