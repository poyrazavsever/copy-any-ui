"use client";

import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { useContext, useId, useState } from "react";
import { cn } from "@/lib/utils";
import { ActionButton, at, NotifyContext, type Page } from "./parts";

/*
 * Joinery: the product page of a studio that carves furniture. One sculptural console table
 * floats centre-stage; the thumbnails swap its finish (a crossfade through the wood) or move
 * in on the carved leg, and the spec sheet follows.
 */

const CSS = `
@keyframes joinery-float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-7px); }
}
@keyframes joinery-breathe {
  0%, 100% { transform: scaleX(1); opacity: 1; }
  50% { transform: scaleX(0.94); opacity: 0.75; }
}
@keyframes joinery-fade {
  from { opacity: 0; transform: translateY(3px); }
}
.joinery-float { animation: joinery-float 6s ease-in-out infinite; }
.joinery-breathe { transform-origin: 300px 292px; animation: joinery-breathe 6s ease-in-out infinite; }
.joinery-layer { transition: opacity 900ms cubic-bezier(0.4, 0, 0.2, 1); }
.joinery-camera { transition: transform 1000ms cubic-bezier(0.4, 0, 0.2, 1); }
.joinery-fade { animation: joinery-fade 420ms cubic-bezier(0.4, 0, 0.2, 1) both; }
@media (prefers-reduced-motion: reduce) {
  .joinery-float, .joinery-breathe, .joinery-fade { animation: none; }
  .joinery-layer, .joinery-camera { transition: none; }
}
`;

type FinishKey = "walnut" | "oak" | "ebony";
type Finish = {
  key: FinishKey;
  base: string;
  light: string;
  dark: string;
  grain: string;
  grainOpacity: number;
  top: string;
  topLight: string;
};

const FINISHES: Record<FinishKey, Finish> = {
  walnut: {
    key: "walnut",
    base: "#6E4329",
    light: "#8C5B3B",
    dark: "#43260F",
    grain: "#2A170B",
    grainOpacity: 0.38,
    top: "#764A2E",
    topLight: "#9C6C49",
  },
  oak: {
    key: "oak",
    base: "#C29662",
    light: "#DCB685",
    dark: "#94693B",
    grain: "#6E4B27",
    grainOpacity: 0.34,
    top: "#C9A06D",
    topLight: "#E4C397",
  },
  ebony: {
    key: "ebony",
    base: "#2C2825",
    light: "#4A443E",
    dark: "#161311",
    grain: "#000000",
    grainOpacity: 0.55,
    top: "#302B28",
    topLight: "#57504A",
  },
};

const SPECS: Record<
  FinishKey,
  { material: string; finish: string; weight: string; price: string; label: string }
> = {
  walnut: {
    material: "Solid American walnut",
    finish: "Hand-rubbed oil",
    weight: "42 kg",
    price: "$4,800",
    label: "Walnut",
  },
  oak: {
    material: "Solid white oak",
    finish: "Natural matte lacquer",
    weight: "44 kg",
    price: "$4,350",
    label: "White oak",
  },
  ebony: {
    material: "Ebonised ash",
    finish: "Iron stain, beeswax",
    weight: "39 kg",
    price: "$5,100",
    label: "Ebonised",
  },
};

const BASE =
  "M95 126 C88 165 66 205 72 250 C76 285 160 292 172 262 C178 245 170 215 182 192 C215 150 330 148 392 196 C418 218 420 250 438 270 C462 292 540 290 536 254 C532 215 505 170 498 126 Z M113 190 A15 34 0 1 0 143 190 A15 34 0 1 0 113 190 Z";
const TOP =
  "M40 112 Q40 100 60 99 L540 97 Q562 98 562 108 L562 116 Q560 126 540 127 L60 129 Q40 128 40 120 Z";

const r2 = (v: number) => Math.round(v * 100) / 100;

