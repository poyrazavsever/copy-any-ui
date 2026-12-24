"use client";

import { RotateCcw } from "lucide-react";
import { type PointerEvent, useEffect, useRef, useState } from "react";
import { people } from "./people";
import { advance, type Hold, makeRow, type Row, type Tag } from "./physics";
import s from "./team-badges.module.css";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const leans = [9, -13, -15, 12];

export function Line() {
  const stage = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLElement | null)[]>([]);
  const ropes = useRef<(SVGPathElement | null)[]>([]);
  const strings = useRef<(SVGPathElement | null)[]>([]);
  const [turned, setTurned] = useState([false, false, true, false]);
  const sides = useRef(turned);
  const wake = useRef(() => {});
  const m = useRef({
    rows: [] as Row[],
    tags: [] as Tag[],
    wide: 0,
    tall: 0,
    hold: undefined as Hold | undefined,
    grip: -1,
    sway: 0,
    from: { x: 0, y: 0, moved: false },
    past: { x: 0, t: 0 },
    light: { x: 0.5, y: 0.3 },
  });

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const k = m.current;
    let frame = 0;
    let last = 0;
    let clock = 0;
    let seen = true;
    let home: { x: number; y: number }[] = [];

    const draw = () => {
      k.rows.forEach((row, r) => {
        const d = row.dots.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`);
        ropes.current[r]?.setAttribute("d", d.join(""));
      });
      if (k.rows.length < 2) ropes.current[1]?.setAttribute("d", "");
      k.tags.forEach((t, i) => {
        const card = cards.current[i];
        if (!card) return;
        const roll = Math.atan2(t.top.x - t.end.x, t.end.y - t.top.y);
        const speed = (t.end.x - t.end.px) * 0.5;
        strings.current[i]?.setAttribute(
          "d",
          `M${t.hook.x.toFixed(1)} ${t.hook.y.toFixed(1)}L${t.top.x.toFixed(1)} ${t.top.y.toFixed(1)}`,
        );
        card.style.transform = `translate(${(t.top.x - home[i].x).toFixed(2)}px, ${(t.top.y - home[i].y).toFixed(2)}px) rotate(${roll.toFixed(4)}rad)`;
        const css = card.style;
        css.setProperty("--turn", `${t.turn.toFixed(2)}deg`);
        css.setProperty("--look", `${Math.max(-4, Math.min(4, -speed * 3)).toFixed(2)}px`);
        // The foil slides under a fixed light, so it moves with every turn and with the pointer.
        const slide = Math.sin(((t.turn - t.side * 180) * Math.PI) / 180) * 1.5 + roll * 2;
        const lx = slide + (k.light.x - 0.5) * 0.9;
        css.setProperty("--lx", Math.max(-1.9, Math.min(1.9, lx)).toFixed(3));
        css.setProperty("--ly", (roll + (k.light.y - 0.5) * 0.7).toFixed(3));
      });
    };

    const settle = () => {
      for (const row of k.rows) for (let i = 0; i < 240; i++) advance(row, 0.016, k.wide, k.tall);
      for (const t of k.tags) {
        for (const p of [t.top, t.end]) {
          p.px = p.x;
          p.py = p.y;
        }
        Object.assign(t, { turn: t.side * 180 + t.lean, spin: 0 });
      }
    };

    const measure = () => {
      const width = el.clientWidth;
      const first = cards.current[0];
      if (!first || !width) return;
      k.wide = first.offsetWidth;
      k.tall = first.offsetHeight;
      home = cards.current.map((c) => ({
        x: (c?.offsetLeft ?? 0) + k.wide / 2,
        y: c?.offsetTop ?? 0,
      }));
      const split = home[2].y - home[0].y > k.tall ? [0, 2] : [0];
      k.rows = split.map((start) => {
        const part = home.slice(start, split.length > 1 ? start + 2 : 4);
        const y = Number.parseFloat(getComputedStyle(el).getPropertyValue("--drop")) * k.wide;
        const line = Math.min(...part.map((p) => p.y)) - y;
        return makeRow(
          width,
          line,
          part.map((p) => p.x),
          part.map((p) => p.y - line),
          k.tall,
          leans.slice(start, start + 4),
        );
      });
      k.tags = k.rows.flatMap((r) => r.tags);
      k.tags.forEach((t, i) => {
        t.side = sides.current[i] ? 1 : 0;
      });
      k.hold = undefined;
      settle();
      draw();
      el.dataset.ready = "";
    };

    const step = (now: number) => {
      const dt = Math.min(0.03, (now - last) / 1000 || 0.016);
      last = now;
      clock += dt;
      k.sway *= Math.exp(-dt * 3.2);
      k.tags.forEach((t, i) => {
        // A breath of air, plus whatever wind the scrolling makes.
        t.gust =
          Math.sin(clock * 0.9 + i * 1.7) * 16 +
          k.sway * (k.wide / 272) * (0.6 + 0.2 * Math.sin(i * 2.4 + clock * 5));
        t.spin += k.sway * dt * 0.09 * (i % 2 ? 1 : -1);
      });
      for (const row of k.rows) {
        const own = k.hold && row.tags.includes(k.hold.tag) ? k.hold : undefined;
        advance(row, dt, k.wide, k.tall, own);
      }
      draw();
      frame = seen && !document.hidden ? requestAnimationFrame(step) : 0;
    };

    wake.current = () => {
      if (calm()) {
        for (const t of k.tags) Object.assign(t, { turn: t.side * 180 + t.lean, spin: 0 });
        draw();
      } else if (!frame && seen && !document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(step);
      }
    };

    let top = scrollY;
    const blow = (by: number) => {
      if (calm()) return;
      k.sway = Math.max(-1300, Math.min(1300, k.sway + by));
    };
    const scroll = () => {
      blow((scrollY - top) * 7);
      top = scrollY;
    };
    const wheel = (e: WheelEvent) => {
      if (document.documentElement.scrollHeight <= innerHeight + 2) blow(e.deltaY * 3);
    };
    const light = (e: globalThis.PointerEvent) => {
      k.light = { x: e.clientX / innerWidth, y: e.clientY / innerHeight };
    };
    const show = () => wake.current();

    const ro = new ResizeObserver(() => {
      measure();
      wake.current();
    });
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      wake.current();
    });
    ro.observe(el);
    io.observe(el);
    addEventListener("scroll", scroll, { passive: true });
    addEventListener("wheel", wheel, { passive: true });
    addEventListener("pointermove", light, { passive: true });
    document.addEventListener("visibilitychange", show);
    return () => {
      ro.disconnect();
      io.disconnect();
      removeEventListener("scroll", scroll);
      removeEventListener("wheel", wheel);
      removeEventListener("pointermove", light);
      document.removeEventListener("visibilitychange", show);
      cancelAnimationFrame(frame);
      frame = 0;
    };
  }, []);

  const flip = (i: number, focus = false) => {
    const next = sides.current.map((on, j) => (j === i ? !on : on));
    sides.current = next;
    setTurned(next);
    const t = m.current.tags[i];
    if (t) {
      // Always onwards in the direction it is already turning.
      t.side += t.spin < -40 ? -1 : 1;
      t.spin += t.spin < -40 ? -160 : 160;
    }
    wake.current();
    if (focus)
      requestAnimationFrame(() =>
        cards.current[i]
          ?.querySelector<HTMLElement>(`[data-face="${next[i] ? "back" : "front"}"] button`)
          ?.focus({ preventScroll: true }),
      );
  };

  const spot = (e: PointerEvent) => {
    const box = stage.current?.getBoundingClientRect();
    return { x: e.clientX - (box?.left ?? 0), y: e.clientY - (box?.top ?? 0) };
  };
  const press = (e: PointerEvent<HTMLElement>, i: number) => {
    const k = m.current;
    if (e.button || (e.target as Element).closest("a")) return;
    const p = spot(e);
    k.grip = i;
    k.from = { ...p, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent, i: number) => {
    const k = m.current;
    const t = k.tags[i];
    if (!t || calm()) return;
    const p = spot(e);
    if (k.grip === i) {
      if (!k.from.moved && Math.hypot(p.x - k.from.x, p.y - k.from.y) > 6) {
        k.from.moved = true;
        const along = (k.from.y - t.top.y) / k.tall;
        k.hold = { tag: t, along: Math.max(0.05, Math.min(1, along)), ...p };
        // Taken by the side, it twists.
        t.spin += ((k.from.x - t.top.x) / k.wide) * 260;
      }
      // The line gives, but less and less.
      const down = p.y - k.from.y;
      if (k.hold) {
        k.hold.x = p.x;
        k.hold.y = down > 0 ? k.from.y + 120 * Math.tanh(down / 120) : p.y;
      }
      return;
    }
    // A mouse brushing past pushes a little.
    if (e.pointerType !== "mouse" || e.buttons) return;
    const now = performance.now();
    const pace = (p.x - k.past.x) / Math.max(8, now - k.past.t);
    if (now - k.past.t < 60) {
      t.end.x += Math.max(-2.5, Math.min(2.5, pace * 1.1));
      t.spin += Math.max(-26, Math.min(26, pace * 9));
    }
    k.past = { x: p.x, t: now };
  };
  const release = (e: PointerEvent, i: number, off = false) => {
    const k = m.current;
    if (k.grip !== i) return;
    const p = spot(e);
    const down = p.y - k.from.y;
    const pulled = k.from.moved && down > 60 && down > Math.abs(p.x - k.from.x);
    k.grip = -1;
    k.hold = undefined;
    if (!off && (!k.from.moved || pulled)) flip(i);
  };

  return (
    <div ref={stage} className={s.stage}>
      <svg className={s.lines} aria-hidden="true">
        {[0, 1].map((i) => (
          <path
            key={i}
            ref={(el) => {
              ropes.current[i] = el;
            }}
          />
        ))}
        {people.map((p, i) => (
          <path
            key={p.id}
            ref={(el) => {
              strings.current[i] = el;
            }}
          />
        ))}
      </svg>
      <ul>
        {people.map((p, i) => (
          <li
            key={p.id}
            ref={(el) => {
              cards.current[i] = el;
            }}
            className={s.badge}
            data-turned={turned[i]}
            onPointerDown={(e) => press(e, i)}
            onPointerMove={(e) => move(e, i)}
            onPointerUp={(e) => release(e, i)}
            onPointerCancel={(e) => release(e, i, true)}
          >
            <div className={s.body}>
              <div className={s.front} data-face="front" inert={turned[i]}>
                <svg viewBox="0 0 240 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
                  {p.face}
                </svg>
                <h2>{p.name}</h2>
                <p>{p.role}</p>
                <button type="button" onClick={(e) => e.detail === 0 && flip(i, true)}>
                  <span>Read the back</span>
                  <RotateCcw aria-hidden="true" />
                </button>
              </div>
              <div className={s.back} data-face="back" inert={!turned[i]}>
                <i className={s.foil} aria-hidden="true" />
                <i className={s.sheen} aria-hidden="true" />
                <h2>{p.name}</h2>
                <p>{p.about}</p>
                <dl>
                  {p.facts.map(([a, b]) => (
                    <div key={a}>
                      <dt>{a}</dt>
                      <dd>{b}</dd>
                    </div>
                  ))}
                </dl>
                <a href={`mailto:${p.id}@hoop.example`} draggable={false}>
                  {p.id}@hoop.example
                </a>
                <button
                  type="button"
                  aria-label={`Turn ${p.name}’s badge back`}
                  onClick={(e) => e.detail === 0 && flip(i, true)}
                >
                  <RotateCcw aria-hidden="true" />
                </button>
              </div>
            </div>
            <svg className={s.clip} viewBox="0 0 32 30" aria-hidden="true">
              <circle cx="16" cy="9" r="6.5" />
              <path d="M7 14h18a2 2 0 0 1 2 1.7L29 27a2 2 0 0 1-2 2.3H5A2 2 0 0 1 3 27l2-11.3A2 2 0 0 1 7 14Z" />
              <circle cx="16" cy="21.5" r="2.2" />
            </svg>
          </li>
        ))}
      </ul>
    </div>
  );
}
