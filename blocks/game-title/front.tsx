/* What stands in front of the stage: the logo, the cut edges of the wings, the curtain. */
import type { CSSProperties } from "react";
import s from "./game-title.module.css";

const glyph = {
  O: "M46-102C78-104 96-82 94-48C92-14 72 3 44 2C14 1-2-20 0-52C2-84 18-100 46-102Z",
  D: "M3-97L46-101C82-100 96-78 94-48C92-16 72 2 38 1L1 2ZM35-69V-31C53-29 61-37 61-50C61-64 53-71 35-69Z",
  S: "M86-73L58-68C54-77 36-79 35-71C34-61 90-66 90-31C90-3 63 5 42 4C18 3 1-8-1-31L29-36C33-23 57-21 57-30C57-41 2-33 4-70C5-93 24-103 46-103C67-103 84-93 86-73Z",
  K: "M2-100L35-102V-68L57-102L96-97L67-55L100 2L60 3L42-26L35-17V0L4 2Z",
  E: "M3-99L79-103L81-73L36-72V-63L71-65L70-37L36-36V-28L83-30L80 3L2 0Z",
  R: "M3-99L50-103C79-103 92-88 90-66C89-50 80-41 71-37L97 0L58 3L39-31H35V0L2 2ZM35-76V-57C49-56 58-57 58-67C58-77 49-78 35-76Z",
  Y: "M-2-100L37-102L51-65L65-104L103-98L67-35L68 2L33 0L34-34Z",
};

const letters: { d: string; at: string }[] = [
  { d: glyph.O, at: "translate(2 212) rotate(-2) scale(2.06)" },
  { d: glyph.D, at: "translate(206 206) rotate(1.4) scale(1.98)" },
  { d: glyph.D, at: "translate(402 214) rotate(-1.2) scale(2.04)" },
  { d: glyph.S, at: "translate(3 330) rotate(1.5)" },
  { d: glyph.K, at: "translate(98 332) rotate(-1.5)" },
  { d: glyph.E, at: "translate(205 330) rotate(1)" },
  { d: glyph.R, at: "translate(297 333) rotate(-1)" },
  { d: glyph.R, at: "translate(400 330) rotate(1.8)" },
  { d: glyph.Y, at: "translate(501 334) rotate(-1.4)" },
];

/** The name, cut from two sheets of paper. The first letter is the lamp. */
export function Logo() {
  return (
    <svg className={s.logo} viewBox="-16 -14 636 376" role="img" aria-label="Oddskerry">
      <g className={s.logoBack}>
        {letters.map(({ d, at }) => (
          <path key={at} d={d} transform={at} vectorEffect="non-scaling-stroke" />
        ))}
      </g>
      <g className={s.logoFront}>
        {letters.map(({ d, at }) => (
          <path key={at} d={d} transform={at} />
        ))}
        <g className={s.logoLamp} transform="translate(100 109)">
          <circle r="46" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <path key={a} d="M-7-24L0-43L7-24Z" transform={`rotate(${a})`} />
          ))}
          <circle r="17" />
        </g>
      </g>
    </svg>
  );
}

const near =
  "M-60 0H150C156 60 118 92 84 96C126 118 128 176 86 196C50 214 44 262 78 292C116 326 98 380 62 398C30 414 26 456 52 484C86 520 74 574 44 594C20 612 18 650 42 676C78 714 70 770 38 794C66 806 118 834 128 900C134 940 132 970 132 1000H-60Z";

/** The cut edge of a wing, twice, so that the front has a thickness of its own. */
export function Edge({ side }: { side: "left" | "right" }) {
  return (
    <div className={`${s.edge} ${side === "left" ? s.edgeLeft : s.edgeRight}`} aria-hidden="true">
      <svg
        viewBox="0 0 170 1000"
        className={s.edgeFar}
        aria-hidden="true"
        preserveAspectRatio="xMinYMin slice"
      >
        <path d={near} />
      </svg>
      <svg
        viewBox="0 0 170 1000"
        className={s.edgeNear}
        aria-hidden="true"
        preserveAspectRatio="xMinYMin slice"
      >
        <path d={near} />
      </svg>
    </div>
  );
}

/** Scallops along the top and shells for the footlights. */
export function Board() {
  return (
    <>
      <svg className={s.valance} aria-hidden="true">
        <defs>
          <pattern id="gt-scallop" width="112" height="90" patternUnits="userSpaceOnUse" x="-20">
            <path className={s.scallopFar} d="M0 0H112V34C112 66 88 82 56 82S0 66 0 34Z" />
            <path className={s.scallop} d="M0 0H112V18C110 48 86 62 56 62S2 48 0 18Z" />
            <circle className={s.scallopDot} cx="56" cy="38" r="5" />
          </pattern>
        </defs>
        <rect width="100%" height="90" fill="url(#gt-scallop)" />
      </svg>
      <svg className={s.lights} aria-hidden="true">
        <defs>
          <pattern id="gt-shell" width="96" height="40" patternUnits="userSpaceOnUse" x="-6">
            <path className={s.hood} d="M14 40A34 34 0 0 1 82 40Z" />
            <path className={s.shell} d="M24 40A24 24 0 0 1 72 40Z" />
          </pattern>
        </defs>
        <rect width="100%" height="40" fill="url(#gt-shell)" />
      </svg>
    </>
  );
}

const pleats = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

/** Twelve pleats that follow each other, so the hem swings as the curtain moves. */
export function Curtain({ drop }: { drop: "up" | "low" | "down" }) {
  return (
    <div className={s.curtain} data-drop={drop} aria-hidden="true">
      {pleats.map((i) => (
        <span key={i} style={{ "--i": Math.abs(i - 5.5) } as CSSProperties} />
      ))}
    </div>
  );
}
