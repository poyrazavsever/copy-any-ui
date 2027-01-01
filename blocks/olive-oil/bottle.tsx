import type { Ref } from "react";
import s from "./olive-oil.module.css";

const GLASS =
  "M94 66V214C94 264 20 270 20 346V778Q20 806 48 806H192Q220 806 220 778V346C220 270 146 264 146 214V66Z";
const INSIDE =
  "M101 66V217C101 272 28 278 28 348V772Q28 788 44 788H196Q212 788 212 772V348C212 278 139 272 139 217V66Z";

/* One tall plain bottle. The light comes from the left, the oil is the only colour. */
export function Bottle({
  id,
  label,
  note,
  oilRef,
  streamRef,
  className,
}: {
  id: string;
  label: string;
  note: string;
  oilRef?: Ref<SVGGElement>;
  streamRef?: Ref<SVGRectElement>;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 240 820" className={className} aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={`${id}-fall`}>
          <rect x="100" y="-900" width="40" height="1684" />
        </clipPath>
        <clipPath id={`${id}-in`}>
          <path d={INSIDE} />
        </clipPath>
        <linearGradient id={`${id}-round`} x1="0" x2="1">
          <stop offset="0" stopColor="#2f1630" stopOpacity="0.3" />
          <stop offset="0.16" stopColor="#2f1630" stopOpacity="0" />
          <stop offset="0.3" stopColor="#ffffff" stopOpacity="0.28" />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.8" stopColor="#2f1630" stopOpacity="0.1" />
          <stop offset="1" stopColor="#2f1630" stopOpacity="0.42" />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x1="0" x2="1">
          <stop offset="0" stopColor="#c9d2cd" />
          <stop offset="0.14" stopColor="#eef2ef" />
          <stop offset="0.7" stopColor="#f4f7f5" />
          <stop offset="1" stopColor="#b9c4be" />
        </linearGradient>
        <linearGradient id={`${id}-paper`} x1="0" x2="1">
          <stop offset="0" stopColor="#2f1630" stopOpacity="0.12" />
          <stop offset="0.12" stopColor="#2f1630" stopOpacity="0" />
          <stop offset="0.72" stopColor="#2f1630" stopOpacity="0" />
          <stop offset="1" stopColor="#2f1630" stopOpacity="0.2" />
        </linearGradient>
      </defs>
      <path d={GLASS} fill={`url(#${id}-glass)`} />
      {streamRef && (
        <g clipPath={`url(#${id}-fall)`}>
          <rect
            ref={streamRef}
            className={s.stream}
            x="116"
            y="-700"
            width="8"
            height="1480"
            rx="4"
          />
        </g>
      )}
      <g clipPath={`url(#${id}-in)`}>
        <g ref={oilRef}>
          <rect x="0" y="176" width="240" height="640" className={s.oil} />
          <ellipse cx="120" cy="176" rx="92" ry="7" className={s.oilTop} />
        </g>
        <path d={INSIDE} fill={`url(#${id}-round)`} />
      </g>
      <path d="M44 360Q46 318 78 292L84 298Q56 322 55 362V760H44Z" fill="#ffffff" opacity="0.55" />
      <path d="M105 84H111V210H105Z" fill="#ffffff" opacity="0.5" />
      <rect
        x="86"
        y="58"
        width="68"
        height="16"
        rx="5"
        fill={`url(#${id}-glass)`}
        stroke="#b9c4be"
      />
      <g className={s.label}>
        <path d="M20 470H220V668H20Z" fill="#fdfdfb" />
        <path d="M20 470H220V668H20Z" fill={`url(#${id}-paper)`} />
        <text x="40" y="510" fontSize="25" fontWeight="500">
          Oltrefosso
        </text>
        <text x="40" y="592" fontSize="48" fontWeight="300">
          {label}
        </text>
        <text x="40" y="645" fontSize="16" fontWeight="400">
          {note}
        </text>
      </g>
    </svg>
  );
}
