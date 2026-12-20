"use client";

import { Box } from "lucide-react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { ActionButton, at, type Page } from "./parts";

/*
 * Parcel: a waitlist hero on warm off-white. A small boxed wordmark, a tight two-line headline,
 * one grey line of cities, an email field. Below it three kraft cardboard boxes drop in one after
 * another and settle with a squash; hover lifts one and cracks its lid. Join, and a fourth small
 * box lands on the stack with your place in line printed on its label.
 */

const CSS = `
.parcel-scene { position: relative; width: 560px; height: 268px; }
.parcel-wrap { position: absolute; perspective: 1400px; transform-origin: 50% 100%; animation: parcel-drop 1100ms both; animation-delay: calc(var(--drape-index, 0) * 260ms + 250ms); }
.parcel-lift { transition: transform 420ms cubic-bezier(0.34, 1.56, 0.64, 1); cursor: pointer; }
.parcel-wrap:hover .parcel-lift { transform: translateY(-14px); }
.parcel-cube { position: relative; width: var(--w); height: var(--h); transform-style: preserve-3d; transform: rotateX(-16deg) rotateY(-24deg); }
.parcel-face { position: absolute; backface-visibility: visible; }
.parcel-front { inset: 0; transform: translateZ(calc(var(--d) / 2)); background: linear-gradient(180deg, #CC955F, #C18A54 70%, #B98250); }
.parcel-back { inset: 0; transform: translateZ(calc(var(--d) / -2)); background: #6B4626; }
.parcel-right { top: 0; height: var(--h); width: var(--d); left: calc((var(--w) - var(--d)) / 2); transform: rotateY(90deg) translateZ(calc(var(--w) / 2)); background: linear-gradient(180deg, #A9723F, #996535); }
.parcel-left { top: 0; height: var(--h); width: var(--d); left: calc((var(--w) - var(--d)) / 2); transform: rotateY(-90deg) translateZ(calc(var(--w) / 2)); background: #7E5330; }
.parcel-lid { top: 0; left: 0; width: var(--w); height: var(--d); transform-origin: 50% 0; transform: translateZ(calc(var(--d) / -2)) rotateX(90deg); background: linear-gradient(0deg, #E0AF7C, #D59F69); transition: transform 520ms cubic-bezier(0.34, 1.56, 0.64, 1); }
.parcel-wrap:hover .parcel-lid { transform: translateZ(calc(var(--d) / -2)) rotateX(114deg); }
.parcel-tape { position: absolute; left: calc(50% - 11px); width: 22px; background: rgba(240, 205, 160, 0.55); box-shadow: inset 0 0 0 0.5px rgba(120, 80, 40, 0.25); }
.parcel-barcode { background: repeating-linear-gradient(90deg, #17130f 0 1px, transparent 1px 3px, #17130f 3px 5px, transparent 5px 6px, #17130f 6px 7px, transparent 7px 9px); }
.parcel-shadow { position: absolute; height: 34px; border-radius: 50%; background: radial-gradient(closest-side, rgba(40, 28, 16, 0.32), rgba(40, 28, 16, 0.12) 60%, transparent); filter: blur(4px); transform-origin: 70% 50%; transition: transform 420ms cubic-bezier(0.34, 1.56, 0.64, 1), opacity 420ms ease; animation: parcel-shadow 1100ms both; animation-delay: calc(var(--drape-index, 0) * 260ms + 250ms); }
:where(.dark) .parcel-shadow { background: radial-gradient(closest-side, rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.3) 60%, transparent); }
.parcel-scene:has(.parcel-wrap[data-n="0"]:hover) .parcel-shadow[data-n="0"],
.parcel-scene:has(.parcel-wrap[data-n="1"]:hover) .parcel-shadow[data-n="1"],
.parcel-scene:has(.parcel-wrap[data-n="2"]:hover) .parcel-shadow[data-n="2"] { transform: scale(0.84); opacity: 0.6; }
@keyframes parcel-drop {
  0% { transform: translateY(-340px); opacity: 0; animation-timing-function: cubic-bezier(0.55, 0, 1, 0.45); }
  6% { opacity: 1; }
  52% { transform: translateY(0) scale(1, 1); animation-timing-function: ease-out; }
  64% { transform: translateY(0) scale(1.07, 0.88); animation-timing-function: ease-in-out; }
  80% { transform: translateY(-5px) scale(0.98, 1.03); animation-timing-function: ease-in-out; }
  100% { transform: none; }
}
@keyframes parcel-shadow {
  0% { opacity: 0; transform: scale(0.35); animation-timing-function: cubic-bezier(0.55, 0, 1, 0.45); }
  52% { opacity: 1; transform: scale(1.06); }
  100% { opacity: 1; transform: none; }
}
@keyframes parcel-bump {
  0%, 50% { transform: none; }
  62% { transform: scale(1.03, 0.95); }
  80% { transform: scale(0.99, 1.01); }
}
.parcel-bump { transform-origin: 50% 100%; animation: parcel-bump 1100ms ease-in-out 250ms backwards; }
@keyframes parcel-rise { from { opacity: 0; transform: translateY(14px); } }
.parcel-rise { animation: parcel-rise 700ms cubic-bezier(0.22, 1, 0.36, 1) both; animation-delay: calc(var(--drape-index, 0) * 90ms); }
@media (prefers-reduced-motion: reduce) {
  .parcel-wrap, .parcel-shadow, .parcel-bump, .parcel-rise { animation: none; }
  .parcel-lift, .parcel-lid, .parcel-shadow { transition: none; }
}
`;

