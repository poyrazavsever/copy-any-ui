"use client";

import { ArrowUpRight } from "lucide-react";
import { useId, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { ActionButton, at, type Page } from "./parts";

/*
 * Viaduct: the footer of a project-planning tool called Waybill. Warm paper, sepia ink, and an
 * engraved stone viaduct along the bottom with a little steam train crossing it on a loop.
 * Hover a link column and the engine lets off a whistle of steam.
 */

const CSS = `
.viaduct-train { transform: translateX(560px); animation: viaduct-run 26s linear infinite; }
@keyframes viaduct-run { from { transform: translateX(-180px); } to { transform: translateX(1560px); } }
.viaduct-wheel { transform-box: fill-box; transform-origin: center; animation: viaduct-spin 1.1s linear infinite; }
@keyframes viaduct-spin { to { transform: rotate(360deg); } }
.viaduct-rock { animation: viaduct-rock 0.55s ease-in-out infinite alternate; }
@keyframes viaduct-rock { from { transform: translateY(0); } to { transform: translateY(-0.8px); } }
.viaduct-puff { transform-box: fill-box; transform-origin: center; animation: viaduct-puff 3s ease-out infinite; }
@keyframes viaduct-puff {
  0% { transform: translate(0, 0) scale(0.35); opacity: 0; }
  12% { opacity: 1; }
  100% { transform: translate(-200px, -64px) scale(2.3); opacity: 0; }
}
.viaduct-whistle { transform-box: fill-box; transform-origin: center bottom; opacity: 0; animation: viaduct-whistle 1.6s cubic-bezier(0.2, 0.7, 0.3, 1); }
@keyframes viaduct-whistle {
  0% { transform: translate(0, 0) scale(0.2); opacity: 0; }
  14% { opacity: 1; }
  100% { transform: translate(-90px, -46px) scale(2.1); opacity: 0; }
}
.viaduct-col { transition: transform 260ms cubic-bezier(0.25, 0.1, 0.25, 1); }
.viaduct-link { background: linear-gradient(currentColor, currentColor) 0 100% / 0 1px no-repeat; transition: background-size 320ms cubic-bezier(0.25, 0.1, 0.25, 1), color 200ms; }
.viaduct-link:hover, .viaduct-link:focus-visible { background-size: 100% 1px; }
@media (prefers-reduced-motion: reduce) {
  .viaduct-train, .viaduct-wheel, .viaduct-rock, .viaduct-puff, .viaduct-whistle { animation: none; }
}
`;

const INK = "text-[#5B3A22] dark:text-[#D9B48A]";

const COLUMNS = [
  {
    title: "The Line",
    links: ["Timetables", "Signal board", "Freight API", "Changelog"],
  },
  {
    title: "Routes",
    links: ["For studios", "For agencies", "For field crews", "For solo shops"],
  },
  {
    title: "The Yard",
    links: ["About", "Journal", "Careers · 4 open", "Contact"],
  },
];

/* ------------------------------------------------------------------ art */

function Wheel({ x, r }: { x: number; r: number }) {
  return (
    <g transform={`translate(${x} ${-r})`}>
      <g className="viaduct-wheel">
        <circle r={r} fill="var(--background)" stroke="currentColor" strokeWidth={1.2} />
        <circle r={r - 2.2} fill="none" stroke="currentColor" strokeWidth={0.5} />
        <path
          d={`M${-r + 2} 0H${r - 2}M0 ${-r + 2}V${r - 2}M${-(r - 2) * 0.7} ${-(r - 2) * 0.7}L${(r - 2) * 0.7} ${(r - 2) * 0.7}M${-(r - 2) * 0.7} ${(r - 2) * 0.7}L${(r - 2) * 0.7} ${-(r - 2) * 0.7}`}
          stroke="currentColor"
          strokeWidth={0.6}
        />
        <circle r={1.6} fill="currentColor" />
      </g>
    </g>
  );
}

function Carriage({ x, hatch }: { x: number; hatch: string }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path
        d="M2 -50 Q48 -60 94 -50 L94 -47 L2 -47 Z"
        fill={`url(#${hatch})`}
        stroke="currentColor"
        strokeWidth={0.9}
      />
      <rect
        x={4}
        y={-47}
        width={88}
        height={33}
        rx={2}
        fill="var(--background)"
        stroke="currentColor"
        strokeWidth={1}
      />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect
          key={i}
          x={10 + i * 16}
          y={-42}
          width={11}
          height={12}
          rx={1.5}
          fill="none"
          stroke="currentColor"
          strokeWidth={0.8}
        />
      ))}
      <rect x={4} y={-26} width={88} height={12} fill={`url(#${hatch})`} opacity={0.8} />
      <path d="M4 -26H92M4 -14H92" stroke="currentColor" strokeWidth={0.7} />
      <rect x={8} y={-14} width={80} height={3} fill="currentColor" />
      <Wheel x={18} r={6} />
      <Wheel x={32} r={6} />
      <Wheel x={64} r={6} />
      <Wheel x={78} r={6} />
      <path d="M92 -18H104" stroke="currentColor" strokeWidth={1.2} />
    </g>
  );
}

