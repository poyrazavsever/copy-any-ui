"use client";

import { Lightbulb, RotateCcw, Undo2 } from "lucide-react";
import {
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { BoardDrawing, Candy, Drop } from "./drawing";
import s from "./game-pegs.module.css";
import {
  at,
  type Board,
  CENTRE,
  type Found,
  holes,
  type Jump,
  open,
  type Puzzle,
  play,
  puzzles,
  solve,
} from "./rules";
import { makeStage, type Peg, PITCH, type Stage, spot } from "./stage";

/* The whole game: which puzzle, and the jumps made so far. Everything else follows from these. */
type State = { puzzle: Puzzle; jumps: Jump[] };

const STORE = "last-peg-standing";
const words = ["No", "One", "Two", "Three", "Four", "Five", "Six"];

/** Where each peg is after the jumps made so far. */
function pegsOf({ puzzle, jumps }: State): Peg[] {
  const pegs = puzzle.board.flatMap((v, id) => (v ? [{ id, hole: id, slot: -1 }] : []));
  jumps.forEach((j, n) => {
    const taken = pegs.find((p) => p.hole === j.over);
    const mover = pegs.find((p) => p.hole === j.from);
    if (taken) Object.assign(taken, { hole: -1, slot: n });
    if (mover) mover.hole = j.to;
  });
  return pegs;
}
const boardOf = ({ puzzle, jumps }: State): Board => jumps.reduce(play, puzzle.board);

function verdict(left: number, middle: boolean) {
  if (left === 1)
    return middle ? "One, right in the middle. Perfect." : "One left. Now end in the middle.";
  if (left < 4) return `${words[left]} left and no jump. So close.`;
  if (left < 7) return `${words[left]} left and no jump. Not bad.`;
  return `${left} left and no jump. Once more?`;
}

export function Game() {
  const [state, setState] = useState<State>({ puzzle: puzzles[2], jumps: [] });
  const [picked, setPicked] = useState<number | null>(null);
  const [focus, setFocus] = useState(at(3, 1));
  const [note, setNote] = useState("Jump over a neighbour to take it.");
  const [thinking, setThinking] = useState(false);
  const [tip, setTip] = useState<number | null>(null);
  const [best, setBest] = useState<Record<string, number>>({});
  const area = useRef<HTMLDivElement>(null);
  const stage = useRef<Stage | null>(null);
  const how = useRef<"jump" | "back" | "set">("set");
  const down = useRef<{ x: number; y: number; fresh: boolean; far: boolean } | null>(null);
  const known = useRef<Jump[]>([]);
  const search = useRef(0);
  const party = useRef(false);

  const pegs = useMemo(() => pegsOf(state), [state]);
  const board = useMemo(() => boardOf(state), [state]);
  const moves = useMemo(() => open(board), [board]);
  const left = pegs.length - state.jumps.length;
  const over = !moves.length;
  const targets = moves.filter((j) => j.from === picked);
  const record = best[state.puzzle.id];

  useEffect(() => {
    if (!area.current) return;
    const made = makeStage(area.current);
    stage.current = made;
    try {
      setBest(JSON.parse(localStorage.getItem(STORE) ?? "{}"));
    } catch {}
    return () => {
      made.stop();
      cancelAnimationFrame(search.current);
    };
  }, []);

  useLayoutEffect(() => {
    stage.current?.sync(pegs, how.current);
    if (party.current) stage.current?.cheer();
    party.current = false;
  }, [pegs]);
  /* The stage is made after the first layout, so the pegs are handed over once more. */
  // biome-ignore lint/correctness/useExhaustiveDependencies: only once, when the stage is there
  useEffect(() => stage.current?.sync(pegs, "set"), []);

  const quiet = useCallback(() => {
    cancelAnimationFrame(search.current);
    setThinking(false);
    setTip(null);
  }, []);

  const letGo = useCallback(() => {
    setPicked(null);
    stage.current?.drop();
  }, []);

  const pick = (hole: number) => {
    quiet();
    const peg = pegs.find((p) => p.hole === hole);
    if (!peg) return false;
    setFocus(hole);
    if (!moves.some((j) => j.from === hole)) {
      stage.current?.refuse(peg.id);
      if (!over) setNote("That one has nowhere to jump.");
      letGo();
      return false;
    }
    setPicked(hole);
    setNote("Now the empty hole behind a neighbour.");
    const p = spot(hole);
    stage.current?.lean(peg.id, p.x, p.y);
    return true;
  };

  const jump = (j: Jump) => {
    quiet();
    letGo();
    how.current = "jump";
    const next = { ...state, jumps: [...state.jumps, j] };
    const after = boardOf(next);
    const n = left - 1;
    known.current =
      known.current[0]?.from === j.from && known.current[0]?.to === j.to
        ? known.current.slice(1)
        : [];
    setState(next);
    setFocus(j.to);
    if (open(after).length) {
      setNote(n < 7 ? `${words[n]} left.` : "Keep going.");
      return;
    }
    setNote(verdict(n, after[CENTRE]));
    party.current = n === 1;
    if (record === undefined || n < record) {
      const all = { ...best, [state.puzzle.id]: n };
      setBest(all);
      try {
        localStorage.setItem(STORE, JSON.stringify(all));
      } catch {}
    }
  };

  const undo = () => {
    quiet();
    letGo();
    known.current = [];
    how.current = "back";
    setState({ ...state, jumps: state.jumps.slice(0, -1) });
    setNote("Taken back.");
  };

  const restart = (puzzle: Puzzle) => {
    quiet();
    letGo();
    known.current = [];
    how.current = "set";
    setState({ puzzle, jumps: [] });
    setFocus(puzzle.board.findIndex(Boolean));
    setNote(
      puzzle.id === "full"
        ? "Jump over a neighbour to take it."
        : `${words[6] === puzzle.name ? "Five" : "Fifteen"} jumps, one peg left. It can be done.`,
    );
  };

  const show = (path: Jump[]) => {
    known.current = path;
    const [j] = path;
    const peg = pegs.find((p) => p.hole === j.from);
    if (!peg) return;
    setPicked(j.from);
    setFocus(j.from);
    setTip(j.to);
    const p = spot(j.to);
    stage.current?.lean(peg.id, p.x, p.y);
    setNote("This one, over its neighbour. From here one peg is still possible.");
  };

  /** Asks the solver, a few milliseconds a frame. If this board is lost it looks for the last good one. */
  const hint = () => {
    quiet();
    letGo();
    if (known.current.length) return show(known.current);
    setThinking(true);
    setNote("Thinking it through.");
    let back = 0;
    let sure = true;
    let run = solve(board);
    const done = (text: string) => {
      setThinking(false);
      setNote(text);
    };
    const work = () => {
      const until = performance.now() + 10;
      let r: IteratorResult<undefined, Found> = run.next();
      while (!r.done && performance.now() < until) r = run.next();
      if (r.done) {
        const found = r.value;
        if (typeof found === "object") {
          if (!back) {
            setThinking(false);
            return show(found.path);
          }
          const times = back === 1 ? "once" : back === 2 ? "twice" : `${back} times`;
          return done(
            sure
              ? `One peg is out of reach from here. Undo ${times} and it works again.`
              : `I see no way to one peg from here. Undo ${times} and I do.`,
          );
        }
        if (found === "unsure") sure = false;
        if (!sure && back > 3) return done("I cannot tell whether one peg is still possible.");
        back++;
        run = solve(boardOf({ ...state, jumps: state.jumps.slice(0, -back) }));
      }
      search.current = requestAnimationFrame(work);
    };
    search.current = requestAnimationFrame(work);
  };

  /* ---------- pointer ---------- */

  const point = (e: PointerEvent) => {
    const box = area.current?.getBoundingClientRect();
    if (!box) return { x: 0, y: 0 };
    return {
      x: ((e.clientX - box.left) / box.width) * 1000,
      y: ((e.clientY - box.top) / box.width) * 1000,
    };
  };

  const onDown = (e: PointerEvent<HTMLButtonElement>, hole: number) => {
    if (e.button) return;
    const goal = targets.find((j) => j.to === hole);
    if (goal) {
      down.current = null;
      return jump(goal);
    }
    const again = picked === hole;
    if (board[hole]) {
      if (again) quiet();
      else if (!pick(hole)) return;
      down.current = { ...point(e), fresh: !again, far: false };
      e.currentTarget.setPointerCapture(e.pointerId);
    } else if (picked !== null) letGo();
  };

  const onMove = (e: PointerEvent) => {
    if (picked === null || (tip !== null && !down.current)) return;
    const peg = pegs.find((p) => p.hole === picked);
    if (!peg) return;
    const p = point(e);
    const d = down.current;
    if (d && Math.hypot(p.x - d.x, p.y - d.y) > PITCH * 0.4) d.far = true;
    stage.current?.lean(peg.id, p.x, p.y);
  };

  const onUp = (e: PointerEvent) => {
    const d = down.current;
    down.current = null;
    if (!d || picked === null) return;
    if (!d.far) {
      if (!d.fresh) letGo();
      return;
    }
    const p = point(e);
    const a = spot(picked);
    const far = Math.hypot(p.x - a.x, p.y - a.y);
    const goal = targets.find((j) => {
      const b = spot(j.to);
      const along = ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / (far * 2 * PITCH);
      return far > PITCH * 0.7 && along > 0.86;
    });
    if (goal) jump(goal);
    else if (far > PITCH * 0.7) letGo();
  };

  /* ---------- keyboard ---------- */

  /** Arrows walk over the board; with a peg picked they are the jump itself. */
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const arrows: Record<string, [number, number]> = {
      ArrowRight: [0, 1],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowUp: [-1, 0],
    };
    const way = arrows[e.key];
    if (e.key === "Escape" && picked !== null) {
      quiet();
      letGo();
      setNote("Put back.");
      return;
    }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const goal = targets.find((j) => j.to === focus);
      if (goal) go(goal);
      else if (picked === focus) letGo();
      else if (pick(focus)) setNote("Now an arrow key, in the direction of the jump.");
      return;
    }
    if (!way) return;
    e.preventDefault();
    const { r, c } = holes[focus];
    if (picked !== null) {
      const from = holes[picked];
      const goal = targets.find((j) => j.to === at(from.r + 2 * way[0], from.c + 2 * way[1]));
      if (goal) go(goal);
      else setNote("No jump that way.");
      return;
    }
    const to = at(r + way[0], c + way[1]);
    if (to >= 0) reach(to);
  };
  const reach = (hole: number) => {
    setFocus(hole);
    area.current?.querySelector<HTMLElement>(`[data-hole="${hole}"]`)?.focus();
  };
  const go = (j: Jump) => {
    jump(j);
    reach(j.to);
  };

  return (
    <div className={s.layout}>
      <h1>
        Last peg <br />
        standing
      </h1>

      <fieldset className={s.puzzles}>
        <legend>Start with</legend>
        {puzzles.map((p) => (
          <label key={p.id}>
            <input
              type="radio"
              name="pegs-puzzle"
              checked={p.id === state.puzzle.id}
              onChange={() => restart(p)}
            />
            <span>{p.name}</span>
          </label>
        ))}
      </fieldset>

      <div className={s.table}>
        <Candy />
        {/* biome-ignore lint/a11y/useSemanticElements: a fieldset cannot be laid out as a round board in every browser */}
        <div
          ref={area}
          className={s.area}
          role="group"
          aria-label="Board, 33 holes"
          onKeyDown={onKey}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={() => {
            down.current = null;
            letGo();
          }}
        >
          <BoardDrawing />
          {holes.map((h, i) => {
            const p = spot(i);
            const goal = targets.some((j) => j.to === i);
            return (
              <button
                key={`${h.r}${h.c}`}
                type="button"
                data-hole={i}
                data-goal={goal}
                data-tip={tip === i}
                data-free={board[i] && moves.some((j) => j.from === i)}
                className={s.hole}
                style={{ left: `${p.x / 10}%`, top: `${p.y / 10}%` }}
                tabIndex={i === focus ? 0 : -1}
                aria-pressed={board[i] ? picked === i : undefined}
                aria-label={`Row ${h.r + 1}, column ${h.c + 1}, ${board[i] ? "peg" : goal ? "empty, jump here" : "empty"}`}
                onFocus={() => setFocus(i)}
                onPointerDown={(e) => onDown(e, i)}
                onClick={(e) => {
                  /* Screen readers click without a pointer or a key. */
                  if (e.detail || e.nativeEvent.isTrusted === false) return;
                  const j = targets.find((q) => q.to === i);
                  if (j) jump(j);
                  else if (picked === i) letGo();
                  else pick(i);
                }}
              />
            );
          })}
          <div className={s.pegs} aria-hidden="true">
            {pegs.map((p) => (
              <Drop key={`${state.puzzle.id}-${p.id}`} id={p.id} />
            ))}
          </div>
        </div>
      </div>

      <div className={s.score}>
        <p className={s.count}>
          <b>{left}</b> <span>left</span>
        </p>
        <p className={s.best}>
          {record === undefined ? "No result yet" : `Your best is ${record}`}
        </p>
      </div>

      <p className={s.note} role="status">
        {note}
      </p>

      <div className={s.tools}>
        <button type="button" disabled={over || thinking} onClick={hint}>
          <Lightbulb aria-hidden />
          Hint
        </button>
        <button type="button" disabled={!state.jumps.length} onClick={undo}>
          <Undo2 aria-hidden />
          Undo
        </button>
        <button
          type="button"
          data-main={over}
          disabled={!state.jumps.length}
          onClick={() => restart(state.puzzle)}
        >
          <RotateCcw aria-hidden />
          Again
        </button>
      </div>
    </div>
  );
}