/* ------------------------------------------------------------ geometry */

const SIN = 0.276; // sin 16°
const COS = 0.961; // cos 16°
const FLOOR = 250;

type Size = { w: number; h: number; d: number };

/** Vertical distance from the cube's centre to its lowest drawn corner, after the tilt. */
const drop = ({ w, h, d }: Size) => (h / 2) * COS + SIN * (0.2034 * w + 0.4568 * d);

type Spec = Size & { cx: number; cy: number; art: "mark" | "label" | "place" };

const onFloor = (cx: number, s: Size, art: Spec["art"], lift = 0): Spec => ({
  ...s,
  cx,
  cy: Math.round(FLOOR - lift - drop(s)),
  art,
});

const BOXES: Spec[] = [
  onFloor(130, { w: 118, h: 100, d: 104 }, "mark"),
  onFloor(272, { w: 128, h: 114, d: 96 }, "label", 14),
  onFloor(422, { w: 140, h: 124, d: 112 }, "mark"),
];

const base = BOXES[1];
const SMALL: Spec = {
  w: 74,
  h: 58,
  d: 66,
  cx: base.cx,
  cy: Math.round(base.cy - (base.h / 2) * COS - (58 / 2) * COS),
  art: "place",
};

/* ------------------------------------------------------------- artwork */

const INK = "#1E1610";

function Mark({ w }: { w: number }) {
  const big = Math.round(w * 0.46);
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 pt-2">
      <div className="flex gap-[3px] self-start pl-[18%]">
        {[0, 1, 2].map((i) => (
          <span key={i} className="size-[7px]" style={{ background: INK }} />
        ))}
      </div>
      <div
        className="flex items-center justify-center gap-[18%]"
        style={{ width: big, height: Math.round(big * 0.86), background: INK }}
      >
        <span className="h-[46%] w-[13%] bg-[#C89159]" />
        <span className="h-[46%] w-[13%] bg-[#C89159]" />
      </div>
    </div>
  );
}

function Label() {
  return (
    <div className="absolute inset-0 p-2.5">
      <div className="flex items-start justify-between">
        <div className="flex gap-[3px] rounded-[2px] bg-[#F4F1EA] p-[3px]">
          <span className="size-[6px] bg-[#2F4BFF]" />
          <span className="size-[6px] bg-[#E5482D]" />
          <span className="size-[6px] bg-[#1E1610]" />
        </div>
        <div className="w-[52%] rounded-[2px] bg-[#FBFAF6] p-[4px] shadow-[0_1px_0_rgba(0,0,0,0.15)]">
          <p className="font-mono text-[6px] leading-[1.25] text-[#1E1610]">
            FLD-0412
            <br />
            OSL · 2.4 KG
          </p>
          <div className="parcel-barcode mt-[3px] h-[13px]" />
          <p className="mt-[2px] font-mono text-[5px] tracking-[0.1em] text-[#1E1610]">
            0 4127 88310 6
          </p>
        </div>
      </div>
      <p className="absolute bottom-6 left-2.5 font-mono text-[8px] tracking-[0.12em] text-[#1E1610]">
        ↑↑ THIS WAY UP
      </p>
      <p className="absolute bottom-2 left-2.5 flex items-center gap-1 font-heading text-[10px] font-semibold tracking-[-0.02em] text-[#1E1610]">
        Fold <Box className="size-2.5" strokeWidth={2.4} />
      </p>
    </div>
  );
}

function PlaceLabel({ place }: { place: string }) {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className="rounded-[2px] bg-[#FBFAF6] px-1.5 py-1 text-center shadow-[0_1px_0_rgba(0,0,0,0.15)]">
        <p className="font-mono text-[5px] tracking-[0.14em] text-[#1E1610]">PLACE</p>
        <p className="font-mono text-[11px] leading-none font-semibold text-[#1E1610] tabular-nums">
          {place}
        </p>
        <div className="parcel-barcode mt-[3px] h-[6px]" />
      </div>
    </div>
  );
}

