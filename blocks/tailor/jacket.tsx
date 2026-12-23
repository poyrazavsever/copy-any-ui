import type { Choice, Lapel } from "./data";
import s from "./tailor.module.css";

/**
 * The jacket, drawn by hand in a 600 x 780 box. Only the viewer's right half is drawn; the left half
 * is its mirror and goes underneath, because a man's jacket closes left over right.
 */
const SLEEVE =
  "M482 146C516 158 532 200 538 262C550 360 558 480 554 668C536 680 512 682 492 676C487 560 480 420 464 306C455 250 466 190 482 146Z";

const CUT: Record<
  Lapel,
  { body: string; collar: string; lapel: string; hole: string; at: number[][] }
> = {
  notch: {
    body: "M352 92L482 146C466 190 455 250 464 306C454 380 440 420 444 470C450 550 472 620 476 712C430 728 384 736 346 738C318 737 302 712 296 660L288 462Z",
    collar: "M352 92L374 95C394 118 410 138 426 160L402 187L336 177Z",
    lapel: "M336 177L402 187L441 178C428 284 358 396 288 462Z",
    hole: "M424 194L407 200",
    at: [
      [307, 478],
      [309, 562],
    ],
  },
  peak: {
    body: "M352 92L482 146C466 190 455 250 464 306C454 380 440 420 444 470C450 550 472 620 476 712C400 734 320 744 236 743L236 452Z",
    collar: "M352 92L374 95C392 116 404 138 413 160L397 183L325 171Z",
    lapel: "M325 171L397 183L456 143C444 258 342 380 236 452Z",
    hole: "M434 172L416 184",
    at: [
      [258, 478],
      [258, 566],
      [366, 478],
      [366, 566],
      [392, 392],
      [208, 392],
    ],
  },
  shawl: {
    body: "M352 92L482 146C466 190 455 250 464 306C454 380 440 420 444 470C450 550 472 620 476 712C430 728 384 736 346 738C318 737 302 716 296 668L288 502Z",
    collar: "",
    lapel: "M352 92L374 95C420 154 434 236 396 334C370 402 330 458 288 502Z",
    hole: "",
    at: [[306, 520]],
  },
};

const POCKET = {
  flap: "M364 562L440 553C443 570 444 582 443 591C418 598 392 602 368 603C364 590 363 576 364 562Z",
  jetted: "M364 562L440 553L441 561L365 570Z",
  patch: "M358 540L441 531L447 632C447 650 437 656 425 657L380 661C366 662 358 654 358 642Z",
};

const MIRROR = "translate(600 0) scale(-1 1)";

function Pattern({ id, cloth, turn }: { id: string; cloth: string; turn: number }) {
  return (
    <pattern
      id={id}
      width="250"
      height="250"
      patternUnits="userSpaceOnUse"
      patternTransform={`rotate(${turn})`}
    >
      <image href={`/blocks/tailor/cloth-${cloth}.webp`} width="250.5" height="250.5" />
    </pattern>
  );
}

function Piece({ d, fill, shade }: { d: string; fill: string; shade?: string }) {
  return (
    <>
      <path className={s.cloth} d={d} fill={fill} />
      {shade ? <path className={s.cloth} d={d} fill={shade} /> : null}
      <path className={s.line} d={d} pathLength={1} />
    </>
  );
}

