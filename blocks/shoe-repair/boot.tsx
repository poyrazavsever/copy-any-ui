"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import type { Part, Picks } from "./jobs";
import s from "./shoe-repair.module.css";

/* Both views share one x axis: every part of the sole lies exactly under the same part of the boot. */
const EDGE = "M60 324C96 350 150 353 210 353C330 353 400 315 500 307H658";
const OUTLINE =
  "M58 496C58 436 120 402 215 400C300 398 370 450 450 449C500 448 540 432 590 432C640 434 660 464 660 503C660 544 640 573 590 575C540 577 500 566 440 568C370 572 300 604 220 604C120 604 58 560 58 496Z";
const UPPER =
  "M68 308C58 262 108 238 170 229C250 218 330 200 384 152C408 128 424 84 428 34C480 46 556 46 606 30C602 92 612 150 638 200C658 238 662 268 656 298L500 298C400 306 330 344 210 344C150 344 96 341 68 308Z";
const ZIP = "M522 43C516 110 504 170 494 262";

const FILL: Record<string, string> = {
  worn: "#b28a69",
  rubber: "#25262e",
  leather: "#cf9156",
  lug: "#25262e",
};

type SlotProps = {
  now: string;
  kind: "tap" | "press" | "sew" | "pull";
  /** The part that was on before the page opened. */
  first?: string;
  /** The middle of the part in the drawing, for parts that are pressed on. */
  at?: string;
  onStart?: () => void;
  children: (material: string) => ReactNode;
};

/** Draws the old part falling away and the new one arriving, each time `now` changes. */
function Slot({ now, kind, first, at, onStart, children }: SlotProps) {
  const [state, setState] = useState({ now, old: first ?? null, turn: 0 });
  if (state.now !== now) setState({ now, old: state.now, turn: state.turn + 1 });
  const { old, turn } = state;
  const wait = turn === 0 ? s.wait : "";
  const arrive = state.now === "worn" ? s.back : s[kind];
  return (
    <>
      {old !== null && (
        <g key={`old-${turn}`} className={`${kind === "tap" ? s.drop : s.fade} ${wait}`}>
          {children(old)}
        </g>
      )}
      <g
        key={`new-${turn}`}
        className={old === null ? undefined : `${arrive} ${wait}`}
        style={{ transformOrigin: at }}
        onAnimationStart={state.now === "worn" ? undefined : onStart}
      >
        {children(state.now)}
      </g>
    </>
  );
}

function HeelSide({ m }: { m: string }) {
  if (m === "worn")
    return (
      <g>
        <path d="M505 314H656L655 334L580 360H520Q516 336 505 314Z" fill="#8d6448" />
        <path d="M510 329H655M515 344H626" stroke="#6f4c36" strokeWidth="2" fill="none" />
      </g>
    );
  const shape = "M505 314H656L652 360H520Q516 336 505 314Z";
  if (m === "leather")
    return (
      <g>
        <path d={shape} fill={FILL.leather} />
        <path d="M510 326H655M514 338H654" stroke="#a36a38" strokeWidth="2" />
        <path d="M517 349H653L652 360H520Z" fill="#a36a38" />
        <path d="M600 349H653L652 360H610Z" fill="#25262e" />
      </g>
    );
  return (
    <g>
      <path d={shape} fill="#25262e" />
      <path d="M511 329H655" stroke="#5a5d6b" strokeWidth="2" />
      {m === "lug" && (
        <path
          d="M536 350h13v11h-13zM566 350h13v11h-13zM596 350h13v11h-13zM626 350h13v11h-13z"
          className={s.stageFill}
        />
      )}
    </g>
  );
}

function SoleSide({ m }: { m: string }) {
  return (
    <g fill="none">
      <path d={EDGE} stroke={FILL[m]} strokeWidth={m === "worn" ? 11 : 14} />
      {m === "lug" && (
        <path
          d={EDGE.replace("H658", "")}
          transform="translate(0 5)"
          className={s.stageStroke}
          strokeWidth="6"
          strokeDasharray="10 16"
        />
      )}
    </g>
  );
}

