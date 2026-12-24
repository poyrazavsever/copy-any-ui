import s from "./game-market.module.css";

/* The parts of the stall that are only there to be looked at. */

export function Awning() {
  return (
    <svg className={s.awning} aria-hidden="true">
      <defs>
        <pattern id="gm-awning" width="144" height="100" patternUnits="userSpaceOnUse">
          <path d="M0 0h72v62a36 30 0 0 1-72 0z" fill="var(--gk-awning)" />
          <path d="M72 0h72v62a36 30 0 0 1-72 0z" fill="var(--gk-awning-light)" />
          <path d="M0 56h72v6a36 30 0 0 1-72 0z" fill="var(--gk-awning-deep)" />
          <path d="M72 56h72v6a36 30 0 0 1-72 0z" fill="var(--gk-awning-shade)" />
        </pattern>
      </defs>
      <rect width="100%" height="100" fill="url(#gm-awning)" />
    </svg>
  );
}

export function Lamp() {
  return (
    <svg viewBox="0 0 80 150" aria-hidden="true">
      <path d="M40 0v52" stroke="var(--gk-iron)" strokeWidth="3" />
      <radialGradient id="gm-halo">
        <stop offset="0.3" stopColor="var(--gk-lamp)" stopOpacity="0.55" />
        <stop offset="1" stopColor="var(--gk-lamp)" stopOpacity="0" />
      </radialGradient>
      <circle cx="40" cy="98" r="78" fill="url(#gm-halo)" />
      <path d="M22 68a18 18 0 0 1 36 0z" fill="var(--gk-iron)" />
      <path d="M22 72h36l5 48H17z" fill="var(--gk-lamp)" />
      <path d="M40 82c7 8 10 14 10 20a10 10 0 0 1-20 0c0-6 3-12 10-20z" fill="var(--gk-flame)" />
      <path
        d="M22 72l-5 48M58 72l5 48M40 72v8"
        stroke="var(--gk-iron)"
        strokeLinecap="round"
        strokeWidth="4"
      />
      <rect x="16" y="66" width="48" height="8" rx="4" fill="var(--gk-iron)" />
      <rect x="11" y="117" width="58" height="10" rx="5" fill="var(--gk-iron)" />
    </svg>
  );
}

export function BagBack() {
  return (
    <svg viewBox="0 0 140 140" aria-hidden="true">
      <path
        d="M34 46C30 8 110 8 106 46"
        fill="none"
        stroke="var(--gk-bag-deep)"
        strokeLinecap="round"
        strokeWidth="9"
      />
      <ellipse cx="70" cy="46" rx="52" ry="14" fill="var(--gk-bag-deep)" />
      <ellipse cx="70" cy="48" rx="43" ry="9" fill="var(--sec-bg)" />
    </svg>
  );
}

export function BagFront() {
  return (
    <svg viewBox="0 0 140 140" aria-hidden="true">
      <path
        d="M18 46c2 10 28 14 52 14s50-4 52-14c12 32 16 60 8 78-3 8-10 12-20 12H30c-10 0-17-4-20-12-8-18-4-46 8-78z"
        fill="var(--gk-bag)"
      />
      <path
        d="M122 46c12 32 16 60 8 78-3 8-10 12-20 12H84c22-18 32-46 26-81 7-2 11-5 12-9z"
        fill="var(--gk-bag-deep)"
        opacity="0.6"
      />
      <path
        d="M22 62c14 6 30 8 48 8s34-2 48-8"
        fill="none"
        stroke="var(--gk-stitch)"
        strokeDasharray="5 6"
        strokeLinecap="round"
        strokeWidth="2.5"
      />
      <circle cx="70" cy="102" r="20" fill="var(--gk-stitch)" />
    </svg>
  );
}
