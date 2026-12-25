"use client";

import { ArrowRight, FlipHorizontal2, Lightbulb, RotateCcw, Undo2 } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import s from "./game-stitch.module.css";
import { INNER, type Needle, needle, paintBack, paintCloth, reach, SHIFT } from "./needle";
import { answer, begun, pictures } from "./pictures";
import { colOf, deduce, NOTE, rowOf, runs, sameRuns } from "./rules";
import { Chalk, MiniHoop, Reel } from "./things";

type Play = { cells: number[]; past: number[][] };
type Stroke = {
  id: number;
  mode: number;
  tool: number;
  at: number;
  seen: Set<number>;
  from: number[];
};

const goals = pictures.map(answer);
const RULE =
  "Each number is a group of stitches side by side. Between two groups of one colour there is a gap.";
const fresh = (): Play[] =>
  pictures.map((p, i) => ({ cells: i ? goals[i].map(() => 0) : begun(p), past: [] }));
const finished = (cells: number[], goal: number[]) =>
  goal.every((v, i) => v === (cells[i] === NOTE ? 0 : cells[i]));

export function Game() {
  const [level, setLevel] = useState(0);
  const [plays, setPlays] = useState(fresh);
  const [tool, setTool] = useState(1);
  const [cursor, setCursor] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const [ending, setEnding] = useState(false);
  const [turned, setTurned] = useState(false);
  const [say, setSay] = useState("");
  const hoop = useRef<HTMLDivElement>(null);
  const cloth = useRef<HTMLCanvasElement>(null);
  const work = useRef<HTMLCanvasElement>(null);
  const back = useRef<HTMLCanvasElement>(null);
  const sew = useRef<Needle | null>(null);
  const stroke = useRef<Stroke | null>(null);
  const waits = useRef<number[]>([]);

  const picture = pictures[level];
  const { size, threads } = picture;
  const goal = goals[level];
  const { cells, past } = plays[level];
  const won = finished(cells, goal);
  const clues = useMemo(() => {
    const lines = Array.from({ length: size }, (_, i) => i);
    return {
      rows: lines.map((r) => runs(rowOf(goal, size, r))),
      cols: lines.map((c) => runs(colOf(goal, size, c))),
    };
  }, [goal, size]);
  const done = plays.map((p, i) => finished(p.cells, goals[i]));

  // What the drawing needs when the hoop changes its size.
  const now = useRef({ level, cells, tool });
  now.current = { level, cells, tool };

  useEffect(() => {
    const [el, a, b] = [hoop.current, cloth.current, work.current];
    if (!el || !a || !b) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hand = needle(b, still);
    sew.current = hand;
    const fit = () => {
      const { level: l, cells: c, tool: t } = now.current;
      const wide = Math.round(el.clientWidth * Math.min(2, devicePixelRatio || 1));
      for (const canvas of [a, b, back.current])
        if (canvas) {
          canvas.width = wide;
          canvas.height = wide;
        }
      paintCloth(a, pictures[l].size);
      if (back.current && finished(c, goals[l])) paintBack(back.current, pictures[l], goals[l]);
      const col = pictures[l].threads[t === NOTE ? 0 : t - 1] ?? pictures[l].threads[0];
      hand.open(pictures[l], c, col.colour, finished(c, goals[l]));
    };
    fit();
    let later = 0;
    const eye = new ResizeObserver(() => {
      clearTimeout(later);
      later = window.setTimeout(fit, 80);
    });
    eye.observe(el);
    const hide = () => (document.hidden ? hand.stop() : hand.wake());
    document.addEventListener("visibilitychange", hide);
    const timers = waits.current;
    return () => {
      eye.disconnect();
      clearTimeout(later);
      timers.forEach(clearTimeout);
      hand.stop();
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);

  const colourOf = (t: number, l = level) =>
    (pictures[l].threads[t === NOTE ? 0 : t - 1] ?? pictures[l].threads[0]).colour;

  const store = (to: number[], step?: number[]) =>
    setPlays((all) =>
      all.map((p, i) =>
        i === level ? { cells: to, past: step ? [...p.past.slice(-80), step] : p.past } : p,
      ),
    );

  /** Puts squares in, tells the needle, and looks whether the picture is ready. */
  const change = (list: [number, number][], step?: number[]) => {
    const to = [...now.current.cells];
    for (const [i, v] of list) {
      if (to[i] === v) continue;
      to[i] = v;
      sew.current?.set(i, v);
    }
    now.current.cells = to;
    if (finished(to, goal)) {
      to.forEach((v, i) => {
        if (v !== NOTE) return;
        to[i] = 0;
        sew.current?.set(i, 0);
      });
      stroke.current = null;
      setEnding(true);
      setCursor(null);
      setOver(null);
      setSay("That was the last one. Now the small things.");
      sew.current?.hand(null);
      sew.current?.finish(() => {
        if (back.current) paintBack(back.current, picture, goal);
        waits.current = [
          window.setTimeout(() => {
            flip(true);
            setSay(`${picture.name}. This is what the back looks like.`);
          }, 700),
          window.setTimeout(() => {
            flip(false);
            setEnding(false);
            setSay(`${picture.name}, finished.`);
          }, 3900),
        ];
      });
    }
    store(to, step);
  };

  const flip = (to: boolean) => {
    // The thread is cut and the needle put away: only a finished cloth is turned.
    sew.current?.hide(true);
    setTurned(to);
  };

  const spot = (e: PointerEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * size;
    const y = ((e.clientY - box.top) / box.height) * size;
    const on = (v: number) => Math.max(0, Math.min(size - 1, Math.floor(v)));
    return { x, y, i: on(y) * size + on(x) };
  };
  const visit = (i: number) => {
    const k = stroke.current;
    if (!k || k.seen.has(i)) return;
    const was = now.current.cells[i];
    if (k.seen.size && was !== (k.mode ? 0 : k.tool)) return;
    const first = !k.seen.size;
    k.seen.add(i);
    change([[i, k.mode]], first ? k.from : undefined);
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (won || stroke.current || (e.button && e.button !== 2)) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const { x, y, i } = spot(e);
    const using = e.button === 2 ? NOTE : tool;
    const from = now.current.cells;
    setCursor(null);
    setOver(i);
    if (using !== NOTE) sew.current?.hand([x, y]);
    const mode = from[i] === using ? 0 : using;
    stroke.current = { id: e.pointerId, mode, tool: using, at: i, seen: new Set(), from };
    visit(i);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (won) return;
    const { x, y, i } = spot(e);
    setOver(i);
    if (tool !== NOTE) sew.current?.hand([x, y]);
    const k = stroke.current;
    if (!k || k.id !== e.pointerId || i === k.at) return;
    // Quick hands jump over squares; walk the ones between.
    const [ax, ay, bx, by] = [k.at % size, Math.floor(k.at / size), i % size, Math.floor(i / size)];
    const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
    k.at = i;
    for (let q = 1; q <= n; q++)
      visit(Math.round(ay + ((by - ay) * q) / n) * size + Math.round(ax + ((bx - ax) * q) / n));
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    if (stroke.current?.id === e.pointerId) stroke.current = null;
    if (e.pointerType !== "mouse") leave();
  };
  const leave = () => {
    if (stroke.current) return;
    setOver(null);
    sew.current?.hand(null);
  };

  const choose = (t: number) => {
    setTool(t);
    now.current.tool = t;
    if (t !== NOTE) sew.current?.thread(colourOf(t));
    else sew.current?.hand(null);
  };
  const word = (v: number) => (v === NOTE ? "marked empty" : v ? threads[v - 1].name : "empty");
  const read = (list: { c: number; n: number }[]) =>
    list.map((r) => `${r.n}${threads.length > 1 ? ` ${threads[r.c - 1].name}` : ""}`).join(", ") ||
    "none";

  const undo = () => {
    const to = past.at(-1);
    if (!to || won) return;
    to.forEach((v, i) => {
      if (v !== now.current.cells[i]) sew.current?.set(i, v);
    });
    now.current.cells = to;
    setPlays((all) =>
      all.map((p, i) => (i === level ? { cells: to, past: p.past.slice(0, -1) } : p)),
    );
    setSay("One step back.");
  };
  const hint = () => {
    if (won) return;
    const at = (i: number) => `row ${Math.floor(i / size) + 1}, column ${(i % size) + 1}`;
    const wrong = cells.findIndex((v, i) => v && (v === NOTE ? 0 : v) !== goal[i]);
    if (wrong >= 0) {
      change([[wrong, 0]], cells);
      setCursor(wrong);
      return setSay(`Not in ${at(wrong)}. It is out again.`);
    }
    const next = deduce(cells, goal, size, threads.length);
    if (!next) return;
    change([[next.i, next.v]], cells);
    if (finished(now.current.cells, goal)) return;
    setCursor(next.i);
    setSay(
      next.v === NOTE
        ? `The numbers of ${next.line} leave this square empty.`
        : `The numbers of ${next.line} say that this square is ${threads[next.v - 1].name.toLowerCase()}.`,
    );
  };
  const show = (l: number, to?: number[]) => {
    waits.current.forEach(clearTimeout);
    stroke.current = null;
    const list = to ?? plays[l].cells;
    setLevel(l);
    setTool(1);
    setCursor(null);
    setEnding(false);
    setTurned(false);
    setSay("");
    now.current = { level: l, cells: list, tool: 1 };
    const a = cloth.current;
    if (a) paintCloth(a, pictures[l].size);
    if (back.current && finished(list, goals[l])) paintBack(back.current, pictures[l], goals[l]);
    sew.current?.hide(finished(list, goals[l]));
    // A copy, so that the same picture is laid out anew as well.
    sew.current?.open({ ...pictures[l] }, list, colourOf(1, l), finished(list, goals[l]));
  };
  const restart = () => {
    const none = cells.map(() => 0);
    setPlays((all) => all.map((p, i) => (i === level ? { cells: none, past: [] } : p)));
    show(level, none);
  };

  const keys = (e: KeyboardEvent) => {
    if (won) return;
    const at = cursor ?? 0;
    const go = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[
      e.key
    ];
    if (go) {
      const x = Math.max(0, Math.min(size - 1, (at % size) + go[0]));
      const y = Math.max(0, Math.min(size - 1, Math.floor(at / size) + go[1]));
      const i = y * size + x;
      setCursor(i);
      if (tool !== NOTE) sew.current?.hand([x + 0.5, y + 0.5]);
      setSay(
        `Row ${y + 1}: ${read(clues.rows[y])}. Column ${x + 1}: ${read(clues.cols[x])}. ${word(cells[i])}.`,
      );
    } else if (e.key === "Enter" || e.key === " ") {
      setCursor(at);
      const v = cells[at] === tool ? 0 : tool;
      change([[at, v]], cells);
      if (!finished(now.current.cells, goal)) setSay(v ? `${word(v)}.` : "Taken out.");
    } else if (e.key.toLowerCase() === "x") {
      setCursor(at);
      change([[at, cells[at] === NOTE ? 0 : NOTE]], cells);
      setSay(cells[at] === NOTE ? "Mark taken away." : "Marked empty.");
    } else if (/^[12]$/.test(e.key) && threads[+e.key - 1]) choose(+e.key);
    else if (e.key.toLowerCase() === "z") undo();
    else return;
    e.preventDefault();
  };

  const mark = cursor ?? over;
  const used = threads.map((_, k) => cells.filter((v) => v === k + 1).length);
  const need = threads.map((_, k) => goal.filter((v) => v === k + 1).length);
  const next = [1, 2, 3, 4, 5].map((n) => (level + n) % 5).find((i) => !done[i]);

  return (
    <div
      className={s.game}
      style={
        { "--n": size, "--reach": reach(size), "--inner": INNER, "--shift": SHIFT } as CSSProperties
      }
    >
      <header className={s.head}>
        <h1>Sunday stitches</h1>
        <p aria-live="polite">{say || RULE}</p>
      </header>

      <div className={s.hoop} ref={hoop}>
        <div className={s.turn} data-back={turned || undefined}>
          <div className={s.front}>
            <canvas ref={cloth} />
            {(["rows", "cols"] as const).map((side) => (
              <div key={side} className={s[side]} data-off={won || undefined} aria-hidden="true">
                {clues[side].map((list, i) => {
                  const line = side === "rows" ? rowOf(cells, size, i) : colOf(cells, size, i);
                  const here =
                    mark !== null &&
                    (side === "rows" ? Math.floor(mark / size) : mark % size) === i;
                  return (
                    <p
                      // biome-ignore lint/suspicious/noArrayIndexKey: lines never change places
                      key={i}
                      data-done={sameRuns(runs(line), list) || undefined}
                      data-here={here || undefined}
                    >
                      {list.map((r, j) => (
                        // biome-ignore lint/suspicious/noArrayIndexKey: nor do the numbers
                        <span key={j} style={{ color: threads[r.c - 1].ink }}>
                          {r.n}
                        </span>
                      ))}
                    </p>
                  );
                })}
              </div>
            ))}
            <canvas ref={work} className={s.work} />
            <div
              className={s.pad}
              role="application"
              // biome-ignore lint/a11y/noNoninteractiveTabindex: the cloth is played with the arrow keys
              tabIndex={0}
              aria-label={
                won
                  ? `${picture.name}, finished`
                  : `Cloth ${level + 1}, ${size} by ${size}. Arrows move, Enter sews or unpicks, X marks a square as empty, 1 and 2 change the thread, Z takes a step back.`
              }
              onPointerDown={down}
              onPointerMove={move}
              onPointerUp={up}
              onPointerCancel={up}
              onPointerLeave={leave}
              onContextMenu={(e) => e.preventDefault()}
              onKeyDown={keys}
              onFocus={(e) =>
                e.currentTarget.matches(":focus-visible") && !won && setCursor((c) => c ?? 0)
              }
              onBlur={() => {
                setCursor(null);
                sew.current?.hand(null);
              }}
            >
              {mark !== null && !won && (
                <span
                  data-key={cursor !== null || undefined}
                  style={{ "--x": mark % size, "--y": Math.floor(mark / size) } as CSSProperties}
                />
              )}
            </div>
          </div>
          <canvas ref={back} className={s.back} />
        </div>
      </div>

      <div className={s.tray} role="radiogroup" aria-label="In your hand">
        {threads.map((h, k) => (
          <label key={h.name}>
            <input
              type="radio"
              name="stitch-tool"
              checked={tool === k + 1}
              onChange={() => choose(k + 1)}
            />
            <Reel colour={h.colour} left={Math.max(0, 1 - used[k] / need[k])} />
            <span className={s.label}>
              {h.name}
              <b>{Math.max(0, need[k] - used[k])}</b>
            </span>
          </label>
        ))}
        <label>
          <input
            type="radio"
            name="stitch-tool"
            checked={tool === NOTE}
            onChange={() => choose(NOTE)}
          />
          <Chalk />
          <span className={s.label}>Stays empty</span>
        </label>
      </div>

      <div className={s.tools}>
        {won ? (
          <>
            {next !== undefined && (
              <button type="button" className={s.next} onClick={() => show(next)} disabled={ending}>
                Next cloth
                <ArrowRight size={19} aria-hidden="true" />
              </button>
            )}
            <button type="button" onClick={() => flip(!turned)} disabled={ending}>
              <FlipHorizontal2 size={18} aria-hidden="true" />
              {turned ? "See the front" : "See the back"}
            </button>
          </>
        ) : (
          <>
            <button type="button" onClick={undo} disabled={!past.length}>
              <Undo2 size={18} aria-hidden="true" />
              Undo
            </button>
            <button type="button" onClick={hint}>
              <Lightbulb size={18} aria-hidden="true" />
              Hint
            </button>
          </>
        )}
        <button type="button" onClick={restart} disabled={ending || cells.every((v) => !v)}>
          <RotateCcw size={18} aria-hidden="true" />
          Unpick all
        </button>
      </div>

      <nav className={s.shelf} aria-label="Cloths">
        {pictures.map((p, i) => (
          <button
            key={p.name}
            type="button"
            aria-current={i === level || undefined}
            aria-label={done[i] ? `${p.name}, finished` : `Cloth ${i + 1}, ${p.size} by ${p.size}`}
            onClick={() => show(i)}
          >
            <MiniHoop picture={p} number={i + 1} done={done[i]} />
          </button>
        ))}
      </nav>
    </div>
  );
}
