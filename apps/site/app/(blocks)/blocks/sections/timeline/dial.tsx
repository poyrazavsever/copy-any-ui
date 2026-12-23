"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { type KeyboardEvent, useCallback, useEffect, useRef, useState } from "react";
import s from "./timeline.module.css";

export interface Chapter {
  year: number;
  title: string;
  text: string;
}

/** Degrees between two years on the dial. */
const STEP = 30;
const CELLS = Array.from({ length: 48 }, (_, i) => i * 7.5);
const NOTCHES = Array.from({ length: 120 }, (_, i) => i * 3);
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
const PLACES = [3, 2, 1, 0];

const mod = (n: number, m: number) => ((n % m) + m) % m;
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
/** Two decimals, so server and browser print the same path. */
const f = (n: number) => n.toFixed(2);

/** A slice of a ring around 0,0 between two radii and two angles. */
function slice(r1: number, r2: number, from: number, to: number) {
  const p = (r: number, a: number) => {
    const t = (a * Math.PI) / 180;
    return `${f(r * Math.cos(t))} ${f(r * Math.sin(t))}`;
  };
  return `M${p(r1, from)}L${p(r2, from)}A${r2} ${r2} 0 0 1 ${p(r2, to)}L${p(r1, to)}A${r1} ${r1} 0 0 0 ${p(r1, from)}Z`;
}

