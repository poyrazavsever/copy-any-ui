"use client";

import { type CSSProperties, type PointerEvent, useEffect, useRef } from "react";
import { BOOKS, byId, pounds } from "./books";
import s from "./bookshop.module.css";
import { PLANS, type Plan, settle } from "./plan";
import { useShop } from "./shop";
import { SpineFace } from "./spine";

const everything = () => true;
const start = Object.fromEntries(
  Object.entries(PLANS).map(([size, plan]) => [size, settle(plan, everything)]),
);

/** Position of a book for each of the three shelves; CSS picks one, so no script is needed to stand. */
function place(id: string) {
  const out: Record<string, string> = {};
  for (const [size, plan] of Object.entries(PLANS) as [string, Plan][]) {
    const spot = plan.spots[id];
    const rest = start[size][id];
    out[`--x${size}`] = rest.x.toFixed(1);
    out[`--y${size}`] = rest.y.toFixed(1);
    out[`--r${size}`] = rest.angle.toFixed(4);
    out[`--d${size}`] = spot.d.toFixed(1);
    out[`--h${size}`] = spot.h.toFixed(1);
    out[`--b${size}`] = String((plan.rows - 1 - spot.row) * plan.pitch);
  }
  return out as CSSProperties;
}
const places = Object.fromEntries(BOOKS.map((b) => [b.id, place(b.id)]));

export function Wall() {
  const { shelf, basket, sold, open, reading } = useShop();
  const wall = useRef<HTMLDivElement>(null);
  const grip = useRef<{ id: string; y: number; node: HTMLElement; pulled: boolean } | null>(null);

  useEffect(() => {
    const tablet = matchMedia("(max-width: 1099px)");
    const phone = matchMedia("(max-width: 639px)");
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const fit = () => {
      shelf.calm = calm.matches;
      shelf.reset(phone.matches ? "c" : tablet.matches ? "b" : "a");
    };
    fit();
    const all = [tablet, phone, calm];
    for (const query of all) query.addEventListener("change", fit);
    return () => {
      for (const query of all) query.removeEventListener("change", fit);
      shelf.stop();
    };
  }, [shelf]);

  const down = (e: PointerEvent<HTMLButtonElement>, id: string) => {
    if (e.pointerType === "mouse" && e.button === 0)
      grip.current = { id, y: e.clientY, node: e.currentTarget, pulled: false };
  };
  const move = (e: PointerEvent) => {
    const g = grip.current;
    if (!g) return;
    const way = e.clientY - g.y;
    const pull = Math.min(1, Math.abs(way) / 56);
    g.node.style.setProperty("--pull", pull.toFixed(3));
    g.node.style.setProperty("--way", String(Math.sign(way)));
    if (pull === 1 && !g.pulled) {
      g.pulled = true;
      open(g.id);
      release();
    }
  };
  const release = () => {
    grip.current?.node.style.removeProperty("--pull");
    grip.current = null;
  };

  const left = BOOKS.length - basket.length - sold.length;
  return (
    <div className={s.wall}>
      <div
        ref={wall}
        className={s.shelves}
        onPointerMove={move}
        onPointerUp={release}
        onPointerLeave={release}
      >
        <span className={s.board} />
        <span className={s.board} />
        <span className={s.board} />
        <span className={s.board} />
        <ul>
          {BOOKS.map(({ id }) => {
            const book = byId(id);
            return (
              <li key={id}>
                <button
                  ref={(node) => shelf.add(id, node)}
                  type="button"
                  data-spine={id}
                  className={s.spine}
                  style={places[id]}
                  aria-haspopup="dialog"
                  aria-expanded={reading === id}
                  aria-label={`${book.title}, ${book.author}, ${pounds(book.price)}`}
                  onPointerDown={(e) => down(e, id)}
                  onClick={() => open(id)}
                  onDragStart={(e) => e.preventDefault()}
                >
                  <SpineFace book={book} />
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <p className={s.count} aria-live="polite">
        {left === BOOKS.length ? "Thirty books, one copy of each." : `${left} of 30 still here.`}
      </p>
    </div>
  );
}
