"use client";

import { ArrowLeft, ArrowRight, Minus, Plus } from "lucide-react";
import { type ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import s from "./case-study.module.css";

type Case = {
  id: string;
  sector: string;
  company: string;
  figures: [value: string, label: string][];
  story: string;
  source: string;
};

// Photos from Unsplash: Ashley (aisle), Taylor Friehl (bottles), 9am herday (greenhouse), T (pallets),
// Beaumont Yun (brewery), Kadarius Seegars (boxes).
const cases: Case[] = [
  {
    id: "aisle",
    sector: "Furniture",
    company: "Norrby & Lund",
    figures: [
      ["−62%", "Cardboard bought"],
      ["9 wks", "To full rollout"],
    ],
    story:
      "Sofas used to arrive in more packaging than sofa. Now the driver folds it and takes it.",
    source: "Forty delivery routes across the north, switched one depot at a time.",
  },
  {
    id: "bottles",
    sector: "Drinks",
    company: "Tarn Springs",
    figures: [
      ["94%", "Crates returned"],
      ["−66%", "Broken bottles"],
    ],
    story: "The bottles were never the problem. We had no way of getting the crates home.",
    source: "Ines Moraga runs the bottling floor at Tarn Springs.",
  },
  {
    id: "greenhouse",
    sector: "Growers",
    company: "Hollis Glasshouse",
    figures: [
      ["38", "Trips per tray"],
      ["−21%", "Plants lost"],
    ],
    story: "A tray that lasts 38 trips can be a good tray. Seedlings notice the difference.",
    source: "Eleven growers now share one pool of trays.",
  },
  {
    id: "pallets",
    sector: "Building supply",
    company: "Marl Yard",
    figures: [
      ["−45%", "Pallets replaced"],
      ["6 wks", "To pay for itself"],
    ],
    story: "We counted every pallet for a month. Half of them were one town away, waiting.",
    source: "Three yards, one shared count, checked every Friday.",
  },
  {
    id: "brewery",
    sector: "Brewing",
    company: "Low Tide",
    figures: [
      ["2,100", "Kegs in rotation"],
      ["−18%", "Freight cost"],
    ],
    story: "Full kegs out, empty kegs back, same truck. It took us ten years to try it.",
    source: "The return leg now pays for a third of the round.",
  },
  {
    id: "boxes",
    sector: "Homeware",
    company: "Fold Street",
    figures: [
      ["71%", "Boxes sent back"],
      ["4 days", "Average turnaround"],
    ],
    story: "People keep a nice box. So we made one that is useful for exactly one thing.",
    source: "Customers post it back flat, with the label already on it.",
  },
];

const SLABS = [-5, -3, -1, 1, 3, 5];
const HOVER = 9;

type Spring = { a: number; v: number; to: number };

export function CaseRow({ heading, note }: { heading: ReactNode; note: string }) {
  const [open, setOpen] = useState<number | null>(1);
  const [edge, setEdge] = useState({ start: true, end: false });
  const row = useRef<HTMLUListElement>(null);
  const cards = useRef<(HTMLElement | null)[]>([]);
  const springs = useRef<Spring[]>(
    cases.map((_, i) => ({ a: i === 1 ? 180 : 0, v: 0, to: i === 1 ? 180 : 0 })),
  );
  const openRef = useRef<number | null>(1);
  const hoverRef = useRef<number | null>(null);
  const refocus = useRef<number | null>(null);
  const raf = useRef(0);
  const calm = useRef(false);

  const paint = useCallback((i: number) => {
    const el = cards.current[i];
    if (!el) return;
    const { a } = springs.current[i];
    el.style.setProperty("--turn", `${a.toFixed(2)}deg`);
    // 0 lying flat in the row, 1 edge-on and furthest from the page
    el.style.setProperty("--lift", Math.abs(Math.sin((a * Math.PI) / 180)).toFixed(3));
  }, []);

  const run = useCallback(() => {
    if (raf.current) return;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      let moving = false;
      springs.current.forEach((sp, i) => {
        if (sp.a === sp.to && sp.v === 0) return;
        for (let n = 0; n < 4; n++) {
          sp.v += ((sp.to - sp.a) * 62 - sp.v * 11.5) * (dt / 4);
          sp.a += sp.v * (dt / 4);
        }
        if (Math.abs(sp.to - sp.a) < 0.05 && Math.abs(sp.v) < 0.5) {
          sp.a = sp.to;
          sp.v = 0;
        } else moving = true;
        paint(i);
      });
      raf.current = moving ? requestAnimationFrame(step) : 0;
    };
    raf.current = requestAnimationFrame(step);
  }, [paint]);

  const aim = useCallback(() => {
    springs.current.forEach((sp, i) => {
      const on = openRef.current === i;
      const lean = !calm.current && hoverRef.current === i ? HOVER : 0;
      sp.to = on ? 180 - lean : lean;
      if (calm.current) {
        sp.a = sp.to;
        sp.v = 0;
        paint(i);
      }
    });
    if (!calm.current) run();
  }, [paint, run]);

  const turn = (i: number, viaKeyboard: boolean) => {
    const next = openRef.current === i ? null : i;
    openRef.current = next;
    hoverRef.current = null;
    setOpen(next);
    aim();
    refocus.current = viaKeyboard ? i : null;
  };

  // The pressed button is now on the hidden face, so keyboard focus moves to its twin.
  useEffect(() => {
    const i = refocus.current;
    if (i === null) return;
    refocus.current = null;
    cards.current[i]
      ?.querySelector<HTMLButtonElement>(`[data-face="${open === i ? "back" : "front"}"] button`)
      ?.focus({ preventScroll: true });
  }, [open]);

  // The second card turns over once on arrival, so the row explains itself.
  useLayoutEffect(() => {
    calm.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm.current) return;
    springs.current[1].a = 0;
    springs.current[1].to = 0;
    paint(1);
    const t = setTimeout(aim, 750);
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
  }, [aim, paint]);

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const read = () =>
      setEdge({
        start: el.scrollLeft < 8,
        end: el.scrollLeft > el.scrollWidth - el.clientWidth - 8,
      });
    read();
    el.addEventListener("scroll", read, { passive: true });
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", read);
      ro.disconnect();
    };
  }, []);

  const move = (dir: 1 | -1) => {
    const el = row.current;
    const card = el?.querySelector("li");
    if (!el || !card) return;
    const gap = Number.parseFloat(getComputedStyle(el).columnGap) || 0;
    el.scrollBy({
      left: dir * (card.offsetWidth + gap),
      behavior: calm.current ? "auto" : "smooth",
    });
  };

  return (
    <>
      <div className={s.head}>
        {heading}
        <div className={s.side}>
          <p className={s.note}>{note}</p>
          <div className={s.arrows}>
            <button
              type="button"
              aria-label="Previous cases"
              disabled={edge.start}
              onClick={() => move(-1)}
            >
              <ArrowLeft aria-hidden />
            </button>
            <button
              type="button"
              aria-label="Next cases"
              disabled={edge.end}
              onClick={() => move(1)}
            >
              <ArrowRight aria-hidden />
            </button>
          </div>
        </div>
      </div>

      <ul ref={row} className={s.row}>
        {cases.map((c, i) => {
          const isOpen = open === i;
          return (
            <li key={c.id} className={s.cell} style={{ animationDelay: `${120 + i * 70}ms` }}>
              {/* biome-ignore lint/a11y/useKeyWithClickEvents: the plus button inside is the keyboard control */}
              <article
                ref={(el) => {
                  cards.current[i] = el;
                }}
                className={s.card}
                style={{ "--turn": i === 1 ? "180deg" : "0deg" } as React.CSSProperties}
                onClick={(e) => turn(i, e.detail === 0)}
                onPointerEnter={(e) => {
                  if (e.pointerType !== "mouse") return;
                  hoverRef.current = i;
                  aim();
                }}
                onPointerLeave={() => {
                  if (hoverRef.current !== i) return;
                  hoverRef.current = null;
                  aim();
                }}
              >
                <div className={s.shadow} aria-hidden="true" />
                <div className={s.body}>
                  {SLABS.map((z) => (
                    <span
                      key={z}
                      className={s.slab}
                      style={{ transform: `translateZ(${z}px)` }}
                      aria-hidden="true"
                    />
                  ))}
                  <div className={s.front} data-face="front" inert={isOpen}>
                    {/* biome-ignore lint/performance/noImgElement: plain img keeps the block copy-paste friendly */}
                    <img src={`/sections/case-study/${c.id}.jpg`} alt="" draggable={false} />
                    <div className={s.top}>
                      <h3>
                        <span>{c.sector}</span>
                        {c.company}
                      </h3>
                      <button
                        type="button"
                        className={s.flip}
                        aria-label={`Read the ${c.company} story`}
                      >
                        <Plus aria-hidden />
                      </button>
                    </div>
                    <dl className={s.figures}>
                      {c.figures.map(([value, label]) => (
                        <div key={label}>
                          <dt>{label}</dt>
                          <dd>{value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                  <div className={s.back} data-face="back" inert={!isOpen}>
                    <div className={s.top}>
                      <p className={s.backName}>{c.company}</p>
                      <button
                        type="button"
                        className={s.flip}
                        aria-label={`Turn the ${c.company} card back`}
                      >
                        <Minus aria-hidden />
                      </button>
                    </div>
                    <p className={s.story}>{c.story}</p>
                    <p className={s.source}>{c.source}</p>
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ul>
    </>
  );
}
