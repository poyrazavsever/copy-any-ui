import type { Tone } from "./data";
import s from "./hearing-aids.module.css";

export const BODY =
  "M360 150C300 110 190 150 140 270C95 385 115 530 190 610C230 652 295 650 320 605C342 565 310 520 298 450C282 360 315 280 370 235C405 205 400 170 360 150Z";
const WIRE = "M376 188C434 148 512 172 540 268C562 348 534 412 536 486";

/** The hearing aid, drawn large. Light comes from the upper left. */
export function Device({
  id,
  tone,
  side = "right",
  className = "",
}: {
  id: string;
  tone: Tone;
  side?: "left" | "right";
  className?: string;
}) {
  return (
    <svg
      viewBox="60 90 580 580"
      className={`${s.device} ${className}`}
      data-tone={tone}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${id}-skin`} x1="0.1" y1="0" x2="0.85" y2="1">
          <stop offset="0" className={s.stopLight} />
          <stop offset="0.48" className={s.stopMid} />
          <stop offset="1" className={s.stopDark} />
        </linearGradient>
        <radialGradient id={`${id}-dome`} cx="0.35" cy="0.25" r="0.9">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#f3dccb" />
          <stop offset="1" stopColor="#cfa48b" />
        </radialGradient>
        <linearGradient id={`${id}-metal`} x1="0" x2="1">
          <stop offset="0" stopColor="#f4f6f6" />
          <stop offset="0.45" stopColor="#aebcbf" />
          <stop offset="1" stopColor="#60777c" />
        </linearGradient>
        <filter id={`${id}-soft`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="16" />
        </filter>
        <filter id={`${id}-fine`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <clipPath id={`${id}-clip`}>
          <path d={BODY} />
        </clipPath>
      </defs>

      {/* wire */}
      <path d={WIRE} fill="none" stroke="#8b5f4c" strokeWidth="11" strokeLinecap="round" />
      <path d={WIRE} fill="none" stroke="#e9c3ab" strokeWidth="7" strokeLinecap="round" />
      <path
        d={WIRE}
        fill="none"
        stroke="#fff6ee"
        strokeWidth="2"
        strokeLinecap="round"
        transform="translate(-1.5 -1.5)"
      />

      {/* speaker and its soft tip */}
      <g transform="translate(536 486) rotate(14)">
        <rect x="-17" y="-6" width="34" height="66" rx="14" fill={`url(#${id}-metal)`} />
        <rect x="-17" y="10" width="34" height="5" fill="#40575c" opacity="0.5" />
        <path
          d="M-20 50C-22 42 22 42 20 50C27 72 48 82 51 104C53 122 -53 122 -51 104C-48 82 -27 72 -20 50Z"
          fill={`url(#${id}-dome)`}
        />
        <ellipse cx="0" cy="107" rx="50" ry="12" fill="#b98a72" />
        <ellipse cx="0" cy="108" rx="17" ry="5" fill="#6b4435" />
        <path
          d="M-15 58C-22 74 -36 84 -40 97"
          fill="none"
          stroke="#fff"
          strokeWidth="5"
          strokeLinecap="round"
          opacity="0.8"
        />
      </g>

      {/* body */}
      <path d={BODY} fill={`url(#${id}-skin)`} />
      <g clipPath={`url(#${id}-clip)`}>
        <path
          d="M398 190C330 262 296 340 314 440C328 520 350 560 322 612C296 654 240 650 200 622"
          fill="none"
          className={s.lowShade}
          strokeWidth="58"
          filter={`url(#${id}-soft)`}
        />
        <path
          d="M318 166C232 178 176 264 162 360C153 430 164 500 190 556"
          fill="none"
          className={s.gloss}
          strokeWidth="34"
          strokeLinecap="round"
          filter={`url(#${id}-soft)`}
        />
        <path
          d="M286 166C218 192 170 272 158 362"
          fill="none"
          className={s.glint}
          strokeWidth="9"
          strokeLinecap="round"
          filter={`url(#${id}-fine)`}
        />
        {/* the seam between shell and spine */}
        <path
          d="M392 176C300 218 236 320 244 444C250 534 278 580 262 660"
          fill="none"
          className={s.seam}
          strokeWidth="2.5"
        />
        <path
          d="M394 180C303 222 239.500 322 247.500 444C253.500 534 281.500 580 265.500 660"
          fill="none"
          className={s.seamLight}
          strokeWidth="1.500"
        />
      </g>

      {/* rocker */}
      <g transform="translate(183 408) rotate(-2)">
        <rect x="-15" y="-52" width="30" height="104" rx="15" className={s.well} />
        <rect x="-12" y="-49" width="24" height="98" rx="12" className={s.rocker} />
        <path d="M-5 -30L0 -36L5 -30M-5 30L0 36L5 30" fill="none" className={s.mark} />
      </g>

      {/* microphones */}
      <g className={s.mic}>
        <rect
          x="-5"
          y="-19"
          width="10"
          height="38"
          rx="5"
          transform="translate(216 220) rotate(40)"
        />
        <rect
          x="-5"
          y="-19"
          width="10"
          height="38"
          rx="5"
          transform="translate(262 180) rotate(58)"
        />
      </g>

      {/* red for right, blue for left */}
      <circle cx="284" cy="592" r="10" fill={side === "right" ? "#ff5f47" : "#3f7fe0"} />
    </svg>
  );
}