function Locomotive({ hatch, whistle }: { hatch: string; whistle: number }) {
  return (
    <g>
      {/* cab */}
      <path
        d="M-3 -64 L39 -64 L37 -60 L-1 -60 Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth={0.8}
      />
      <rect
        x={0}
        y={-60}
        width={36}
        height={42}
        fill={`url(#${hatch})`}
        stroke="currentColor"
        strokeWidth={1}
      />
      <rect
        x={8}
        y={-54}
        width={16}
        height={14}
        rx={1.5}
        fill="var(--background)"
        stroke="currentColor"
        strokeWidth={0.9}
      />
      {/* boiler */}
      <rect
        x={36}
        y={-46}
        width={78}
        height={26}
        rx={4}
        fill="var(--background)"
        stroke="currentColor"
        strokeWidth={1.1}
      />
      <rect x={38} y={-31} width={74} height={10} fill={`url(#${hatch})`} />
      <path d="M56 -46V-20M76 -46V-20M96 -46V-20" stroke="currentColor" strokeWidth={0.8} />
      <rect
        x={112}
        y={-48}
        width={9}
        height={30}
        rx={2}
        fill={`url(#${hatch})`}
        stroke="currentColor"
        strokeWidth={1}
      />
      {/* dome, chimney, whistle */}
      <path
        d="M64 -46 Q64 -57 72 -57 Q80 -57 80 -46 Z"
        fill="var(--background)"
        stroke="currentColor"
        strokeWidth={1}
      />
      <path
        d="M101 -46 L102 -62 L98.5 -67 L112.5 -67 L109 -62 L110 -46 Z"
        fill={`url(#${hatch})`}
        stroke="currentColor"
        strokeWidth={1}
      />
      <path d="M46 -46V-53M44 -53H48" stroke="currentColor" strokeWidth={1.2} />
      {/* running board, buffer beam, cowcatcher */}
      <rect x={30} y={-20} width={93} height={3} fill="currentColor" />
      <path
        d="M121 -18 L138 -3 L121 -3 Z"
        fill={`url(#${hatch})`}
        stroke="currentColor"
        strokeWidth={0.9}
      />
      <Wheel x={14} r={7} />
      <Wheel x={54} r={11} />
      <Wheel x={81} r={11} />
      <Wheel x={110} r={6} />
      <path d="M54 -11H81" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" />
      {/* steady chuffs from the chimney */}
      {[0, 1, 2].map((i) => (
        <g
          key={i}
          className="viaduct-puff"
          style={{
            animationDelay: `${-i}s`,
            transform: `translate(${-40 - i * 58}px, ${-12 - i * 18}px) scale(${1 + i * 0.45})`,
            opacity: 1 - i * 0.28,
          }}
        >
          <Puff x={105} y={-74} />
        </g>
      ))}
      {whistle > 0 ? (
        <g key={whistle} className="viaduct-whistle">
          <Puff x={46} y={-62} />
          <path
            d="M38 -60l-5 -3M54 -60l5 -3M46 -70v-5"
            stroke="currentColor"
            strokeWidth={0.8}
            strokeLinecap="round"
          />
        </g>
      ) : null}
    </g>
  );
}

function Puff({ x, y }: { x: number; y: number }) {
  return (
    <g fill="var(--background)" stroke="currentColor" strokeWidth={0.7}>
      <circle cx={x - 5} cy={y + 2} r={6} />
      <circle cx={x + 5} cy={y + 1} r={7} />
      <circle cx={x} cy={y - 5} r={7.5} />
      <path
        d={`M${x - 3} ${y - 3}q3 -2 6 0M${x + 2} ${y + 3}q2 -1.5 4 0`}
        fill="none"
        strokeWidth={0.5}
      />
    </g>
  );
}

