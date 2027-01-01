import { useEffect, useState } from "react";
import { type Said, type Side, TALK } from "./data";

/** How long the sample takes for a word, and how many steps a sentence has. */
const TICK = 130;
export const STEPS = 16;

export type Hearing = {
  /** Who is holding a half right now. */
  side: Side | null;
  /** The newest line, and the one before it. */
  line: Said;
  before: Said | null;
  /** How much of the newest line has arrived, 0 to STEPS. */
  heard: number;
  hold: (side: Side) => void;
  release: () => void;
  /** The whole line at once, for who cannot hold a button. */
  sayAll: (side: Side) => void;
};

/**
 * The place for the microphone and the translation service. This sample plays the next line of a
 * written talk while a half is held. A real one starts to listen in `hold`, fills `line` and
 * `heard` as words come in, and stops in `release`.
 */
export function useHearing(): Hearing {
  const [next, setNext] = useState<Record<Side, number>>({ you: 1, them: 1 });
  const [lines, setLines] = useState<Said[]>([TALK.you[0] as Said, TALK.them[0] as Said]);
  const [side, setSide] = useState<Side | null>(null);
  const [heard, setHeard] = useState(STEPS);

  useEffect(() => {
    if (!side) return;
    const timer = setInterval(() => setHeard((now) => Math.min(STEPS, now + 1)), TICK);
    return () => clearInterval(timer);
  }, [side]);

  const begin = (who: Side, from: number) => {
    const all = TALK[who];
    const line = all[next[who] % all.length] as Said;
    setLines([...lines.slice(-1), line]);
    setNext({ ...next, [who]: next[who] + 1 });
    setHeard(from);
  };
  return {
    side,
    line: lines[lines.length - 1] as Said,
    before: lines.length > 1 ? (lines[lines.length - 2] as Said) : null,
    heard,
    hold: (who) => {
      if (side) return;
      begin(who, 0);
      setSide(who);
    },
    release: () => {
      setSide(null);
      // Nothing is lost when you let go early: the rest of the line comes at once.
      setHeard(STEPS);
    },
    sayAll: (who) => begin(who, STEPS),
  };
}

/** The part of a sentence that has arrived. */
export function arrived(words: string, heard: number) {
  const all = words.split(" ");
  return all.slice(0, Math.ceil((all.length * heard) / STEPS)).join(" ");
}
