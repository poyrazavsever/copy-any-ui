"use client";

import { CircleHelp, RotateCcw, Undo2, Volume2, VolumeX } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import s from "./game-mancala.module.css";
import { stones, tall, wide } from "./layout-map";
import {
  type Board,
  choose,
  cupsOf,
  type Level,
  type Move,
  owner,
  type Player,
  STORE,
  sow,
  start,
} from "./rules";
import { RulesCard } from "./rules-card";
import { makeClicks } from "./sound";
import { makeStage, type Stage } from "./stage";

type Rival = Level | "two";
type Turn = { board: Board; turn: Player };

const rivals: { id: Rival; name: string }[] = [
  { id: "gentle", name: "Gentle" },
  { id: "steady", name: "Steady" },
  { id: "sharp", name: "Sharp" },
  { id: "two", name: "Two players" },
];

const place = (v: number, of: number) => `${((v / of) * 100).toFixed(2)}%`;
const plural = (n: number) => `${n} ${n === 1 ? "stone" : "stones"}`;

export function Game() {
  const [board, setBoard] = useState(start);
  const [shown, setShown] = useState<Board>(start);
  const [turn, setTurn] = useState<Player>(0);
  const [rival, setRival] = useState<Rival>("steady");
  const [past, setPast] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const [note, setNote] = useState("Pick a cup from your row");
  const [sound, setSound] = useState(false);
  const [aim, setAim] = useState<number | null>(null);
  const area = useRef<HTMLDivElement>(null);
  const stage = useRef<Stage | null>(null);
  const clicks = useRef<ReturnType<typeof makeClicks>>(null);
  const card = useRef<HTMLDialogElement>(null);
  const game = useRef(0);

  const two = rival === "two";
  const names = two ? ["Player one", "Player two"] : ["You", "Computer"];
  const mine = !two && turn === 1;

  useEffect(() => {
    if (!area.current) return;
    clicks.current = makeClicks();
    stage.current = makeStage(area.current, {
      count: setShown,
      click: (force, side) => clicks.current?.click(force, side),
    });
    return () => {
      stage.current?.stop();
      clicks.current?.stop();
    };
  }, []);

  const say = useCallback(
    (m: Move, p: Player) => {
      const who = two ? names[p] : p ? "The computer" : "You";
      const store = m.board[STORE[0]];
      const other = m.board[STORE[1]];
      if (m.over) {
        if (store === other) return "24 each. Nobody wins, nobody sulks";
        const first = store > other;
        const by = `${Math.max(store, other)} to ${Math.min(store, other)}`;
        if (two) return `${first ? names[0] : names[1]} wins, ${by}`;
        return first ? `You win, ${by}` : `The computer wins, ${by}`;
      }
      const after = two ? `${names[m.next]}, your turn` : m.next ? "Now the computer" : "Your turn";
      if (m.captured.length) {
        const took = m.board[STORE[p]] - (board[STORE[p]] + (m.path.includes(STORE[p]) ? 1 : 0));
        return `${who} took ${took}. ${after}`;
      }
      if (m.again) return two || p ? `${who} goes again` : "Go again";
      return after;
    },
    [board, names, two],
  );

  const act = useCallback(
    (cup: number) => {
      if (!stage.current) return;
      const m = sow(board, cup);
      const round = game.current;
      setBusy(true);
      setAim(null);
      setPast((l) => [...l, { board, turn }]);
      stage.current.play(m, () => {
        if (round !== game.current) return;
        setBoard(m.board);
        setTurn(m.next);
        setNote(say(m, turn));
        setOver(m.over);
        setBusy(false);
        if (m.over) {
          const [a, b] = STORE.map((c) => m.board[c]);
          if (a !== b) stage.current?.cheer(a > b ? 6 : 13);
        }
      });
    },
    [board, turn, say],
  );

  /* The computer takes a breath first, or its turn would run into yours. */
  useEffect(() => {
    if (!mine || busy || over) return;
    const t = setTimeout(() => act(choose(board, 1, rival as Level, Math.random())), 620);
    return () => clearTimeout(t);
  }, [mine, busy, over, board, rival, act]);

  const press = (cup: number) => {
    if (busy) stage.current?.hurry();
    else if (!over && !mine && owner(cup) === turn && board[cup]) act(cup);
  };

  const restart = (next: Rival = rival) => {
    game.current++;
    const fresh = start();
    setRival(next);
    setBoard(fresh);
    setTurn(0);
    setPast([]);
    setOver(false);
    setBusy(false);
    setAim(null);
    setNote(next === "two" ? "Player one, your turn" : "Pick a cup from your row");
    stage.current?.arrange(fresh);
  };

  /** Back to the last time it was your turn; with two players, one move. */
  const undo = () => {
    const list = [...past];
    let to = list.pop();
    while (to && !two && to.turn === 1) to = list.pop();
    if (!to) return;
    game.current++;
    setPast(list);
    setBoard(to.board);
    setTurn(to.turn);
    setOver(false);
    setBusy(false);
    setAim(null);
    setNote(two ? `${names[to.turn]}, your turn` : "Taken back. Your turn");
    stage.current?.arrange(to.board);
  };

  /** Arrows walk along a row, numbers 1 to 6 play a cup straight away. */
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const n = Number(e.key);
    if (n >= 1 && n <= 6) {
      press(cupsOf(turn)[n - 1]);
      return;
    }
    const cup = Number((e.target as HTMLElement).dataset.cup);
    const turned = matchMedia("(max-width: 760px)").matches;
    const [back, on] = turned ? ["ArrowUp", "ArrowDown"] : ["ArrowLeft", "ArrowRight"];
    const across = turned ? ["ArrowLeft", "ArrowRight"] : ["ArrowUp", "ArrowDown"];
    if (Number.isNaN(cup)) return;
    const flip = owner(cup) ? -1 : 1;
    let to = cup;
    if (e.key === on) to = cup + flip;
    else if (e.key === back) to = cup - flip;
    else if (across.includes(e.key)) to = 12 - cup;
    else return;
    e.preventDefault();
    e.currentTarget.querySelector<HTMLElement>(`[data-cup="${to}"]`)?.focus();
  };

  const target = aim !== null && !busy ? sow(board, aim).path.at(-1) : undefined;
  const lead = over ? (board[6] > board[13] ? 0 : board[13] > board[6] ? 1 : -1) : turn;

  return (
    <>
      <header className={s.top}>
        <h1>Forty-eight stones</h1>
        <div className={s.tools}>
          <button type="button" onClick={() => card.current?.showModal()}>
            <CircleHelp aria-hidden />
            <span>Rules</span>
          </button>
          <button
            type="button"
            aria-pressed={sound}
            onClick={() => {
              if (sound) clicks.current?.off();
              else clicks.current?.on();
              setSound(!sound);
            }}
          >
            {sound ? <Volume2 aria-hidden /> : <VolumeX aria-hidden />}
            <span>Sound</span>
          </button>
          <button type="button" disabled={!past.length} onClick={undo}>
            <Undo2 aria-hidden />
            <span>Undo</span>
          </button>
          <button type="button" onClick={() => restart()}>
            <RotateCcw aria-hidden />
            <span>New game</span>
          </button>
        </div>
      </header>

      <div className={s.score} data-side="1" data-on={lead === 1}>
        <span>{names[1]}</span>
        <b>{shown[13]}</b>
      </div>

      {/* biome-ignore lint/a11y/useSemanticElements: a fieldset cannot be laid out over the picture in every browser */}
      <div className={s.table} role="group" aria-label="Mancala board" onKeyDown={onKey}>
        <div ref={area} className={s.board} data-busy={busy}>
          {[...cupsOf(1).reverse(), ...cupsOf(0)].map((c) => {
            const p = owner(c);
            const free = !busy && !over && !mine && p === turn && board[c] > 0;
            return (
              <button
                key={c}
                type="button"
                data-cup={c}
                data-free={free}
                data-land={target === c}
                className={s.cup}
                style={
                  {
                    "--wx": place(wide.holes[c].x, wide.w),
                    "--wy": place(wide.holes[c].y, wide.h),
                    "--tx": place(tall.holes[c].x, tall.w),
                    "--ty": place(tall.holes[c].y, tall.h),
                  } as CSSProperties
                }
                aria-disabled={!free}
                aria-label={`${names[p]}, cup ${(c % 7) + 1}, ${plural(shown[c])}`}
                onClick={() => press(c)}
                onPointerEnter={(e) => e.pointerType === "mouse" && free && setAim(c)}
                onPointerLeave={() => setAim(null)}
                onFocus={(e) => e.currentTarget.matches(":focus-visible") && free && setAim(c)}
                onBlur={() => setAim(null)}
              >
                <span data-side={p}>{shown[c]}</span>
              </button>
            );
          })}
          {STORE.map((c, p) => (
            <i key={c} className={s.store} data-side={p} data-land={target === c} />
          ))}
          <div className={s.stones} aria-hidden="true">
            {stones.map((q) => (
              <span
                key={q.id}
                data-stone
                className={s.stone}
                style={
                  {
                    "--wx": place(wide.holes[q.cup].x + q.dx, wide.w),
                    "--wy": place(wide.holes[q.cup].y + q.dy, wide.h),
                    "--tx": place(tall.holes[q.cup].x + q.dx, tall.w),
                    "--ty": place(tall.holes[q.cup].y + q.dy, tall.h),
                  } as CSSProperties
                }
              >
                <i data-colour={q.colour} />
                <i
                  style={{ backgroundPosition: `${(q.shape * 100) / 3}% ${(q.colour * 100) / 3}%` }}
                />
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className={s.score} data-side="0" data-on={lead === 0}>
        <span>{names[0]}</span>
        <b>{shown[6]}</b>
      </div>

      <div className={s.middle}>
        <p role="status">{note}</p>
        {over ? (
          <button type="button" className={s.again} onClick={() => restart()}>
            Play again
          </button>
        ) : (
          <fieldset>
            <legend>Play against</legend>
            {rivals.map((r) => (
              <label key={r.id}>
                <input
                  type="radio"
                  name="rival"
                  checked={rival === r.id}
                  onChange={() => restart(r.id)}
                />
                <span>{r.name}</span>
              </label>
            ))}
          </fieldset>
        )}
      </div>

      <RulesCard card={card} />
    </>
  );
}
