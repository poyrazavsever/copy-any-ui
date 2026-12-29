"use client";

import { Plus } from "lucide-react";
import { type KeyboardEvent, memo, type PointerEvent, useEffect, useRef } from "react";
import { drawChair } from "./chair";
import { ChairArt, toneClass } from "./chair-art";
import s from "./pricing-salon-software.module.css";
import { useSalon } from "./salon";
import { chairsText, MOST, pounds, START } from "./sums";

const places = Array.from({ length: MOST }, (_, i) => i);

/** Everyone looks at you: chairs on the left turn a little right, chairs on the right a little left. */
const face = (i: number, columns: number) => {
  const middle = (columns - 1) / 2;
  return ((middle - (i % columns)) / middle) * 24;
};

type Body = {
  /** Distance from its own place, in pixels, and its speed. */
  x: number;
  vx: number;
  turn: number;
  vt: number;
  /** Extra whole turns to make. */
  full: number;
  wait: number;
};

/* Never drawn again by React: useRolling moves it. */
const Chair = memo(function Chair({ i }: { i: number }) {
  return (
    <span className={s.chair} data-chair="" style={i < START ? undefined : { display: "none" }}>
      <ChairArt turn={face(i, MOST)} />
    </span>
  );
});

function useRolling(count: number) {
  const row = useRef<HTMLDivElement>(null);
  const move = useRef<((count: number) => void) | null>(null);

  useEffect(() => {
    const root = row.current;
    if (!root) return;
    const spots = [...root.querySelectorAll<HTMLElement>("[data-place]")];
    const chairs = [...root.querySelectorAll<HTMLElement>("[data-chair]")];
    const parts = chairs.map((c) => [...c.querySelectorAll("path")]);
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let columns = MOST;
    let on = START;
    let frame = 0;
    let last = 0;
    let exits: number[] = [];

    const measure = () => {
      const top = spots[0].offsetTop;
      columns = spots.filter((p) => p.offsetTop === top).length;
      exits = spots.map((p) => innerWidth - p.getBoundingClientRect().left + 30);
    };
    measure();

    const bodies: Body[] = places.map((i) => ({
      x: i < START ? 0 : exits[i],
      vx: 0,
      turn: i < START ? face(i, MOST) : -90,
      vt: 0,
      full: 0,
      wait: 0,
    }));

    const paint = (i: number) => {
      const b = bodies[i];
      const gone = i >= on && b.x >= exits[i];
      chairs[i].style.display = gone ? "none" : "";
      if (gone) return;
      chairs[i].style.transform = `translateX(${b.x.toFixed(1)}px)`;
      const { legs, wheels, faces } = drawChair(b.turn);
      parts[i][0].setAttribute("d", legs);
      parts[i][1].setAttribute("d", wheels);
      faces.forEach((f, k) => {
        parts[i][k + 2].setAttribute("d", f.d);
        parts[i][k + 2].setAttribute("class", toneClass[f.tone]);
      });
    };

    const goal = (i: number) => {
      const b = bodies[i];
      if (i >= on) return { x: exits[i] + 60, turn: 90 };
      // It rolls in sideways and only turns to you on the last stretch.
      const near = Math.min(1, Math.max(0, 1 - b.x / 190));
      return { x: 0, turn: -90 + (face(i, columns) + b.full + 90) * near };
    };

    const step = (t: number) => {
      const dt = Math.min(0.034, Math.max(0.001, (t - last) / 1000));
      last = t;
      let busy = false;
      bodies.forEach((b, i) => {
        if (i >= on && b.x >= exits[i]) return;
        if (b.wait > 0) {
          b.wait -= dt;
          busy = true;
          return;
        }
        for (let n = 0; n < 4; n++) {
          const h = dt / 4;
          const to = goal(i);
          b.vx += ((to.x - b.x) * 46 - b.vx * 13.2) * h;
          b.x += b.vx * h;
          b.vt += ((to.turn - b.turn) * 62 - b.vt * 10.5) * h;
          b.turn += b.vt * h;
        }
        const to = goal(i);
        const rest =
          Math.abs(to.x - b.x) + Math.abs(b.vx) < 0.4 &&
          Math.abs(to.turn - b.turn) + Math.abs(b.vt) < 0.4;
        if (rest) {
          if (b.x === to.x && b.turn === to.turn) return;
          Object.assign(b, { x: to.x, turn: to.turn, vx: 0, vt: 0 });
        } else busy = true;
        paint(i);
      });
      frame = busy ? requestAnimationFrame(step) : 0;
    };

    const run = () => {
      if (calm.matches) {
        bodies.forEach((b, i) => {
          Object.assign(b, { x: i < on ? 0 : exits[i], turn: face(i, columns), vx: 0, vt: 0 });
          Object.assign(b, { full: 0, wait: 0 });
          paint(i);
        });
      } else if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(step);
      }
    };

    move.current = (next) => {
      if (next === on) return;
      measure();
      const was = on;
      on = next;
      bodies.forEach((b, i) => {
        if (i >= was && i < next) {
          b.wait = (i - was) * 0.075;
          if (b.x >= exits[i] || chairs[i].style.display === "none") {
            Object.assign(b, { x: exits[i], vx: 0, turn: -90, vt: 0, full: 0 });
          }
        } else if (i >= next && i < was) {
          b.wait = (was - 1 - i) * 0.05;
          b.turn -= b.full;
          b.full = 0;
        }
      });
      run();
    };

    // Hello: the chairs that are already there turn round once.
    if (!calm.matches) {
      for (let i = 0; i < START; i++) {
        bodies[i].full = 360;
        bodies[i].wait = 0.35 + i * 0.09;
      }
    }
    run();

    const resize = () => {
      const had = columns;
      measure();
      if (had !== columns) run();
    };
    addEventListener("resize", resize);
    return () => {
      removeEventListener("resize", resize);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => move.current?.(count), [count]);
  return row;
}

export function ChairRow() {
  const { chairs, setChairs, best, cost, period } = useSalon();
  const row = useRolling(chairs);
  const press = useRef<{ x: number; y: number } | null>(null);

  const place = (e: PointerEvent) => {
    let near = 1;
    let least = Number.POSITIVE_INFINITY;
    row.current?.querySelectorAll("[data-place]").forEach((p, i) => {
      const r = p.getBoundingClientRect();
      const gap = Math.hypot(
        e.clientX - r.left - r.width / 2,
        (e.clientY - r.top - r.height / 2) * 1.5,
      );
      if (gap < least) [least, near] = [gap, i + 1];
    });
    setChairs(near);
  };

  const keys = (e: KeyboardEvent) => {
    const to: Record<string, number> = {
      ArrowRight: chairs + 1,
      ArrowUp: chairs + 1,
      ArrowLeft: chairs - 1,
      ArrowDown: chairs - 1,
      PageUp: chairs + 3,
      PageDown: chairs - 3,
      Home: 1,
      End: MOST,
    };
    if (!(e.key in to)) return;
    e.preventDefault();
    setChairs(to[e.key]);
  };

  return (
    <div
      ref={row}
      className={s.row}
      role="slider"
      tabIndex={0}
      aria-label="Chairs in your salon"
      aria-valuemin={1}
      aria-valuemax={MOST}
      aria-valuenow={chairs}
      aria-valuetext={`${chairsText(chairs)}. Cheapest is ${best.name}, ${pounds(cost(best))} a ${period}`}
      onKeyDown={keys}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        press.current = { x: e.clientX, y: e.clientY };
        // A finger may only want to scroll, so touch waits for a sideways move or a tap.
        if (e.pointerType === "touch") return;
        e.currentTarget.setPointerCapture(e.pointerId);
        place(e);
      }}
      onPointerMove={(e) => {
        if (!press.current) return;
        if (e.pointerType === "touch" && Math.abs(e.clientX - press.current.x) < 8) return;
        place(e);
      }}
      onPointerUp={(e) => {
        if (press.current) place(e);
        press.current = null;
      }}
      onPointerCancel={() => {
        press.current = null;
      }}
    >
      {places.map((i) => (
        <span
          key={i}
          className={s.place}
          data-place=""
          data-state={i < chairs ? "full" : i === chairs ? "next" : "free"}
          aria-hidden="true"
        >
          <span className={s.bay}>
            <span className={s.spot}>
              <Plus size={20} strokeWidth={2.25} />
            </span>
            <Chair i={i} />
          </span>
          <span className={s.number}>{i + 1}</span>
        </span>
      ))}
    </div>
  );
}