function SoleBelow({ m, y }: { m: string; y: "fore" | "waist" | "heel" }) {
  return (
    <g>
      <path d={OUTLINE} fill={FILL[m]} />
      {m === "lug" && <path d={OUTLINE} fill="url(#sr-lugs)" />}
      {m === "rubber" && <path d={OUTLINE} fill="url(#sr-ribs)" />}
      {m === "worn" && y === "fore" && (
        <g>
          <path
            d="M118 494C122 448 176 430 232 436C290 442 318 470 312 506C306 546 256 566 204 562C152 558 114 532 118 494Z"
            fill="#c7a283"
          />
          <path
            d="M176 496C182 474 214 466 240 474C264 482 266 508 248 522C226 536 170 526 176 496Z"
            fill="#5c3b2c"
          />
        </g>
      )}
      {m === "worn" && y === "heel" && (
        <path d="M598 575C640 572 660 544 660 503C634 520 604 546 598 575Z" fill="#8d6448" />
      )}
      {m !== "worn" && y === "heel" && (
        <g fill={m === "leather" ? "#8a5527" : "#8f93a3"}>
          <circle cx="536" cy="462" r="4" />
          <circle cx="576" cy="455" r="4" />
          <circle cx="616" cy="464" r="4" />
          <circle cx="637" cy="503" r="4" />
          <circle cx="616" cy="542" r="4" />
          <circle cx="576" cy="552" r="4" />
          <circle cx="536" cy="546" r="4" />
        </g>
      )}
    </g>
  );
}

const THREAD: Record<string, string> = { linen: "#ffe9bf", poly: "#ffffff" };

function Thread({ m, d, shift }: { m: string; d: string; shift: string }) {
  return (
    <path
      d={d}
      transform={shift}
      fill="none"
      stroke={THREAD[m] ?? "#d8bfae"}
      strokeWidth="3"
      strokeDasharray={m === "worn" ? "9 7 9 7 9 46 9 7 9 78" : "9 6"}
    />
  );
}

function Zip({ m }: { m: string }) {
  if (m === "worn")
    return (
      <g fill="none">
        <path d={ZIP} stroke="#3a0912" strokeWidth="24" />
        <path d="M508 41C500 100 512 150 502 196C526 150 542 100 538 41Z" className={s.stageFill} />
        <path
          d="M508 41C500 100 512 150 502 196M538 41C542 100 526 150 502 196"
          stroke="#e8edf2"
          strokeWidth="6"
          strokeDasharray="3 3"
        />
        <path d="M502 196L494 262" stroke="#e8edf2" strokeWidth="8" strokeDasharray="3 3" />
        <path d="M493 190h18l-3 20h-12z" fill="#e8edf2" />
      </g>
    );
  return (
    <g fill="none">
      <path d={ZIP} stroke="#3a0912" strokeWidth="24" />
      <path
        d={ZIP}
        stroke={m === "metal" ? "#f3f6f9" : "#8fb4d2"}
        strokeWidth={m === "metal" ? 10 : 7}
        strokeDasharray={m === "metal" ? "4 3" : "2 1.5"}
      />
      <g className={s.slider}>
        <path d="M511 50h20l-3 20h-14z" fill="#f3f6f9" />
        <path d="M520 68l-1 24" stroke="#f3f6f9" strokeWidth="7" strokeLinecap="round" />
      </g>
    </g>
  );
}

const HEEL_BELOW =
  "M512 443C540 434 565 432 590 432C640 434 660 464 660 503C660 544 640 573 590 575C560 576 535 573 512 570Q498 503 512 443Z";

/** The white line around the part that is being chosen. */
const MARK: Record<Part, string> = {
  heel: `M501 311H660L656 364H517Q512 336 501 311Z${HEEL_BELOW}`,
  half: "M375 420C330 405 270 399 215 400C120 402 58 436 58 496C58 560 120 604 220 604C280 604 330 590 371 579Q362 500 375 420Z",
  full: OUTLINE,
  stitch: "",
  zip: "M509 41C503 110 491 170 481 270H507C517 170 529 110 535 41Z",
};

type BootProps = { part: Part; picks: Picks; onPick: (part: Part) => void };

