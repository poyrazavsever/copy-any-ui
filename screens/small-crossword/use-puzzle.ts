import { useState } from "react";
import {
  answer,
  type Entry,
  entries,
  entryAt,
  isFilled,
  sampleLetters,
  sampleSeconds,
  type Way,
} from "./data";

type Spot = { cell: number; way: Way };

/** The letters, the square you stand on, and what keys, taps and the two helpers do. */
export function usePuzzle() {
  const [letters, setLetters] = useState(sampleLetters);
  const [spot, setSpot] = useState<Spot>({ cell: 30, way: "across" });
  /** Squares Check crossed out. A new letter wipes the cross. */
  const [wrong, setWrong] = useState<number[]>([]);
  const [shown, setShown] = useState<number[]>([]);
  /** How many were wrong at the last Check, until you write again. */
  const [checked, setChecked] = useState<number | null>(null);
  const [seconds, setSeconds] = useState(sampleSeconds);

  const entry = entryAt(spot.cell, spot.way) ?? (entries[0] as Entry);
  const solved = answer.every((letter, cell) => letter === letters[cell]);
  const full = answer.every((letter, cell) => !letter || letters[cell]);

  /** Stands on the first empty square of a word, or on its first one. */
  const open = (to: Entry, now = letters) => {
    const cell = to.cells.find((one) => !now[one]) ?? to.cells[0];
    if (cell !== undefined) setSpot({ cell, way: to.way });
  };

  /** The next word with room in it. In a full grid, simply the next word. */
  const next = (now = letters) => {
    const from = entries.indexOf(entry);
    const ahead = [...entries.slice(from + 1), ...entries.slice(0, from)];
    const to = ahead.find((one) => !isFilled(one, now)) ?? ahead[0];
    if (to) open(to, now);
  };

  const put = (cell: number, letter: string) => {
    const now = letters.map((one, at) => (at === cell ? letter : one));
    setLetters(now);
    setWrong(wrong.filter((one) => one !== cell));
    setChecked(null);
    return now;
  };

  /** After a letter: on to the next gap in this word, then to the next word. */
  const moveOn = (now: string[], wasEmpty: boolean) => {
    const after = entry.cells.slice(entry.cells.indexOf(spot.cell) + 1);
    // Writing over a letter goes one square on; filling a gap goes to the next gap.
    const cell = wasEmpty ? after.find((one) => !now[one]) : after[0];
    if (cell !== undefined) setSpot({ ...spot, cell });
    else if (!isFilled(entry, now)) open(entry, now);
    else if (now.some((one, at) => answer[at] && !one)) next(now);
  };

  return {
    letters,
    spot,
    entry,
    wrong,
    shown,
    checked,
    seconds,
    solved,
    full,
    open,
    next: () => next(),
    type: (letter: string) => moveOn(put(spot.cell, letter), !letters[spot.cell]),
    erase: () => {
      if (letters[spot.cell]) {
        put(spot.cell, "");
        return;
      }
      const before = entry.cells[entry.cells.indexOf(spot.cell) - 1];
      if (before === undefined) return;
      put(before, "");
      setSpot({ ...spot, cell: before });
    },
    /** A tap on the square you stand on turns the word. */
    tap: (cell: number) => {
      const turned: Way = spot.way === "across" ? "down" : "across";
      const turn = cell === spot.cell || !entryAt(cell, spot.way);
      const way = turn && entryAt(cell, turned) ? turned : spot.way;
      setSpot({ cell, way });
    },
    check: () => {
      const found = letters.flatMap((letter, cell) =>
        letter && letter !== answer[cell] ? [cell] : [],
      );
      setWrong(found);
      setChecked(found.length);
    },
    show: () => {
      const letter = answer[spot.cell] ?? "";
      if (letters[spot.cell] === letter) return next();
      setShown([...shown, spot.cell]);
      moveOn(put(spot.cell, letter), !letters[spot.cell]);
    },
    tick: () => setSeconds((now) => now + 1),
  };
}