function ViaductArt({ whistle }: { whistle: number }) {
  const raw = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const brick = `viaduct-brick-${raw}`;
  const hatch = `viaduct-hatch-${raw}`;
  const fine = `viaduct-fine-${raw}`;
  const rail = `viaduct-rail-${raw}`;
  const arches = [-1, 0, 1, 2, 3, 4, 5, 6, 7, 8];

  return (
    <svg
      viewBox="0 0 1200 300"
      preserveAspectRatio="xMidYMax slice"
      className={`size-full ${INK}`}
      role="img"
      aria-label="An engraving of a stone viaduct with a steam train crossing it"
    >
      <defs>
        <pattern id={brick} width={22} height={12} patternUnits="userSpaceOnUse">
          <path
            d="M0 0.3H22M0 6.3H22M0.3 0V6M11.3 6V12"
            stroke="currentColor"
            strokeWidth={0.6}
            opacity={0.75}
          />
          <path d="M3 3.2H8M14 9.2H19" stroke="currentColor" strokeWidth={0.35} opacity={0.5} />
        </pattern>
        <pattern
          id={hatch}
          width={3.2}
          height={3.2}
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <path d="M0 0V3.2" stroke="currentColor" strokeWidth={0.7} />
        </pattern>
        <pattern
          id={fine}
          width={5}
          height={5}
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-30)"
        >
          <path d="M0 0V5" stroke="currentColor" strokeWidth={0.4} />
        </pattern>
        <pattern id={rail} width={10} height={30} patternUnits="userSpaceOnUse">
          <path d="M5 0V30" stroke="currentColor" strokeWidth={0.9} />
        </pattern>
      </defs>

      {/* distant hills and river, seen through the arches */}
      <path
        d="M0 246 Q120 214 260 232 T560 222 T860 236 T1200 218 V300 H0 Z"
        fill={`url(#${fine})`}
        opacity={0.55}
      />
      <path
        d="M0 246 Q120 214 260 232 T560 222 T860 236 T1200 218"
        fill="none"
        stroke="currentColor"
        strokeWidth={0.7}
      />
      <path
        d="M0 284H1200M30 291H1170M0 297H1200"
        stroke="currentColor"
        strokeWidth={0.5}
        strokeDasharray="18 7 4 9"
      />

      {/* the train, behind the parapet rail */}
      <g transform="translate(0 97)">
        <g className="viaduct-train">
          <g className="viaduct-rock">
            <Carriage x={-212} hatch={hatch} />
            <Carriage x={-106} hatch={hatch} />
            <path d="M-2 -16H4" stroke="currentColor" strokeWidth={1.2} />
            <Locomotive hatch={hatch} whistle={whistle} />
          </g>
        </g>
      </g>

      {/* parapet with railings */}
      <rect x={0} y={77} width={1200} height={3} fill="currentColor" />
      <rect x={0} y={80} width={1200} height={16} fill={`url(#${rail})`} />
      <rect
        x={0}
        y={96}
        width={1200}
        height={5}
        fill="var(--background)"
        stroke="currentColor"
        strokeWidth={0.8}
      />
      {arches.map((k) => (
        <rect key={k} x={k * 150 - 4} y={74} width={8} height={27} fill="currentColor" />
      ))}

      {/* cornice and dentils */}
      <rect
        x={0}
        y={101}
        width={1200}
        height={9}
        fill={`url(#${hatch})`}
        stroke="currentColor"
        strokeWidth={0.8}
      />
      <path d="M0 113H1200" stroke="currentColor" strokeWidth={4} strokeDasharray="4 4" />

      {/* the wall */}
      <rect x={0} y={115} width={1200} height={185} fill="var(--background)" />
      <rect x={0} y={115} width={1200} height={185} fill={`url(#${brick})`} />
      <path d="M0 115.5H1200" stroke="currentColor" strokeWidth={0.8} />

      {arches.map((k) => {
        const l = k * 150 + 15;
        const r = l + 120;
        const c = l + 60;
        return (
          <g key={k}>
            {/* opening, shaded inside */}
            <path
              d={`M${l} 300V200A60 60 0 0 1 ${r} 200V300Z`}
              fill="var(--background)"
              stroke="currentColor"
              strokeWidth={1.1}
            />
            <path
              d={`M${l} 300V200A60 60 0 0 1 ${c} 140V158A42 42 0 0 0 ${l + 18} 200V300Z`}
              fill={`url(#${hatch})`}
              opacity={0.9}
            />
            <path
              d={`M${l} 246 Q${c - 30} 232 ${c} 240 T${r} 236`}
              fill="none"
              stroke="currentColor"
              strokeWidth={0.6}
              opacity={0.7}
            />
            {/* voussoirs */}
            <path
              d={`M${l - 6} 200A66 66 0 0 1 ${r + 6} 200`}
              fill="none"
              stroke="var(--background)"
              strokeWidth={12}
            />
            <path
              d={`M${l - 6} 200A66 66 0 0 1 ${r + 6} 200`}
              fill="none"
              stroke="currentColor"
              strokeWidth={12}
              strokeDasharray="0.9 6.2"
            />
            <path
              d={`M${l - 12} 200A72 72 0 0 1 ${r + 12} 200`}
              fill="none"
              stroke="currentColor"
              strokeWidth={0.8}
            />
            <rect
              x={c - 5}
              y={126}
              width={10}
              height={15}
              fill="var(--background)"
              stroke="currentColor"
              strokeWidth={0.9}
            />
            {/* impost band on the pier */}
            <rect
              x={r - 3}
              y={196}
              width={36}
              height={6}
              fill={`url(#${hatch})`}
              stroke="currentColor"
              strokeWidth={0.8}
            />
          </g>
        );
      })}
      <path d="M0 299.5H1200" stroke="currentColor" strokeWidth={1} />
    </svg>
  );
}

