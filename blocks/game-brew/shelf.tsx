"use client";

import { type KeyboardEvent, type PointerEvent, useRef, useState } from "react";
import { Drawing, Mark } from "./drawings";
import s from "./game-brew.module.css";
import { essences, ingredients, type Mix } from "./potions";

const words = (gives: Mix) =>
  gives.flatMap((n, i) => (n ? [`${n} ${essences[i]}`] : [])).join(" and ");

/** Tap a thing to drop it in, or carry it over with the mouse. */
export function Shelf({
  stock,
  open,
  pot,
  onAdd,
}: {
  stock: Record<string, number>;
  /** Whether the pot takes anything right now. */
  open: boolean;
  /** Where to let go. */
  pot: () => HTMLElement | null;
  /** `from` is the drawing to fly from; without it the thing was dropped by hand. */
  onAdd: (id: string, from: Element | null, x?: number) => void;
}) {
  const list = useRef<HTMLUListElement>(null);
  const held = useRef<{ x: number; y: number; ghost: HTMLElement | null } | null>(null);
  const dropped = useRef(false);
  const [at, setAt] = useState(0);

  const onKey = (e: KeyboardEvent<HTMLUListElement>) => {
    const all = [...e.currentTarget.querySelectorAll<HTMLElement>("button")];
    const row = all.filter((b) => b.offsetTop === all[0].offsetTop).length;
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -row, ArrowDown: row }[e.key];
    const to = e.key === "Home" ? 0 : e.key === "End" ? all.length - 1 : at + (step ?? 0);
    if (to === at || !all[to]) return;
    e.preventDefault();
    setAt(to);
    all[to].focus();
  };

  const down = (e: PointerEvent<HTMLButtonElement>) => {
    dropped.current = false;
    if (e.pointerType === "touch" || e.button || !open) return;
    held.current = { x: e.clientX, y: e.clientY, ghost: null };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const move = (e: PointerEvent<HTMLButtonElement>, usable: boolean) => {
    const h = held.current;
    if (!h || !usable) return;
    const art = e.currentTarget.querySelector("svg");
    if (!h.ghost) {
      if (!art || Math.hypot(e.clientX - h.x, e.clientY - h.y) < 6) return;
      const box = art.getBoundingClientRect();
      h.ghost = document.createElement("div");
      h.ghost.className = s.ghost;
      h.ghost.style.width = `${box.width}px`;
      h.ghost.append(art.cloneNode(true));
      list.current?.append(h.ghost);
    }
    const lean = Math.max(-16, Math.min(16, e.movementX * 1.4));
    h.ghost.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -60%) rotate(${lean}deg) scale(1.12)`;
  };

  const up = (e: PointerEvent<HTMLButtonElement>, id: string) => {
    const h = held.current;
    held.current = null;
    if (!h?.ghost) return;
    dropped.current = true;
    h.ghost.remove();
    const box = pot()?.getBoundingClientRect();
    if (!box || e.type === "pointercancel") return;
    const x = (e.clientX - box.left) / box.width;
    const y = (e.clientY - box.top) / box.height;
    if (x > 0 && x < 0.62 && y > 0 && y < 1)
      onAdd(id, null, Math.min(0.72, Math.max(0.28, x / 0.6)));
  };

  return (
    <ul ref={list} className={s.shelf} aria-label="Shelf" onKeyDown={onKey}>
      {ingredients.map((g, i) => {
        const usable = open && stock[g.id] > 0;
        return (
          <li key={g.id}>
            <button
              type="button"
              tabIndex={at === i ? 0 : -1}
              aria-disabled={!usable}
              data-out={!stock[g.id]}
              aria-label={`${g.name}, gives ${words(g.gives)}, ${stock[g.id]} left`}
              onFocus={() => setAt(i)}
              onPointerDown={down}
              onPointerMove={(e) => move(e, usable)}
              onPointerUp={(e) => up(e, g.id)}
              onPointerCancel={(e) => up(e, g.id)}
              onClick={(e) => {
                if (dropped.current) dropped.current = false;
                else if (usable) onAdd(g.id, e.currentTarget.querySelector("svg"));
              }}
            >
              <Drawing id={g.id} />
              <span className={s.plank} />
              <b>{g.name}</b>
              <span className={s.gives}>
                {g.gives.flatMap((n, k) =>
                  Array.from({ length: n }, (_, j) => `${essences[k]}${j}`).map((id) => (
                    <Mark key={id} of={k as 0 | 1 | 2} />
                  )),
                )}
                <i>{stock[g.id]}</i>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
