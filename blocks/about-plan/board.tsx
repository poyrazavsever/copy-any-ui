"use client";

import { Move } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import s from "./about-plan.module.css";
import { type Cols, facts, home, type Layout, place, rows, type Spot } from "./facts";

type Hold = { id: string; from: Layout; px: number; py: number; cell: number; cols: Cols };

/** Height lines of a river valley: one bend, pushed outwards line by line. */
const LINES = Array.from({ length: 15 }, (_, n) => {
  const k = n - 7;
  const points = Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    const mid = 330 + 190 * Math.sin(t * 5.4 + 0.5) - 120 * t;
    const open = 15 + 26 * Math.sin(t * 3.3 + 0.4) ** 2 + 5 * Math.sin(t * 11 + k * 0.5);
    const y = mid + Math.sign(k) * 12 + k * open;
    return `${Math.round(t * 1440)} ${y.toFixed(1)}`;
  });
  return { k, d: `M${points.join("L")}` };
});

const sameSpot = (a: Spot, b: Spot) => a.x === b.x && a.y === b.y;

export function Board() {
  const [plans, setPlans] = useState(() => ({ 12: home(12), 8: home(8), 4: home(4) }));
  const [held, setHeld] = useState<string | null>(null);
  const [set, setSet] = useState<string | null>(null);
  const [cols, setCols] = useState<Cols>(12);
  const [say, setSay] = useState("");
  const board = useRef<HTMLUListElement>(null);
  const hold = useRef<Hold | null>(null);

  useEffect(() => {
    const el = board.current;
    if (!el) return;
    const read = () =>
      setCols(Number(getComputedStyle(el).getPropertyValue("--cols").trim() || 12) as Cols);
    read();
    const fit = new ResizeObserver(read);
    fit.observe(el);
    // Below the first screen the panels lie a little loose until you get there.
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!calm && el.getBoundingClientRect().top > innerHeight) el.dataset.loose = "";
    const eye = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        delete el.dataset.loose;
        eye.disconnect();
      },
      { rootMargin: "0px 0px -22% 0px" },
    );
    eye.observe(el);
    return () => {
      fit.disconnect();
      eye.disconnect();
    };
  }, []);

  const plan = plans[cols];
  const moved = facts.some((f) => !sameSpot(plan[f.id], f.at[cols]));
  const put = (next: Layout, on = cols) => setPlans((p) => ({ ...p, [on]: next }));

  const down = (e: PointerEvent<HTMLLIElement>, id: string) => {
    const grip = (e.target as HTMLElement).closest("button");
    // A finger on a panel scrolls the page; the grip is there to move it.
    if (e.button || hold.current || (e.pointerType !== "mouse" && !grip)) return;
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    const cell = (board.current?.clientWidth ?? 1200) / cols;
    hold.current = { id, from: plan, px: e.clientX, py: e.clientY, cell, cols };
    setHeld(id);
    setSet(null);
  };

  const move = (e: PointerEvent<HTMLLIElement>) => {
    const h = hold.current;
    const f = facts.find((q) => q.id === h?.id);
    if (!h || !f) return;
    const was = h.from[f.id];
    // Over the edge the panel follows with less and less will.
    const soft = (v: number, max: number) => {
      const top = max * h.cell;
      const over = v < 0 ? v : v > top ? v - top : 0;
      return v - over + Math.sign(over) * 40 * (1 - Math.exp(-Math.abs(over) / 90));
    };
    const x = soft(was.x * h.cell + e.clientX - h.px, h.cols - f.w);
    const y = soft(was.y * h.cell + e.clientY - h.py, rows[h.cols] - f.h);
    e.currentTarget.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    const near = (v: number, max: number) => Math.max(0, Math.min(max, Math.round(v / h.cell)));
    const to = { x: near(x, h.cols - f.w), y: near(y, rows[h.cols] - f.h) };
    if (sameSpot(to, plan[f.id])) return;
    const next = place(h.from, f.id, to, h.cols);
    if (next) put(next, h.cols);
  };

  const up = (e: PointerEvent<HTMLLIElement>) => {
    const h = hold.current;
    if (!h) return;
    hold.current = null;
    e.currentTarget.style.transform = "";
    if (e.type === "pointercancel") put(h.from, h.cols);
    setHeld(null);
    setSet(h.id);
  };

  const keys = (e: KeyboardEvent, id: string) => {
    const by = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[
      e.key
    ];
    const f = facts.find((q) => q.id === id);
    if (!by || !f) return;
    e.preventDefault();
    const to = { x: plan[id].x + by[0], y: plan[id].y + by[1] };
    const inside = to.x >= 0 && to.y >= 0 && to.x <= cols - f.w && to.y <= rows[cols] - f.h;
    const next = inside && place(plan, id, to, cols);
    if (!next) return setSay("No room there.");
    put(next);
    setSet(id);
    setSay(`Column ${to.x + 1}, row ${to.y + 1}.`);
  };

  const active = facts.find((f) => f.id === held);
  const spot = active && plan[active.id];

  return (
    <section className={s.facts} id="facts" aria-labelledby="facts-title">
      <h2 id="facts-title" className={s.unseen}>
        The office in six facts
      </h2>
      <svg
        className={s.river}
        viewBox="0 0 1440 660"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        {LINES.map(({ k, d }) => (
          <path key={k} d={d} data-bank={Math.abs(k) === 1 || undefined} />
        ))}
      </svg>
      <ul className={s.board} ref={board} data-held={held ? "" : undefined}>
        {facts.map((f, i) => (
          <li
            key={f.id}
            className={s.panel}
            data-look={f.look}
            data-held={held === f.id || undefined}
            data-set={set === f.id || undefined}
            style={
              {
                "--i": i,
                "--w": f.w,
                "--h": f.h,
                "--ax": plans[12][f.id].x,
                "--ay": plans[12][f.id].y,
                "--bx": plans[8][f.id].x,
                "--by": plans[8][f.id].y,
                "--cx": plans[4][f.id].x,
                "--cy": plans[4][f.id].y,
                "--lx": `${[-34, 26, 38, -30, 44, -40][i]}px`,
                "--ly": `${[28, 46, -30, 38, 34, 42][i]}px`,
              } as CSSProperties
            }
            onPointerDown={(e) => down(e, f.id)}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
          >
            <div className={s.card}>
              <button
                type="button"
                aria-label={`Move ${f.big}${f.unit ? ` ${f.unit}` : ""}, use the arrow keys`}
                onKeyDown={(e) => keys(e, f.id)}
              >
                <Move size={17} strokeWidth={1.5} aria-hidden="true" />
              </button>
              {f.look === "span" && (
                <svg viewBox="0 0 200 40" aria-hidden="true" className={s.arch}>
                  <path d="M0 34H200M6 34C50-6 150-6 194 34M30 34V18M53 34V9.500M77 34V5M100 34V4M123 34V5M147 34V9.500M170 34V18" />
                </svg>
              )}
              <p>
                <strong>
                  {f.big}
                  {f.unit && <small> {f.unit}</small>}
                </strong>
                <span>{f.text}</span>
              </p>
            </div>
          </li>
        ))}
        {active && spot && (
          <li
            className={s.guides}
            aria-hidden="true"
            style={
              {
                "--x": spot.x,
                "--y": spot.y,
                "--w": active.w,
                "--h": active.h,
              } as CSSProperties
            }
          >
            <i />
            <i />
            <i />
            <i />
            <b />
          </li>
        )}
      </ul>
      <button
        type="button"
        className={s.back}
        data-on={(moved && !held) || undefined}
        disabled={!moved}
        onClick={() => {
          put(home(cols));
          setSet(null);
          setSay("Everything is back in its place.");
        }}
      >
        Put them back
      </button>
      <span className={s.unseen} aria-live="polite">
        {say}
      </span>
    </section>
  );
}
