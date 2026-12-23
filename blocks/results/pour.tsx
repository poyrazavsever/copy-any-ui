"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import { createLiquid } from "./liquid";
import s from "./results.module.css";

export type Client = {
  name: string;
  work: string;
  bars: { label: string; value: number }[];
};

/** The percentage that would fill the whole height. */
const FULL = 46;
/** Room around the chart for the glow. Matches --bleed in the stylesheet. */
const BLEED = 60;
const DRAIN = 330;
const STAGGER = 130;

export function Pour({ clients, children }: { clients: Client[]; children: ReactNode }) {
  const [active, setActive] = useState(0);
  const chart = useRef<HTMLUListElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pour = useRef<(values: number[]) => void>(() => {});
  const client = clients[active];

  useEffect(() => {
    const list = chart.current;
    const cv = canvas.current;
    if (!list || !cv) return;
    const css = getComputedStyle(list);
    const liquid = createLiquid(
      cv,
      css.getPropertyValue("--sec-accent-cool"),
      css.getPropertyValue("--sec-accent"),
    );
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (liquid) list.dataset.liquid = "";
    const cols = [...list.children] as HTMLElement[];
    const tops = cols.map((c) => c.querySelector<HTMLElement>("[data-part=top]"));
    const nums = cols.map((c) => c.querySelector<HTMLElement>("[data-part=num]"));
    const bars = cols.map(() => ({
      v: 0,
      vel: 0,
      goal: 0,
      next: 0,
      at: 0,
      tilt: 0,
      tiltVel: 0,
      stir: 0,
    }));
    const geo = { x: [0, 0, 0, 0], half: 0, room: 0, soft: 20 };
    let raf = 0;
    let last = 0;
    let seen = false;

    function measure() {
      if (!list || !cv) return;
      const w = list.clientWidth;
      const h = list.clientHeight;
      geo.x = cols.map((c) => c.offsetLeft + c.offsetWidth / 2 + BLEED);
      geo.half = cols[0].offsetWidth / 2;
      geo.room = h - Number.parseFloat(getComputedStyle(list).paddingTop);
      geo.soft = Math.max(9, geo.half * 0.26);
      liquid?.resize(w + BLEED * 2, h + BLEED * 2);
    }

    function paint(time: number) {
      const level = bars.map((b) => (Math.max(b.v, 0) / FULL) * geo.room);
      bars.forEach((b, i) => {
        const top = tops[i];
        const num = nums[i];
        if (top) top.style.transform = `translateY(${-level[i]}px)`;
        cols[i].style.setProperty("--level", `${level[i]}px`);
        // While it rises the figure never runs past the real result.
        const shown = b.goal > 0 ? Math.min(b.v, b.goal) : b.v;
        const text = `${Math.max(0, Math.round(shown))}%`;
        if (num && num.textContent !== text) num.textContent = text;
      });
      liquid?.draw({
        time,
        x: geo.x,
        level,
        tilt: bars.map((b) => b.tilt),
        stir: bars.map((b) => 2.4 + b.stir),
        half: geo.half,
        base: BLEED,
        soft: geo.soft,
      });
    }

    function step(now: number) {
      const dt = Math.min((now - last) / 1000, 0.032);
      last = now;
      for (const [i, b] of bars.entries()) {
        if (b.at && now >= b.at) {
          b.at = 0;
          b.goal = b.next;
          b.tiltVel += (i % 2 ? -1 : 1) * 210;
        }
        // Two half steps keep the springs steady at low frame rates.
        for (let k = 0; k < 2; k++) {
          const h = dt / 2;
          const [stiff, damp] = b.goal > 0 ? [21, 6.6] : [90, 19];
          b.vel += ((b.goal - b.v) * stiff - b.vel * damp) * h;
          b.v += b.vel * h;
          b.tiltVel += (-b.tilt * 70 - b.tiltVel * 2.3) * h;
          b.tilt += b.tiltVel * h;
        }
        const busy = Math.min(Math.abs(b.vel) * 0.16, 13);
        b.stir += (busy - b.stir) * (busy > b.stir ? 0.2 : 0.022);
      }
      paint(now / 1000);
      raf = requestAnimationFrame(step);
    }

    pour.current = (values) => {
      if (still) {
        bars.forEach((b, i) => {
          b.goal = values[i];
          b.v = values[i];
        });
        paint(1);
        return;
      }
      const now = performance.now();
      const empty = bars.every((b) => b.v < 1);
      bars.forEach((b, i) => {
        b.goal = 0;
        b.next = values[i];
        b.at = now + (empty ? 200 : DRAIN) + i * STAGGER;
      });
    };

    measure();
    list.dataset.ready = "";
    const ro = new ResizeObserver(() => {
      measure();
      paint(performance.now() / 1000);
    });
    ro.observe(list);
    const io = new IntersectionObserver(
      ([e]) => {
        cancelAnimationFrame(raf);
        if (!e.isIntersecting) return;
        if (!seen) {
          seen = true;
          pour.current(cols.map((c) => Number(c.dataset.value)));
        }
        if (still) return;
        last = performance.now();
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.15 },
    );
    io.observe(list);

    // The pointer drags the surface along with it.
    function stirUp(e: PointerEvent) {
      if (still || e.pointerType === "touch") return;
      const r = (list as HTMLElement).getBoundingClientRect();
      const x = e.clientX - r.left + BLEED;
      geo.x.forEach((cx, i) => {
        if (Math.abs(x - cx) > geo.half) return;
        const b = bars[i];
        b.tiltVel += Math.max(-26, Math.min(26, e.movementX * 2.4));
        b.stir = Math.min(b.stir + Math.abs(e.movementX) * 0.05, 8);
      });
    }
    list.addEventListener("pointermove", stirUp);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      list.removeEventListener("pointermove", stirUp);
    };
  }, []);

  function choose(i: number) {
    if (i === active) return;
    setActive(i);
    pour.current(clients[i].bars.map((b) => b.value));
  }

  return (
    <div className={s.panel}>
      <div className={s.side}>
        {children}
        <fieldset className={s.clients}>
          <legend className={s.srOnly}>Choose a client</legend>
          {clients.map((c, i) => (
            <button
              key={c.name}
              type="button"
              className={s.client}
              aria-pressed={i === active}
              onClick={() => choose(i)}
            >
              {c.name}
            </button>
          ))}
        </fieldset>
        <p key={client.name} className={s.work} aria-live="polite">
          {client.work}
        </p>
      </div>
      <div className={s.stage}>
        <canvas ref={canvas} className={s.canvas} />
        <ul ref={chart} className={s.chart} aria-label={`Results for ${client.name}`}>
          {client.bars.map((b, i) => (
            <li
              // The four columns stay; only what is poured into them changes.
              key={clients[0].bars[i].label}
              className={s.col}
              data-value={b.value}
              style={{ "--i": i, "--share": clients[0].bars[i].value / FULL } as CSSProperties}
            >
              <span className={s.srOnly}>{`${b.label}: ${b.value}%`}</span>
              <span className={s.bar} aria-hidden="true" />
              <span className={s.top} data-part="top" aria-hidden="true">
                <span key={b.label} className={s.label}>
                  {b.label}
                </span>
                {/* Written by the loop from here on, so React never changes it. */}
                <span className={s.num} data-part="num">{`${clients[0].bars[i].value}%`}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
