import s from "./contact-mail.module.css";

/** A run of straight paper and half-round bites, all along one side. */
const side = (count: number, dx: number, dy: number) =>
  `${`l${dx * 2.1} ${dy * 2.1}a2.9 2.9 0 0 0 ${dx * 5.8} ${dy * 5.8}l${dx * 2.1} ${dy * 2.1}`.repeat(count)}`;
const PAPER = `M1 2${side(7, 1, 0)}${side(8, 0, 1)}${side(7, -1, 0)}${side(8, 0, -1)}Z`;

/** The house stamp: a book under a big sun. */
export function Stamp() {
  return (
    <svg viewBox="0 0 72 84" className={s.stamp} aria-hidden="true">
      <path d={PAPER} fill="#fbf3e2" />
      <g>
        <rect x="7" y="7" width="58" height="70" fill="#e4573d" />
        <circle cx="36" cy="37" r="17" fill="#ffc857" />
        <path d="M7 51c10-5 20-5 29 2 9-7 19-7 29-2v26H7Z" fill="#4a1734" />
        <path
          d="M11 54c9-3.600 17-3 24.200 2.400V71C27 66.500 19 66.200 11 68.600Z"
          fill="#fbf3e2"
        />
        <path
          d="M61 54c-9-3.600-17-3-24.200 2.400V71C45 66.500 53 66.200 61 68.600Z"
          fill="#f1dfc2"
        />
        <path
          d="M15 58.600c6-1.600 11-1 16 1.600M15 62.800c6-1.600 11-1 16 1.600M57 58.600c-6-1.600-11-1-16 1.600M57 62.800c-6-1.600-11-1-16 1.600"
          fill="none"
          stroke="#4a1734"
          strokeWidth="1"
          opacity=".55"
        />
        <text x="12" y="19" fill="#fbf3e2" fontSize="10" fontWeight="700">
          85
        </text>
      </g>
    </svg>
  );
}

/** The postmark, with the day it was sent. */
export function Postmark({ day, year }: { day: string; year: string }) {
  return (
    <svg viewBox="0 0 170 84" aria-hidden="true">
      <defs>
        <path id="mail-round" d="M42 42m-27.500 0a27.500 27.500 0 1 1 55 0" />
        <path id="mail-under" d="M42 42m-33.500 0a33.500 33.500 0 0 0 67 0" />
      </defs>
      <g fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="42" cy="42" r="39" />
        <circle cx="42" cy="42" r="22.500" strokeWidth="1.400" />
        <path d="M80 22c12-7 22 7 34 0s22 7 34 0 14 2 20 0M83 35c12-7 20 7 31 0s22 7 34 0 14 2 20 0M83 49c12-7 20 7 31 0s22 7 34 0 14 2 20 0M80 62c12-7 22 7 34 0s22 7 34 0 14 2 20 0" />
      </g>
      <g fill="currentColor" fontWeight="700" textAnchor="middle">
        <text fontSize="10.500" letterSpacing="2">
          <textPath href="#mail-round" startOffset="50%">
            WHITBY
          </textPath>
        </text>
        <text fontSize="8.500" letterSpacing="1.600">
          <textPath href="#mail-under" startOffset="50%">
            BY HAND
          </textPath>
        </text>
        <text x="42" y="41.500" fontSize="12.500">
          {day}
        </text>
        <text x="42" y="53.500" fontSize="10.500">
          {year}
        </text>
      </g>
    </svg>
  );
}
