"use client";

import { Plus, Undo2 } from "lucide-react";
import { type CSSProperties, type PointerEvent, useEffect, useRef, useState } from "react";
import s from "./game-blocks.module.css";
import {
  type Board,
  type Color,
  deal,
  fits,
  full,
  lineCount,
  opening,
  place,
  SIZE,
  type State,
} from "./rules";
import { useCarry } from "./use-carry";

type Spot = [number, number];
type Held = { slot: number; spot: Spot | null; hand: "drag" | "keys" };
type Pop = { key: string; at: number; color: Color; wait: number; id: number };
const at = (i: number) => ({ "--r": Math.floor(i / SIZE), "--c": i % SIZE }) as CSSProperties;
const wells = Array.from({ length: SIZE * SIZE }, (_, i) => i);
const chips = [0, 1, 2, 3, 4, 5];
const STEP = 55;

export function Game() {
  const [state, setState] = useState<State>(opening);
  const [past, setPast] = useState<State[]>([]);
  const [held, setHeld] = useState<Held | null>(null);
  const [pops, setPops] = useState<Pop[]>([]);
  const [best, setBest] = useState(0);
  const [say, setSay] = useState("");
  const [gain, setGain] = useState<{ n: number; at: number; key: number } | null>(null);
  const game = useRef<HTMLDivElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const pieces = useRef<(HTMLButtonElement | null)[]>([]);
  const next = useRef(100);
  const press = useRef<{ x: number; y: number; t: number } | null>(null);

  const { tray, score } = state;
  const stuck = !pops.length && tray.every((p) => !p || !place(state.board, p));

  useEffect(() => {
    setBest(Number(localStorage.getItem("packwood-best")) || 0);
  }, []);
  useEffect(() => {
    if (score <= best) return;
    setBest(score);
    localStorage.setItem("packwood-best", String(score));
  }, [score, best]);
  useEffect(() => {
    if (!pops.length) return;
    const t = setTimeout(() => setPops([]), Math.max(...pops.map((p) => p.wait)) + 760);
    return () => clearTimeout(t);
  }, [pops]);

  const carry = useCarry(
    board,
    (spot) =>
      setHeld((h) =>
        h && (h.spot?.[0] !== spot?.[0] || h.spot?.[1] !== spot?.[1]) ? { ...h, spot } : h,
      ),
    (slot, spot) => land(slot, spot),
  );

  const land = (slot: number, [r, c]: Spot) => {
    const shape = state.tray[slot];
    if (!shape) return;
    const hit = full(state.board, shape, r, c);
    const after: Board = [...state.board];
    const mid = { r: r + (shape.h - 1) / 2, c: c + (shape.w - 1) / 2 };
    for (const [y, x] of shape.cells) {
      after[(r + y) * SIZE + c + x] = { id: next.current++, color: shape.color, fresh: true };
    }
    const lines = lineCount(hit);
    const points = shape.cells.length + hit.length * 10 * lines;
    if (hit.length) {
      // One after another, outwards from the piece that did it.
      const far = (i: number) => Math.hypot(Math.floor(i / SIZE) - mid.r, (i % SIZE) - mid.c);
      const order = [...hit].sort((a, b) => far(a) - far(b));
      setPops(
        order.flatMap((i, n) => {
          const cell = after[i];
          if (!cell) return [];
          return [
            { key: `${cell.id}-pop`, id: cell.id, at: i, color: cell.color, wait: 130 + n * STEP },
          ];
        }),
      );
      for (const i of hit) after[i] = null;
    }
    const left = state.tray.map((p, i) => (i === slot ? null : p));
    setPast([...past.slice(-19), state]);
    setState({
      board: after,
      tray: left.some(Boolean) ? left : deal(after),
      score: state.score + points,
    });
    setGain({ n: points, at: Math.round(mid.r) * SIZE + Math.round(mid.c), key: next.current });
    setHeld(null);
    setSay(
      `${shape.name} placed in row ${r + 1}, column ${c + 1}. ${
        lines ? `${lines} ${lines > 1 ? "lines" : "line"} cleared. ` : ""
      }Score ${state.score + points}.`,
    );
    // A thud that the whole board feels.
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const deep = 1.5 + shape.cells.length * 0.6;
      board.current?.parentElement?.animate(
        [
          { transform: "none" },
          { transform: `translateY(${deep}px)`, offset: 0.25 },
          { transform: "none" },
        ],
        { duration: 260, easing: "ease-out" },
      );
    }
  };

  const shapeOf = (h: Held | null) => (h ? tray[h.slot] : null);
  const shape = shapeOf(held);
  const ok = !!held?.spot && !!shape && fits(state.board, shape, ...held.spot);
  const hot = new Set(ok && held?.spot && shape ? full(state.board, shape, ...held.spot) : []);

  const back = () => {
    carry.back();
    setHeld(null);
  };
  const release = () => {
    if (ok && held?.spot) carry.drop(held.spot);
    else back();
  };
  const take = (slot: number) => {
    const p = tray[slot];
    const el = pieces.current[slot];
    if (!p || !el || carry.busy()) return;
    if (held) carry.back();
    const spot = place(state.board, p) ?? [0, 0];
    setHeld({ slot, spot, hand: "keys" });
    carry.lift(slot, p, el);
    carry.hover(spot);
    board.current?.focus({ preventScroll: true });
    setSay(`${p.name} picked up, row ${spot[0] + 1}, column ${spot[1] + 1}.`);
  };

  const grab = (e: PointerEvent<HTMLButtonElement>, slot: number) => {
    const p = tray[slot];
    if (e.button || !p || carry.busy()) return;
    if (held) carry.back();
    e.currentTarget.setPointerCapture(e.pointerId);
    press.current = { x: e.clientX, y: e.clientY, t: e.timeStamp };
    setHeld({ slot, spot: null, hand: "drag" });
    carry.lift(slot, p, e.currentTarget, { x: e.clientX, y: e.clientY });
    carry.follow({ x: e.clientX, y: e.clientY }, e.pointerType === "touch");
  };
  const drag = (e: PointerEvent) => {
    if (press.current) carry.follow({ x: e.clientX, y: e.clientY }, e.pointerType === "touch");
  };
  const letGo = (e: PointerEvent, slot: number) => {
    const p = press.current;
    press.current = null;
    if (!p || !held) return;
    // A tap picks the piece up; the next press on the board says where it goes.
    const tap = Math.hypot(e.clientX - p.x, e.clientY - p.y) < 7 && e.timeStamp - p.t < 350;
    if (tap) take(slot);
    else release();
  };

  const onBoard = (e: PointerEvent<HTMLDivElement>) => {
    if (held?.hand !== "keys" || carry.busy()) return;
    if (e.type === "pointerdown") {
      e.currentTarget.setPointerCapture(e.pointerId);
      press.current = { x: e.clientX, y: e.clientY, t: e.timeStamp };
      carry.centre();
    }
    if (e.type === "pointermove" && e.pointerType === "touch" && !press.current) return;
    if (e.type === "pointerup") {
      if (press.current) {
        press.current = null;
        if (ok) release();
      }
      return;
    }
    carry.follow({ x: e.clientX, y: e.clientY }, false);
  };

  const keys = (e: KeyboardEvent) => {
    const on = e.target as HTMLElement;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (on !== document.body && !game.current?.contains(on)) return;
    const n = Number(e.key);
    if (n >= 1 && n <= 3) return take(n - 1);
    if (e.key === "u" || e.key === "z") return undo();
    if (!held || !shape || held.hand !== "keys" || carry.busy()) return;
    if (e.key === "Escape") {
      const { slot } = held;
      back();
      pieces.current[slot]?.focus();
      return;
    }
    const [r, c] = held.spot ?? [0, 0];
    if (e.key === "Enter" || e.key === " ") {
      if (on.closest("button")) return;
      e.preventDefault();
      if (ok) release();
      else {
        setSay("It does not fit here.");
        pieces.current[held.slot]?.animate(
          [0, -7, 6, -4, 0].map((x) => ({ translate: `${x}px 0` })),
          { duration: 260 },
        );
      }
      return;
    }
    const by: Record<string, Spot> = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
    };
    if (!by[e.key]) return;
    e.preventDefault();
    const spot: Spot = [
      Math.min(SIZE - shape.h, Math.max(0, r + by[e.key][0])),
      Math.min(SIZE - shape.w, Math.max(0, c + by[e.key][1])),
    ];
    carry.hover(spot);
    setSay(
      `Row ${spot[0] + 1}, column ${spot[1] + 1}, ${fits(state.board, shape, ...spot) ? "fits" : "taken"}`,
    );
  };

  const undo = () => {
    const old = past[past.length - 1];
    if (!old || carry.busy()) return;
    if (held) back();
    setPops([]);
    setGain(null);
    setState(old);
    setPast(past.slice(0, -1));
    setSay(`Undone. Score ${old.score}.`);
  };
  const fresh = () => {
    if (carry.busy()) return;
    if (held) back();
    setPops(
      state.board.flatMap((cell, i) =>
        cell
          ? [
              {
                key: `${cell.id}-pop`,
                id: cell.id,
                at: i,
                color: cell.color,
                wait: (i % SIZE) * 28 + Math.floor(i / SIZE) * 28,
              },
            ]
          : [],
      ),
    );
    const empty: Board = Array(SIZE * SIZE).fill(null);
    setGain(null);
    setPast([]);
    setState({ board: empty, tray: deal(empty), score: 0 });
    setSay("New game.");
  };

  // The shortcuts work wherever the focus is on the page, not only on the board.
  const listen = useRef(keys);
  listen.current = keys;
  useEffect(() => {
    const run = (e: KeyboardEvent) => listen.current(e);
    window.addEventListener("keydown", run);
    return () => window.removeEventListener("keydown", run);
  }, []);

  const count = state.board.filter(Boolean).length;
  return (
    <div ref={game} className={s.game}>
      <header className={s.head}>
        <h1>Packwood</h1>
        <p>Fill a row or a column and it goes.</p>
      </header>

      <dl className={s.score}>
        <div>
          <dt>Score</dt>
          <dd>
            <Figures value={score} />
          </dd>
        </div>
        <div>
          <dt>Best</dt>
          <dd>{Math.max(best, score)}</dd>
        </div>
      </dl>

      <div className={s.frame}>
        <div
          ref={board}
          className={s.board}
          role="application"
          // biome-ignore lint/a11y/noNoninteractiveTabindex: played with the arrow keys
          tabIndex={0}
          aria-label={`Board, eight by eight, ${count} blocks on it. Press 1, 2 or 3 to pick up a piece, arrows to move it, Enter to put it down.`}
          onPointerDown={onBoard}
          onPointerMove={onBoard}
          onPointerUp={onBoard}
          data-held={held?.hand}
        >
          {wells.map((i) => (
            <i key={i} className={s.well} />
          ))}
          {ok &&
            held?.spot &&
            shape?.cells.map(([y, x]) => (
              <i
                key={`${y}-${x}`}
                className={s.ghost}
                data-color={shape.color}
                style={at(((held.spot?.[0] ?? 0) + y) * SIZE + (held.spot?.[1] ?? 0) + x)}
              />
            ))}
          {state.board.map(
            (cell, i) =>
              cell && (
                <span key={cell.id} className={s.cell} style={at(i)}>
                  <Block
                    color={cell.color}
                    kind={cell.id}
                    fresh={cell.fresh}
                    hot={hot.has(i)}
                    dull={stuck}
                  />
                </span>
              ),
          )}
          {pops.map((p) => (
            <span
              key={p.key}
              className={`${s.cell} ${s.pop}`}
              style={{ ...at(p.at), "--wait": `${p.wait}ms` } as CSSProperties}
              data-color={p.color}
            >
              <Block color={p.color} kind={p.id} />
              {chips.map((k) => (
                <i key={k} className={s.chip} style={{ "--k": k } as CSSProperties} />
              ))}
            </span>
          ))}
          {gain && gain.n > 9 && (
            <b key={gain.key} className={s.gain} style={at(gain.at)} aria-hidden="true">
              +{gain.n}
            </b>
          )}
        </div>
        {stuck && (
          <div className={s.over} role="alert">
            <strong>No room left</strong>
            <span>
              {score} points{score >= best ? ", your best yet" : ""}
            </span>
            <button type="button" className={s.key} data-color="yellow" onClick={fresh}>
              <span>Play again</span>
            </button>
          </div>
        )}
      </div>

      <div className={s.tray}>
        {tray.map((p, slot) => (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: three fixed wells
            key={slot}
            className={s.slot}
          >
            {p && (
              <button
                // A new piece in the same well drops in afresh.
                key={`${p.name}-${past.length}-${tray.filter(Boolean).length === 3}`}
                ref={(el) => {
                  pieces.current[slot] = el;
                }}
                type="button"
                className={s.piece}
                aria-label={`${p.name}, ${p.cells.length} blocks${place(state.board, p) ? "" : ", no room"}`}
                aria-pressed={held?.slot === slot}
                data-stuck={!place(state.board, p) || undefined}
                style={
                  {
                    "--w": p.w,
                    "--h": p.h,
                    "--rest": Math.min(0.56, 2.05 / Math.max(p.w, p.h)).toFixed(3),
                  } as CSSProperties
                }
                onPointerDown={(e) => grab(e, slot)}
                onPointerMove={drag}
                onPointerUp={(e) => letGo(e, slot)}
                onPointerCancel={() => {
                  press.current = null;
                  back();
                }}
                onClick={(e) => e.detail === 0 && take(slot)}
              >
                {p.cells.map(([y, x], i) => (
                  <span
                    key={`${y}-${x}`}
                    className={s.cell}
                    style={{ "--r": y, "--c": x } as CSSProperties}
                  >
                    <Block color={p.color} kind={i + slot} lifted />
                  </span>
                ))}
              </button>
            )}
          </div>
        ))}
      </div>

      <div className={s.keys}>
        <button
          type="button"
          className={s.key}
          data-color="green"
          disabled={!past.length}
          onClick={undo}
        >
          <Undo2 aria-hidden="true" />
          <span>Undo</span>
        </button>
        <button
          type="button"
          className={s.key}
          data-color="coral"
          aria-label="New game"
          onClick={fresh}
        >
          <Plus aria-hidden="true" />
          <span>New</span>
        </button>
      </div>

      <p className={s.srOnly} aria-live="polite">
        {say}
      </p>
    </div>
  );
}

function Block({
  color,
  kind,
  fresh,
  hot,
  dull,
  lifted,
}: {
  color: Color;
  kind: number;
  fresh?: boolean;
  hot?: boolean;
  dull?: boolean;
  lifted?: boolean;
}) {
  return (
    <>
      {lifted && <i className={s.shade} />}
      <i
        className={s.block}
        data-color={color}
        data-kind={kind % 4}
        data-fresh={fresh || undefined}
        data-hot={hot || undefined}
        data-dull={dull || undefined}
      />
    </>
  );
}

/** Counts up while the blocks pop. */
function Figures({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = from.current;
    const gap = value - start;
    if (gap <= 0 || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      from.current = value;
      setShown(value);
      return;
    }
    const ms = Math.min(1100, 160 + gap * 7);
    const t0 = performance.now();
    let frame = requestAnimationFrame(function step(t) {
      const k = Math.min(1, Math.max(0, (t - t0) / ms));
      from.current = Math.round(start + gap * k);
      setShown(from.current);
      if (k < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return (
    <>
      <span aria-hidden="true">{shown}</span>
      <span className={s.srOnly}>{value}</span>
    </>
  );
}
