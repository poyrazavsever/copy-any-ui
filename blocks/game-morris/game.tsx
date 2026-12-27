"use client";

import { X } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Lines, Paints, Pebble } from "./drawing";
import s from "./game-morris.module.css";
import {
  ending,
  flying,
  goals,
  half,
  type Level,
  levels,
  lines,
  type Move,
  makesThree,
  mills,
  nameOf,
  onBoard,
  type Position,
  play,
  points,
  type Side,
  STONES,
  start,
  takeable,
  think,
} from "./rules";
import { makeStage, type Place, pointAt, type Stage, trayAt } from "./stage";

/*
 * The whole game: the moves so far, a stone that has just made three and may still take one, and
 * who plays blue. Everything on the screen follows from these.
 */
type State = { moves: Move[]; half: { from: number; to: number } | null; rival: Level | "two" };

const m = (from: number, to: number, take = -1): Move => ({ from, to, take });
/* The page opens on a game under way, with a line of three waiting for its last stone. */
const opening = [m(-1, 9), m(-1, 13), m(-1, 7), m(-1, 3), m(-1, 20), m(-1, 23), m(-1, 8), m(-1, 2)];

const rivals = [
  { id: "gentle", name: "Gentle" },
  { id: "steady", name: "Steady" },
  { id: "sharp", name: "Sharp" },
  { id: "two", name: "Two players" },
] as const;

/** Every position from the empty board on, and how long nothing was placed or taken. */
function replay(moves: Move[]) {
  const past: Position[] = [start()];
  let quiet = 0;
  for (const move of moves) {
    past.push(play(past[past.length - 1], move));
    quiet = move.from < 0 || move.take >= 0 ? 0 : quiet + 1;
  }
  return { past, quiet };
}

/** Which stone lies where. Stones 0 to 8 are salmon, 9 to 17 blue. */
function layOut({ moves, half: open }: State) {
  const board: number[] = Array(24).fill(-1);
  const used = [0, 0];
  const got = [0, 0];
  const places: Place[] = Array.from({ length: STONES * 2 }, (_, id) =>
    trayAt(id < STONES ? 0 : 1, id % STONES),
  );
  const all = open ? [...moves, { ...open, take: -1 }] : moves;
  all.forEach((move, i) => {
    const side = i % 2;
    const id = move.from < 0 ? side * STONES + used[side]++ : board[move.from];
    if (move.from >= 0) board[move.from] = -1;
    board[move.to] = id;
    places[id] = pointAt(move.to);
    if (move.take >= 0) {
      places[board[move.take]] = trayAt(side, got[side]++);
      board[move.take] = -1;
    }
  });
  return { board, places, next: [used[0], used[1] + STONES] };
}