export function Jacket({ choice, uid, dark }: { choice: Choice; uid: string; dark: boolean }) {
  const cut = CUT[choice.lapel];
  const u = (k: string) => `url(#${uid}${k})`;
  const satin = choice.lapel === "shawl";

  const half = (side: "l" | "r") => (
    <>
      <Piece d={SLEEVE} fill={u("sleeve")} shade={u("shadeSleeve")} />
      <Piece d={cut.body} fill={u("body")} shade={u("shadeBody")} />
      <path className={s.seam} d="M398 336C392 400 390 470 396 552" pathLength={1} />
      <g filter={choice.pockets === "jetted" ? undefined : u("lift")}>
        <Piece d={POCKET[choice.pockets]} fill={u("body")} shade={u("shadeFlat")} />
      </g>
      {side === "r" ? (
        <Piece d="M404 298L450 288L452 304L406 314Z" fill={u("body")} shade={u("shadeFlat")} />
      ) : null}
      <g filter={u("lift")}>
        <Piece
          d={cut.lapel}
          fill={satin ? u("satin") : u("lapel")}
          shade={satin ? undefined : u("shadeLapel")}
        />
      </g>
      {cut.collar ? <Piece d={cut.collar} fill={u("collar")} shade={u("shadeLapel")} /> : null}
      {cut.hole && side === "r" ? (
        <path className={s.seam} d={cut.hole} pathLength={1} strokeWidth="2.4" />
      ) : null}
    </>
  );

  return (
    <svg
      className={s.jacket}
      data-dark={dark || undefined}
      viewBox="30 50 540 710"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <Pattern id={`${uid}body`} cloth={choice.cloth} turn={0} />
        <Pattern id={`${uid}sleeve`} cloth={choice.cloth} turn={-3} />
        <Pattern id={`${uid}lapel`} cloth={choice.cloth} turn={14} />
        <Pattern id={`${uid}collar`} cloth={choice.cloth} turn={-38} />
        <linearGradient
          id={`${uid}shadeBody`}
          x1="236"
          x2="478"
          y1="0"
          y2="0"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="var(--shade)" stopOpacity="0.16" />
          <stop offset="0.35" stopColor="var(--shine)" stopOpacity="0.1" />
          <stop offset="0.7" stopColor="var(--shade)" stopOpacity="0.08" />
          <stop offset="1" stopColor="var(--shade)" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient
          id={`${uid}shadeSleeve`}
          x1="462"
          x2="556"
          y1="0"
          y2="8"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="var(--shade)" stopOpacity="0.5" />
          <stop offset="0.5" stopColor="var(--shine)" stopOpacity="0.08" />
          <stop offset="1" stopColor="var(--shade)" stopOpacity="0.42" />
        </linearGradient>
        <linearGradient id={`${uid}shadeLapel`} x1="0" x2="1" y1="0" y2="0.3">
          <stop offset="0" stopColor="var(--shade)" stopOpacity="0.32" />
          <stop offset="0.35" stopColor="var(--shine)" stopOpacity="0.16" />
          <stop offset="1" stopColor="var(--shine)" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${uid}shadeFlat`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="var(--shine)" stopOpacity="0.1" />
          <stop offset="1" stopColor="var(--shade)" stopOpacity="0.16" />
        </linearGradient>
        <linearGradient id={`${uid}satin`} x1="0" x2="1" y1="0" y2="0.6">
          <stop offset="0" stopColor="var(--satin-low)" />
          <stop offset="0.4" stopColor="var(--satin-high)" />
          <stop offset="0.62" stopColor="var(--satin-low)" />
          <stop offset="1" stopColor="var(--satin-mid)" />
        </linearGradient>
        <linearGradient id={`${uid}inside`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="var(--shade)" stopOpacity="0.6" />
          <stop offset="0.45" stopColor="var(--shine)" stopOpacity="0.16" />
          <stop offset="0.6" stopColor="var(--shade)" stopOpacity="0.1" />
          <stop offset="1" stopColor="var(--shade)" stopOpacity="0.6" />
        </linearGradient>
        <pattern id={`${uid}lining`} width="22" height="30" patternUnits="userSpaceOnUse">
          <rect width="22" height="30" fill={`var(--lining-${choice.lining})`} />
          <path
            d="M11 2C17 8 17 13 11 17C5 13 5 8 11 2ZM0 17C6 23 6 28 0 32M22 17C16 23 16 28 22 32"
            fill="var(--shine)"
            fillOpacity="0.14"
          />
        </pattern>
        <radialGradient id={`${uid}button`} cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor={`var(--${choice.buttons}-high)`} />
          <stop offset="0.55" stopColor={`var(--${choice.buttons}-mid)`} />
          <stop offset="1" stopColor={`var(--${choice.buttons}-low)`} />
        </radialGradient>
        <filter id={`${uid}lift`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow
            dx="0"
            dy="3"
            stdDeviation="4"
            floodColor="var(--shade)"
            floodOpacity="0.45"
          />
        </filter>
      </defs>

      <path
        className={s.cloth}
        d="M246 88C275 108 325 108 354 88L330 510L270 510Z"
        fill={u("lining")}
      />
      <path
        className={s.cloth}
        d="M246 88C275 108 325 108 354 88L330 510L270 510Z"
        fill={u("inside")}
      />
      <path className={s.seam} d="M300 104V420" pathLength={1} />
      <Piece
        d="M242 96C258 60 342 60 358 96C332 114 268 114 242 96Z"
        fill={u("body")}
        shade={u("inside")}
      />
      <g className={s.cloth}>
        <rect x="277" y="122" width="46" height="22" fill="var(--page-bg)" />
        <path d="M284 133H316" stroke="var(--page-accent)" strokeWidth="2" />
      </g>

      <g transform={MIRROR}>{half("l")}</g>
      <g>{half("r")}</g>

      {cut.at.map(([x, y], i) => (
        <g
          key={`${choice.buttons}${x}${y}`}
          className={s.button}
          style={{ animationDelay: `${520 + i * 60}ms` }}
        >
          <circle
            cx={x}
            cy={y}
            r="10.5"
            fill={u("button")}
            stroke="var(--shade)"
            strokeOpacity="0.55"
          />
          <circle cx={x} cy={y} r="7" fill="none" stroke="var(--shade)" strokeOpacity="0.3" />
          {[-2.4, 2.4].map((a) =>
            [-2.4, 2.4].map((b) => (
              <circle
                key={`${a}${b}`}
                cx={x + a}
                cy={y + b}
                r="1.15"
                fill="var(--shade)"
                fillOpacity="0.8"
              />
            )),
          )}
        </g>
      ))}
    </svg>
  );
}