function Carton({
  spec,
  n,
  index,
  place,
  bump,
}: {
  spec: Spec;
  n: number;
  index: number;
  place?: string;
  bump?: boolean;
}) {
  const vars = {
    "--w": `${spec.w}px`,
    "--h": `${spec.h}px`,
    "--d": `${spec.d}px`,
  } as CSSProperties;
  return (
    <div
      className="parcel-wrap"
      data-n={n}
      style={{
        ...at(index),
        left: spec.cx - spec.w / 2,
        top: spec.cy - spec.h / 2,
        zIndex: n === 3 ? 4 : n === 1 ? 1 : 2,
      }}
    >
      <div className={cn("parcel-lift", bump && "parcel-bump")}>
        <div className="parcel-cube" style={vars}>
          <div className="parcel-face parcel-back" />
          <div className="parcel-face parcel-left" />
          <div className="parcel-face parcel-right">
            <span className="absolute inset-x-0 top-[14%] h-px bg-[#7A5029]/40" />
            <p className="absolute bottom-2 left-2 font-mono text-[6px] tracking-[0.14em] text-[#1E1610]/70">
              {spec.art === "place" ? "B1" : `CTN ${n + 1}/3`}
            </p>
          </div>
          <div className="parcel-face parcel-front">
            <span className="parcel-tape top-0 h-[16%]" />
            {spec.art === "mark" ? <Mark w={spec.w} /> : null}
            {spec.art === "label" ? <Label /> : null}
            {spec.art === "place" && place ? <PlaceLabel place={place} /> : null}
          </div>
          <div className="parcel-face parcel-lid">
            <span className="parcel-tape inset-y-0" />
            <span className="absolute inset-x-0 top-1/2 h-px bg-[#9E6A38]/45" />
          </div>
        </div>
      </div>
    </div>
  );
}

function Shadow({ spec, n, index }: { spec: Spec; n: number; index: number }) {
  const width = Math.round(spec.w * 1.55);
  return (
    <span
      aria-hidden
      className="parcel-shadow"
      data-n={n}
      style={{ ...at(index), left: spec.cx - width * 0.62, top: FLOOR - 22, width }}
    />
  );
}

/* --------------------------------------------------------------- shell */

const PLACE = 4183;
const fmt = (v: number) => v.toLocaleString("en-US");

export function ParcelShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <div className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="parcel-css" precedence="medium">
        {CSS}
      </style>

      <div className="flex h-full flex-col items-center overflow-y-auto px-5 pt-7 text-center">
        <p className="parcel-rise flex items-center gap-1 font-heading text-[15px] font-semibold tracking-[-0.03em]">
          Fold
          <span className="grid size-[15px] place-items-center rounded-[3px] border-[1.5px] border-foreground">
            <span className="h-[1.5px] w-[7px] bg-foreground" />
          </span>
        </p>

        <h1
          className="parcel-rise mt-8 font-heading text-[34px] leading-[1.02] font-medium tracking-[-0.045em] @2xl:text-[46px]"
          style={at(1)}
        >
          Our first batch
          <br />
          ships in April
        </h1>
        <p
          className="parcel-rise mt-3 max-w-[19rem] text-[13px] leading-[1.45] text-muted-foreground"
          style={at(2)}
        >
          The first boxes go to Oslo, Seoul, Lisbon, Toronto and Melbourne. Leave your email and
          we&rsquo;ll write when your city opens.
        </p>

        <div className="parcel-rise mt-5 h-9 w-full max-w-[22rem]" style={at(3)}>
          {joined ? (
            <p key="joined" className="drape-swap pt-2 text-[13px]">
              You&rsquo;re <span className="font-mono font-semibold">#{fmt(PLACE)}</span>.{" "}
              <span className="text-muted-foreground">Watch for a note before April 7.</span>
            </p>
          ) : (
            <form
              key="form"
              onSubmit={(e) => {
                e.preventDefault();
                timer.current = setTimeout(() => setJoined(true), 950);
              }}
              className="flex h-9 items-center gap-1.5 rounded-[var(--radius-md)] border bg-card p-1 pl-3"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@studio.com"
                aria-label="Email"
                className="h-7 min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-muted-foreground"
              />
              <ActionButton
                size="sm"
                done="Joined"
                toast={`You're #${fmt(PLACE)} on the list`}
                className="h-7 rounded-[var(--radius-sm)] px-3 text-[12px]"
              >
                Join the waitlist
              </ActionButton>
            </form>
          )}
        </div>

        <div className="relative mt-auto flex w-full shrink-0 justify-center">
          <div className="h-[168px] w-full @xl:h-[216px] @3xl:h-[268px]">
            <div className="parcel-scene absolute bottom-0 left-1/2 origin-bottom -translate-x-1/2 scale-[0.6] @xl:scale-[0.8] @3xl:scale-100">
              {BOXES.map((b, i) => (
                <Shadow key={`s${b.cx}`} spec={b} n={i} index={i} />
              ))}
              {BOXES.map((b, i) => (
                <Carton key={b.cx} spec={b} n={i} index={i} bump={joined && i === 1} />
              ))}
              {joined ? <Carton spec={SMALL} n={3} index={0} place={`#${fmt(PLACE)}`} /> : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