export function Boot({ part, picks, onPick }: BootProps) {
  const svg = useRef<SVGSVGElement>(null);
  const body = useRef<SVGGElement>(null);

  /* The named buttons do the same for keyboards and screen readers. */
  useEffect(() => {
    const node = svg.current;
    if (!node) return;
    const click = (event: MouseEvent) => {
      const hit = (event.target as Element).closest<SVGElement>("[data-part]");
      if (hit) onPick(hit.dataset.part as Part);
    };
    node.addEventListener("click", click);
    return () => node.removeEventListener("click", click);
  }, [onPick]);

  /** The boot jumps a little with each of the two knocks. */
  const jolt = () => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    body.current?.animate(
      [
        { transform: "translateY(0)", offset: 0 },
        { transform: "translateY(0)", offset: 0.6 },
        { transform: "translateY(-6px)", offset: 0.65 },
        { transform: "translateY(0)", offset: 0.73 },
        { transform: "translateY(0)", offset: 0.82 },
        { transform: "translateY(-4px)", offset: 0.87 },
        { transform: "translateY(0)", offset: 1 },
      ],
      { duration: 1150, easing: "linear" },
    );
  };

  const heel = picks.heel ?? picks.full ?? "worn";
  const fore = picks.half ?? picks.full ?? "worn";
  const waist = picks.full ?? "worn";
  const stitch = picks.stitch ?? "worn";
  const zip = picks.zip ?? "worn";

  return (
    <svg
      ref={svg}
      viewBox="0 0 780 756"
      className={s.boot}
      role="img"
      aria-label="An ankle boot from the side, and its sole from below"
    >
      <defs>
        <pattern id="sr-ribs" width="9" height="9" patternUnits="userSpaceOnUse">
          <path d="M0 0V9" stroke="#3f414d" strokeWidth="3" />
        </pattern>
        <pattern id="sr-lugs" width="42" height="42" patternUnits="userSpaceOnUse">
          <path d="M5 6h13l8 9-8 9H5l8-9zM26 27h13l8 9-8 9H26l8-9z" fill="#565968" />
        </pattern>
        <clipPath id="sr-side-fore">
          <path d="M0 200H372V400H0Z" />
        </clipPath>
        <clipPath id="sr-side-waist">
          <path d="M371 200H700V400H371Z" />
        </clipPath>
        <clipPath id="sr-shape">
          <path d={OUTLINE} />
        </clipPath>
        <clipPath id="sr-fore">
          <path d="M0 380H378Q360 500 372 620H0Z" />
        </clipPath>
        <clipPath id="sr-heel">
          <path d="M514 400Q496 503 514 600H700V400Z" />
        </clipPath>
      </defs>

      <g className={s.rulers}>
        <path d="M58 344V724M660 316V724M505 366V430M505 570V666M372 604V666" />
        <path d="M58 656H372M505 656H660M58 714H660" />
        <path d="M64 176V308M534 84H702" />
      </g>

      <g ref={body}>
        <path d={UPPER} fill="#80172a" />
        <path
          d="M606 30C602 92 612 150 638 200C658 238 662 268 656 298H560C590 240 588 120 570 40Z"
          fill="#671021"
        />
        <path
          d="M100 268C128 248 200 244 262 230"
          stroke="#b84a5b"
          strokeWidth="9"
          strokeLinecap="round"
          fill="none"
        />
        <path d="M428 34C480 46 556 46 606 30L605 46C556 61 480 61 426 50Z" fill="#4d0a17" />
        <path d="M250 340C290 290 340 250 398 138" stroke="#4d0a17" strokeWidth="3" fill="none" />
        <g data-part="zip">
          <Slot now={zip} kind="pull">
            {(m) => <Zip m={m} />}
          </Slot>
        </g>
        <g data-part="stitch">
          <path
            d={EDGE}
            transform="translate(0 -12)"
            stroke="#3f1c17"
            strokeWidth="15"
            fill="none"
          />
          <Slot now={stitch} kind="sew">
            {(m) => <Thread m={m} d={EDGE} shift="translate(0 -12)" />}
          </Slot>
        </g>
        <g data-part="full">
          <Slot now={waist} kind="tap">
            {(m) => (
              <g clipPath="url(#sr-side-waist)">
                <SoleSide m={m} />
              </g>
            )}
          </Slot>
        </g>
        <g data-part="half">
          <Slot now={fore} kind="tap" onStart={jolt}>
            {(m) => (
              <g clipPath="url(#sr-side-fore)">
                <SoleSide m={m} />
              </g>
            )}
          </Slot>
        </g>
        <g data-part="heel">
          <Slot now={heel} kind="tap" first="worn" onStart={jolt}>
            {(m) => <HeelSide m={m} />}
          </Slot>
        </g>
      </g>

      <g data-part="full">
        <path d={OUTLINE} fill="#3f1c17" stroke="#3f1c17" strokeWidth="10" />
        <Slot now={waist} kind="press" at="360px 502px">
          {(m) => <SoleBelow m={m} y="waist" />}
        </Slot>
      </g>
      <g data-part="half">
        <Slot now={fore} kind="press" at="215px 502px">
          {(m) => (
            <g clipPath="url(#sr-fore)">
              <SoleBelow m={m} y="fore" />
            </g>
          )}
        </Slot>
      </g>
      {!picks.full && (
        <path d="M378 380Q360 500 372 620" className={s.join} clipPath="url(#sr-shape)" />
      )}
      <g data-part="stitch">
        <Slot now={stitch} kind="sew">
          {(m) => <Thread m={m} d={OUTLINE} shift="translate(25.1 65.3) scale(.93 .87)" />}
        </Slot>
      </g>
      <g data-part="heel">
        <Slot now={heel} kind="press" first="worn" at="585px 503px">
          {(m) => (
            <g clipPath="url(#sr-heel)">
              <path d={OUTLINE} fill="#3f1c17" />
              <g transform="translate(23 20) scale(.96)">
                <SoleBelow m={m} y="heel" />
              </g>
            </g>
          )}
        </Slot>
      </g>
      <path d={MARK[part]} className={s.mark} />
    </svg>
  );
}