export function Game() {
  const [state, setState] = useState<State>({ moves: opening, half: null, rival: "steady" });
  const [picked, setPicked] = useState<number | null>(null);
  const [focus, setFocus] = useState(10);
  const [note, setNote] = useState("");
  const area = useRef<HTMLDivElement>(null);
  const rules = useRef<HTMLDialogElement>(null);
  const stage = useRef<Stage | null>(null);
  const dragged = useRef(false);
  const press = useRef<{ from: number; id: number; x: number; y: number } | null>(null);
  const cheered = useRef(-1);
  const lifted = useRef<State | null>(null);

  const { past, quiet } = useMemo(() => replay(state.moves), [state.moves]);
  const { board: ids, places, next } = useMemo(() => layOut(state), [state]);
  const settled = past[past.length - 1];
  const pos = state.half ? half(settled, state.half.from, state.half.to) : settled;
  const end = useMemo(() => (state.half ? null : ending(past, quiet)), [past, quiet, state.half]);
  const two = state.rival === "two";
  const mine = !end && (two || pos.turn === 0);
  const other = (1 - pos.turn) as Side;
  const placing = pos.hand[pos.turn] > 0;
  const prey = state.half ? takeable(pos.board, other) : [];
  const from = placing ? -1 : picked;
  const open = mine && !state.half && from !== null ? goals(pos, from) : [];

  /* Lines of three: the ones that stand, and the ones made by the last stone. */
  const lastTo = state.half?.to ?? state.moves[state.moves.length - 1]?.to ?? -1;
  const lastTook = state.half !== null || state.moves[state.moves.length - 1]?.take >= 0;
  const index = (list: number[][]) => list.map((l) => lines.indexOf(l as never)).join();
  const standing = index(
    lines.filter(([a, b, c]) => mills(pos.board, a).some((l) => l[1] === b && l[2] === c)),
  );
  const fresh = lastTook && lastTo >= 0 ? index(mills(pos.board, lastTo)) : "";

  const seen = useRef(state);
  useEffect(() => {
    if (!area.current) return;
    const made = makeStage(area.current);
    made.sync(
      layOut(seen.current).places,
      () => "still",
      () => 0,
    );
    stage.current = made;
    return () => made.stop();
  }, []);
  useLayoutEffect(() => {
    const before = seen.current;
    seen.current = state;
    const forward =
      state.moves.length + (state.half ? 1 : 0) >= before.moves.length + (before.half ? 1 : 0);
    const last = state.moves[state.moves.length - 1];
    const took = forward && last?.take >= 0 && before.moves.length < state.moves.length;
    const old = layOut(before).board;
    const gone = took ? old[last.take] : -1;
    const reset = !forward && before.moves.length - state.moves.length > 2;
    stage.current?.sync(
      places,
      (id) => (before === state ? "still" : id === gone ? "skim" : "carry"),
      /* The computer first puts its stone down, then the taken one goes. */
      (id, n) => (reset ? n * 28 : id === gone && !before.half ? 950 : n * 90),
    );
  }, [state, places]);

  /* Three in a line: they are lifted for a beat. At the end all of the winner's are. */
  useEffect(() => {
    if (lifted.current === state) return;
    lifted.current = state;
    if (
      state.half ||
      (fresh && state.moves.length && state.moves !== opening && !two && pos.turn === 0)
    ) {
      const three = mills(pos.board, lastTo).flat();
      stage.current?.beat(
        [...new Set(three)].map((p) => ids[p]),
        560,
      );
    }
    if (end?.winner != null && cheered.current !== state.moves.length) {
      cheered.current = state.moves.length;
      const win = end.winner;
      stage.current?.beat(
        ids.filter((id) => id >= 0 && (id < STONES ? 0 : 1) === win),
        1100,
        90,
      );
    }
  }, [state, end, fresh, ids, lastTo, pos, two]);

  /* The computer thinks a few milliseconds a frame and never hurries its hand. */
  useEffect(() => {
    if (two || end || state.half || settled.turn === 0) return;
    const began = performance.now();
    let work = 0;
    const run = think(settled, state.rival as Level, Math.random, () => work);
    let found: Move | null = null;
    let frame = requestAnimationFrame(function tick() {
      const slice = performance.now();
      while (!found && performance.now() - slice < 9) {
        const step = run.next();
        if (step.done) found = step.value;
      }
      work += performance.now() - slice;
      const waited = performance.now() - began;
      if (found && waited > 950) {
        const move = found;
        setState((old) => ({ ...old, moves: [...old.moves, move] }));
        return;
      }
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [settled, two, end, state.half, state.rival]);

  const go = (a: number, to: number) => {
    setPicked(null);
    setNote("");
    setFocus(to);
    if (makesThree(pos, a, to)) setState({ ...state, half: { from: a, to } });
    else setState({ ...state, moves: [...state.moves, { from: a, to, take: -1 }] });
  };

  /** One press on a point, by mouse, finger or key: take, put down, or pick up. */
  const choose = (p: number) => {
    setFocus(p);
    if (!mine) return;
    if (state.half) {
      if (prey.includes(p)) {
        setNote("");
        setState({ ...state, half: null, moves: [...state.moves, { ...state.half, take: p }] });
      } else if (pos.board[p] === other) setNote("That one is safe in a line of three.");
      return;
    }
    if (open.includes(p)) return go(from ?? -1, p);
    if (placing) return;
    if (pos.board[p] === pos.turn) {
      if (picked === p) return setPicked(null);
      setPicked(p);
      setNote(goals(pos, p).length ? "" : "That one is boxed in.");
    } else if (picked !== null && pos.board[p] < 0) setNote("Too far. One dot along a line.");
  };

  const undo = () => {
    setPicked(null);
    setNote("");
    if (state.half) return setState({ ...state, half: null });
    let n = state.moves.length - 1;
    if (!two) while (n > 0 && n % 2) n--;
    setState({ ...state, moves: state.moves.slice(0, n) });
  };
  const restart = (rival: State["rival"] = state.rival) => {
    setPicked(null);
    setNote("");
    cheered.current = -1;
    setState({ moves: [], half: null, rival });
  };

  /* ---------- dragging ---------- */
  const stoneAt = (target: EventTarget) =>
    (target as Element).closest<HTMLElement>("[data-point], [data-stone]");
  const down = (event: PointerEvent) => {
    dragged.current = false;
    const hit = stoneAt(event.target);
    if (!hit || event.button || !mine || state.half) return;
    if (hit.dataset.point) {
      const p = Number(hit.dataset.point);
      if (placing || pos.board[p] !== pos.turn || !goals(pos, p).length) return;
      press.current = { from: p, id: ids[p], x: event.clientX, y: event.clientY };
    } else {
      const id = Number(hit.dataset.stone);
      if (!placing || Math.floor(id / STONES) !== pos.turn) return;
      press.current = { from: -1, id: next[pos.turn], x: event.clientX, y: event.clientY };
    }
  };
  const drag = (event: PointerEvent<HTMLDivElement>) => {
    const grip = press.current;
    if (!grip) return;
    if (!dragged.current) {
      if (Math.hypot(event.clientX - grip.x, event.clientY - grip.y) < 6) return;
      dragged.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      if (grip.from >= 0) setPicked(grip.from);
    }
    const at = stage.current?.unitsAt(event.clientX, event.clientY);
    if (at) stage.current?.hold(grip.id, at.x, at.y);
  };
  const drop = (event: PointerEvent) => {
    const grip = press.current;
    press.current = null;
    if (!grip || !dragged.current) return;
    const st = stage.current;
    const at = st?.unitsAt(event.clientX, event.clientY);
    st?.release();
    if (!st || !at || event.type !== "pointerup") return setPicked(null);
    const near = goals(pos, grip.from).find((p) => {
      const spot = st.spotOf(pointAt(p));
      return Math.hypot(spot.x - at.x, spot.y - at.y) < 7;
    });
    if (near === undefined) setPicked(null);
    else go(grip.from, near);
  };

  const keys = (event: KeyboardEvent) => {
    if (event.key === "Escape") return setPicked(null);
    const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[
      event.key
    ];
    if (!way) return;
    event.preventDefault();
    let best = Number.POSITIVE_INFINITY;
    let to = focus;
    points.forEach((q, p) => {
      const dx = q.col - points[focus].col;
      const dy = q.row - points[focus].row;
      const along = dx * way[0] + dy * way[1];
      const off = Math.abs(dx * way[1]) + Math.abs(dy * way[0]);
      if (along > 0 && along + off * 3 < best) {
        best = along + off * 3;
        to = p;
      }
    });
    setFocus(to);
    area.current?.querySelector<HTMLElement>(`[data-point="${to}"]`)?.focus();
  };

  /* ---------- words ---------- */
  const colour = ["Salmon", "Blue"];
  const who = two ? `${colour[pos.turn]} to play.` : "Your turn.";
  const say = () => {
    if (end) {
      if (end.winner === null)
        return end.why === "again"
          ? "A draw. The same position came up three times."
          : "A draw. Neither of you gives way.";
      const name = two
        ? `${colour[end.winner]} wins`
        : end.winner
          ? "The computer wins"
          : "You win";
      return `${name}. ${end.why === "stuck" ? "No stone can move any more." : "Only two stones are left."}`;
    }
    if (!mine) return placing ? "The computer looks for a dot." : "The computer is thinking.";
    if (note) return note;
    if (state.half)
      return `Three in a line! Take a ${two ? colour[other].toLowerCase() : "blue"} stone.`;
    if (placing)
      return state.moves === opening
        ? "Your turn. One dot makes three in a line."
        : `${who} Put a stone on any free dot.`;
    if (picked !== null)
      return flying(pos, pos.turn) ? "Any free dot will do." : "Now one dot along a line.";
    return flying(pos, pos.turn)
      ? `${who} With three stones left you may fly to any dot.`
      : `${who} Slide a stone to the next dot.`;
  };
  const label = (p: number) => {
    const side = pos.board[p];
    const what = side < 0 ? "free" : `${colour[side].toLowerCase()} stone`;
    const more = prey.includes(p)
      ? ", can be taken"
      : picked === p
        ? ", picked up"
        : open.includes(p) && !placing
          ? ", can move here"
          : "";
    return `${nameOf(p)}, ${what}${more}`;
  };

  return (
    <div className={s.game}>
      <Paints />
      <header className={s.top}>
        <h1>Three in a line</h1>
      </header>

      <p className={s.status} role="status" data-side={end ? (end.winner ?? 2) : pos.turn}>
        {say()}
      </p>

      <div
        ref={area}
        className={s.stage}
        data-mine={mine}
        onPointerDown={down}
        onPointerMove={drag}
        onPointerUp={drop}
        onPointerCancel={drop}
      >
        <div className={s.board}>
          <Lines hot={fresh} held={standing} />
        </div>
        {/* biome-ignore lint/a11y/useSemanticElements: a board of buttons, not a form */}
        <div role="group" aria-label="Board, seven by seven, a to g and 1 to 7" onKeyDown={keys}>
          {points.map((_, p) => {
            const spot = pointAt(p);
            return (
              <button
                key={nameOf(p)}
                type="button"
                data-point={p}
                data-open={open.includes(p)}
                data-shown={open.includes(p) && !placing}
                data-prey={prey.includes(p) && mine}
                data-grip={mine && !placing && !state.half && pos.board[p] === pos.turn}
                className={s.point}
                style={spotStyle(spot)}
                tabIndex={focus === p ? 0 : -1}
                aria-label={label(p)}
                aria-pressed={picked === p}
                onFocus={() => setFocus(p)}
                onClick={() => {
                  if (!dragged.current) choose(p);
                  dragged.current = false;
                }}
              />
            );
          })}
        </div>
        {places.map((place, id) => {
          const p = ids.indexOf(id);
          return (
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: a stone is its number
              key={id}
              data-stone={id}
              data-up={p >= 0 && picked === p}
              data-loose={
                p < 0 && mine && placing && !state.half && Math.floor(id / STONES) === pos.turn
              }
              className={s.stone}
              style={spotStyle(place)}
            >
              <i className={s.shade} />
              <span className={s.body}>
                <Pebble id={id} />
              </span>
            </span>
          );
        })}
      </div>

      <div className={s.tools}>
        <fieldset className={s.rival}>
          <legend className={s.hidden}>Who plays blue</legend>
          {rivals.map(({ id, name }) => (
            <label key={id}>
              <input
                type="radio"
                name="morris-rival"
                checked={state.rival === id}
                onChange={() => {
                  /* Another level takes over the same game; two players begin a new one. */
                  if (id === "two" || two) restart(id);
                  else setState({ ...state, rival: id });
                }}
              />
              <span>{name}</span>
            </label>
          ))}
        </fieldset>
        <div className={s.buttons}>
          <button type="button" onClick={undo} disabled={!state.moves.length && !state.half}>
            Undo
          </button>
          <button type="button" data-main={end !== null} onClick={() => restart()}>
            New game
          </button>
          <button type="button" onClick={() => rules.current?.showModal()}>
            Rules
          </button>
        </div>
      </div>

      <dialog
        ref={rules}
        className={s.rules}
        aria-labelledby="morris-rules"
        onClick={(event) => event.target === event.currentTarget && rules.current?.close()}
        onKeyDown={(event) => event.stopPropagation()}
      >
        <div>
          <h2 id="morris-rules">Nine stones each</h2>
          <button type="button" aria-label="Close" onClick={() => rules.current?.close()}>
            <X aria-hidden="true" />
          </button>
          <dl>
            <dt>Place</dt>
            <dd>In turn, put your stones on free dots until all are out.</dd>
            <dt>Slide</dt>
            <dd>Then move one stone a turn, along a line to the next dot.</dd>
            <dt>Take</dt>
            <dd>
              Three of yours in a line take one stone. A stone in a line of three is safe, unless
              there are no others.
            </dd>
            <dt>Fly</dt>
            <dd>With only three stones left you may go to any free dot.</dd>
            <dt>Win</dt>
            <dd>Leave the other side with two stones, or with nowhere to go.</dd>
          </dl>
        </div>
      </dialog>
    </div>
  );
}

const spotStyle = ({ wide, tall }: Place) =>
  ({
    "--wx": wide.x,
    "--wy": wide.y,
    "--wk": wide.k,
    "--tx": tall.x,
    "--ty": tall.y,
    "--tk": tall.k,
  }) as CSSProperties;
