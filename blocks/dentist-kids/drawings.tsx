/** Flat drawings. Colors come from the page: ink, pink, aqua, deep and white. */
const INK = "var(--page-fg)";
const PINK = "var(--thing, var(--page-accent))";
const AQUA = "var(--page-aqua)";
const DEEP = "var(--page-deep)";

/** Six things a child meets on a first visit. Each one stands on the bottom of its box. */
export const THINGS = {
  door: (
    <>
      <path d="M32 140V42a38 38 0 0 1 76 0v98Z" fill={DEEP} />
      <circle cx="70" cy="48" r="20" fill="#fff" />
      <circle cx="93" cy="92" r="6" fill="#fff" />
    </>
  ),
  chair: (
    <>
      <path d="M72 96v36M40 134h66" stroke={INK} strokeWidth="12" strokeLinecap="round" />
      <path
        d="M24 24 56 88H100L124 112"
        stroke={PINK}
        strokeWidth="24"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </>
  ),
  shades: (
    <>
      <path
        d="M8 96q62-14 124 0"
        stroke={PINK}
        strokeWidth="12"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M10 92h54v18a27 27 0 0 1-54 0ZM76 92h54v18a27 27 0 0 1-54 0Z" fill={INK} />
      <path d="m24 118 16-18M90 118l16-18" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  mirror: (
    <>
      <path d="M34 134 78 68" stroke={INK} strokeWidth="11" strokeLinecap="round" />
      <circle cx="94" cy="42" r="32" fill={AQUA} stroke={INK} strokeWidth="9" />
      <path
        d="M78 42a17 17 0 0 1 16-17"
        stroke="#fff"
        strokeWidth="7"
        strokeLinecap="round"
        fill="none"
      />
    </>
  ),
  brush: (
    <>
      <path d="M62 14h32v48H62Z" fill={AQUA} />
      <path d="M52 14a8 8 0 0 1 16 0v118a8 8 0 0 1-16 0Z" fill={DEEP} />
      <path d="M62 14h6v48h-6Z" fill={DEEP} />
    </>
  ),
  sticker: (
    <>
      <path d="M70 24a58 58 0 1 0 58 58H100a30 30 0 0 1-30-30Z" fill={PINK} />
      <path d="M70 24 128 82H100A30 30 0 0 1 70 52Z" fill={INK} />
      <path
        d="M44 72c-10 12 1 24 3 36 1 8 9 8 11 0l4-10 4 10c2 8 10 8 11 0 2-12 13-24 3-36-8-9-14-2-18-2s-10-7-18 2Z"
        fill="var(--thing-light, #fff)"
      />
    </>
  ),
};

/** One chair, drawn once and used in five sizes. The seat is 72 units above the floor. */
export function ChairSymbol() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <symbol id="dentist-kids-chair" viewBox="0 0 120 160">
        <path
          d="M30 88 22 156M94 88l8 68"
          stroke={INK}
          strokeWidth="9"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M20 8 32 88H100"
          stroke="currentColor"
          strokeWidth="15"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </symbol>
    </svg>
  );
}
