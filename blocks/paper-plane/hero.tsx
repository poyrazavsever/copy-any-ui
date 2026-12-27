"use client";

import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import type { Desk } from "./flight";
import s from "./paper-plane.module.css";
import { STEPS } from "./steps";

const WAITING = 0.29;
/** One picture for each stage, for browsers without WebGL. Drawn by this very page. */
const stills = [
  "/blocks/paper-plane/fold-0.webp",
  "/blocks/paper-plane/fold-1.webp",
  "/blocks/paper-plane/fold-2.webp",
  "/blocks/paper-plane/fold-3.webp",
  "/blocks/paper-plane/fold-4.webp",
  "/blocks/paper-plane/fold-5.webp",
  "/blocks/paper-plane/fold-6.webp",
];
const FIRST = "/blocks/paper-plane/fold-start.webp";

const clamp = (n: number) => Math.min(1, Math.max(0, n));

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const hand = useRef<HTMLDivElement>(null);
  const pad = useRef<HTMLSpanElement>(null);
  const flown = useRef<HTMLImageElement>(null);
  const desk = useRef<Desk | null>(null);
  const wake = useRef(() => {});
  const calm = useRef(false);
  const [live, setLive] = useState(false);
  const [at, setAt] = useState(WAITING);
  const [away, setAway] = useState(false);
  const [landed, setLanded] = useState(0);
  const done = at >= 0.995;

  /** The one place that decides how far the sheet is folded. */
  const to = (p: number) => {
    const next = p > 0.985 ? 1 : clamp(p);
    setAt(next);
    const d = desk.current;
    if (!d) return;
    if (d.away) {
      d.next = next;
      return;
    }
    d.goal = next;
    if (calm.current) d.settle();
    wake.current();
  };
  const now = useRef({ at, away, to });
  now.current = { at, away, to };

  useEffect(() => {
    const [view, box, spot, park] = [canvas.current, root.current, hand.current, pad.current];
    if (!view || !box || !spot || !park) return;
    calm.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let gone = false;
    let close = () => {};
    Promise.all([import("./draw"), import("./flight"), document.fonts.ready]).then(
      ([{ Painter }, { Desk: Table }]) => {
        if (gone) return;
        const css = getComputedStyle(box);
        const color = (name: string) => css.getPropertyValue(name).trim();
        let painter: InstanceType<typeof Painter>;
        try {
          painter = new Painter(view, {
            paper: color("--sec-paper"),
            back: color("--sec-cobalt"),
            dusk: color("--sec-dusk"),
            ink: color("--sec-fg"),
            font: css.fontFamily,
          });
        } catch {
          return; // No WebGL: the pictures stay and the slider swaps them.
        }
        const table = new Table(() => {
          setLanded((n) => n + 1);
          setAway(false);
          setAt(WAITING);
        });
        table.goal = now.current.at;
        table.sheet.p = now.current.at;
        table.settle();
        desk.current = table;
        const fit = () => {
          painter.fit();
          const [o, h, l] = [view, spot, park].map((e) => e.getBoundingClientRect());
          table.place(
            {
              x: h.left - o.left + h.width / 2,
              y: h.top - o.top + h.height * 0.54,
              size: h.height / 330,
            },
            {
              x: l.left - o.left + l.width * 0.46,
              y: l.top - o.top + l.height * 0.6,
              size: l.width / 290,
            },
            o.right - l.right - 16,
          );
          painter.draw(table.sheets);
        };
        let frame = 0;
        let last = 0;
        let near = true;
        const tick = (t: number) => {
          const dt = Math.min(0.04, (t - last) / 1000);
          last = t;
          table.step(dt);
          painter.draw(table.sheets);
          frame = !table.still && near && !document.hidden ? requestAnimationFrame(tick) : 0;
        };
        wake.current = () => {
          if (calm.current) {
            painter.draw(table.sheets);
            return;
          }
          if (frame || !near || document.hidden) return;
          last = performance.now();
          frame = requestAnimationFrame(tick);
        };
        fit();
        setLive(true);
        const size = new ResizeObserver(fit);
        size.observe(box);
        size.observe(spot);
        const seen = new IntersectionObserver(([entry]) => {
          near = entry.isIntersecting;
          wake.current();
        });
        seen.observe(box);
        const shown = () => wake.current();
        document.addEventListener("visibilitychange", shown);
        const lost = () => {
          desk.current = null;
          cancelAnimationFrame(frame);
          setLive(false);
          setAway(false);
        };
        view.addEventListener("webglcontextlost", lost);
        // A small nod of the corner, to show that it moves.
        const nod = calm.current
          ? []
          : [
              setTimeout(() => {
                if (now.current.at !== WAITING) return;
                table.goal = WAITING + 0.03;
                wake.current();
              }, 900),
              setTimeout(() => {
                if (now.current.at !== WAITING) return;
                table.goal = WAITING;
                wake.current();
              }, 1250),
            ];
        close = () => {
          nod.forEach(clearTimeout);
          cancelAnimationFrame(frame);
          size.disconnect();
          seen.disconnect();
          document.removeEventListener("visibilitychange", shown);
          view.removeEventListener("webglcontextlost", lost);
          desk.current = null;
        };
      },
    );
    // The wheel folds too. It never holds the page back.
    const roll = (e: WheelEvent) => {
      if (now.current.away || e.ctrlKey) return;
      const step = clamp(now.current.at + (e.deltaY * (e.deltaMode ? 30 : 1)) / 1400);
      if (step !== now.current.at) now.current.to(step);
    };
    box.addEventListener("wheel", roll, { passive: true });
    return () => {
      gone = true;
      box.removeEventListener("wheel", roll);
      close();
    };
  }, []);

  const launch = (vx: number, vy: number) => {
    const d = desk.current;
    if (d) {
      if (calm.current) {
        d.landNow();
        wake.current();
        return;
      }
      d.goal = 1;
      d.throw(vx, vy);
      if (!d.flight) return;
      setAway(true);
      wake.current();
      return;
    }
    const [img, from, l] = [flown.current, hand.current, pad.current];
    const finish = () => {
      setLanded((n) => n + 1);
      setAway(false);
      setAt(WAITING);
    };
    if (!img || !from || !l || calm.current) return finish();
    const [a, b] = [from.getBoundingClientRect(), l.getBoundingClientRect()];
    const x = b.left + b.width / 2 - a.left - a.width / 2;
    const y = b.top + b.height / 2 - a.top - a.height / 2;
    const size = (b.width / 262 / (a.height / 330)) * 1;
    setAway(true);
    img.animate(
      [
        { transform: "none", easing: "cubic-bezier(.2,.6,.5,1)" },
        {
          transform: `translate(${x * 0.45}px, ${Math.min(-60, y - 160)}px) rotate(-6deg) scale(${(1 + size) / 2})`,
          easing: "cubic-bezier(.4,0,.3,1)",
        },
        { transform: `translate(${x}px, ${y}px) rotate(14deg) scale(${size})` },
      ],
      { duration: 1700 },
    ).onfinish = finish;
  };

  const hold = useRef<{ x: number; from: number; trail: [number, number, number][] } | null>(null);
  const grip = {
    onPointerDown(e: PointerEvent<HTMLDivElement>) {
      if (e.button || away) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      hold.current = { x: e.clientX, from: at, trail: [[e.clientX, e.clientY, e.timeStamp]] };
      const d = desk.current;
      if (done && d) {
        const [x, y] = d.sheet.at;
        d.held = { by: [e.clientX - x, e.clientY - y], at: [x, y] };
        wake.current();
      }
    },
    onPointerMove(e: PointerEvent<HTMLDivElement>) {
      const h = hold.current;
      if (!h) return;
      h.trail.push([e.clientX, e.clientY, e.timeStamp]);
      while (h.trail.length > 2 && e.timeStamp - h.trail[0][2] > 90) h.trail.shift();
      const d = desk.current;
      if (h.from >= 0.995) {
        if (!d?.held) return;
        d.held.at = [e.clientX - d.held.by[0], e.clientY - d.held.by[1]];
        wake.current();
        return;
      }
      to(h.from + (e.clientX - h.x) / Math.max(300, e.currentTarget.clientWidth * 1.15));
    },
    onPointerUp(e: PointerEvent<HTMLDivElement>) {
      const h = hold.current;
      hold.current = null;
      if (!h || h.from < 0.995) return;
      if (desk.current) desk.current.held = null;
      const [x, y, t] = h.trail[0];
      const long = Math.max(16, e.timeStamp - t) / 1000;
      const [vx, vy] = [(e.clientX - x) / long, (e.clientY - y) / long];
      if (Math.hypot(vx, vy) > 260) launch(vx, vy);
      wake.current();
    },
    onPointerCancel() {
      hold.current = null;
      if (desk.current) desk.current.held = null;
      wake.current();
    },
  };

  const keys = (e: KeyboardEvent) => {
    if (e.key === "PageUp" || e.key === "PageDown") {
      e.preventDefault();
      to((Math.round(at * 6) + (e.key === "PageUp" ? 1 : -1)) / 6);
    }
  };

  const step = Math.min(5, Math.floor(at * 6 + 0.001));
  const label = away ? "On its way" : done ? "Flick it, or press throw" : STEPS[step];

  return (
    <section className={s.hero} ref={root} aria-labelledby="plane-title">
      <header className={s.header}>
        <a className={s.brand} href="#top">
          Overwater
        </a>
        <a href="#countries">41 countries</a>
      </header>

      <div className={s.stage}>
        <div className={s.hand} ref={hand} data-done={(done && !away) || undefined} {...grip}>
          {!live && (
            // biome-ignore lint/performance/noImgElement: this block is copied into projects without next/image set up
            <img
              ref={flown}
              src={at === WAITING ? FIRST : stills[Math.round(at * 6)]}
              alt=""
              width={900}
              height={900}
              draggable={false}
            />
          )}
        </div>
      </div>

      <div className={s.words}>
        <h1 id="plane-title">Fold it here, land it there.</h1>
        <p>
          Type a letter to someone abroad. We print it in their country, fold it and post it there,
          so it is on the mat in about three days.
        </p>
        <div className={s.act}>
          <a className={s.button} href="#write">
            Write a letter
          </a>
          <span className={s.pad} ref={pad} aria-hidden="true">
            {!live && landed > 0 && (
              // biome-ignore lint/performance/noImgElement: this block is copied into projects without next/image set up
              <img src="/blocks/paper-plane/parked.webp" alt="" width={520} height={360} />
            )}
          </span>
        </div>
      </div>

      <div className={s.folder}>
        <p aria-hidden="true" key={label}>
          {label}
        </p>
        <div className={s.row}>
          <div className={s.track} style={{ "--at": at } as React.CSSProperties}>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={Math.round(at * 100)}
              aria-disabled={away}
              aria-label="Fold the sheet"
              aria-valuetext={
                done ? "Folded, ready to throw" : `${STEPS[step]}, ${Math.round(at * 100)}%`
              }
              onChange={(e) => !away && to(Number(e.target.value) / 100)}
              onKeyDown={away ? undefined : keys}
            />
            <i />
          </div>
          <button
            type="button"
            aria-disabled={away}
            onClick={() => away || (done ? launch(1250, -300) : to(1))}
          >
            {done ? "Throw" : "Fold"}
          </button>
        </div>
      </div>

      <canvas ref={canvas} data-live={live || undefined} />
      <p className={s.srOnly} aria-live="polite">
        {landed > 0 && !away ? `Landed. ${landed} so far.` : ""}
      </p>
    </section>
  );
}
