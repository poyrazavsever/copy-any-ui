"use client";

import { ArrowRight, Lightbulb, RotateCcw, Undo2 } from "lucide-react";
import { type KeyboardEvent, type PointerEvent, useRef, useState } from "react";
import { Body, Head, lie } from "./animals";
import { type Board, boards, guest, has, kinds, meet, type Rect, right, same } from "./boards";
import { Dough } from "./dough";
import { Field } from "./field";
import s from "./game-animals.module.css";
import { useAwake } from "./use-awake";

type Bed = Rect & { id: number };
type Play = { beds: Bed[]; past: Bed[][] };
type Pull = { l: number; t: number; r: number; b: number };
type Hold = {
  /** The square that stays where it is, and the one that moves. */
  from: [number, number];
  to: [number, number];
  /** The bed being changed, if it was already there. */
  bed?: Bed;
  id: number;
  pull?: Pull;
};

const RULE = "Every animal wants a bed as big as its number. Drag over the squares to make one.";
const made = (picks: number[], b: Board): Bed[] =>
  picks.map((n, id) => ({ ...b.clues[n].answer, id }));
const fresh = (): Play[] => boards.map((b, i) => ({ beds: i ? [] : made([0, 2, 6], b), past: [] }));
const span = ([r, c]: [number, number], [y, x]: [number, number]): Rect => ({
  r: Math.min(r, y),
  c: Math.min(c, x),
  h: Math.abs(r - y) + 1,
  w: Math.abs(c - x) + 1,
});

