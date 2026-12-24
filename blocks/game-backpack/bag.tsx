"use client";

import {
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { inkInto } from "./blot";
import s from "./game-backpack.module.css";
import { art, type Cell, fit, type ItemId, items } from "./items";

const COLS = 4;
const places = Array.from({ length: COLS * COLS }, (_, i) => i);

type Bag = { cells: Cell[]; matches: number };
type Held = { id: ItemId; from: number; by: "pointer" | "hand" };
type Props = Bag & {
  picked: ItemId;
  onPick: (id: ItemId) => void;
  onChange: (next: Bag) => void;
};

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const spot = (i: number) => `row ${Math.floor(i / COLS) + 1}, column ${(i % COLS) + 1}`;

export function Bag({ cells, matches, picked, onPick, onChange }: Props) {
  const grid = useRef<HTMLUListElement>(null);
  const carrier = useRef<HTMLDivElement>(null);
  const [held, setHeld] = useState<Held | null>(null);
  const [hidden, setHidden] = useState<number[]>([]);
  const [over, setOver] = useState<number | null>(null);
  const [focus, setFocus] = useState(0);
  const [said, setSaid] = useState("");
  const press = useRef<{ x: number; y: number; at: number; id: number } | null>(null);
  const stopInk = useRef<() => void>(null);
  const body = useRef({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    tx: 0,
    ty: 0,
    angle: 0,
    spin: 0,
    lift: 0,
    up: 0,
    frame: 0,
    last: 0,
    land: null as (() => void) | null,
  });

  const cellAt = (i: number) => grid.current?.querySelector<HTMLElement>(`[data-cell="${i}"]`);
  const middle = useCallback((i: number) => {
    const box = grid.current?.querySelector(`[data-cell="${i}"]`)?.getBoundingClientRect();
    return box
      ? { x: box.left + box.width / 2, y: box.top + box.height / 2, w: box.width }
      : { x: 0, y: 0, w: 100 };
  }, []);

  // The thing in hand: a point that chases the pointer, and a pendulum hanging from it.
  const swing = useCallback((now: number) => {
    const b = body.current;
    const el = carrier.current;
    if (!el) return;
    const steps = Math.max(1, Math.min(6, Math.round((now - b.last) / 8)));
    b.last = now;
    const pull = b.land ? 260 : 620;
    const drag = b.land ? 25 : 42;
    for (let i = 0; i < steps; i++) {
      const dt = 0.008;
      const ax = (b.tx - b.x) * pull - b.vx * drag;
      b.vx += ax * dt;
      b.vy += ((b.ty - b.y) * pull - b.vy * drag) * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.spin +=
        (-b.angle * (b.land ? 210 : 74) - b.spin * (b.land ? 20 : 3.4) + ax * (b.land ? 0 : 0.36)) *
        dt;
      b.angle = Math.max(-46, Math.min(46, b.angle + b.spin * dt));
      b.lift += (b.up - b.lift) * 0.09;
    }
    el.style.transform = `translate3d(${b.x}px, ${b.y}px, 0)`;
    const thing = el.firstElementChild as HTMLElement;
    thing.style.transform = `rotate(${b.angle}deg) scale(${1 + b.lift * 0.16})`;
    el.style.setProperty("--lift", String(b.lift));
    const rest =
      Math.abs(b.tx - b.x) + Math.abs(b.ty - b.y) < 0.7 && Math.abs(b.vx) + Math.abs(b.vy) < 14;
    if (b.land && rest && Math.abs(b.angle) < 1) {
      b.frame = 0;
      const land = b.land;
      b.land = null;
      land();
      return;
    }
    b.frame = requestAnimationFrame(swing);
  }, []);

  const settleNow = () => {
    const b = body.current;
    cancelAnimationFrame(b.frame);
    b.frame = 0;
    const land = b.land;
    b.land = null;
    land?.();
  };

  useEffect(() => {
    const b = body.current;
    return () => {
      cancelAnimationFrame(b.frame);
      stopInk.current?.();
    };
  }, []);

  const show = (id: ItemId, i: number, x: number, y: number) => {
    const el = carrier.current;
    const b = body.current;
    const from = middle(i);
    if (!el) return;
    el.style.setProperty("--size", `${from.w}px`);
    el.querySelector("img")?.setAttribute("src", art(id));
    el.dataset.on = "";
    // The thing hangs from its top, so the anchor sits above the middle of the cell.
    Object.assign(b, {
      x: from.x,
      y: from.y - from.w * 0.32,
      vx: 0,
      vy: 0,
      tx: x,
      ty: y,
      angle: 0,
      spin: 0,
      lift: 0,
      up: 1,
      land: null,
    });
    b.last = performance.now();
    if (!b.frame) b.frame = requestAnimationFrame(swing);
  };

  const take = (i: number, by: Held["by"], x?: number, y?: number) => {
    const id = cells[i];
    if (!id) return;
    settleNow();
    stopInk.current?.();
    const at = middle(i);
    show(id, i, x ?? at.x, y ?? at.y - at.w * 0.42);
    onPick(id);
    setHeld({ id, from: i, by });
    setOver(i);
    setSaid(`${items[id].name} in hand. Choose a place.`);
  };

  const letGo = () => {
    if (carrier.current) delete carrier.current.dataset.on;
  };

  /** Keeps the old drawing in its cell until the ink has taken it. */
  const haunt = (i: number, id: ItemId | null) => {
    const ghost = cellAt(i)?.querySelector<HTMLImageElement>("[data-ghost]");
    if (!ghost) return;
    if (id) {
      ghost.src = art(id);
      ghost.dataset.on = "";
    } else delete ghost.dataset.on;
  };

  const pour = (i: number, from: ItemId[], to: ItemId) => {
    const canvas = cellAt(i)?.querySelector("canvas");
    const clear = () => {
      letGo();
      haunt(i, null);
    };
    const end = () => {
      clear();
      setHidden([]);
      if (canvas) delete canvas.dataset.on;
      stopInk.current = null;
    };
    if (!canvas || calm()) {
      end();
      return;
    }
    const begin = () => {
      clear();
      canvas.dataset.on = "";
    };
    stopInk.current = inkInto(canvas, from, to, begin, end);
  };

  const drop = (to: number | null) => {
    if (!held) return;
    const { id, from } = held;
    const goal = to ?? from;
    const other = goal === from ? null : cells[goal];
    const both = other ? fit(id, other) : undefined;
    const works = both && !(both === "lantern-lit" && matches === 0) ? both : undefined;
    const next = [...cells];
    let left = matches;

    if (works) {
      next[from] = null;
      next[goal] = works;
      if (works === "lantern-lit") {
        left -= 1;
        next[from] = "matches";
      }
      setSaid(`${items[works].name}. ${items[works].note}`);
    } else if (goal !== from) {
      next[from] = other;
      next[goal] = id;
      setSaid(
        other
          ? `${items[id].name} and ${items[other].name} changed places.`
          : `${items[id].name} put down in ${spot(goal)}.`,
      );
    } else setSaid(`${items[id].name} back in its place.`);

    const was = middle(goal);
    const b = body.current;
    const size = was.w;
    b.tx = was.x;
    b.ty = was.y - size * 0.32;
    b.up = 0;
    flushSync(() => {
      onChange({ cells: next, matches: left });
      onPick(works ?? id);
      setHeld(null);
      setOver(null);
      setFocus(goal);
      setHidden([goal]);
    });

    const put = () => {
      if (!works) {
        letGo();
        setHidden([]);
        if (!calm())
          cellAt(goal)
            ?.querySelector("img")
            ?.animate(
              [
                { transform: "scale(1.05, 0.95)" },
                { transform: "scale(0.985, 1.02)", offset: 0.45 },
                {},
              ],
              { duration: 320, easing: "ease-out" },
            );
        return;
      }
      pour(goal, other ? [other, id] : [id], works);
    };

    // Whatever stood in the way slides over to the place that came free.
    if (other && !works && !calm()) {
      const a = middle(from);
      cellAt(from)
        ?.querySelector("img")
        ?.animate([{ transform: `translate(${was.x - a.x}px, ${was.y - a.y}px)` }, {}], {
          duration: 460,
          easing: "cubic-bezier(0.25, 1.1, 0.35, 1)",
        });
    }
    if (works && other) haunt(goal, other);
    b.land = put;
    if (calm()) settleNow();
    else if (!b.frame) {
      b.last = performance.now();
      b.frame = requestAnimationFrame(swing);
    }
  };

  const under = (x: number, y: number) => {
    const box = grid.current?.getBoundingClientRect();
    if (!box) return null;
    const c = Math.floor(((x - box.left) / box.width) * COLS);
    const r = Math.floor(((y - box.top) / box.height) * COLS);
    return c >= 0 && c < COLS && r >= 0 && r < COLS ? r * COLS + c : null;
  };

  const down = (e: PointerEvent<HTMLButtonElement>, i: number) => {
    if (e.button !== 0) return;
    if (held) {
      drop(i);
      return;
    }
    const id = cells[i];
    setFocus(i);
    if (!id) return;
    onPick(id);
    press.current = { x: e.clientX, y: e.clientY, at: i, id: e.pointerId };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const move = (e: PointerEvent) => {
    const p = press.current;
    if (!p || p.id !== e.pointerId) return;
    if (!held) {
      if (Math.hypot(e.clientX - p.x, e.clientY - p.y) > 5)
        take(p.at, "pointer", e.clientX, e.clientY);
      return;
    }
    const b = body.current;
    b.tx = e.clientX;
    b.ty = e.clientY;
    setOver(under(e.clientX, e.clientY + middle(0).w * 0.12));
  };

  const up = (e: PointerEvent) => {
    const p = press.current;
    if (!p || p.id !== e.pointerId) return;
    press.current = null;
    if (held) drop(e.type === "pointercancel" ? null : over);
  };

  const step = (i: number) => {
    setFocus(i);
    cellAt(i)?.focus();
    if (!held) return;
    const at = middle(i);
    body.current.tx = at.x;
    body.current.ty = at.y - at.w * 0.42;
    setOver(i);
  };

  const key = (e: KeyboardEvent, i: number) => {
    const row = Math.floor(i / COLS);
    const col = i % COLS;
    const goes: Record<string, number> = {
      ArrowRight: col < COLS - 1 ? i + 1 : i,
      ArrowLeft: col > 0 ? i - 1 : i,
      ArrowDown: row < COLS - 1 ? i + COLS : i,
      ArrowUp: row > 0 ? i - COLS : i,
      Home: row * COLS,
      End: row * COLS + COLS - 1,
    };
    if (e.key in goes) step(goes[e.key]);
    else if (e.key === "Enter" || e.key === " ") {
      if (held) drop(i);
      else take(i, "hand");
    } else if (e.key === "Escape" && held) {
      const { from } = held;
      drop(null);
      cellAt(from)?.focus();
    } else return;
    e.preventDefault();
  };

  const place = cells.indexOf(picked);
  const near = held && over !== null && over !== held.from ? cells[over] : null;
  const fits = held && near ? fit(held.id, near) : undefined;

  const takeApart = () => {
    const thing = items[picked];
    if (!("parts" in thing) || place < 0) return;
    settleNow();
    stopInk.current?.();
    const [stays, goes] = thing.parts;
    const next = [...cells];
    next[place] = stays;
    if (picked !== "lantern-lit") {
      const free = next.indexOf(null);
      if (free < 0) return;
      next[free] = goes;
    }
    onChange({ cells: next, matches });
    onPick(stays);
    setSaid(`${items[stays].name} on its own again.`);
    setHidden([place]);
    haunt(place, picked);
    pour(place, [picked], stays);
  };

  const now = items[picked];

  return (
    <>
      <div className={s.left}>
        <h1 className={s.title}>In my bag</h1>
        <ul
          className={s.grid}
          ref={grid}
          aria-label="Things in the bag"
          data-holding={held ? "" : undefined}
        >
          {places.map((i) => {
            const id = cells[i];
            return (
              <li key={i} className={s.cell}>
                <button
                  type="button"
                  data-cell={i}
                  tabIndex={focus === i ? 0 : -1}
                  aria-label={`${id ? items[id].name : "Empty"}${id === "matches" ? `, ${matches} left` : ""}, ${spot(i)}`}
                  data-full={id ? "" : undefined}
                  data-over={held && over === i ? (fits ? "fits" : "plain") : undefined}
                  onPointerDown={(e) => down(e, i)}
                  onPointerMove={move}
                  onPointerUp={up}
                  onPointerCancel={up}
                  onFocus={() => {
                    setFocus(i);
                    if (id && !held) onPick(id);
                  }}
                  onKeyDown={(e) => key(e, i)}
                >
                  {id && (
                    /* biome-ignore lint/performance/noImgElement: static block */
                    <img
                      src={art(id)}
                      alt=""
                      width={640}
                      height={640}
                      draggable={false}
                      data-hidden={held?.from === i || hidden.includes(i) || undefined}
                    />
                  )}
                  {id === "matches" && !(held?.from === i) && (
                    <span className={s.count}>{matches}</span>
                  )}
                  {/* biome-ignore lint/performance/noImgElement: static block */}
                  <img data-ghost="" src={art("pear")} alt="" width={640} height={640} />
                  <canvas />
                  {picked === id && !held && !hidden.includes(i) && (
                    <svg className={s.mark} viewBox="0 0 100 100" aria-hidden="true">
                      <path
                        pathLength="1"
                        d="M58 5C28 1 4 22 5 52s25 45 50 43 42-25 40-50S72 6 40 8"
                      />
                    </svg>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className={s.right} key={picked}>
        {/* biome-ignore lint/performance/noImgElement: static block */}
        <img
          className={s.big}
          src={art(picked)}
          alt=""
          width={640}
          height={640}
          draggable={false}
        />
        <div className={s.words}>
          <h2>{now.name}</h2>
          <p>{now.note}</p>
          <div className={s.acts}>
            {held?.by === "hand" ? (
              <button type="button" onClick={() => drop(null)}>
                Put it back
              </button>
            ) : (
              <button type="button" onClick={() => take(place, "hand")}>
                Take it out
              </button>
            )}
            {"undo" in now && !held && (
              <button type="button" onClick={takeApart}>
                {now.undo}
              </button>
            )}
          </div>
        </div>
      </div>

      <p className={s.srOnly} aria-live="polite">
        {said}
      </p>
      <div className={s.carrier} ref={carrier} aria-hidden="true">
        <div>
          {/* biome-ignore lint/performance/noImgElement: static block */}
          <img src={art("pear")} alt="" width={640} height={640} />
        </div>
      </div>
    </>
  );
}
