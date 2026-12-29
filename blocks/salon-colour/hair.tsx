"use client";

import type { CSSProperties } from "react";
import s from "./salon-colour.module.css";
import { useColour } from "./state";
import { OUTLINE, STRANDS } from "./strands";
import { toneVars } from "./swatches";

/** The head from behind. Every coat paints the same strands; a new one runs down from the parting. */
export function Hair() {
  const { coats } = useColour();
  return (
    <svg
      className={s.hair}
      viewBox="0 0 1000 828"
      preserveAspectRatio="xMidYMax meet"
      aria-hidden="true"
    >
      <defs>
        <clipPath id="sc-outline">
          <path d={OUTLINE} />
        </clipPath>
        <linearGradient id="sc-side" x1="0" x2="1">
          <stop offset="0.5" stopColor="#2a0714" stopOpacity="0" />
          <stop offset="1" stopColor="#2a0714" stopOpacity="0.38" />
        </linearGradient>
        <radialGradient id="sc-shine" gradientUnits="userSpaceOnUse" cx="480" cy="410" r="310">
          <stop offset="0.72" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.84" stopColor="#fff" stopOpacity="0.3" />
          <stop offset="0.95" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        {STRANDS.map((h) => (
          <path key={h.id} id={h.id} d={h.d} pathLength={1} strokeWidth={h.width} />
        ))}
      </defs>
      <path
        className={s.cape}
        d="M430 380C420 430 268 446 238 540C218 610 226 690 204 744C184 794 60 829 -1200 829H2200C940 829 816 794 796 744C774 690 782 610 762 540C732 446 580 430 570 380Z"
      />
      <path
        className={s.fold}
        d="M306 560C292 640 300 730 262 800M694 560C708 640 700 730 738 800"
      />
      <g clipPath="url(#sc-outline)">
        {coats.map((c) => (
          <g key={c.id} className={s[c.mode]} style={toneVars(c.tones)}>
            {STRANDS.map((h) => (
              <use
                key={h.id}
                href={`#${h.id}`}
                data-tone={h.tone}
                style={
                  {
                    "--delay": `${h.delay}s`,
                    "--end": c.reach === 1 ? 0 : 1 - c.reach + h.slack,
                  } as CSSProperties
                }
              />
            ))}
          </g>
        ))}
        <rect x="280" y="0" width="440" height="410" fill="url(#sc-shine)" />
        <rect x="280" y="0" width="440" height="828" fill="url(#sc-side)" />
      </g>
    </svg>
  );
}