export function Game() {
  const [level, setLevel] = useState(0);
  const [plays, setPlays] = useState(fresh);
  const [hold, setHold] = useState<Hold | null>(null);
  const [leaving, setLeaving] = useState<Bed[]>([]);
  const [cursor, setCursor] = useState<[number, number] | null>(null);
  const [say, setSay] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const next = useRef(100);
  const press = useRef<{ cell: [number, number]; moved: boolean; corner: [number, number] } | null>(
    null,
  );

  useAwake(root);

  const board = boards[level];
  const { size, clues } = board;
  const { beds, past } = plays[level];
  const drawn = hold && span(hold.from, hold.to);
  const shown: Bed[] = drawn
    ? [...beds.filter((b) => b.id !== hold.id), { ...drawn, id: hold.id }]
    : beds;
  const asleep = (b: Bed) => right(board, b) && !(drawn && b.id !== hold.id && meet(b, drawn));
  const abed = clues.map((k) => shown.find((b) => has(b, k.r, k.c) && asleep(b)));
  const up = abed.filter((b) => !b).length;
  const won = !hold && up === 0;
  const done = plays.map((p, i) =>
    boards[i].clues.every((k) => p.beds.some((b) => has(b, k.r, k.c) && right(boards[i], b))),
  );

  const put = (to: Bed[]) => {
    const lost = beds.filter((b) => !to.some((t) => t.id === b.id));
    setLeaving((l) => [...l.filter((b) => !to.some((t) => t.id === b.id)), ...lost]);
    setPlays((all) =>
      all.map((p, i) => (i === level ? { beds: to, past: [...p.past, p.beds] } : p)),
    );
  };

  const lay = (rect: Rect, id: number, was?: Bed) => {
    if (rect.h * rect.w < 2) return setSay("Nobody fits on one square.");
    if (was && same(rect, was)) return;
    const to = [...beds.filter((b) => b.id !== id && !meet(b, rect)), { ...rect, id }];
    put(to);
    const { count, clue } = guest(board, rect);
    const n = rect.h * rect.w;
    const left = clues.filter((k) => !to.some((b) => has(b, k.r, k.c) && right(board, b))).length;
    if (!left) setSay("Everybody is asleep. Well done.");
    else if (!count) setSay(`A bed of ${n}, but nobody is in it.`);
    else if (!clue) setSay(`${count} animals in one bed. They will never sleep.`);
    else if (clue.need === n) setSay(`The ${clue.kind} is asleep. ${left} still up.`);
    else setSay(`That bed holds ${n}. The ${clue.kind} wants ${clue.need}.`);
  };

  const remove = (bed: Bed) => {
    put(beds.filter((b) => b.id !== bed.id));
    setSay("Bed taken away.");
  };

  /** Pointer to square, not further than the board, with the rest left over in hundredths. */
  const find = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * size * 100;
    const y = ((e.clientY - box.top) / box.height) * size * 100;
    const on = (v: number) => Math.max(0, Math.min(size - 1, Math.floor(v / 100)));
    return { x, y, cell: [on(y), on(x)] as [number, number] };
  };

  const down = (e: PointerEvent<SVGSVGElement>) => {
    if (e.button || won) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const { cell } = find(e);
    const bed = beds.find((b) => has(b, ...cell));
    // On a bed the nearest corner comes along and the far one stays.
    const low = bed && cell[0] - bed.r >= (bed.h - 1) / 2;
    const far = bed && cell[1] - bed.c >= (bed.w - 1) / 2;
    const top = bed?.r ?? cell[0];
    const end = bed ? bed.r + bed.h - 1 : cell[0];
    const start = bed?.c ?? cell[1];
    const stop = bed ? bed.c + bed.w - 1 : cell[1];
    const corner: [number, number] = [low === false ? top : end, far === false ? start : stop];
    press.current = { cell, moved: false, corner };
    setCursor(null);
    setHold({
      from: [low === false ? end : top, far === false ? stop : start],
      to: corner,
      bed,
      id: bed?.id ?? next.current++,
    });
  };

  const move = (e: PointerEvent<SVGSVGElement>) => {
    const p = press.current;
    if (!p || !hold) return;
    const { x, y, cell } = find(e);
    if (cell[0] !== p.cell[0] || cell[1] !== p.cell[1]) p.moved = true;
    const on = (v: number) => Math.max(0, Math.min(size - 1, v));
    const to: [number, number] = [
      on(p.corner[0] + cell[0] - p.cell[0]),
      on(p.corner[1] + cell[1] - p.cell[1]),
    ];
    // The side in the hand leans towards it between two squares.
    const lean = (v: number, at: number) => Math.max(-17, Math.min(17, (v - at * 100 - 50) * 0.34));
    const lx = lean(x, cell[1]);
    const ly = lean(y, cell[0]);
    const pull = { l: 0, t: 0, r: 0, b: 0 };
    if (to[1] < hold.from[1] || (to[1] === hold.from[1] && lx < 0)) pull.l = lx;
    else pull.r = lx;
    if (to[0] < hold.from[0] || (to[0] === hold.from[0] && ly < 0)) pull.t = ly;
    else pull.b = ly;
    setHold({ ...hold, to, pull });
  };

  const drop = () => {
    const p = press.current;
    press.current = null;
    if (!p || !hold) return;
    setHold(null);
    if (!p.moved && hold.bed) remove(hold.bed);
    else lay(span(hold.from, hold.to), hold.id, hold.bed);
  };

  const cancel = () => {
    press.current = null;
    setHold(null);
  };

  const keys = (e: KeyboardEvent) => {
    const go = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[
      e.key
    ];
    const at = cursor ?? [0, 0];
    if (go) {
      e.preventDefault();
      const to = at.map((v, i) => Math.max(0, Math.min(size - 1, v + go[i]))) as [number, number];
      setCursor(to);
      if (hold) {
        setHold({ ...hold, to });
        const r = span(hold.from, to);
        return setSay(`${r.h} by ${r.w}, ${r.h * r.w} squares.`);
      }
      const k = clues.find((q) => q.r === to[0] && q.c === to[1]);
      const bed = beds.find((b) => has(b, ...to));
      setSay(
        `Row ${to[0] + 1}, column ${to[1] + 1}${k ? `, ${k.kind} wants ${k.need}` : ""}${bed ? `, in a bed of ${bed.h * bed.w}` : ""}.`,
      );
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (won) return;
      setCursor(at);
      if (hold) {
        setHold(null);
        lay(span(hold.from, hold.to), hold.id, hold.bed);
      } else {
        setHold({ from: at, to: at, id: next.current++ });
        setSay("Bed started. Stretch it with the arrows, then press Enter.");
      }
    } else if (e.key === "Escape" && hold) {
      cancel();
      setSay("Never mind.");
    } else if ((e.key === "Backspace" || e.key === "Delete") && !hold) {
      const bed = beds.find((b) => has(b, ...at));
      if (bed) remove(bed);
    }
  };

  const undo = () => {
    const last = past.at(-1);
    if (!last) return;
    setLeaving(beds.filter((b) => !last.some((t) => t.id === b.id)));
    setPlays((all) =>
      all.map((p, i) => (i === level ? { beds: last, past: p.past.slice(0, -1) } : p)),
    );
    setSay("One step back.");
  };

  const hint = () => {
    const k = clues.find((q) => !beds.some((b) => same(b, q.answer)));
    if (k) lay(k.answer, next.current++);
  };

  const pick = (i: number) => {
    setLevel(i);
    setLeaving([]);
    setCursor(null);
    cancel();
    setSay("");
  };

  const unsolved = [1, 2, 3, 4, 5].map((n) => (level + n) % 6).find((i) => !done[i]);
  const active = shown.find((b) => b.id === hold?.id);

  return (
    <div ref={root} className={s.game} data-night={won || undefined}>
      <Field />
      <header className={s.head}>
        <h1>Bedtime at the farm</h1>
        <p aria-live="polite" className={s.say}>
          {say || RULE}
        </p>
      </header>

      <div className={s.frame}>
        <svg
          viewBox={`0 0 ${size * 100} ${size * 100}`}
          className={s.board}
          role="application"
          // biome-ignore lint/a11y/noNoninteractiveTabindex: the board is played with the arrow keys
          tabIndex={0}
          aria-label={`Board ${level + 1}, ${size} by ${size} squares. Arrows move, Enter starts and ends a bed, Delete takes one away.`}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={drop}
          onPointerCancel={cancel}
          onKeyDown={keys}
          onFocus={(e) => e.currentTarget.matches(":focus-visible") && setCursor(cursor ?? [0, 0])}
          onBlur={() => {
            setCursor(null);
            if (!press.current) setHold(null);
          }}
        >
          <g className={s.cells}>
            {Array.from({ length: size * size }, (_, i) => i).map((i) => {
              const x = (i % size) * 100;
              const y = Math.floor(i / size) * 100;
              const k = clues.some((q) => q.c * 100 === x && q.r * 100 === y);
              return (
                <rect
                  key={i}
                  x={x + 4}
                  y={y + 4}
                  width="92"
                  height="92"
                  rx="18"
                  data-clue={k || undefined}
                  data-under={shown.some((b) => has(b, y / 100, x / 100)) || undefined}
                />
              );
            })}
          </g>
          {leaving.map((b) => (
            <Dough
              key={`${level}-${b.id}-gone`}
              rect={b}
              kind={guest(board, b).clue?.kind}
              right={right(board, b)}
              leaving
              onGone={() => setLeaving((l) => l.filter((x) => x.id !== b.id))}
            />
          ))}
          {shown.map((b) => (
            <Dough
              key={`${level}-${b.id}`}
              rect={b}
              kind={guest(board, b).clue?.kind}
              right={asleep(b)}
              pull={b.id === hold?.id ? hold.pull : undefined}
              pale={!!drawn && b.id !== hold.id && meet(b, drawn)}
            />
          ))}
          {clues.map((k, i) => {
            const bed = abed[i];
            const pose = bed && lie(bed);
            const place = (x: number, y: number, z: number) => ({
              transform: `translate(${x}px, ${y}px) scale(${z})`,
            });
            const x = (bed?.c ?? k.c) * 100;
            const y = (bed?.r ?? k.r) * 100;
            return (
              <g key={`${level}-${k.r}-${k.c}`} data-kind={k.kind} className={s.animal}>
                {bed && pose && (
                  <g transform={`translate(${x} ${y})`}>
                    <g
                      className={s.grow}
                      style={{
                        transformOrigin: `${pose.head.x}px ${pose.head.y}px`,
                        ["--wait" as string]: `${i * -0.55}s`,
                      }}
                    >
                      <Body kind={k.kind} rect={bed} />
                    </g>
                  </g>
                )}
                <g
                  className={s.headAt}
                  style={
                    pose
                      ? place(x + pose.head.x, y + pose.head.y, pose.scale)
                      : place(x + 66, y + 66, 0.54)
                  }
                >
                  <g className={s.nod} data-asleep={!!bed || undefined}>
                    <Head kind={k.kind} asleep={!!bed} />
                  </g>
                </g>
                <g
                  className={s.numberAt}
                  style={
                    pose
                      ? place(x + pose.number.x, y + pose.number.y, pose.thin ? 0.9 : 1.15)
                      : place(x + (k.need > 9 ? 31 : 27), y + 32, 1)
                  }
                >
                  <text className={s.number}>{k.need}</text>
                </g>
              </g>
            );
          })}
          {active && drawn && (
            <g
              className={s.count}
              style={{
                transform: `translate(${(drawn.c + drawn.w / 2) * 100}px, ${drawn.r ? drawn.r * 100 : (drawn.r + drawn.h) * 100}px)`,
              }}
            >
              <rect x="-29" y="-21" width="58" height="42" rx="21" />
              <text>{drawn.h * drawn.w}</text>
            </g>
          )}
          {cursor && (
            <rect
              className={s.cursor}
              x={cursor[1] * 100 + 5}
              y={cursor[0] * 100 + 5}
              width="90"
              height="90"
              rx="18"
            />
          )}
        </svg>
      </div>

      <div className={s.awake}>
        <p>
          <strong>{up || "All"}</strong> {up ? "still up" : "asleep"}
        </p>
        <svg viewBox="0 0 330 440" aria-hidden="true">
          <path className={s.moon} d="M150 20a95 95 0 1 0 95 128A78 78 0 0 1 150 20Z" />
          {clues.map((k, i) => {
            const n = abed.slice(0, i).filter((bed) => !bed).length;
            return (
              <g
                key={`${level}-${k.r}-${k.c}`}
                className={s.waiting}
                data-gone={!!abed[i] || undefined}
                style={{
                  transform: `translate(${55 + (n % 3) * 110}px, ${60 + Math.floor(n / 3) * 104}px)`,
                }}
              >
                <g>
                  <Head kind={k.kind} asleep={!!abed[i]} />
                </g>
              </g>
            );
          })}
        </svg>
      </div>

      <div className={s.tray}>
        <div className={s.boards}>
          {boards.map((b, i) => (
            <button
              key={b.clues.map((k) => k.need).join()}
              type="button"
              data-kind={kinds[i]}
              aria-current={i === level || undefined}
              aria-label={`Board ${i + 1}${done[i] ? ", asleep" : ""}`}
              onClick={() => pick(i)}
            >
              {i + 1}
            </button>
          ))}
        </div>
        <div className={s.tools}>
          {won && unsolved !== undefined ? (
            <button type="button" className={s.next} onClick={() => pick(unsolved)}>
              Next board
              <ArrowRight aria-hidden="true" />
            </button>
          ) : (
            <>
              <button type="button" onClick={undo} disabled={!past.length}>
                <Undo2 aria-hidden="true" />
                Undo
              </button>
              <button type="button" onClick={hint} disabled={won}>
                <Lightbulb aria-hidden="true" />
                Hint
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => {
              put([]);
              setSay("All beds away. Everybody is up again.");
            }}
            disabled={!beds.length}
          >
            <RotateCcw aria-hidden="true" />
            Restart
          </button>
        </div>
      </div>
    </div>
  );
}
