"use client";

import { type PointerEvent, useCallback, useEffect, useRef, useState } from "react";
import s from "./law.module.css";

const papers = [
  { name: "Lease", says: "Find the break clause first. Most tenants sign straight past it." },
  { name: "Will", says: "Check who the witnesses were. A cousin who inherits does not count." },
  { name: "Contract", says: "Start at the back. Penalties are rarely on page one." },
];

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Beam geometry, in the units of the scales drawing. The hand holds it at 0,0. */
const PIVOT = 98;
const ARM = 98;

/** One pan: three cords and a dish, hanging straight down whatever the beam does. */
function Pan() {
  return (
    <>
      <circle r="6" className={s.brass} />
      <path className={s.cord} d="M0 5-50 152M0 5 50 152M0 5 9 160" />
      <path className={s.dish} d="M-55 151c12 26 98 26 110 0z" />
      <path className={s.hatch} d="M-46 157h92M-39 162h78M-28 167h56" />
      <ellipse className={s.rim} cy="151" rx="55" ry="6.5" />
    </>
  );
}

export function Hero() {
  const [on, setOn] = useState<number | null>(null);
  const [weighed, setWeighed] = useState(false);
  const scales = useRef<SVGSVGElement>(null);
  const beam = useRef<SVGGElement>(null);
  const left = useRef<SVGGElement>(null);
  const right = useRef<SVGGElement>(null);
  const sim = useRef({ a: 0, v: 0, load: 0, raf: 0, last: 0 });
  const timer = useRef(0);
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const dragged = useRef(false);
  const busy = useRef(false);

  const paint = useCallback((a: number, v: number) => {
    const r = (a * Math.PI) / 180;
    const x = Math.cos(r) * ARM;
    const y = Math.sin(r) * ARM;
    beam.current?.setAttribute("transform", `rotate(${a.toFixed(2)} 0 ${PIVOT})`);
    const sway = Math.max(-9, Math.min(9, -v * 0.09)).toFixed(2);
    left.current?.setAttribute(
      "transform",
      `translate(${(-x).toFixed(2)} ${(PIVOT + 8 - y).toFixed(2)}) rotate(${sway})`,
    );
    right.current?.setAttribute(
      "transform",
      `translate(${x.toFixed(2)} ${(PIVOT + 8 + y).toFixed(2)}) rotate(${sway})`,
    );
  }, []);

  /** A damped beam: runs only while it is out of balance. */
  const run = useCallback(() => {
    const m = sim.current;
    if (reduced()) {
      m.a = 0;
      paint(0, 0);
      return;
    }
    if (m.raf) return;
    m.last = performance.now();
    const step = (now: number) => {
      let dt = Math.min(0.05, (now - m.last) / 1000);
      m.last = now;
      while (dt > 0) {
        const h = Math.min(dt, 1 / 120);
        m.v += (-26 * (m.a - m.load * 17) - 2.3 * m.v) * h;
        m.a += m.v * h;
        dt -= h;
      }
      paint(m.a, m.v);
      const still = Math.abs(m.v) < 0.05 && Math.abs(m.a - m.load * 17) < 0.03;
      m.raf = still ? 0 : requestAnimationFrame(step);
    };
    m.raf = requestAnimationFrame(step);
  }, [paint]);

  useEffect(() => {
    const m = sim.current;
    if (!reduced()) {
      m.a = -9;
      m.v = 0;
      run();
    }
    return () => {
      cancelAnimationFrame(m.raf);
      m.raf = 0;
      clearTimeout(timer.current);
    };
  }, [run]);

  const drop = (i: number) => {
    setOn(i);
    setWeighed(false);
    // On a phone the scales hang below the fold: bring them up to where the paper went.
    const below = (scales.current?.getBoundingClientRect().bottom ?? 0) + 90 - innerHeight;
    if (below > 0) scrollBy({ top: below, behavior: reduced() ? "auto" : "smooth" });
    sim.current.load = -1;
    run();
    clearTimeout(timer.current);
    timer.current = window.setTimeout(
      () => {
        setWeighed(true);
        sim.current.load = 0;
        run();
      },
      reduced() ? 0 : 1150,
    );
  };

  /** Fly the slip from wherever it is to the left pan, then hand over to the drawn paper. */
  const send = async (i: number, el: HTMLElement) => {
    if (busy.current || on === i || !left.current) {
      el.style.translate = "";
      return;
    }
    busy.current = true;
    const from = el.getBoundingClientRect();
    const pan = left.current.getBoundingClientRect();
    const dx = pan.left + pan.width / 2 - (from.left + from.width / 2);
    const dy = pan.bottom - pan.height * 0.22 - (from.top + from.height / 2);
    if (!reduced()) {
      await el
        .animate(
          [
            { transform: "none" },
            {
              transform: `translate(${dx * 0.6}px, ${dy - 90}px) rotate(-9deg) scale(.8)`,
              offset: 0.6,
              easing: "cubic-bezier(.5,0,.9,.6)",
            },
            { transform: `translate(${dx}px, ${dy}px) rotate(-6deg) scale(.5)` },
          ],
          { duration: 640, easing: "cubic-bezier(.2,.6,.4,1)" },
        )
        .finished.catch(() => {});
    }
    el.style.translate = "";
    busy.current = false;
    drop(i);
  };

  const down = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button || busy.current) return;
    dragged.current = false;
    drag.current = { x: e.clientX, y: e.clientY, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (Math.hypot(dx, dy) > 6) d.moved = true;
    if (d.moved) e.currentTarget.style.translate = `${dx}px ${dy}px`;
  };
  const up = (e: PointerEvent<HTMLButtonElement>, i: number) => {
    const d = drag.current;
    drag.current = null;
    if (!d?.moved) return;
    dragged.current = true;
    const el = e.currentTarget;
    const box = scales.current?.getBoundingClientRect();
    const near =
      box &&
      e.clientX > box.left - 60 &&
      e.clientX < box.right + 60 &&
      e.clientY > box.top - 60 &&
      e.clientY < box.bottom + 80;
    if (near) {
      send(i, el);
      return;
    }
    const now = el.style.translate;
    el.style.translate = "";
    if (!reduced())
      el.animate([{ translate: now }, { translate: "0px 0px" }], {
        duration: 420,
        easing: "cubic-bezier(.2,1.2,.4,1)",
      });
  };

  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <div className={s.heroText}>
        <h1 id="hero-title">
          Bring the letter
          <br />
          you haven’t opened.
        </h1>
        <p className={s.lede}>
          Hollis &amp; Marsh is a small law office above the harbour chandler’s. We deal with
          leases, wills, wages and unpaid bills, and we explain them the way you would at a kitchen
          table.
        </p>
        <p className={s.heroAct}>
          <a href="#ask" className={s.button}>
            Ask a lawyer
          </a>
          <span>£60 for the first hour.</span>
        </p>
        <div className={s.tray}>
          <div className={s.slips}>
            {papers.map((p, i) => (
              <button
                key={p.name}
                type="button"
                className={s.slip}
                data-gone={on === i || undefined}
                aria-pressed={on === i}
                aria-label={`Put the ${p.name.toLowerCase()} on the scales`}
                onPointerDown={down}
                onPointerMove={move}
                onPointerUp={(e) => up(e, i)}
                onPointerCancel={(e) => {
                  drag.current = null;
                  e.currentTarget.style.translate = "";
                }}
                onClick={(e) => {
                  if (!dragged.current) send(i, e.currentTarget);
                  dragged.current = false;
                }}
              >
                {p.name}
              </button>
            ))}
          </div>
          <p aria-live="polite">
            <span key={weighed && on !== null ? papers[on].name : "ask"}>
              {weighed && on !== null ? papers[on].says : "Put one on her scales."}
            </span>
          </p>
        </div>
      </div>

      <div className={s.stand}>
        <p className={s.giant} aria-hidden="true">
          <span>HOLL</span>
          <span>IS</span>
        </p>
        <div className={s.statue}>
          {/* Statue of Justice: Unsplash photo-1721352794721-9a2f91f8dcbd, cut out and engraved in line. */}
          {/* biome-ignore lint/performance/noImgElement: fixed local asset */}
          <img
            src="/blocks/law/statue.webp"
            width={1331}
            height={1560}
            alt="Engraving of a statue of Justice with a sword, holding out a pair of scales"
          />
          <svg ref={scales} className={s.scales} viewBox="-160 0 320 300" aria-hidden="true">
            <path className={s.rod} d={`M0 0V${PIVOT + 34}`} />
            <circle className={s.brass} cy="24" r="4.5" />
            <circle className={s.brass} cy="48" r="4.5" />
            <g ref={beam}>
              <path
                className={s.brass}
                d={`M${-ARM - 16} ${PIVOT}l14-5q50 4 84-5h32q34 9 84 5l14 5-14 5q-50-3-84 6h-32q-34-9-84-6z`}
              />
              <path className={s.score} d={`M-84 ${PIVOT + 2}h168M-20 ${PIVOT + 6}h40`} />
            </g>
            <circle className={s.boss} cy={PIVOT} r="12" />
            <path className={s.brass} d={`M-5 ${PIVOT + 30}h10l-5 16z`} />
            <g ref={left} transform={`translate(${-ARM} ${PIVOT + 8})`}>
              <Pan />
              {on !== null && (
                <g className={s.load} key={on}>
                  <path className={s.sheet} d="M-30 104 22 96l7 47-52 8z" />
                  <path
                    className={s.sheetLines}
                    d="M-22 113l36-6M-20 121l38-6M-19 129l38-6M-18 137l22-4"
                  />
                </g>
              )}
            </g>
            <g ref={right} transform={`translate(${ARM} ${PIVOT + 8})`}>
              <Pan />
              {weighed && (
                <g className={s.load}>
                  <path
                    className={s.weight}
                    d="M-17 149v-26q0-6 6-6h5v-6a6 6 0 1 1 12 0v6h5q6 0 6 6v26z"
                  />
                  <path className={s.sheetLines} d="M-11 126v20M-6 126v21M-1 126v21" />
                </g>
              )}
            </g>
          </svg>
        </div>
      </div>
    </section>
  );
}
