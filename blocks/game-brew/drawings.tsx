/* Twelve things from the wood, drawn standing on the shelf. Dusty on purpose:
   only what comes out of the still is allowed to be bright. The light falls from the left. */

import type { ReactNode } from "react";

const sage = "#9dbfae";
const fern = "#6b968c";
const deep = "#3d6a69";
const bone = "#ece2cd";
const sand = "#cdb795";
const clay = "#b98264";
const rust = "#87523f";
const plum = "#7d6478";
const dusk = "#5a4660";

const leaf = (x: number, y: number, turn: number, size: number, fill: string) => (
  <path
    key={`${x} ${y} ${turn}`}
    d="M0 0C4-7 14-8 20 0C14 4 5 5 0 0Z"
    transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}
    fill={fill}
  />
);

const art: Record<string, ReactNode> = {
  moonfern: (
    <>
      <path
        d="M32 70C33 52 31 34 38 18C41 10 50 9 51 16C52 22 44 23 44 18"
        fill="none"
        stroke={fern}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {[58, 50, 42, 34, 27].map((y, i) =>
        leaf(32.5 + i * 0.6, y, 200 + i * 6, 1.2 - i * 0.17, sage),
      )}
      {[56, 48, 40, 32, 25].map((y, i) =>
        leaf(32.5 + i * 0.8, y, -22 - i * 5, 1.15 - i * 0.17, fern),
      )}
    </>
  ),
  frogmoss: (
    <>
      <path d="M7 70C6 56 15 47 24 50C27 41 42 41 45 51C54 49 59 58 57 70Z" fill={fern} />
      <path d="M7 70C6 56 15 47 24 50C20 54 18 62 20 70Z" fill={sage} />
      <path d="M24 50C27 41 38 41 42 46C34 47 30 54 31 62C27 60 25 55 24 50Z" fill={sage} />
      <path
        d="M20 47C20 38 17 34 15 30M34 42C35 32 38 28 38 22M48 49C49 41 52 38 54 35"
        fill="none"
        stroke={deep}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="14.6" cy="28" r="3.6" fill={bone} />
      <circle cx="38.2" cy="19.5" r="4.4" fill={bone} />
      <circle cx="55" cy="33" r="3.2" fill={bone} />
      <circle cx="39.6" cy="21" r="1.5" fill={sand} />
    </>
  ),
  thistle: (
    <>
      <path d="M32 70C31 58 33 50 32 40" stroke={deep} strokeWidth="2.8" fill="none" />
      <path d="M32 66C24 66 17 60 11 62C15 55 24 54 32 62Z" fill={fern} />
      <path d="M32 60C40 60 46 53 53 55C49 48 39 48 32 55Z" fill={sage} />
      <path d="M20 22L23 6L27 18L32 3L36 18L41 6L44 22Z" fill={plum} />
      <path d="M20 22L23 6L27 18L29 12L28 26Z" fill="#a08a9b" />
      <path d="M19 24C19 18 45 18 45 24C47 34 41 43 32 43C23 43 17 34 19 24Z" fill={deep} />
      <path d="M19 24C19 20 27 19 32 19C25 25 24 36 29 42.6C21 41 17 33 19 24Z" fill={fern} />
      <path
        d="M24 27L28 31L32 27L36 31L40 27M27 35L32 39L37 35"
        fill="none"
        stroke={bone}
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </>
  ),
  sulkbell: (
    <>
      <path
        d="M22 70C18 44 22 22 36 15C44 11 50 16 49 24"
        fill="none"
        stroke={deep}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path d="M21 62C11 60 7 50 9 40C18 43 23 51 21 62Z" fill={fern} />
      <path d="M21 62C16 55 11 48 9 40C18 43 23 51 21 62Z" fill={sage} />
      <path
        d="M49 23C40 24 37 34 35 45C39 42 42 42 45 46C48 42 52 42 54 46C56 42 59 42 62 45C62 33 58 23 49 23Z"
        fill={plum}
      />
      <path d="M49 23C40 24 37 34 35 45C38 42.7 41 42 43 43.5C42 35 44 28 49 23Z" fill="#a78fa1" />
      <circle cx="49" cy="48" r="2.6" fill={bone} />
    </>
  ),
  blushcap: (
    <>
      <path d="M27 40C28 52 24 62 25 70H41C41 60 37 52 38 40Z" fill={bone} />
      <path d="M35 40C35 52 36 62 37 70H41C41 60 37 52 38 40Z" fill={sand} />
      <path d="M6 41C6 22 18 11 32 11C46 11 58 22 58 41C50 46 14 46 6 41Z" fill={clay} />
      <path d="M6 41C6 22 18 11 32 11C20 18 15 30 17 44C12 43.5 8 42.5 6 41Z" fill="#d6a588" />
      <path d="M6 41C14 46 50 46 58 41C52 39 12 39 6 41Z" fill={rust} />
      <circle cx="33" cy="22" r="4.2" fill={bone} />
      <circle cx="46" cy="31" r="3" fill={bone} />
      <circle cx="25" cy="33" r="2.6" fill={bone} />
      <path d="M49 70C49 65 47 62 48 58H53C53 62 53 66 54 70Z" fill={sand} />
      <path d="M43 59C43 52 47 49 51 49C55 49 59 53 59 59C55 61 47 61 43 59Z" fill={clay} />
    </>
  ),
  winkberry: (
    <>
      <path
        d="M32 6C32 22 24 32 20 48M32 18C38 28 42 36 44 50M30 28C32 38 32 46 32 56"
        fill="none"
        stroke={deep}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {leaf(32, 14, -30, 1.1, sage)}
      {leaf(31, 16, 208, 1, fern)}
      {[
        [19, 54, 9.5],
        [45, 57, 9.5],
        [32, 62, 8],
      ].map(([x, y, r]) => (
        <g key={x}>
          <circle cx={x} cy={y} r={r} fill={plum} />
          <path
            d={`M${x - r * 0.62} ${y + r * 0.4}A${r * 0.76} ${r * 0.76} 0 0 1 ${x + r * 0.1} ${y - r * 0.72}`}
            fill="none"
            stroke="#b9a4b3"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d={`M${x - 1} ${y + 1.5}q2.5 2.6 5 0`}
            fill="none"
            stroke={bone}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </g>
      ))}
    </>
  ),
  snapplum: (
    <>
      <path
        d="M33 25C33 17 36 11 41 7"
        fill="none"
        stroke={rust}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      {leaf(35, 17, 196, 1.25, sage)}
      <path
        d="M33 25C44 17 58 26 57 44C56 60 45 70 33 70C20 70 9 61 9 45C9 27 23 18 33 25Z"
        fill={dusk}
      />
      <path d="M33 25C23 18 9 27 9 45C9 61 20 70 30 70C19 60 20 36 33 25Z" fill={plum} />
      <path
        d="M22 51L28 47L33 52L39 47L44 52L50 48C49 58 42 63 35 63C28 63 23 58 22 51Z"
        fill={bone}
      />
      <path
        d="M22 51L28 57L33 52L39 57L44 52L50 48C49 58 42 63 35 63C28 63 23 58 22 51Z"
        fill={rust}
      />
    </>
  ),
  cinderpear: (
    <>
      <path
        d="M32 17C31 11 33 6 37 3"
        fill="none"
        stroke={rust}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      {leaf(33, 11, 12, 1, fern)}
      <path
        d="M32 16C39 16 41 23 42 30C44 38 54 43 54 54C54 64 44 70 32 70C20 70 10 64 10 54C10 43 20 38 22 30C23 23 25 16 32 16Z"
        fill={clay}
      />
      <path
        d="M32 16C25 16 23 23 22 30C20 38 10 43 10 54C10 63 18 68.5 28 69.8C18 60 22 48 28 38C31 32 29 22 32 16Z"
        fill="#d8a78a"
      />
      <path
        d="M54 54C54 64 44 70 32 70C26 70 20 68.5 16 65.5C20 60 26 64 30 60C34 56 38 62 43 57C47 53 50 57 54 54Z"
        fill={rust}
      />
      <path
        d="M36 40l2 2M42 46l1.5 2M33 48l1.5 1.5"
        stroke={bone}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </>
  ),
  lanternroot: (
    <>
      <path
        d="M32 24C30 16 24 11 18 9M32 24C32 14 33 9 35 4M32 24C35 17 40 13 47 12"
        fill="none"
        stroke={fern}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {leaf(20, 10, 196, 0.75, sage)}
      {leaf(35, 6, -70, 0.6, sage)}
      {leaf(45, 12, -10, 0.8, fern)}
      <path
        d="M32 22C46 22 53 31 51 41C49 51 38 54 35 62C34 66 33 69 30 70C31 65 29 61 27 57C22 50 14 49 13 40C12 30 20 22 32 22Z"
        fill={sand}
      />
      <path d="M32 22C20 22 12 30 13 40C14 49 22 50 27 57C24 46 20 34 32 22Z" fill={bone} />
      <path
        d="M22 33C28 36 38 36 46 32M20 42C28 46 38 45 47 41M27 51C31 53 36 52 40 50"
        fill="none"
        stroke={clay}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </>
  ),
  huskseed: (
    <>
      {[
        [15, 58, -24, 0.8],
        [50, 59, 28, 0.78],
        [32, 44, 4, 1.15],
      ].map(([x, y, turn, size]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}>
          <path d="M0-24C12-12 14 6 0 20C-14 6-12-12 0-24Z" fill={sand} />
          <path d="M0-24C-12-12-14 6 0 20C-6 6-6-10 0-24Z" fill={bone} />
          <path d="M1-14C6-6 6 4 1 12C-3 4-3-6 1-14Z" fill={rust} />
          <path
            d="M0-24C1-28 4-30 6-30"
            fill="none"
            stroke={sand}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      ))}
    </>
  ),
  owlnut: (
    <>
      <path d="M12 34C12 54 22 70 32 70C42 70 52 54 52 34Z" fill={clay} />
      <path d="M12 34C12 54 22 70 30 69.8C22 62 20 46 22 34Z" fill="#d6a588" />
      <path
        d="M7 34C7 22 16 15 21 9C24 14 28 15 32 15C36 15 40 14 43 9C48 15 57 22 57 34C48 40 16 40 7 34Z"
        fill={rust}
      />
      <path
        d="M7 34C7 22 16 15 21 9C23 13 26 14.5 29 15C19 20 15 27 16 37C12 36.5 9 35.5 7 34Z"
        fill="#a86c53"
      />
      <circle cx="24" cy="29" r="6.5" fill={bone} />
      <circle cx="40" cy="29" r="6.5" fill={bone} />
      <circle cx="25" cy="29.5" r="2.8" fill={dusk} />
      <circle cx="39" cy="29.5" r="2.8" fill={dusk} />
      <path d="M29.5 34L32 39L34.5 34Z" fill={sand} />
    </>
  ),
  hushpod: (
    <>
      <path
        d="M46 5C40 10 38 14 37 20"
        fill="none"
        stroke={deep}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path d="M38 17C54 28 54 54 26 70C16 56 16 30 38 17Z" fill={deep} />
      <path d="M38 17C16 30 16 56 26 70C22 54 26 34 38 17Z" fill={sage} />
      <path d="M38 22C46 32 44 50 28 64C26 50 28 34 38 22Z" fill={dusk} />
      {[
        [36.5, 33, 4.8],
        [34.5, 44, 5],
        [30.8, 54, 4.2],
      ].map(([x, y, r]) => (
        <g key={y}>
          <circle cx={x} cy={y} r={r} fill={bone} />
          <path
            d={`M${x + r * 0.2} ${y + r}A${r} ${r} 0 0 0 ${x + r} ${y - r * 0.2}Q${x + r * 0.5} ${y + r * 0.5} ${x + r * 0.2} ${y + r}`}
            fill={sand}
          />
        </g>
      ))}
    </>
  ),
};

export const Drawing = ({ id }: { id: string }) => (
  <svg viewBox="0 0 64 72" aria-hidden="true">
    {art[id]}
  </svg>
);

/** One small mark each, so nobody has to tell them apart by colour alone. */
export function Mark({ of }: { of: 0 | 1 | 2 }) {
  const shape = [
    "M1 11C1 5 5 1 11 1C11 7 7 11 1 11Z",
    "M6 .8A5.2 5.2 0 1 1 6 11.2A5.2 5.2 0 1 1 6 .8Z",
    "M6 .4C8 3.6 10.4 5.2 10.4 7.6A4.4 4.4 0 0 1 1.6 7.6C1.6 5.2 4 3.6 6 .4Z",
  ][of];
  return (
    <svg viewBox="0 0 12 12" data-mark={of} aria-hidden="true">
      <path d={shape} />
    </svg>
  );
}
