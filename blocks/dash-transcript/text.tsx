"use client";

import { type KeyboardEvent, type PointerEvent, useLayoutEffect, useRef } from "react";
import s from "./dash-transcript.module.css";
import { type Cuts, gapOf, LONG, turns, words } from "./data";

/** First and last chosen word, in the order they were touched. */
export type Choice = [number, number];
export const inside = (c: Choice | null, id: number) =>
  c !== null && id >= Math.min(...c) && id <= Math.max(...c);

type Props = {
  cuts: Cuts;
  names: string[];
  choice: Choice | null;
  /** The word under the play head. */
  said: number;
  onChoose: (c: Choice | null) => void;
  onCut: () => void;
  onPlay: () => void;
};

export const TIME = 480;
export const EASE = "cubic-bezier(0.45, 0, 0.15, 1)";

export function Text({ cuts, names, choice, said, onChoose, onCut, onPlay }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const places = useRef(new Map<HTMLElement, [number, number]>());
  const pulling = useRef(false);

  // The signature: after a cut the words behind it slide into the gap.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the cuts change
  useLayoutEffect(() => {
    if (!box.current) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const now = new Map<HTMLElement, [number, number]>();
    for (const el of box.current.querySelectorAll<HTMLElement>("[data-turn], [data-word]")) {
      now.set(el, [el.offsetLeft, el.offsetTop]);
    }
    if (!calm) {
      for (const [el, [x, y]] of now) {
        const old = places.current.get(el);
        if (!old || (old[0] === x && old[1] === y)) continue;
        const turn = el.dataset.turn !== undefined;
        const sameLine = Math.abs(old[1] - y) < 12;
        el.animate(
          turn
            ? [{ transform: `translateY(${old[1] - y}px)` }, { transform: "none" }]
            : sameLine
              ? [{ transform: `translateX(${old[0] - x}px)` }, { transform: "none" }]
              : [{ opacity: 0 }, { opacity: 0, offset: 0.65 }, { opacity: 1 }],
          { duration: TIME, easing: EASE },
        );
      }
    }
    places.current = now;
  }, [cuts]);

  const wordOf = (e: PointerEvent) => {
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-word]");
    return el && box.current?.contains(el) ? Number(el.dataset.word) : null;
  };
  const focus = (id: number) =>
    box.current?.querySelector<HTMLElement>(`[data-word="${id}"]`)?.focus();
  const keys = (e: KeyboardEvent) => {
    const here = choice ? choice[1] : said;
    const turn = words[here].turn;
    const to = {
      ArrowRight: here + 1,
      ArrowLeft: here - 1,
      ArrowDown: turns[turn + 1]?.words[0].id,
      ArrowUp: turns[turn - 1]?.words[0].id,
      Home: turns[turn].words[0].id,
      End: turns[turn].words[turns[turn].words.length - 1].id,
    }[e.key];
    if (to !== undefined && words[to]) {
      e.preventDefault();
      onChoose([e.shiftKey && choice ? choice[0] : to, to]);
      focus(to);
    } else if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      onCut();
    } else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      onPlay();
    } else if (e.key === "Escape") onChoose(null);
  };
  const tab = choice ? choice[1] : said;

  return (
    <div
      ref={box}
      className={s.text}
      role="listbox"
      aria-multiselectable="true"
      aria-label="The talk. Arrow keys move, shift chooses more, delete cuts, space plays."
      onKeyDown={keys}
      onPointerDown={(e) => {
        const id = wordOf(e);
        if (e.button || id === null) return;
        pulling.current = e.pointerType === "mouse";
        if (e.pointerType === "mouse") onChoose(e.shiftKey && choice ? [choice[0], id] : [id, id]);
      }}
      onPointerMove={(e) => {
        const id = pulling.current ? wordOf(e) : null;
        if (id !== null && choice && choice[1] !== id) onChoose([choice[0], id]);
      }}
      onPointerUp={() => {
        pulling.current = false;
      }}
      onPointerCancel={() => {
        pulling.current = false;
      }}
      onClick={(e) => {
        const el = (e.target as HTMLElement).closest<HTMLElement>("[data-word]");
        // A finger scrolls when it drags, so it chooses with a tap.
        if (el && (e.nativeEvent as globalThis.PointerEvent).pointerType !== "mouse") {
          const id = Number(el.dataset.word);
          onChoose([id, id]);
        }
      }}
    >
      {turns.map((t) => (
        // biome-ignore lint/a11y/useSemanticElements: a group of options in the list
        <div
          key={t.turn}
          data-turn={t.turn}
          data-speaker={t.speaker}
          data-gone={t.words.every((w) => cuts.cut.has(w.id))}
          className={s.turn}
          role="group"
          aria-label={names[t.speaker]}
        >
          <span className={s.name} aria-hidden="true">
            {names[t.speaker]}
          </span>
          <div className={s.line}>
            {t.words.map((w) => (
              <span
                key={w.id}
                data-word={w.id}
                role="option"
                aria-selected={inside(choice, w.id)}
                aria-label={cuts.cut.has(w.id) ? `${w.text} (cut)` : undefined}
                tabIndex={w.id === tab ? 0 : -1}
                data-cut={cuts.cut.has(w.id)}
                data-said={w.id === said}
                data-um={w.um}
              >
                {`${w.text} `}
                {w.gap > LONG && !cuts.cut.has(w.id) && (
                  <i data-short={cuts.short.has(w.id)}>{gapOf(w, cuts)} s</i>
                )}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