/* ------------------------------------------------------------------ shell */

function Glyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      <path
        d="M3 18H21M5 18V11A7 7 0 0 1 19 11V18M9 18V12A3 3 0 0 1 15 12V18M2 6H22"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ViaductShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const [whistle, setWhistle] = useState(0);
  const last = useRef(0);
  const emailId = useId();

  const blow = () => {
    const now = Date.now();
    if (now - last.current < 1400) return;
    last.current = now;
    setWhistle((w) => w + 1);
  };

  return (
    <div className="relative flex h-[38rem] flex-col overflow-hidden bg-background text-foreground">
      <style href="viaduct-css" precedence="medium">
        {CSS}
      </style>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-7 pb-3 @2xl:px-10 @2xl:pt-10">
        <div className="grid gap-8 @3xl:grid-cols-[1fr_1.55fr] @3xl:gap-12">
          <div className="drape-enter flex flex-col gap-4" style={at(0)}>
            <div className={`flex items-center gap-2 ${INK}`}>
              <Glyph />
              <span className="font-heading text-[28px] leading-none tracking-tight text-foreground">
                Waybill
              </span>
            </div>
            <p className="max-w-[30ch] text-[13px] leading-relaxed text-muted-foreground">
              Every project, timetabled. Plan the route, track the freight and arrive at the final
              stop on the day you promised.
            </p>
            <form className="flex max-w-sm flex-col gap-2" onSubmit={(e) => e.preventDefault()}>
              <label htmlFor={emailId} className="font-heading text-[15px] text-foreground">
                The Dispatch
                <span className="ml-2 font-sans text-[11px] text-muted-foreground">
                  one letter, first Monday of the month
                </span>
              </label>
              <div className="flex gap-2">
                <Input
                  id={emailId}
                  type="email"
                  placeholder="you@studio.com"
                  className="h-9 min-w-0 flex-1 bg-card text-[13px]"
                />
                <ActionButton
                  size="sm"
                  className="h-9 px-4"
                  toast="Ticket issued. The next Dispatch leaves on 5 January."
                  done="Aboard"
                >
                  Subscribe
                </ActionButton>
              </div>
            </form>
            <p className="font-mono text-[11px] text-muted-foreground">
              © 2026 Waybill Works Ltd. · Shrewsbury
            </p>
          </div>

          <nav
            aria-label="Footer"
            className="drape-enter grid grid-cols-2 gap-x-6 gap-y-6 @xl:grid-cols-3"
            style={at(1)}
          >
            {COLUMNS.map((col) => (
              // biome-ignore lint/a11y/noStaticElementInteractions: hover only triggers decoration
              <div
                key={col.title}
                className="viaduct-col flex flex-col gap-2.5 hover:-translate-y-0.5"
                onMouseEnter={blow}
                onFocus={blow}
              >
                <h3 className="font-heading text-[17px] leading-tight">{col.title}</h3>
                <ul className="flex flex-col gap-1.5">
                  {col.links.map((l) => (
                    <li key={l}>
                      <button
                        type="button"
                        className="viaduct-link text-[13px] text-muted-foreground hover:text-foreground focus-visible:text-foreground focus-visible:outline-none"
                      >
                        {l}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="col-span-2 flex flex-wrap items-center gap-x-4 gap-y-1 border-t pt-3 font-mono text-[11px] text-muted-foreground @xl:col-span-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-[#4F7A3A] dark:bg-[#9CC47F]" />
                All lines running · 99.97% on time this quarter
              </span>
              <button
                type="button"
                className="viaduct-link inline-flex items-center gap-0.5 hover:text-foreground"
              >
                Status board <ArrowUpRight className="size-3" />
              </button>
            </div>
          </nav>
        </div>
      </div>

      <div className="h-[12.5rem] shrink-0 @2xl:h-[16.5rem]">
        <ViaductArt whistle={whistle} />
      </div>
    </div>
  );
}