export function Dial({
  chapters,
  start,
  className,
}: {
  chapters: Chapter[];
  start: number;
  className: string;
}) {
  const [active, setActive] = useState(start);
  const box = useRef<HTMLDivElement>(null);
  const ring = useRef<SVGGElement>(null);
  const gear = useRef<SVGGElement>(null);
  const band = useRef<SVGCircleElement>(null);
  const reels = useRef<HTMLDivElement>(null);
  const goTo = useRef<(i: number) => void>(() => {});
  const max = chapters.length - 1;

  useEffect(() => {
    const el = box.current;
    const hit = band.current;
    const reelBox = reels.current;
    if (!el || !hit || !reelBox) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const years = chapters.map((c) => c.year);
    const cells = [...el.querySelectorAll<SVGPathElement>("[data-cell]")];
    const labels = [...el.querySelectorAll<SVGTextElement>("[data-label]")];
    const cols = [...reelBox.querySelectorAll<HTMLElement>("[data-reel]")];

    let pos = still.matches ? start : start - 1.7; // where the dial is, in years-on-the-dial
    let vel = 0; // per second
    let goal = start;
    let dragging = false;
    let nearest = start;
    let raf = 0;
    let last = 0;
    let visible = true;
    let widths: number[] = [];
    let height = 0;
    let fromLeft = false;

    const measure = () => {
      const spans = [...cols[0].children] as HTMLElement[];
      widths = spans.map((d) => d.getBoundingClientRect().width);
      height = spans[0].offsetHeight;
      fromLeft = getComputedStyle(reelBox).textAlign === "left";
    };

    const paintYear = () => {
      const p = clamp(pos, 0, max);
      const i = Math.min(Math.floor(p), max - 1);
      const value = years[i] + (years[i + 1] - years[i]) * (p - i);
      // An odometer: a column only moves while the one to its right goes from 9 to 0.
      let carry = value - Math.floor(value);
      let rest = Math.floor(value);
      let right = 0;
      const turns: [number, number][] = [];
      for (let c = cols.length - 1; c >= 0; c--) {
        const digit = rest % 10;
        rest = Math.floor(rest / 10);
        const turn = digit + carry;
        const width = widths[digit] + (widths[digit + 1] - widths[digit]) * carry;
        right += width;
        turns[c] = [right, turn];
        carry = digit === 9 ? carry : 0;
      }
      turns.forEach(([x, turn], c) => {
        const left = (fromLeft ? right : 0) - x;
        cols[c].style.transform =
          `translate3d(${left.toFixed(2)}px,${(-turn * height).toFixed(2)}px,0)`;
      });
    };

    const paint = () => {
      const angle = pos * STEP;
      if (ring.current) ring.current.style.transform = `rotate(${angle.toFixed(3)}deg)`;
      if (gear.current) gear.current.style.transform = `rotate(${(-angle * 0.6).toFixed(3)}deg)`;
      cells.forEach((cell, i) => {
        const away = Math.abs(mod(CELLS[i] + 3.75 + angle + 180, 360) - 180);
        const lit = clamp(1 - away / 34, 0, 1);
        cell.style.opacity = (0.42 + 0.58 * lit * lit).toFixed(3);
      });
      labels.forEach((label, i) => {
        // The year under the needle is already the big one, so its label steps back. Only the neighbours show.
        const away = Math.abs(i - pos);
        label.style.opacity = clamp(Math.min(away * 2.2 - 0.5, 4.2 - away * 2.4), 0, 0.85).toFixed(
          3,
        );
      });
      paintYear();
      const n = clamp(Math.round(pos), 0, max);
      if (n !== nearest) {
        nearest = n;
        setActive(n);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
      last = now;
      raf = 0;
      if (!dragging) {
        // Slightly under-damped spring: the dial clicks into the year instead of gliding past it.
        vel += ((goal - pos) * 95 - vel * 15.5) * dt;
        pos += vel * dt;
        if (Math.abs(goal - pos) < 0.0006 && Math.abs(vel) < 0.004) {
          pos = goal;
          vel = 0;
          paint();
          return;
        }
      }
      paint();
      if (visible && !dragging) raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (raf || !visible) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const settle = (to: number) => {
      goal = clamp(Math.round(to), 0, max);
      if (still.matches) {
        pos = goal;
        vel = 0;
        paint();
      } else wake();
    };
    goTo.current = settle;

    const angleAt = (e: PointerEvent) => {
      const r = hit.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2);
      const y = e.clientY - (r.top + r.height / 2);
      return (Math.atan2(y, x) * 180) / Math.PI;
    };

    let grab = 0;
    let raw = 0;
    let moved = 0;
    let stamp = 0;
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      dragging = true;
      moved = 0;
      vel = 0;
      raw = pos;
      grab = angleAt(e);
      stamp = e.timeStamp;
      el.setPointerCapture(e.pointerId);
      el.dataset.drag = "";
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const a = angleAt(e);
      const step = (mod(a - grab + 180, 360) - 180) / STEP;
      grab = a;
      raw += step;
      moved += Math.abs(step);
      const over = raw < 0 ? raw : raw > max ? raw - max : 0;
      const next = raw - over + Math.sign(over) * (1 - Math.exp(-Math.abs(over) * 1.2)) * 0.45;
      const dt = Math.max(0.004, (e.timeStamp - stamp) / 1000);
      stamp = e.timeStamp;
      vel = vel * 0.6 + ((next - pos) / dt) * 0.4;
      pos = next;
      paint();
    };
    const up = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      delete el.dataset.drag;
      const onKnob = (e.target as Element).closest?.("[data-knob]");
      if (moved < 0.04) {
        // A press without a drag: bring the pressed tick to the needle.
        vel = 0;
        settle(onKnob ? pos : pos - angleAt(e) / STEP);
        return;
      }
      if (e.timeStamp - stamp > 90) vel = 0;
      vel = clamp(vel, -14, 14);
      settle(pos + vel * 0.22);
    };

    // The wheel turns the dial only when the gesture starts on the ring, and lets the page go on at both ends.
    let pageWheel = 0;
    let push = 0;
    let lastWheel = 0;
    const anyWheel = (e: WheelEvent) => {
      if (!(e.target instanceof Element && el.contains(e.target))) pageWheel = e.timeStamp;
    };
    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      if (e.timeStamp - pageWheel < 220) {
        pageWheel = e.timeStamp;
        return;
      }
      const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      const dir = Math.sign(delta);
      if ((dir > 0 && goal >= max) || (dir < 0 && goal <= 0)) {
        if (e.timeStamp - lastWheel < 220) {
          // Same gesture that reached the end: swallow it, so the page does not lurch.
          lastWheel = e.timeStamp;
          e.preventDefault();
        }
        return;
      }
      e.preventDefault();
      if (e.timeStamp - lastWheel > 220 || dir !== Math.sign(push)) push = 0;
      lastWheel = e.timeStamp;
      push += e.deltaMode === 1 ? delta * 32 : delta;
      if (Math.abs(push) >= 80) {
        push = 0;
        settle(goal + dir);
      }
    };

    measure();
    paint();
    wake();
    document.fonts.ready.then(() => {
      measure();
      paint();
    });
    const ro = new ResizeObserver(() => {
      measure();
      paint();
    });
    ro.observe(reelBox);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && pos !== goal && !dragging) wake();
    });
    io.observe(reelBox.closest("section") ?? reelBox);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("wheel", wheel, { passive: false });
    addEventListener("wheel", anyWheel, { passive: true, capture: true });
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("wheel", wheel);
      removeEventListener("wheel", anyWheel, { capture: true });
    };
  }, [chapters, max, start]);

  const onKey = useCallback(
    (e: KeyboardEvent) => {
      const to = {
        ArrowUp: active + 1,
        ArrowRight: active + 1,
        ArrowDown: active - 1,
        ArrowLeft: active - 1,
        PageUp: active + 2,
        PageDown: active - 2,
        Home: 0,
        End: max,
      }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      goTo.current(to);
    },
    [active, max],
  );

  return (
    <section className={className}>
      <h2 className={s.heading}>Our story</h2>

      <div
        ref={box}
        className={s.dial}
        role="slider"
        tabIndex={0}
        aria-label="Year"
        aria-orientation="vertical"
        aria-valuemin={chapters[0].year}
        aria-valuemax={chapters[max].year}
        aria-valuenow={chapters[active].year}
        aria-valuetext={`${chapters[active].year}, ${chapters[active].title}`}
        onKeyDown={onKey}
      >
        <svg viewBox="-600 -600 1200 1200" className={s.face} aria-hidden="true">
          <circle r="424" className={s.hairline} />
          <g ref={gear} className={s.turn}>
            {NOTCHES.map((a) => (
              <path key={a} d={slice(436, 452, a + 0.25, a + 2.75)} className={s.notch} />
            ))}
          </g>
          <g ref={ring} className={s.turn}>
            {CELLS.map((a) => (
              <path key={a} data-cell d={slice(468, 556, a + 0.2, a + 7.3)} className={s.cell} />
            ))}
            {chapters.map((c, i) => (
              <text
                key={c.year}
                data-label
                x="574"
                dominantBaseline="central"
                transform={`rotate(${-i * STEP})`}
                className={s.label}
              >
                {c.year}
              </text>
            ))}
          </g>
          <circle ref={band} r="512" className={s.band} />
        </svg>
        <span className={s.needle} aria-hidden="true" />
        <span className={s.knob} data-knob aria-hidden="true">
          <ChevronUp />
          <ChevronDown />
        </span>
      </div>

      <div className={s.year} aria-hidden="true">
        <div ref={reels} className={s.reels}>
          {PLACES.map((p) => (
            <div key={p} data-reel className={s.reel}>
              {DIGITS.map((d, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: a fixed strip of digits, 0 is there twice
                <span key={i}>{d}</span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className={s.stories}>
        {chapters.map((c, i) => (
          <article
            key={c.year}
            className={s.story}
            data-state={i === active ? "on" : i < active ? "before" : "after"}
            aria-hidden={i !== active}
          >
            <h3>{c.title}</h3>
            <p>{c.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
