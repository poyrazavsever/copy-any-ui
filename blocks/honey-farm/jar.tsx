import type { CSSProperties } from "react";
import type { Honey } from "./data";
import s from "./honey-farm.module.css";

const INSIDE = "M194 470V766Q194 802 230 802H530Q566 802 566 766V470Z";
const GLASS =
  "M232 352V388C232 414 180 420 180 470V772Q180 822 230 822H530Q580 822 580 772V470C580 420 528 414 528 388V352";

const tint = (h: Honey) =>
  ({ "--light": h.light, "--base": h.base, "--deep": h.deep }) as CSSProperties;

function Honeyed({ id }: { id: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-body`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" className={s.deep} />
          <stop offset="0.16" className={s.base} />
          <stop offset="0.42" className={s.light} />
          <stop offset="0.7" className={s.base} />
          <stop offset="1" className={s.deep} />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="0.3" cy="0.86" r="0.6">
          <stop offset="0" className={s.light} />
          <stop offset="1" className={s.light} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="190" y="470" width="380" height="340" fill={`url(#${id}-body)`} />
      <rect x="190" y="470" width="380" height="340" fill={`url(#${id}-glow)`} />
    </>
  );
}

/**
 * One big open jar with the light behind it. The chosen honey rises through the one before it
 * while the thread from the dipper runs thicker. `turn` counts the changes and restarts the pour.
 */
export function Jar({ now, before, turn }: { now: Honey; before: Honey; turn: number }) {
  return (
    <svg className={s.jar} viewBox="0 0 760 900" aria-hidden="true" style={tint(now)}>
      <defs>
        <clipPath id="jar-inside">
          <path d={INSIDE} />
        </clipPath>
        <linearGradient id="jar-cast" x1="1" x2="0" y1="0" y2="0.25">
          <stop offset="0" className={s.deep} stopOpacity="0.75" />
          <stop offset="0.25" className={s.base} stopOpacity="0.75" />
          <stop offset="1" className={s.light} stopOpacity="0" />
        </linearGradient>
        <linearGradient id="jar-thread" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" className={s.deep} />
          <stop offset="0.45" className={s.light} />
          <stop offset="1" className={s.base} />
        </linearGradient>
        <linearGradient id="jar-wood" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#1d0d05" />
          <stop offset="0.62" stopColor="#4a2815" />
          <stop offset="1" stopColor="#2a140a" />
        </linearGradient>
        <filter id="jar-soft" x="-20%" y="-60%" width="140%" height="220%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <filter id="jar-softer" x="-20%" y="-60%" width="140%" height="220%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>

      {/* Light through the honey, thrown across the table */}
      <g>
        <path
          d="M196 814H566C540 842 300 876 20 884H-190C-250 884-262 868-210 862Z"
          fill="url(#jar-cast)"
          filter="url(#jar-softer)"
        />
        <path
          d="M250 832C150 842 20 854-120 866C0 872 190 862 330 838Z"
          className={s.streak}
          filter="url(#jar-softer)"
        />
        <ellipse
          cx="384"
          cy="824"
          rx="206"
          ry="9"
          fill="#2a1408"
          opacity="0.42"
          filter="url(#jar-softer)"
        />
      </g>

      {/* Back of the glass */}
      <path d={GLASS} className={s.glassBack} />
      <ellipse cx="380" cy="352" rx="148" ry="17" className={s.mouthBack} />

      {/* The honey */}
      <g clipPath="url(#jar-inside)">
        <g style={tint(before)}>
          <Honeyed id="before" />
        </g>
        <g key={turn} className={turn ? s.rise : undefined}>
          <Honeyed id="now" />
          <ellipse cx="380" cy="470" rx="190" ry="15" className={s.skin} />
        </g>
      </g>
      <ellipse cx="380" cy="470" rx="186" ry="15" className={s.surface} />
      <ellipse cx="380" cy="469" rx="120" ry="8" className={s.surfaceLight} />

      {/* Dipper and thread */}
      <g>
        <rect x="371" y="-400" width="18" height="520" fill="url(#jar-wood)" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const half = [34, 47, 54, 56, 53, 45, 32][i];
          return (
            <rect
              key={half}
              x={380 - half}
              y={112 + i * 21}
              width={half * 2}
              height="14"
              rx="7"
              fill="url(#jar-wood)"
            />
          );
        })}
        <rect x="368" y="116" width="24" height="140" fill="url(#jar-wood)" />
        <g key={`thread ${turn}`} className={turn ? s.run : undefined}>
          <path
            d="M375 280C377 330 377.500 400 377 462H383C382.500 400 383 330 385 280Z"
            fill="url(#jar-thread)"
          />
        </g>
        <path
          d="M322 182C318 171 330 167 344 173C366 183 392 180 412 169C430 161 444 172 438 184C446 190 445 201 436 204C441 212 436 223 427 225C430 236 420 245 411 247C402 262 394 272 391 296C389 306 371 306 369 296C366 272 358 262 349 247C340 245 330 236 333 225C324 223 319 212 324 204C315 201 314 190 322 182Z"
          fill="url(#jar-thread)"
        />
        <path
          d="M326 204C360 212 400 212 434 204M335 225C362 232 398 232 425 225M351 247C368 252 392 252 409 247"
          className={s.ridge}
        />
        <path d="M335 189C334 198 340 200 343 212C344 222 352 226 356 238" className={s.shine} />
        <ellipse cx="380" cy="465" rx="26" ry="6.500" fill="url(#jar-thread)" />
        <ellipse cx="380" cy="461" rx="14" ry="4" className={s.coil} />
      </g>

      {/* Front of the glass */}
      <path d={GLASS} className={s.glass} />
      <path d="M232 352A148 17 0 0 0 528 352" className={s.mouth} />
      <path d="M231 372A149 17 0 0 0 529 372" className={s.thread} />
      <path d="M196 806Q210 815 236 815H524Q550 815 564 806" className={s.foot} />
      <path d="M552 486V744" className={s.glint} />
      <path d="M538 500V640" className={s.glintThin} />
      <path d="M206 500V742" className={s.glintThin} />
      <path d="M512 362V392C512 400 520 408 530 414" className={s.glintThin} />

      {/* Label */}
      <g className={s.label}>
        <rect x="266" y="566" width="228" height="136" />
        <text x="380" y="634" textAnchor="middle">
          {now.month}
        </text>
        <text x="380" y="670" textAnchor="middle" className={s.labelSmall}>
          {now.name}, 340 g
        </text>
      </g>
    </svg>
  );
}