const GRAIN_BASE = [
  ...Array.from({ length: 6 }, (_, i) => {
    const rx = 15 + (i + 1) * 9;
    const ry = 34 + (i + 1) * 11;
    return `M${128 - rx} 190 A${rx} ${ry} 0 1 0 ${128 + rx} 190 A${rx} ${ry} 0 1 0 ${128 - rx} 190`;
  }),
  ...Array.from({ length: 6 }, (_, i) => {
    const rx = 18 + i * 13;
    const ry = 9 + i * 9;
    return `M${470 - rx} 262 A${rx} ${ry} 0 1 0 ${470 + rx} 262 A${rx} ${ry} 0 1 0 ${470 - rx} 262`;
  }),
  ...Array.from(
    { length: 5 },
    (_, i) => `M150 ${134 + i * 6} C240 ${r2(126 + i * 5.5)} 360 ${130 + i * 6} 480 ${142 + i * 9}`,
  ),
];
const GRAIN_TOP = Array.from(
  { length: 5 },
  (_, i) =>
    `M44 ${104 + i * 5} C200 ${101 + i * 5 + (i % 2 ? 2 : -2)} 380 ${106 + i * 4} 558 ${102 + i * 5}`,
);

function Wood({ f, id }: { f: Finish; id: string }) {
  const g = `${id}-${f.key}`;
  return (
    <>
      <defs>
        <linearGradient id={`${g}-side`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={f.light} />
          <stop offset="0.22" stopColor={f.base} />
          <stop offset="0.5" stopColor={f.dark} />
          <stop offset="0.72" stopColor={f.light} />
          <stop offset="1" stopColor={f.dark} />
        </linearGradient>
        <linearGradient id={`${g}-top`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={f.topLight} />
          <stop offset="0.35" stopColor={f.top} />
          <stop offset="1" stopColor={f.dark} />
        </linearGradient>
        <linearGradient
          id={`${g}-shade`}
          x1="0"
          x2="0"
          y1="126"
          y2="170"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#000" stopOpacity="0.4" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${g}-clip-base`}>
          <path d={BASE} clipRule="evenodd" />
        </clipPath>
        <clipPath id={`${g}-clip-top`}>
          <path d={TOP} />
        </clipPath>
      </defs>
      <path d={BASE} fill={`url(#${g}-side)`} fillRule="evenodd" />
      <g clipPath={`url(#${g}-clip-base)`}>
        <g fill="none" stroke={f.grain} strokeOpacity={f.grainOpacity} strokeWidth="1.1">
          {GRAIN_BASE.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
        <rect x="0" y="126" width="600" height="60" fill={`url(#${g}-shade)`} />
      </g>
      <path d={TOP} fill={`url(#${g}-top)`} />
      <g
        clipPath={`url(#${g}-clip-top)`}
        fill="none"
        stroke={f.grain}
        strokeOpacity={f.grainOpacity * 0.8}
        strokeWidth="0.9"
      >
        {GRAIN_TOP.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </>
  );
}

function Vases() {
  return (
    <g>
      <g fill="none" stroke="#8C7B6A" strokeWidth="0.9" strokeLinecap="round">
        <path d="M262 38 C258 10 246 -14 226 -26" />
        <path d="M263 38 C266 6 284 -16 306 -24" />
        <path d="M261 38 C252 18 232 4 208 2" />
        <path d="M264 38 C272 18 292 8 318 10" />
        <path d="M262 38 C262 12 260 -12 262 -34" />
      </g>
      <g fill="#8C7B6A">
        <circle cx="226" cy="-26" r="1.6" />
        <circle cx="306" cy="-24" r="1.6" />
        <circle cx="208" cy="2" r="1.4" />
        <circle cx="318" cy="10" r="1.4" />
        <circle cx="262" cy="-34" r="1.6" />
      </g>
      <path
        d="M254 36 L270 36 L268 50 C290 56 290 92 276 98 L248 98 C234 92 234 56 256 50 Z"
        fill="#8A6247"
      />
      <path
        d="M246 64 C246 56 250 53 254 52"
        stroke="#B08A6C"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M312 76 L322 76 L321 80 C334 84 334 96 326 98 L308 98 C300 96 300 84 313 80 Z"
        fill="#76523A"
      />
    </g>
  );
}

function TableArt({
  finish,
  detail = false,
  layered = false,
  className,
}: {
  finish: FinishKey;
  detail?: boolean;
  layered?: boolean;
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  const keys: FinishKey[] = layered ? ["walnut", "oak", "ebony"] : [finish];
  return (
    <svg
      viewBox="0 -44 600 350"
      className={className}
      role="img"
      aria-label={`Console table in ${SPECS[finish].label.toLowerCase()}${detail ? ", carved leg detail" : ""}`}
    >
      <defs>
        <radialGradient id={`${id}-floor`}>
          <stop offset="0" stopColor="#000" stopOpacity="0.22" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g
        className="joinery-camera"
        style={{
          transform: detail
            ? "translate(300px, 150px) scale(2.2) translate(-150px, -196px)"
            : "translate(0px, 0px) scale(1)",
        }}
      >
        <g className={layered ? "joinery-breathe" : undefined}>
          <ellipse cx="300" cy="292" rx="262" ry="11" fill={`url(#${id}-floor)`} />
        </g>
        <g className={layered ? "joinery-float" : undefined}>
          {keys.map((k) => (
            <g
              key={k}
              className="joinery-layer"
              style={{ opacity: k === finish ? 1 : 0 }}
              aria-hidden={k !== finish}
            >
              <Wood f={FINISHES[k]} id={id} />
            </g>
          ))}
          <Vases />
        </g>
      </g>
    </svg>
  );
}

type View = { key: string; finish: FinishKey; detail: boolean; label: string };
const VIEWS: View[] = [
  { key: "walnut", finish: "walnut", detail: false, label: "Walnut" },
  { key: "oak", finish: "oak", detail: false, label: "White oak" },
  { key: "ebony", finish: "ebony", detail: false, label: "Ebonised ash" },
  { key: "detail", finish: "walnut", detail: true, label: "Carved leg detail" },
];

const NAV = ["Furniture", "Collections", "Materials", "Journal"];

export function JoineryShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const [finish, setFinish] = useState<FinishKey>("walnut");
  const [detail, setDetail] = useState(false);
  const spec = SPECS[finish];

  const pick = (v: View) => {
    if (v.detail) setDetail(true);
    else {
      setFinish(v.finish);
      setDetail(false);
    }
  };

  const rows: Array<[string, string, boolean?]> = [
    ["Material", spec.material, true],
    ["Finish", spec.finish, true],
    ["Style", "Organic sculptural"],
    ["Dimensions", "180 × 46 × 76 cm"],
    ["Weight", spec.weight, true],
    ["Use", "Indoor"],
  ];
  const rows2: Array<[string, string]> = [
    ["Origin", "Carved in Porto"],
    ["Assembly", "Arrives assembled"],
    ["Delivery", "5–7 weeks"],
  ];

  return (
    <div className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="joinery-css" precedence="medium">
        {CSS}
      </style>
      <div className="flex h-full flex-col">
        <header
          className="drape-enter flex items-center gap-6 px-5 pt-5 pb-3 @xl:px-8"
          style={at(0)}
        >
          <span className="font-heading text-[24px] font-medium tracking-[-0.02em]">
            aurèle<span className="text-[#6B4128] dark:text-[#C49A74]">.</span>
          </span>
          <nav aria-label="Shop" className="mx-auto hidden gap-6 text-[13px] font-medium @3xl:flex">
            {NAV.map((n) => (
              <button key={n} type="button" className="hover:text-muted-foreground">
                {n}
              </button>
            ))}
          </nav>
          <nav aria-label="Studio" className="hidden gap-6 text-[13px] font-medium @3xl:flex">
            <button type="button" className="hover:text-muted-foreground">
              About
            </button>
            <button type="button" className="hover:text-muted-foreground">
              Showrooms
            </button>
          </nav>
          <button
            type="button"
            className="ml-auto text-[13px] font-medium hover:text-muted-foreground @3xl:ml-6"
          >
            Bag (0)
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6 @xl:px-8 @3xl:overflow-hidden @3xl:pb-5">
          <button
            type="button"
            className="drape-enter drape-press mb-2 inline-flex h-8 items-center gap-2 rounded-[var(--radius-sm)] border pr-3 text-[12px] font-medium hover:bg-foreground/[0.04]"
            style={at(1)}
          >
            <span className="grid h-full w-8 place-items-center border-r">
              <ArrowLeft className="size-3.5" />
            </span>
            Furniture
          </button>

          <div className="grid gap-5 @3xl:h-[calc(100%-2.5rem)] @3xl:grid-cols-[60px_minmax(0,1fr)_250px] @3xl:items-end @3xl:gap-6">
            {/* Thumbnails */}
            <div
              role="radiogroup"
              aria-label="Views"
              className="drape-enter order-2 flex gap-2 @3xl:order-none @3xl:flex-col"
              style={at(3)}
            >
              {VIEWS.map((v) => {
                const on = v.detail ? detail : !detail && v.finish === finish;
                return (
                  // biome-ignore lint/a11y/useSemanticElements: custom radio tile with a drawing
                  <button
                    key={v.key}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    aria-label={v.label}
                    onClick={() => pick(v)}
                    className={cn(
                      "drape-press grid h-12 w-14 place-items-center overflow-hidden rounded-[var(--radius-md)] bg-card ring-offset-2 ring-offset-background transition-shadow",
                      on ? "ring-[1.5px] ring-foreground" : "hover:ring-1 hover:ring-foreground/25",
                    )}
                  >
                    <TableArt
                      finish={v.detail ? finish : v.finish}
                      detail={v.detail}
                      className="h-full w-full scale-110"
                    />
                  </button>
                );
              })}
            </div>

            {/* Stage */}
            <div
              className="drape-enter order-1 flex flex-col items-center @3xl:order-none"
              style={at(2)}
            >
              <TableArt
                finish={finish}
                detail={detail}
                layered
                className="h-auto w-full max-w-[36rem] overflow-hidden"
              />
              <div className="mt-2 text-center">
                <h2 className="font-heading text-[16px] font-medium">Arlo Sculptural Console</h2>
                <p className="mx-auto mt-1 max-w-[42ch] text-[13px] leading-snug text-muted-foreground">
                  Carved from a single run of timber, a console that sits somewhere between a table
                  and a sculpture.
                </p>
              </div>
            </div>

            {/* Spec card */}
            <aside
              aria-label="Specifications"
              className="drape-enter order-3 rounded-[var(--radius-lg)] bg-card p-4 text-[12px] @3xl:order-none"
              style={at(4)}
            >
              <dl className="grid gap-y-2">
                {rows.map(([k, v, swaps]) => (
                  <div key={k} className="flex items-baseline justify-between gap-4">
                    <dt className="font-medium">{k}</dt>
                    <dd
                      key={swaps ? v : undefined}
                      className={cn("text-right text-muted-foreground", swaps && "joinery-fade")}
                    >
                      {v}
                    </dd>
                  </div>
                ))}
              </dl>
              <dl className="mt-3 grid gap-y-2 border-t pt-3">
                {rows2.map(([k, v]) => (
                  <div key={k} className="flex items-baseline justify-between gap-4">
                    <dt className="font-medium">{k}</dt>
                    <dd className="text-right text-muted-foreground">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-3 flex items-baseline justify-between border-t pt-3">
                <span className="font-medium">Price</span>
                <span key={spec.price} className="joinery-fade font-mono text-[13px] tabular-nums">
                  {spec.price} USD
                </span>
              </div>
              <div className="mt-4 flex gap-1">
                <ActionButton
                  toast={`Request sent for the ${spec.label.toLowerCase()} console. We reply within a day.`}
                  done="Requested"
                  className="h-9 flex-1 rounded-[var(--radius-sm)] text-[12px] font-medium"
                >
                  Request information
                </ActionButton>
                <button
                  type="button"
                  aria-label="Open full spec sheet"
                  onClick={() => notify("Spec sheet opened: Arlo console, 4 pages")}
                  className="drape-press grid size-9 place-items-center rounded-[var(--radius-sm)] bg-primary text-primary-foreground"
                >
                  <ArrowUpRight className="size-4" />
                </button>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
