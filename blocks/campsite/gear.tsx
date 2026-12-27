import type { ReactNode } from "react";

/** Things to bring, drawn flat on a 120 by 120 field in the colours of the page. */
const pine = "var(--page-fg)";
const tomato = "var(--page-accent)";
const petrol = "var(--page-petrol)";
const white = "var(--page-card)";
const pink = "var(--page-pink)";
const green = "var(--page-meadow)";
const line = {
  fill: "none",
  stroke: pine,
  strokeWidth: 4,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

export const GEAR: Record<string, ReactNode> = {
  bag: (
    <>
      <path
        fill={petrol}
        d="M34 10h52c8 0 12 6 11 14l-9 78c-1 6-5 9-11 9H43c-6 0-10-3-11-9l-9-78c-1-8 3-14 11-14Z"
      />
      <path
        fill={pink}
        d="M40 18h40c6 0 9 4 8 10l-3 15c-1 5-5 7-10 7H45c-5 0-9-2-10-7l-3-15c-1-6 2-10 8-10Z"
      />
      <path {...line} stroke={white} strokeWidth="3" d="M74 50 70 102" />
    </>
  ),
  mat: (
    <>
      <path fill={tomato} d="M26 34h62v52H26Z" />
      <circle cx="88" cy="60" r="26" fill={tomato} />
      <circle cx="88" cy="60" r="26" fill={pine} opacity="0.22" />
      <path
        {...line}
        stroke={pink}
        strokeWidth="3.4"
        d="M88 60c3-4 9 0 8 6-2 8-14 9-19 2-6-10 2-22 14-21 12 2 18 15 13 26"
      />
      <path fill={pine} d="M40 33h8v54h-8ZM62 33h8v54h-8Z" />
    </>
  ),
  torch: (
    <>
      <g transform="rotate(-38 60 60)">
        <rect x="14" y="47" width="60" height="26" rx="6" fill={pine} />
        <path fill={tomato} d="M72 45 90 36h12v48H90L72 75Z" />
        <rect x="100" y="36" width="8" height="48" rx="3" fill={white} />
        <rect x="42" y="52" width="16" height="9" rx="4.5" fill={white} />
      </g>
    </>
  ),
  mug: (
    <>
      <path {...line} strokeWidth="8" stroke={white} d="M84 48h8c16 0 16 32-2 32h-8" />
      <path fill={white} d="M22 34h64v50c0 11-7 18-18 18H40c-11 0-18-7-18-18Z" />
      <path {...line} d="M22 35h64" />
      <circle cx="42" cy="62" r="3" fill={petrol} />
      <circle cx="60" cy="74" r="2.4" fill={petrol} />
      <circle cx="68" cy="54" r="2" fill={petrol} />
    </>
  ),
  stove: (
    <>
      <path fill={petrol} d="M34 66h52v32c0 8-5 13-13 13H47c-8 0-13-5-13-13Z" />
      <path fill={pine} d="M50 50h20v18H50Z" />
      <path {...line} strokeWidth="5" d="M28 40 40 52h40l12-12M60 50V38" />
      <path
        fill={tomato}
        d="M60 8c10 10 14 16 14 23a14 14 0 0 1-28 0c0-6 4-9 6-14 2 3 4 4 5 5 1-5 2-9 3-14Z"
      />
      <path fill={white} d="M34 78h52v12H34Z" />
    </>
  ),
  jacket: (
    <>
      <path fill={tomato} d="M46 12h28l22 14 14 56-15 4-10-34v56H35V52L25 86l-15-4 14-56Z" />
      <path fill={pine} opacity="0.25" d="M46 12h28c0 12-5 20-14 20S46 24 46 12Z" />
      <path {...line} stroke={white} strokeWidth="3.4" d="M60 34v74" />
      <path {...line} strokeWidth="3.4" d="M42 80h10M68 80h10" />
    </>
  ),
  towel: (
    <>
      <path fill={white} d="M16 30h88v64H16Z" />
      <path fill={petrol} d="M16 38h88v8H16ZM16 78h88v8H16Z" />
      <path fill={petrol} opacity="0.35" d="M16 52h88v4H16ZM16 68h88v4H16Z" />
      <path
        {...line}
        stroke={white}
        strokeWidth="3"
        d="M18 26v3M28 26v3M38 26v3M48 26v3M58 26v3M68 26v3M78 26v3M88 26v3M98 26v3M18 95v3M28 95v3M38 95v3M48 95v3M58 95v3M68 95v3M78 95v3M88 95v3M98 95v3"
      />
    </>
  ),
  hat: (
    <>
      <path fill={petrol} d="M20 78c0-34 16-54 40-54s40 20 40 54Z" />
      <circle cx="60" cy="20" r="11" fill={white} />
      <rect x="14" y="74" width="92" height="24" rx="9" fill={white} />
      <path
        {...line}
        strokeWidth="2.6"
        opacity="0.35"
        d="M30 78v16M42 78v16M54 78v16M66 78v16M78 78v16M90 78v16"
      />
    </>
  ),
  jumper: (
    <>
      <path fill={green} d="M44 16h32l22 12 12 62-16 4-8-32v44H34V62l-8 32-16-4 12-62Z" />
      <path fill={pine} opacity="0.3" d="M34 98h52v9H34ZM44 16h32c-2 9-8 13-16 13s-14-4-16-13Z" />
      <path
        {...line}
        stroke={white}
        strokeWidth="3.4"
        d="m36 50 6-7 6 7 6-7 6 7 6-7 6 7 6-7 6 7M36 62l6-7 6 7 6-7 6 7 6-7 6 7 6-7 6 7"
      />
    </>
  ),
  bottle: (
    <>
      <path fill={pine} d="M50 8h20v18H50Z" />
      <path
        fill={tomato}
        d="M46 22h28c0 8 20 8 20 24v46c0 12-6 18-18 18H44c-12 0-18-6-18-18V46c0-16 20-16 20-24Z"
      />
      <path {...line} stroke={pink} strokeWidth="3.4" d="M42 54v40M54 54v40M66 54v40M78 54v40" />
    </>
  ),
  wellies: (
    <>
      <path
        fill={petrol}
        d="M20 14h28v58c12 2 22 8 22 22v6H20ZM64 14h28v44c12 3 18 10 18 20v8H76c-1-12-6-18-12-21Z"
      />
      <path fill={pine} d="M18 99h54v9H18ZM76 85h36v9H77ZM20 14h28v9H20ZM64 14h28v9H64Z" />
    </>
  ),
  swimsuit: (
    <>
      <path
        fill={petrol}
        d="M36 10h9c1 14 6 21 15 21s14-7 15-21h9c0 20 3 26 8 34-6 14-4 24 4 40-14 0-24 10-26 26H50c-2-16-12-26-26-26 8-16 10-26 4-40 5-8 8-14 8-34Z"
      />
      <path fill={white} d="M27 58c20 7 46 7 66 0l-1 10c-20 7-44 7-64 0Z" />
    </>
  ),
  sunhat: (
    <>
      <ellipse cx="60" cy="76" rx="52" ry="19" fill={white} />
      <path fill={white} d="M30 74c0-32 12-46 30-46s30 14 30 46c-16 10-44 10-60 0Z" />
      <path fill={tomato} d="M30 64c18 9 42 9 60 0l1 11c-18 10-44 10-62 0Z" />
      <path {...line} strokeWidth="2.4" opacity="0.28" d="M12 80c28 16 68 16 96 0" />
    </>
  ),
  mask: (
    <>
      <path {...line} stroke={tomato} strokeWidth="6" d="M12 56C2 28 118 28 108 56" />
      <path
        fill={pine}
        d="M34 44h52c16 0 24 10 22 24-2 15-14 22-26 20-10-2-13-14-22-14s-12 12-22 14c-12 2-24-5-26-20-2-14 6-24 22-24Z"
      />
      <path
        {...line}
        stroke={pink}
        strokeWidth="3.6"
        d="M26 64c5 6 15 6 20 0M74 64c5 6 15 6 20 0"
      />
    </>
  ),
  book: (
    <>
      <path fill={tomato} d="M22 16h66c6 0 10 4 10 10v78H30c-6 0-10-4-10-10V18Z" />
      <path fill={white} d="M28 88h70v16H30c-10 0-11-14-2-16Z" />
      <path {...line} stroke={pink} strokeWidth="4" d="M42 38h36M42 50h24" />
      <path fill={pine} d="M76 88h10v24l-5-5-5 5Z" />
    </>
  ),
  pegs: (
    <>
      <path {...line} strokeWidth="6" stroke={white} d="M30 24v78M30 26c14-10 20 6 8 10" />
      <path {...line} strokeWidth="6" stroke={petrol} d="M58 24v78M58 26c14-10 20 6 8 10" />
      <path {...line} strokeWidth="6" stroke={white} d="M86 24v78M86 26c14-10 20 6 8 10" />
    </>
  ),
};
