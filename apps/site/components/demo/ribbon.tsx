"use client";

import { Feather } from "lucide-react";
import { type CSSProperties, useCallback, useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { ActionButton, at, type Page } from "./parts";

/*
 * Ribbon: the hero of a slow writing app. Warm white, a light serif headline, one black pill,
 * and a typewriter drawn in CSS whose sheet types a letter on its own. Click the sheet to type.
 */

const MAX = 24;
const SCRIPT = [
  "Dear June,",
  "",
  "The kettle is on and the",
  "window is open. I wrote",
  "three pages before noon",
  "and kept every one.",
  "",
  "More soon, by post.",
  "M.",
];
const KEYS = ["1234567890", "QWERTYUIOP", "ASDFGHJKL;", "ZXCVBNM,./"];
const NAV = ["App", "Explore", "Docs", "Demo"];

const CSS = `
.ribbon-machine{--rb-body:#1E1F22;--rb-edge:#3A3C41;--rb-key:#121315;--rb-rim:#62656B;--rb-basket:#0B0C0D}
.dark .ribbon-machine{--rb-body:#26282C;--rb-edge:#4A4D53;--rb-key:#16171A;--rb-rim:#73767C;--rb-basket:#0E0F11}
.ribbon-rise{animation:ribbon-rise 900ms cubic-bezier(.3,.7,.2,1) 420ms both}
@keyframes ribbon-rise{from{opacity:0;transform:translateY(48px)}}
.ribbon-caret{animation:ribbon-blink 1s steps(1) infinite}
@keyframes ribbon-blink{50%{opacity:0}}
.ribbon-feed{animation:ribbon-feed 380ms cubic-bezier(.3,.7,.2,1) both}
@keyframes ribbon-feed{from{transform:translateY(16px)}}
.ribbon-sheet{animation:ribbon-sheet 700ms cubic-bezier(.3,.7,.2,1) both}
@keyframes ribbon-sheet{from{transform:translateY(110px)}}
.ribbon-dip{animation:ribbon-dip 150ms ease-out}
@keyframes ribbon-dip{40%{transform:translateY(3px);box-shadow:0 0 0 2px var(--rb-rim),0 0 0 #000}}
.ribbon-strike{opacity:0;transform-origin:50% 100%;animation:ribbon-strike 140ms ease-out}
@keyframes ribbon-strike{0%{opacity:1;transform:scaleY(.2)}60%{opacity:1;transform:scaleY(1)}100%{opacity:0;transform:scaleY(.3)}}
@media (prefers-reduced-motion: reduce){
  .ribbon-rise,.ribbon-caret,.ribbon-feed,.ribbon-sheet,.ribbon-dip,.ribbon-strike{animation:none}
  .ribbon-carriage{transition:none!important}
}
`;

function Key({ label, hit }: { label: string; hit: boolean }) {
  return (
    <span
      className={cn(
        "grid size-[21px] place-items-center rounded-full bg-[var(--rb-key)] font-sans text-[7.5px] font-medium text-[#D6D1C6] shadow-[0_0_0_2px_var(--rb-rim),0_3px_0_#000]",
        hit && "ribbon-dip",
      )}
    >
      {label}
    </span>
  );
}

export function RibbonShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const id = useId();
  const [lines, setLines] = useState<string[]>([SCRIPT[0], SCRIPT[1]]);
  const [cur, setCur] = useState("");
  const [sheet, setSheet] = useState(0);
  const [hit, setHit] = useState({ ch: "", n: 0 });
  const [mode, setMode] = useState<"auto" | "user">("auto");
  const [fed, setFed] = useState(0);
  const pos = useRef(2);

  const strike = useCallback(
    (c: string) => setHit((h) => ({ ch: c === " " ? "SPACE" : c.toUpperCase(), n: h.n + 1 })),
    [],
  );
  const feed = useCallback((line: string) => {
    setLines((l) => [...l, line].slice(-7));
    setFed((n) => n + 1);
  }, []);

  // The machine types the letter on its own until the visitor takes over.
  useEffect(() => {
    if (mode !== "auto") return;
    let li = pos.current;
    let ci = 0;
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      if (li >= SCRIPT.length) {
        t = setTimeout(() => {
          setLines([]);
          setFed(0);
          setCur("");
          setSheet((s) => s + 1);
          li = 0;
          pos.current = 0;
          t = setTimeout(tick, 900);
        }, 2800);
        return;
      }
      const line = SCRIPT[li];
      if (ci < line.length) {
        const c = line[ci];
        ci += 1;
        setCur(line.slice(0, ci));
        strike(c);
        t = setTimeout(
          tick,
          c === " " ? 150 : c === "," || c === "." ? 260 : 85 + ((ci * 37) % 70),
        );
      } else {
        feed(line);
        setCur("");
        li += 1;
        ci = 0;
        pos.current = li;
        t = setTimeout(tick, line ? 650 : 320);
      }
    };
    t = setTimeout(tick, 1400);
    return () => clearTimeout(t);
  }, [mode, strike, feed]);

  const takeOver = () => {
    if (mode === "user") return;
    setMode("user");
    if (cur) feed(cur);
    setCur("");
  };

  const onType = (v: string) => {
    if (v.length > cur.length) strike(v[v.length - 1]);
    if (v.length > MAX) {
      feed(v.slice(0, MAX));
      setCur(v.slice(MAX));
    } else setCur(v);
  };

  const col = cur.length;
  const carriage: CSSProperties = {
    transform: `translateX(calc(${col + 0.5}ch * -1))`,
    transition:
      col === 0
        ? "transform 560ms cubic-bezier(.3,.7,.2,1)"
        : "transform 80ms cubic-bezier(.2,.9,.3,1)",
  };

  return (
    <div className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="ribbon-css" precedence="medium">
        {CSS}
      </style>
      <div className="flex h-full flex-col items-center overflow-y-auto overflow-x-hidden px-5 pt-5 text-center">
        <nav
          aria-label="Main"
          className="drape-enter flex items-center gap-0.5 rounded-full border bg-secondary/70 p-1 text-[12px]"
        >
          {NAV.map((n) => (
            <a
              key={n}
              href={`#${n.toLowerCase()}`}
              onClick={(e) => e.preventDefault()}
              className={cn(
                "rounded-full px-3 py-1 transition-colors hover:bg-background hover:text-foreground",
                n === "Demo" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground",
              )}
            >
              {n}
            </a>
          ))}
        </nav>

        <p
          className="drape-enter mt-4 flex items-center gap-1.5 text-[12px] font-medium"
          style={at(1)}
        >
          <span className="grid size-4 place-items-center rounded-full bg-primary">
            <span className="h-[5px] w-[7px] rounded-[1px] bg-primary-foreground" />
          </span>
          Longhand
        </p>

        <h1
          className="drape-enter mt-3 max-w-[20rem] font-heading text-[2.15rem] leading-[1.05] tracking-[-0.01em] @xl:max-w-none @xl:text-[2.75rem]"
          style={at(2)}
        >
          <span className="@xl:block">Words that arrive </span>
          <span className="@xl:block">one strike at a time.</span>
        </h1>
        <p
          className="drape-enter mt-3 max-w-[26rem] text-[13.5px] leading-[1.55] text-muted-foreground"
          style={at(3)}
        >
          A writing room for long letters and first drafts. No feed, no word counts, no tabs. Just a
          page that moves when you do.
        </p>
        <div className="drape-enter mt-4" style={at(4)}>
          <ActionButton
            toast="Request sent. We'll write back by Thursday."
            done="Requested"
            className="h-[34px] gap-1.5 rounded-full px-3.5 text-[12px] font-medium"
          >
            <Feather className="size-3.5" />
            Request a demo
          </ActionButton>
        </div>

        <div className="relative mt-auto h-[280px] w-full shrink-0 overflow-hidden pt-3">
          <input
            id={id}
            aria-label="Type on the sheet"
            className="sr-only"
            value={mode === "user" ? cur : ""}
            onFocus={takeOver}
            onChange={(e) => onType(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                feed(cur);
                setCur("");
                strike("\n");
              }
            }}
            autoComplete="off"
            spellCheck={false}
          />
          <label
            htmlFor={id}
            className="ribbon-rise ribbon-machine absolute bottom-0 left-1/2 block h-[280px] w-[400px] origin-bottom -translate-x-1/2 scale-[0.78] cursor-text @xl:scale-100"
          >
            {/* carriage: paper, bail and platen travel together */}
            <span className="absolute top-0 left-1/2 z-10 h-[140px] w-0 font-mono text-[12px] leading-[16px]">
              <span className="ribbon-carriage absolute inset-y-0 left-0 block" style={carriage}>
                <span
                  key={sheet}
                  className="ribbon-sheet absolute top-0 left-[-2.5ch] block h-[124px] w-[29ch] overflow-hidden bg-[#FBFAF6] text-left shadow-[0_1px_0_rgba(0,0,0,0.06),0_10px_24px_-10px_rgba(0,0,0,0.25)] dark:shadow-[0_10px_24px_-10px_rgba(0,0,0,0.8)]"
                >
                  <span className="absolute inset-x-0 bottom-[24px] block px-[2.5ch] text-[#232220]">
                    <span key={fed} className="ribbon-feed block">
                      {lines.map((l, i) => (
                        // biome-ignore lint/suspicious/noArrayIndexKey: lines are positional
                        <span key={i} className="block h-[16px] whitespace-pre">
                          {l}
                        </span>
                      ))}
                      <span className="block h-[16px] whitespace-pre">
                        {cur}
                        <span className="ribbon-caret inline-block h-[13px] w-[1ch] translate-y-[2px] border-b-2 border-[#B4412C]" />
                      </span>
                    </span>
                  </span>
                  <span className="absolute top-2 right-2 rounded-full bg-[#1C1C1E]/[0.06] px-1.5 font-sans text-[8.5px] text-[#6E6A64]">
                    {mode === "user" ? "your turn · enter for a new line" : "click to type"}
                  </span>
                </span>
                {/* paper bail */}
                <span className="absolute top-[100px] left-[-5ch] block h-[3px] w-[34ch] rounded-full bg-[linear-gradient(#9A9DA3,#4A4C51)]">
                  <span className="absolute top-[-2px] left-[9ch] size-[7px] rounded-full bg-[#2A2B2F]" />
                  <span className="absolute top-[-2px] right-[9ch] size-[7px] rounded-full bg-[#2A2B2F]" />
                </span>
                {/* platen */}
                <span className="absolute top-[108px] left-[-6.5ch] block h-[26px] w-[37ch] rounded-[8px] bg-[linear-gradient(#3B3D42,#141517_55%,#24262A)] shadow-[0_4px_8px_-2px_rgba(0,0,0,0.5)]">
                  <span className="absolute top-[-4px] left-[-24px] size-[34px] rounded-full bg-[repeating-conic-gradient(#1A1B1E_0_8deg,#33353A_8deg_16deg)] shadow-[inset_0_0_0_5px_#1A1B1E]" />
                  <span className="absolute top-[-4px] right-[-24px] size-[34px] rounded-full bg-[repeating-conic-gradient(#1A1B1E_0_8deg,#33353A_8deg_16deg)] shadow-[inset_0_0_0_5px_#1A1B1E]" />
                  <span className="absolute top-[-30px] left-[-30px] h-[4px] w-[38px] origin-right -rotate-[52deg] rounded-full bg-[linear-gradient(#A3A6AC,#55575C)]" />
                </span>
              </span>
            </span>

            {/* body */}
            <span className="absolute inset-x-[28px] top-[128px] bottom-0 block rounded-t-[36px] bg-[linear-gradient(180deg,var(--rb-edge),var(--rb-body)_22%)]">
              <span className="absolute top-[10px] left-[22px] size-[30px] rounded-full bg-[var(--rb-basket)] shadow-[inset_0_0_0_6px_#2B2D31,inset_0_0_0_9px_#B4412C]" />
              <span className="absolute top-[10px] right-[22px] size-[30px] rounded-full bg-[var(--rb-basket)] shadow-[inset_0_0_0_6px_#2B2D31,inset_0_0_0_9px_#B4412C]" />
              <span className="absolute top-[4px] left-1/2 block h-[56px] w-[156px] -translate-x-1/2 rounded-t-full bg-[repeating-conic-gradient(from_-90deg_at_50%_100%,#34363B_0_1.4deg,var(--rb-basket)_1.4deg_6deg)]" />
              <span className="absolute top-[66px] inset-x-0 flex flex-col items-center gap-[7px]">
                {KEYS.map((row, r) => (
                  <span key={row} className="flex gap-[7px]" style={{ marginLeft: r * 12 - 18 }}>
                    {row.split("").map((k) => (
                      <Key key={k === hit.ch ? `${k}${hit.n}` : k} label={k} hit={k === hit.ch} />
                    ))}
                  </span>
                ))}
                <span
                  key={hit.ch === "SPACE" ? `sp${hit.n}` : "sp"}
                  className={cn(
                    "h-[14px] w-[170px] rounded-full bg-[var(--rb-key)] shadow-[0_0_0_2px_var(--rb-rim),0_3px_0_#000]",
                    hit.ch === "SPACE" && "ribbon-dip",
                  )}
                />
              </span>
            </span>

            {/* ribbon guide and the typebar that strikes the print point */}
            <span className="absolute top-[100px] left-1/2 z-20 block h-[9px] w-[20px] -translate-x-1/2 overflow-hidden rounded-[2px] shadow-[0_0_0_1.5px_#9A9DA3]">
              <span className="block h-1/2 bg-[#141517]" />
              <span className="block h-1/2 bg-[#B4412C]" />
            </span>
            <span
              key={hit.n}
              aria-hidden
              className="ribbon-strike absolute top-[86px] z-20 left-1/2 block h-[50px] w-[3px] -translate-x-1/2 rounded-full bg-[linear-gradient(#B7BAC0,#4A4C51)]"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
