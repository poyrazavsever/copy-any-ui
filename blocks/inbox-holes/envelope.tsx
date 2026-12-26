import type { CSSProperties } from "react";
import s from "./inbox-holes.module.css";
import type { Letter, StampName } from "./post";

const art: Record<StampName, { ground: string; draw: React.ReactNode }> = {
  sun: {
    ground: "#f7c9b4",
    draw: (
      <>
        <circle cx="20" cy="21" r="9" fill="#d8432b" />
        <path d="M4 33c6-7 12-7 17-2 5-4 10-3 15 2v11H4z" fill="#7c1f30" />
      </>
    ),
  },
  leaf: {
    ground: "#cfe5cd",
    draw: (
      <>
        <path d="M20 42V10" stroke="#1f5c43" strokeWidth="2" />
        <path
          d="M20 16c-6 0-10-3-11-9 7 0 11 3 11 9zm0 0c6 0 10-3 11-9-7 0-11 3-11 9zm0 11C13 27 8 23 7 16c8 0 13 4 13 11zm0 0c7 0 12-4 13-11-8 0-13 4-13 11zm0 11C13 38 8 34 7 27c8 0 13 4 13 11zm0 0c7 0 12-4 13-11-8 0-13 4-13 11z"
          fill="#1f5c43"
        />
      </>
    ),
  },
  pot: {
    ground: "#fbe3a4",
    draw: (
      <>
        <path d="M10 22h19c2 11-2 18-9.5 18S8 33 10 22z" fill="#2c4a7d" />
        <path
          d="M29 25c7-2 8 9-1 9M10 26 4 21"
          fill="none"
          stroke="#2c4a7d"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path d="M12 19.500h15" stroke="#2c4a7d" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="19.5" cy="15.5" r="2.2" fill="#2c4a7d" />
      </>
    ),
  },
  fish: {
    ground: "#c6dcf0",
    draw: (
      <>
        <path d="M5 25c6-9 17-9 23-1l7-6v15l-7-6c-6 8-17 7-23-2z" fill="#1d5a7a" />
        <circle cx="12.5" cy="23.5" r="1.6" fill="#c6dcf0" />
        <path
          d="M5 40c4-3 7-3 10 0s6 3 10 0 7-3 10 0"
          fill="none"
          stroke="#1d5a7a"
          strokeWidth="2"
        />
      </>
    ),
  },
  kite: {
    ground: "#ecd3e2",
    draw: (
      <>
        <path d="m23 6 9 13-13 12-8-15z" fill="#d8432b" />
        <path d="m23 6-4 25 13-12z" fill="#7c1f30" />
        <path
          d="M19 31c-6 2 2 6-4 8s-1 4-5 5"
          fill="none"
          stroke="#7c1f30"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </>
    ),
  },
};

export function Stamp({ name, className }: { name: StampName; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 48" aria-hidden="true">
      {/* A dotted white line round the edge makes the perforation. */}
      <rect
        x="1.5"
        y="1.5"
        width="37"
        height="45"
        fill="#fff"
        stroke="#fff"
        strokeWidth="3"
        strokeDasharray="0 3.727"
        strokeLinecap="round"
      />
      <rect x="4" y="4" width="32" height="40" fill={art[name].ground} />
      {art[name].draw}
    </svg>
  );
}

/** Both sides of an envelope. All measures are in em, so one font size scales it. */
export function Envelope({ letter, style }: { letter: Letter; style?: CSSProperties }) {
  return (
    <span className={s.envelope} data-paper={letter.paper} style={style}>
      <span className={s.front}>
        <span className={s.from}>{letter.from}</span>
        <span className={s.subject}>{letter.subject}</span>
        <Stamp name={letter.stamp} className={s.stamp} />
        <svg className={s.mark} viewBox="0 0 92 44" aria-hidden="true">
          <circle cx="22" cy="22" r="20" />
          <text x="22" y="25.6">
            {letter.time}
          </text>
          <path d="M44 12c6-4 10 4 16 0s10 4 16 0 9 3 14 0M45 22c6-4 9 4 15 0s10 4 16 0 9 3 14 0M44 32c6-4 10 4 16 0s10 4 16 0 9 3 14 0" />
        </svg>
      </span>
      <span className={s.reverse}>
        <svg viewBox="0 0 160 100" preserveAspectRatio="none" aria-hidden="true">
          <path className={s.seam} d="M0 100 66 47M160 100 94 47" />
          <path className={s.flap} d="M0 0h160L86 57c-4 3-8 3-12 0z" />
        </svg>
      </span>
    </span>
  );
}
