import { useState } from "react";
import {
  freshGame,
  type Game,
  keyOf,
  type Notes,
  OPEN,
  type Pick,
  puzzleOf,
  sampleGames,
} from "./data";
import { filledBy, SEEN, UNITS } from "./logic";

/** Fields that light up one after the other, by their distance from where the number went. */
export type Wave = { id: number; order: Record<number, number> };

/** Every puzzle you began, and what a tap on a field or a number does to the open one. */
export function useGames() {
  const [games, setGames] = useState(sampleGames);
  const [pick, setPick] = useState<Pick>(OPEN);
  /** The number in hand. Taps on fields write it. */
  const [digit, setDigit] = useState<number | null>(6);
  /** The field you stand on. Taps on numbers write there. */
  const [field, setField] = useState<number | null>(null);
  const [pencil, setPencil] = useState(false);
  const [wave, setWave] = useState<Wave | null>(null);

  const game = games[keyOf(pick)] ?? freshGame(pick);
  const { given, solution } = puzzleOf(pick);
  const save = (next: Game) => setGames({ ...games, [keyOf(pick)]: next });

  const write = (at: number, number: number) => {
    if (given[at]) return;
    const past = [...game.past, { board: game.board, notes: game.notes }];
    const notes: Notes = { ...game.notes };
    if (pencil) {
      if (game.board[at]) return;
      const marks = notes[at] ?? [];
      notes[at] = marks.includes(number)
        ? marks.filter((mark) => mark !== number)
        : [...marks, number].sort();
      save({ ...game, notes, past });
      return;
    }
    const board = [...game.board];
    board[at] = board[at] === number ? 0 : number;
    if (board[at]) {
      delete notes[at];
      // A written number crosses itself out of the marks it can see.
      for (const other of SEEN[at] ?? [])
        if (notes[other]) notes[other] = notes[other].filter((mark) => mark !== number);
    }
    save({ ...game, board, notes, past });

    const all = board.every((one, index) => one === solution[index]);
    const full = all ? UNITS : board[at] ? filledBy(board, solution, at) : [];
    if (full.length === 0) return;
    const order: Record<number, number> = {};
    for (const one of full.flatMap((unit) => unit.fields))
      order[one] =
        Math.abs(Math.floor(one / 9) - Math.floor(at / 9)) + Math.abs((one % 9) - (at % 9));
    setWave({ id: (wave?.id ?? 0) + 1, order });
  };

  const tapField = (at: number) => {
    const here = game.board[at];
    if (digit !== null && !given[at]) return write(at, digit);
    if (given[at]) {
      // A printed number is the quickest way to take that number in hand.
      setField(null);
      setDigit(here === digit || !here ? null : here);
      return;
    }
    setField(field === at ? null : at);
  };
  const tapDigit = (number: number) => {
    if (field !== null) write(field, number);
    else setDigit(digit === number ? null : number);
  };

  return {
    games,
    pick,
    game,
    digit,
    field,
    pencil,
    wave,
    tapField,
    tapDigit,
    setPencil,
    undo: () => {
      const last = game.past.at(-1);
      if (last) save({ ...game, ...last, past: game.past.slice(0, -1) });
    },
    stand: (at: number) => {
      setDigit(null);
      setField(at);
    },
    open: (next: Pick) => {
      if (keyOf(next) === keyOf(pick)) return;
      setPick(next);
      setDigit(null);
      setField(null);
      setWave(null);
    },
    tick: () =>
      setGames((now) => {
        const one = now[keyOf(pick)] ?? freshGame(pick);
        return { ...now, [keyOf(pick)]: { ...one, seconds: one.seconds + 1 } };
      }),
  };
}
