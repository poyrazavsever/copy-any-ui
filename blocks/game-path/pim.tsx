import type { CSSProperties } from "react";
import s from "./game-path.module.css";

export type Mood = "calm" | "happy" | "sad";

/** Fluffy outline: a ring of soft bumps. */
function fluff(cx: number, cy: number, rx: number, ry: number, bumps: number, depth: number) {
  const at = (i: number, k: number) => {
    const a = (i / bumps) * Math.PI * 2 - Math.PI / 2;
    return `${(cx + Math.cos(a) * rx * k).toFixed(1)} ${(cy + Math.sin(a) * ry * k).toFixed(1)}`;
  };
  let d = `M${at(0, 1)}`;
  for (let i = 0; i < bumps; i++) d += `Q${at(i + 0.5, 1 + depth)} ${at(i + 1, 1)}`;
  return `${d}Z`;
}
const HEAD = fluff(100, 80, 41, 37, 15, 0.19);
const RUFF = fluff(100, 119, 33, 17, 13, 0.26);

function Wing() {
  return (
    <g className={s.wing}>
      <path
        d="M96 126C74 124 40 140 38 163c-1 17 26 21 42 9 11-8 17-22 18-36Z"
        fill="var(--pim-pink-soft)"
      />
      <path
        d="M97 122C88 90 50 58 20 66-2 72 2 112 24 130c22 17 56 12 73-2Z"
        fill="var(--pim-pink)"
      />
      <path
        d="M62 74c-9 18-12 40-6 66 8 0 17-2 24-5-6-20-4-34 4-45-6-6-14-12-22-16Z"
        fill="var(--pim-yellow)"
      />
      <circle cx="31" cy="97" r="10.5" fill="var(--pim-dark)" />
      <circle cx="31" cy="97" r="5" fill="var(--pim-yellow)" />
    </g>
  );
}

function Feeler() {
  return (
    <g className={s.feeler}>
      <path
        d="M84 50C80 36 68 24 50 20"
        fill="none"
        stroke="var(--pim-pink)"
        strokeWidth="15"
        strokeDasharray="3.4 2.6"
      />
      <path
        d="M85 52C81 36 68 24 48 19"
        fill="none"
        stroke="var(--pim-pink-deep)"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </g>
  );
}

/** Pim, a rosy maple moth who is easily distracted by lights. */
export function Pim({
  mood = "calm",
  lamp,
  className,
}: {
  mood?: Mood;
  lamp?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox={lamp ? "0 0 200 246" : "0 0 200 182"}
      className={`${s.pim} ${className ?? ""}`}
      data-mood={mood}
      aria-hidden="true"
    >
      {lamp && (
        <g transform="translate(0 13)">
          <path
            d="M84 166v-6a16 16 0 0 1 32 0v6"
            fill="none"
            stroke="var(--sec-accent-deep)"
            strokeWidth="6"
          />
          <rect x="71" y="176" width="58" height="42" rx="8" fill="var(--pim-glass)" />
          <path
            d="M100 183c8 9 11 14 11 20a11 11 0 0 1-22 0c0-6 3-11 11-20Z"
            fill="var(--sec-gold)"
            className={s.flame}
          />
          <path
            d="M71 178v38M129 178v38"
            stroke="var(--sec-accent-deep)"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M76 164h48a5 5 0 0 1 4.5 2.800l5.5 11.200H66l5.5-11.200A5 5 0 0 1 76 164Z"
            fill="var(--sec-accent)"
          />
          <rect x="62" y="214" width="76" height="14" rx="7" fill="var(--sec-accent)" />
          <path
            d="M66 222.500h68a6 6 0 0 1-3 5.500H69a6 6 0 0 1-3-5.500Z"
            fill="var(--sec-accent-deep)"
          />
        </g>
      )}
      <Wing />
      <g transform="translate(200 0) scale(-1 1)">
        <Wing />
      </g>
      <g className={s.pimBody}>
        <path
          d="M88 160v10M112 160v10"
          stroke="var(--pim-pink-deep)"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M100 104c20 0 27 17 27 33 0 18-12 30-27 30s-27-12-27-30c0-16 7-33 27-33Z"
          fill="var(--pim-yellow)"
        />
        <path
          d="M77 146c14 6 32 6 46 0M84 157.500c10 4 22 4 32 0"
          fill="none"
          stroke="var(--pim-gold)"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path d={RUFF} fill="var(--pim-cream)" />
        <Feeler />
        <g transform="translate(200 0) scale(-1 1)">
          <Feeler />
        </g>
        <path d={HEAD} fill="var(--pim-yellow)" />
        <ellipse cx="69" cy="93" rx="8" ry="5.5" fill="var(--pim-pink)" opacity="0.75" />
        <ellipse cx="131" cy="93" rx="8" ry="5.5" fill="var(--pim-pink)" opacity="0.75" />
        {mood === "happy" ? (
          <g fill="none" stroke="var(--pim-dark)" strokeWidth="5.5" strokeLinecap="round">
            <path d="M74 84c4-10 16-10 20 0M106 84c4-10 16-10 20 0" />
            <path
              d="M91 94c2 12 16 12 18 0Z"
              fill="var(--pim-dark)"
              strokeWidth="4"
              strokeLinejoin="round"
            />
          </g>
        ) : (
          <>
            <g className={s.eyes}>
              {[83, 117].map((x) => (
                <g
                  key={x}
                  style={{ transformOrigin: `${x}px 80px` } as CSSProperties}
                  className={s.eye}
                >
                  <ellipse cx={x} cy="80" rx="10.5" ry="13" fill="var(--pim-dark)" />
                  <circle cx={x + 3.5} cy="74.5" r="4.2" fill="var(--pim-shine)" />
                  <circle cx={x - 3.5} cy="85.5" r="2" fill="var(--pim-shine)" />
                </g>
              ))}
            </g>
            {mood === "sad" ? (
              <g fill="none" stroke="var(--pim-dark)" strokeWidth="4" strokeLinecap="round">
                <path d="M93 103c3-5 11-5 14 0" />
                <path d="M71 64c5-1 10-3 14-7M129 64c-5-1-10-3-14-7" />
              </g>
            ) : (
              <path
                d="M94 97c3 5 9 5 12 0"
                fill="none"
                stroke="var(--pim-dark)"
                strokeWidth="4"
                strokeLinecap="round"
              />
            )}
          </>
        )}
      </g>
    </svg>
  );
}
